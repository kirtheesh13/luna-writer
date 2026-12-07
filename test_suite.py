import io
import sys
from fastapi.testclient import TestClient
from backend.app.main import app

def run_tests():
    print("=" * 60)
    print("Starting Comprehensive Test Suite for Luna Writer & Masterclass")
    print("=" * 60)

    with TestClient(app) as client:
        # 1. Health check
        print("\n--- Test 1: Health Check ---")
        res = client.get("/api/health")
        assert res.status_code == 200, f"Expected 200, got {res.status_code}"
        data = res.json()
        print(f"Health Status: {data['status']}, Database Mode: {data['database']}, Gemini: {data['gemini_ai']}")

        # 2. Category endpoints: stories, articles, letters, emails
        print("\n--- Test 2: Category Listings (All 4 formats) ---")
        for cat in ["stories", "articles", "letters", "emails"]:
            res = client.get(f"/api/writings?category={cat}")
            assert res.status_code == 200
            data = res.json()
            items = data["items"]
            print(f"  Category '{cat}': {len(items)} published pieces (Total: {data['total']})")
            assert len(items) > 0, f"Expected sample pieces in {cat}"
            first = items[0]
            print(f"    Sample: '{first['title']}' | CEFR: {first['level']} | Reading time: {first['reading_time_minutes']} min")

        # 3. Individual Writing Retrieval
        print("\n--- Test 3: Individual Writing Retrieval ---")
        sample_id = items[0]["id"]
        res = client.get(f"/api/writings/{sample_id}")
        assert res.status_code == 200
        writing_item = res.json()
        print(f"  Retrieved: '{writing_item['title']}' ({writing_item['word_count']} words)")
        assert writing_item["id"] == sample_id

        # 4. Authentication Flow (Register, Login, Protected Profile)
        print("\n--- Test 4: Authentication Flow ---")
        test_email = "aspiring_author@example.com"
        test_password = "SecretPassword123!"
        test_name = "Aspiring Author"

        # Register
        reg_res = client.post("/api/auth/register", json={
            "email": test_email,
            "password": test_password,
            "full_name": test_name
        })
        if reg_res.status_code == 400 and "already exists" in reg_res.text:
            print("  Test user already exists, proceeding to login...")
            login_res = client.post("/api/auth/login", json={
                "email": test_email,
                "password": test_password
            })
            assert login_res.status_code == 200
            auth_token = login_res.json()["access_token"]
        else:
            assert reg_res.status_code == 200, f"Registration failed: {reg_res.text}"
            auth_token = reg_res.json()["access_token"]
            print(f"  User registered successfully: {reg_res.json()['user']['email']}")

        auth_headers = {"Authorization": f"Bearer {auth_token}"}

        # Check /api/auth/me
        me_res = client.get("/api/auth/me", headers=auth_headers)
        assert me_res.status_code == 200
        print(f"  Authenticated profile: {me_res.json()['full_name']} ({me_res.json()['email']})")

        # 5. Writing Studio: Create Draft, Auto-Save, and Private Vault
        print("\n--- Test 5: Writing Studio (Draft & Auto-Save) ---")
        new_draft = {
            "title": "A Walk Through the Autumn Forest",
            "category": "stories",
            "topic": "Nature",
            "level": "B1",
            "status": "draft",
            "visibility": "private",
            "content": "Golden leaves carpeted the winding trail as the morning fog began to lift. A distant crow called out from the canopy of ancient oak trees, breaking the profound silence.",
            "description": "A sensory draft about exploring a peaceful autumn forest.",
            "tags": ["Nature", "Forest", "Autumn"]
        }
        create_res = client.post("/api/writings", json=new_draft, headers=auth_headers)
        assert create_res.status_code == 200, f"Draft creation failed: {create_res.text}"
        draft_item = create_res.json()
        draft_id = draft_item["id"]
        print(f"  Draft created with ID: {draft_id} (Word count: {draft_item['word_count']})")

        # Update draft (auto-save simulation)
        update_res = client.put(f"/api/writings/{draft_id}", json={
            "content": new_draft["content"] + " The gentle breeze carried the earthy scent of pine needles and damp moss."
        }, headers=auth_headers)
        assert update_res.status_code == 200
        print(f"  Draft updated (New word count: {update_res.json()['word_count']})")

        # Check private vault
        my_res = client.get("/api/writings/user/mine", headers=auth_headers)
        assert my_res.status_code == 200
        my_drafts = [d for d in my_res.json()["items"] if d["id"] == draft_id]
        assert len(my_drafts) == 1, "Draft must be present in user's private vault"
        print("  Draft successfully confirmed in private vault.")

        # 6. AI Publishing Gate (< A1 flash message test & >= A1 approval test)
        print("\n--- Test 6: AI Publishing Gate ---")
        
        # 6a. Under-developed writing (< A1)
        too_short_eval = client.post("/api/evaluate/writing", json={
            "title": "Bad draft",
            "content": "cat dog run.",
            "category": "stories"
        })
        assert too_short_eval.status_code == 200
        eval_short = too_short_eval.json()
        print(f"  Short writing result: can_publish={eval_short['can_publish']}, level={eval_short['cefr_level']}")
        assert eval_short["can_publish"] is False, "Under-developed draft must NOT be eligible to publish"
        assert "Sorry, your writing is not up to the mark yet" in eval_short["verdict_message"], "Must match exact user requested message"
        print(f"  Confirmed exact flash message: \"{eval_short['verdict_message']}\"")

        # 6b. Well-developed writing (>= A1)
        good_text = (
            "During my summer vacation in the coastal village of Portree, I spent every morning observing the fishing boats. "
            "The fishermen departed before sunrise, their weathered wooden vessels cutting through the icy waves with determined precision. "
            "In the afternoons, seagulls wheeled overhead, crying out in anticipation as the boats returned with silver catches of mackerel. "
            "I sketched the harbour lighthouse in my leather journal, reflecting on how simple routines create profound peace."
        )
        good_eval = client.post("/api/evaluate/writing", json={
            "title": "Portree Harbours",
            "content": good_text,
            "category": "stories"
        })
        assert good_eval.status_code == 200
        eval_good = good_eval.json()
        print(f"  Good writing result: can_publish={eval_good['can_publish']}, level={eval_good['cefr_level']}, score={eval_good['score']}/100")
        assert eval_good["can_publish"] is True, "Well-developed writing must be eligible to publish"
        print(f"  Publish eligibility confirmed with CEFR {eval_good['cefr_level']}!")

        # 7. Reader Actions: AI Review Highlights & Finished Reading
        print("\n--- Test 7: Reader Actions ---")
        # 7a. AI Review Highlights
        hl_res = client.post("/api/evaluate/reading-highlights", json={
            "title": writing_item["title"],
            "content": writing_item["content"],
            "category": writing_item["category"]
        })
        assert hl_res.status_code == 200
        hl_data = hl_res.json()
        print(f"  AI Highlights generated: {len(hl_data['highlights'])} key highlights, {len(hl_data['learning_takeaways'])} takeaways")

        # 7b. Finished Reading
        finish_res = client.post("/api/reading/finish", json={
            "writing_id": sample_id,
            "writing_title": writing_item["title"],
            "category": writing_item["category"],
            "word_count": writing_item["word_count"]
        }, headers=auth_headers)
        assert finish_res.status_code == 200
        print(f"  Finished reading logged: \"{finish_res.json()['message']}\"")

        # Check Achievements
        achieve_res = client.get("/api/reading/achievements", headers=auth_headers)
        assert achieve_res.status_code == 200
        achieve_data = achieve_res.json()
        print(f"  Achievements: Today's Reads={achieve_data['today_count']}, Weekly Total={achieve_data['weekly_total']}, Streak={achieve_data['streak_days']} day(s)")
        assert achieve_data["today_count"] >= 1
        assert achieve_data["total_completed"] >= 1

        # 8. Vocabulary Vault
        print("\n--- Test 8: Vocabulary Vault ---")
        add_vocab = client.post("/api/vocabulary", json={
            "word": "invigorating",
            "definition": "Making one feel strong, healthy, and full of energy.",
            "example_sentence": "The fresh coastal air was invigorating.",
            "source_title": writing_item["title"]
        }, headers=auth_headers)
        assert add_vocab.status_code == 200
        vocab_item = add_vocab.json()
        print(f"  Vocabulary word added: '{vocab_item['word']}'")

        get_vocab = client.get("/api/vocabulary", headers=auth_headers)
        assert get_vocab.status_code == 200
        assert any(v["word"] == "invigorating" for v in get_vocab.json())
        print(f"  Vocabulary Vault confirmed ({len(get_vocab.json())} words saved).")

        # 9. Document Upload Dropzone Test
        print("\n--- Test 9: Document Upload Dropzone ---")
        mock_file_content = b"# A Study in Amber\n\nRain poured over the cobblestone streets as the detective examined the mysterious antique watch."
        upload_res = client.post(
            "/api/upload",
            files={"file": ("study_in_amber.md", io.BytesIO(mock_file_content), "text/markdown")}
        )
        assert upload_res.status_code == 200
        up_data = upload_res.json()
        print(f"  File uploaded and parsed: Title='{up_data['title']}', Words={up_data['word_count']}")
        assert "cobblestone" in up_data["content"]

        # Clean up Test 5 draft before Test 10
        client.delete(f"/api/writings/{draft_id}", headers=auth_headers)

        # 10. Write-Up Records, Weekly CEFR Improvement & <=1 Write-Up Reminder Test
        print("\n--- Test 10: Write-Up Records, Weekly Improvement & Reminder ---")
        # First clean any leftover drafts by this test user (if any) so we test from 0
        existing_recs = client.get("/api/writings/user/records", headers=auth_headers).json()["items"]
        for item in existing_recs:
            client.delete(f"/api/writings/{item['id']}", headers=auth_headers)

        # Case A: 0 write-ups -> reminder MUST trigger
        wk_zero = client.get("/api/writings/user/weekly-improvement", headers=auth_headers)
        assert wk_zero.status_code == 200
        wk0 = wk_zero.json()
        assert wk0["this_week_count"] == 0
        assert wk0["needs_reminder"] is True, "Reminder must trigger when user has 0 write-ups"
        print(f"  0 write-ups: count={wk0['this_week_count']}, needs_reminder={wk0['needs_reminder']} -> \"{wk0['reminder_title']}\"")

        # Case B: 1 write-up (A1) -> still NOT more than 1 -> reminder MUST STILL trigger
        w1 = client.post("/api/writings", json={
            "title": "My First Short Email",
            "category": "emails",
            "topic": "Greeting",
            "level": "A1",
            "status": "draft",
            "visibility": "private",
            "content": "Hello Maya, I am writing to confirm our meeting at ten tomorrow morning at the cafe.",
            "ai_evaluation": {"cefr_level": "A1", "score": 64, "can_publish": True}
        }, headers=auth_headers).json()

        recs1 = client.get("/api/writings/user/records", headers=auth_headers).json()
        assert recs1["total"] == 1
        wk_one = client.get("/api/writings/user/weekly-improvement", headers=auth_headers).json()
        assert wk_one["this_week_count"] == 1
        assert wk_one["needs_reminder"] is True, "Reminder must STILL trigger when user only has 1 write-up (not > 1)"
        print(f"  1 write-up: count={wk_one['this_week_count']}, CEFR={wk_one['current_cefr_level']}, needs_reminder={wk_one['needs_reminder']}")

        # Case C: 2nd write-up (B1) -> now > 1 -> reminder cleared & CEFR improvement tracked
        w2 = client.post("/api/writings", json={
            "title": "Reflections on Coastal Architecture",
            "category": "articles",
            "topic": "Architecture",
            "level": "B1",
            "status": "published",
            "visibility": "public",
            "content": good_text,
            "ai_evaluation": {"cefr_level": "B1", "score": 86, "can_publish": True}
        }, headers=auth_headers).json()

        recs2 = client.get("/api/writings/user/records", headers=auth_headers).json()
        assert recs2["total"] == 2
        wk_two = client.get("/api/writings/user/weekly-improvement", headers=auth_headers).json()
        assert wk_two["this_week_count"] == 2
        assert wk_two["needs_reminder"] is False, "Reminder must clear when user writes > 1 write-ups this week"
        assert wk_two["cefr_level_change"] >= 1, f"Expected positive CEFR growth A1->B1, got {wk_two['cefr_level_change']}"
        print(f"  2 write-ups: count={wk_two['this_week_count']}, needs_reminder={wk_two['needs_reminder']}, CEFR change=+{wk_two['cefr_level_change']} ({wk_two['previous_cefr_level']} -> {wk_two['current_cefr_level']})")

        # 11. Emails Showcase + Live AI Email Evaluation & Review Test
        print("\n--- Test 11: Emails & Live AI Verification ---")
        email_list = client.get("/api/writings?category=emails").json()
        assert email_list["total"] == 8, f"Expected 8 emails, got {email_list['total']}"
        sample_email = email_list["items"][0]
        email_hl = client.post("/api/evaluate/reading-highlights", json={
            "title": sample_email["title"],
            "content": sample_email["content"],
            "category": "emails"
        })
        assert email_hl.status_code == 200
        hl_json = email_hl.json()
        assert hl_json.get("cefr_level") in {"Pre-A1", "A1", "A2", "B1", "B2", "C1", "C2"}, f"Missing CEFR level in AI email review: {hl_json}"
        print(f"  Email AI Review CEFR: {hl_json['cefr_level']} | Highlights: {len(hl_json.get('highlights', []))}")

        custom_email = (
            "Dear Hiring Committee,\n\n"
            "Thank you for taking the time to discuss the Junior Content Editor role with me yesterday afternoon. "
            "I thoroughly enjoyed learning about your upcoming digital literacy initiatives and how the editorial team collaborates.\n\n"
            "Please find my writing samples attached. I remain enthusiastic about contributing clear, empathetic prose to your readers.\n\n"
            "Warm regards,\nJordan Lee"
        )
        eval_email_res = client.post("/api/evaluate/writing", json={
            "title": "Follow-Up After Editorial Interview",
            "content": custom_email,
            "category": "emails"
        })
        assert eval_email_res.status_code == 200
        eval_email_json = eval_email_res.json()
        assert eval_email_json["can_publish"] is True, f"Valid email should pass A1 gate: {eval_email_json}"
        print(f"  Email Writing Studio AI Check: CEFR={eval_email_json['cefr_level']}, Score={eval_email_json['score']}/100, Publishable={eval_email_json['can_publish']}")

        # Clean up Test 10 drafts
        del1 = client.delete(f"/api/writings/{w1['id']}", headers=auth_headers)
        del2 = client.delete(f"/api/writings/{w2['id']}", headers=auth_headers)
        assert del1.status_code == 200 and del2.status_code == 200
        print("  Test drafts cleaned up successfully.")

        # 12. AI Drawbacks + Saved Vocabularies Layout APIs + Next Write-Up Vocabulary Transfer Review
        print("\n--- Test 12: AI Drawbacks, Word Bank & Saved Vocab Transfer Review ---")
        # Verify Reader AI Review includes drawbacks
        assert isinstance(hl_json.get("drawbacks"), list) and len(hl_json["drawbacks"]) >= 1, (
            f"Reader AI Review missing drawbacks: {hl_json}"
        )
        print(f"  Reader AI Review drawbacks verified: {len(hl_json['drawbacks'])} item(s)")

        # Save two vocabularies from reading
        v1_res = client.post("/api/vocabulary", json={
            "word": "ephemeral",
            "definition": "Lasting for a very short time.",
            "example_sentence": "The ephemeral glow of dusk faded across the quiet harbor.",
            "synonyms": ["fleeting", "transient"],
            "source_title": "The Floating Lanterns",
        }, headers=auth_headers)
        v2_res = client.post("/api/vocabulary", json={
            "word": "resilience",
            "definition": "The capacity to recover quickly from difficulties.",
            "example_sentence": "Her quiet resilience carried the village through winter.",
            "synonyms": ["fortitude", "tenacity"],
            "source_title": "The Silent Garden",
        }, headers=auth_headers)
        assert v1_res.status_code == 200 and v2_res.status_code == 200
        v1 = v1_res.json()
        v2 = v2_res.json()

        # Toggle mastery state on v1
        mastery_res = client.patch(f"/api/vocabulary/{v1['id']}/mastery", json={"mastery": "mastered"}, headers=auth_headers)
        assert mastery_res.status_code == 200
        assert mastery_res.json()["mastery"] == "mastered"

        # Save a temporary draft using 'ephemeral' so GET /api/vocabulary/usage verifies cross-reference
        vocab_draft_res = client.post("/api/writings", json={
            "title": "Harbor Dusk",
            "content": (
                "Along the wooden pier, every lantern held an ephemeral shimmer over dark water. "
                "We walked slowly past anchored boats, listening to distant bells and watching patient fishermen mend their nets before nightfall."
            ),
            "category": "stories",
            "topic": "General",
            "status": "draft",
            "visibility": "private",
        }, headers=auth_headers)
        assert vocab_draft_res.status_code == 200
        vocab_draft = vocab_draft_res.json()

        usage_res = client.get("/api/vocabulary/usage", headers=auth_headers)
        assert usage_res.status_code == 200
        usage_json = usage_res.json()
        ephemeral_hits = usage_json["usage"].get("ephemeral", [])
        assert any(hit["id"] == vocab_draft["id"] for hit in ephemeral_hits), (
            f"Expected /api/vocabulary/usage to detect 'ephemeral' in Harbor Dusk: {usage_json}"
        )

        # Evaluate next write-up with auth_headers -> must include drawbacks + saved_vocabularies_used from DB
        eval_vocab_res = client.post("/api/evaluate/writing", json={
            "title": "Harbor Dusk",
            "content": vocab_draft["content"],
            "category": "stories",
        }, headers=auth_headers)
        assert eval_vocab_res.status_code == 200
        ev_json = eval_vocab_res.json()
        assert isinstance(ev_json.get("drawbacks"), list) and len(ev_json["drawbacks"]) >= 1, (
            f"Writing AI Evaluation missing drawbacks: {ev_json}"
        )
        used_words = {item["word"].lower(): item for item in ev_json.get("saved_vocabularies_used", [])}
        assert "ephemeral" in used_words, (
            f"Expected saved vocabulary 'ephemeral' in saved_vocabularies_used: {ev_json}"
        )
        assert used_words["ephemeral"].get("source_title") == "The Floating Lanterns", used_words["ephemeral"]
        assert ev_json.get("saved_vocabularies_summary"), "Missing saved_vocabularies_summary"
        print(
            f"  AI Drawbacks ({len(ev_json['drawbacks'])}) & Vocab Transfer Verified: "
            f"used={list(used_words.keys())}, suggested={[s['word'] for s in ev_json.get('saved_vocabularies_suggested', [])]}"
        )

        # Clean up Test 12 draft and vocab entries
        assert client.delete(f"/api/writings/{vocab_draft['id']}", headers=auth_headers).status_code == 200
        assert client.delete(f"/api/vocabulary/{v1['id']}", headers=auth_headers).status_code == 200
        assert client.delete(f"/api/vocabulary/{v2['id']}", headers=auth_headers).status_code == 200
        print("  Test 12 vocabularies and draft cleaned up successfully.")

        # 13. Library Search, CEFR Filter, Empty Matches & Reset Verification
        print("\n--- Test 13: Library Search, Empty Filter State & Reset ---")
        full_articles = client.get("/api/writings?category=articles").json()
        assert full_articles["total"] >= 8
        sample_title = full_articles["items"][0]["title"]
        search_keyword = sample_title.split()[0]

        matched_res = client.get(f"/api/writings?category=articles&search={search_keyword}")
        assert matched_res.status_code == 200
        matched_json = matched_res.json()
        assert matched_json["total"] >= 1 and any(item["title"] == sample_title for item in matched_json["items"])

        empty_res = client.get("/api/writings?category=articles&search=__no_such_library_match_999__")
        assert empty_res.status_code == 200
        empty_json = empty_res.json()
        assert empty_json["total"] == 0 and empty_json["items"] == [], f"Expected empty result set, got: {empty_json}"

        reset_res = client.get("/api/writings?category=articles").json()
        assert reset_res["total"] == full_articles["total"]
        missing_res = client.get("/api/writings/story-001")
        assert missing_res.status_code == 404, f"Expected clean 404 for non-ObjectId seed ID, got {missing_res.status_code}"
        print(
            f"  Library search/filter verified: match={matched_json['total']}, empty={empty_json['total']}, reset={reset_res['total']}, non-ObjectId status=404"
        )

        # 14. Conversation Practice Library, Filtering, AI Consulted Review & Dialogue-Grounded Vocabulary
        print("\n--- Test 14: Conversation Practice Room & AI Consulted Review ---")
        conv_res = client.get("/api/conversations")
        assert conv_res.status_code == 200
        conv_data = conv_res.json()
        assert conv_data["total"] >= 1, f"Expected at least 1 conversation, got {conv_data['total']}"

        # Verify homepage dynamic summary reflects live counts across all 4 rooms + conversations
        summary_res = client.get("/api/writings/meta/summary")
        assert summary_res.status_code == 200
        summary = summary_res.json()
        assert summary["conversations_total"] == conv_data["total"]
        assert summary["library_total"] == summary["writings_total"] + summary["conversations_total"]

        # Verify search + CEFR filter + zero-match empty state + reset + detail + 404
        c1_convs = client.get("/api/conversations?level=C1").json()
        assert c1_convs["total"] >= 1 and all(c["level"] == "C1" for c in c1_convs["items"])
        topic_match = client.get("/api/conversations?search=Neptune").json()
        assert topic_match["total"] >= 1
        no_match = client.get("/api/conversations?search=__no_conversation_match_999__").json()
        assert no_match["total"] == 0 and no_match["items"] == []

        conv_detail = client.get("/api/conversations/conv-neptune-01")
        assert conv_detail.status_code == 200
        c1 = conv_detail.json()
        assert c1["main_topic"] and len(c1["speakers"]) >= 2 and len(c1["turns"]) >= 100
        assert c1.get("audio_url") == "/audio/neptune-deep-dive.m4a"
        assert c1["turns"][0]["start_seconds"] == 0 and c1["turns"][0]["end_seconds"] > 0
        audio_res = client.get(c1["audio_url"], headers={"Range": "bytes=0-1023"})
        assert audio_res.status_code in (200, 206), f"Expected audio bytes, got {audio_res.status_code}"
        assert client.get("/api/conversations/conv-does-not-exist").status_code == 404

        # Verify dialogue vocabulary filter strips fabricated terms & preserves verbatim dialogue terms
        from backend.app.services.ai_service import (
            filter_dialogue_vocabularies,
        )
        dialogue_body = " ".join(t["text"] for t in c1["turns"])
        filtered_vocab = filter_dialogue_vocabularies(
            [
                {"term": "optical illusion", "meaning_in_context": "A visual appearance caused by methane filtering red light", "cefr_level": "B2"},
                {"term": "hallucinatedwordxyz", "meaning_in_context": "Invented term absent from script", "cefr_level": "C1"},
            ],
            dialogue_body,
        )
        assert [v["term"] for v in filtered_vocab] == ["optical illusion"], f"Unexpected vocab filtering: {filtered_vocab}"

        # Verify mocked Gemini AI Consulted Review path enforces schema, CEFR disclaimer, and grounded vocab
        from types import SimpleNamespace
        from unittest.mock import AsyncMock, patch
        import json as _json
        import backend.app.services.ai_service as ai_mod

        fake_gemini_payload = {
            "cefr_review": {
                "estimated_level": "C1",
                "confidence": "high",
                "explanation": "Uses advanced scientific terminology, counterfactual conditionals, and rapid idiomatic turn-taking.",
                "disclaimer": "Educational estimate only; not an official certificate.",
            },
            "pros": [
                "The Host bridges vivid imagery smoothly back to scientific explanation.",
                "Short affirmative interjections keep a 19-minute technical topic brisk and conversational.",
            ],
            "cons": [
                "No significant issues; a brief mid-episode recap could help listeners consolidate key terms."
            ],
            "good_vocabularies": [
                {"term": "retrograde orbit", "meaning_in_context": "Orbiting in the opposite direction of the host planet's spin", "cefr_level": "C1", "example_turn": c1["turns"][108]["text"]},
                {"term": "nonexistent_fabricated_phrase", "meaning_in_context": "Should be stripped server-side", "cefr_level": "B2"},
            ],
            "vocabulary_note": "",
        }
        fake_model = SimpleNamespace(
            generate_content_async=AsyncMock(
                return_value=SimpleNamespace(text=_json.dumps(fake_gemini_payload))
            )
        )
        with patch.object(ai_mod.settings, "GEMINI_API_KEY", "test_mock_key"), patch.object(
            ai_mod.genai, "GenerativeModel", return_value=fake_model
        ):
            mocked_review = client.post(
                "/api/evaluate/conversation-review",
                json={
                    "conversation_id": c1["id"],
                    "title": c1["title"],
                    "main_topic": c1["main_topic"],
                    "speakers": c1["speakers"],
                    "turns": [{"speaker": t["speaker"], "text": t["text"]} for t in c1["turns"][:120]],
                },
            )
        assert mocked_review.status_code == 200, mocked_review.text
        rev_json = mocked_review.json()
        assert list(rev_json.keys())[:4] == ["cefr_review", "pros", "cons", "good_vocabularies"]
        assert "not an official" in rev_json["cefr_review"]["disclaimer"].lower()
        assert [v["term"] for v in rev_json["good_vocabularies"]] == ["retrograde orbit"]

        # Verify unconfigured AI key fails explicitly with HTTP 503 instead of faking a live AI review
        with patch.object(ai_mod.settings, "GEMINI_API_KEY", ""):
            unavail_review = client.post(
                "/api/evaluate/conversation-review",
                json={
                    "conversation_id": c1["id"],
                    "title": c1["title"],
                    "main_topic": c1["main_topic"],
                    "speakers": c1["speakers"],
                    "turns": [{"speaker": t["speaker"], "text": t["text"]} for t in c1["turns"][:12]],
                },
            )
        assert unavail_review.status_code == 503
        assert "test_mock_key" not in unavail_review.text

        # Verify manual Word Bank save from conversation vocabulary does not duplicate
        save1 = client.post("/api/vocabulary", json={
            "word": "retrograde orbit",
            "definition": "Orbiting opposite to the host planet's spin",
            "source_title": c1["title"],
        }, headers=auth_headers)
        save2 = client.post("/api/vocabulary", json={
            "word": "retrograde orbit",
            "definition": "Orbiting opposite to the host planet's spin",
            "source_title": c1["title"],
        }, headers=auth_headers)
        assert save1.status_code == 200 and save2.status_code == 200
        assert save1.json()["id"] == save2.json()["id"], "Duplicate Word Bank entries should not be created"
        assert client.delete(f"/api/vocabulary/{save1.json()['id']}", headers=auth_headers).status_code == 200

        print(
            f"  Conversation Practice verified: count={conv_data['total']}, summary_total={summary['library_total']}, "
            "audio streaming/range OK, filters/empty/404 OK, dialogue vocab filtering & 503 AI failure handling verified."
        )

    print("\n" + "=" * 60)
    print("ALL TESTS PASSED WITH 100% SUCCESS!")
    print("=" * 60)

if __name__ == "__main__":
    run_tests()
