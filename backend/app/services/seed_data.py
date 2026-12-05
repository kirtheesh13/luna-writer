from datetime import datetime, timedelta

def get_sample_writings():
    base_time = datetime.utcnow()
    
    return [
        # ================= STORIES =================
        {
            "id": "story-001",
            "title": "The Forgotten Camera at St. Ives",
            "category": "stories",
            "topic": "Mystery & Travel",
            "level": "B1",
            "status": "published",
            "visibility": "public",
            "author_name": "Oliver Finch",
            "description": "During a weekend holiday in a quiet seaside town, Leo discovers an old film camera left on a cafe table.",
            "tags": ["Travel", "Mystery", "Friendship", "Seaside"],
            "word_count": 348,
            "reading_time_minutes": 2,
            "is_sample": True,
            "created_at": base_time - timedelta(days=12),
            "updated_at": base_time - timedelta(days=12),
            "content": """Last summer, Leo decided to take a short holiday by himself. He chose St. Ives, a small coastal town famous for its bright beaches and artists' studios. The weather was unusually warm, and the sea breeze smelled of salt and fresh pastries from the bakeries along the harbour.

On Saturday afternoon, Leo sat outside a busy café overlooking the bay. While he was drinking his tea, he noticed a leather bag underneath the wooden bench opposite him. Inside was an old mechanical camera, heavy and scratched, but clearly well-loved. There was no name tag or phone number, only a small silver badge engraved with the year 1984.

Leo asked the café waiter if anyone had asked for a lost bag, but the waiter shook his head. "People come and go all day," he said with a friendly shrug. Leo felt that he could not just leave it there. He decided to visit the local photo shop near the harbour clock tower. 

The shop owner, an elderly woman named Martha, looked carefully at the serial number. Her eyes widened with surprise. "This belongs to Arthur Davies," she whispered. "He was taking photos of the regatta this morning. He lives just two streets away!"

Ten minutes later, Leo knocked on Arthur's green front door. When the retired sailor opened it and saw his camera, his face lit up with genuine joy. He explained that the camera had belonged to his late wife, and he had carried it to every harbour in Europe. Arthur invited Leo inside for biscuits and told him fascinating stories about sailing across the Atlantic. What began as an ordinary afternoon turned into a friendship Leo would never forget."""
        },
        {
            "id": "story-002",
            "title": "A Rainy Afternoon in the Old Bookstore",
            "category": "stories",
            "topic": "Slice of Life",
            "level": "B1",
            "status": "published",
            "visibility": "public",
            "author_name": "Elena Rostova",
            "description": "A sudden thunderstorm forces Clara to take shelter in an antiquarian bookstore with unexpected treasures.",
            "tags": ["Books", "Rainy Day", "Cozy", "Discoveries"],
            "word_count": 294,
            "reading_time_minutes": 2,
            "is_sample": True,
            "created_at": base_time - timedelta(days=8),
            "updated_at": base_time - timedelta(days=8),
            "content": """The rain started without warning. Clara was walking through the city centre when dark clouds suddenly covered the sun, and heavy drops began splashing against the shop windows. Because she had forgotten her umbrella at home, she hurried into the nearest open doorway.

The sign above the door read 'Pendleton’s Paper & Ink'. Inside, the noise of traffic immediately disappeared, replaced by the comforting smell of old paper and polished wood. Tall wooden shelves stretched from the floor to the high ceiling, crowded with thousands of second-hand books.

Clara wandered down a narrow corridor between history and poetry. In the corner, next to an antique armchair, sat a large orange cat who opened one green eye, purred quietly, and went back to sleep. Behind the desk, an elderly gentleman with round glasses smiled warmly. "Take your time," he said. "The rain will probably last another hour."

Clara ran her fingers along the book spines until one caught her eye: an illustrated guide to botanical gardens from 1950. As she turned the pages, a dried pressed violet fell out from between the chapters. On the back of the page, someone had written in neat handwriting: 'Remember our picnic under the oak tree, June 1958.'

Holding that small piece of someone else's memory made Clara feel connected to the past. She purchased the book for just four pounds. When she finally stepped outside into the fresh, rain-washed air, the streets were sparkling under the afternoon sun, and she felt completely refreshed."""
        },
        {
            "id": "story-003",
            "title": "The Bicycle Journey Across Green Valley",
            "category": "stories",
            "topic": "Adventure",
            "level": "A2",
            "status": "published",
            "visibility": "public",
            "author_name": "Samir Khan",
            "description": "Two best friends embark on a 20-kilometre bike ride to see the famous ancient windmill before sunset.",
            "tags": ["Cycling", "Nature", "Friendship", "Weekend"],
            "word_count": 224,
            "reading_time_minutes": 1,
            "is_sample": True,
            "created_at": base_time - timedelta(days=4),
            "updated_at": base_time - timedelta(days=4),
            "content": """On Sunday morning, Mark and his friend Toby decided to go on a bicycle adventure. The weather was sunny and warm. They packed two water bottles, sandwiches, and an apple in their backpacks. Their goal was to reach the old wooden windmill at the top of Green Valley before sunset.

The path followed a sparkling river for the first five kilometres. Birds were singing in the tall trees, and sheep were eating grass in the green fields. Mark felt happy because he had repaired his bicycle tires the day before, so the ride was very smooth.

However, after two hours, the road became steeper. Toby stopped and drank some water. "My legs are getting tired," he said with a laugh. "Can we rest for ten minutes?" Mark agreed, and they sat under a big chestnut tree to eat their cheese sandwiches.

When they reached the hill at four o'clock, the view was wonderful. The sun was golden, and they could see their whole village in the distance. The old windmill stood tall and proud against the blue sky. Toby took a nice photo of both of them. They rode back home downhill with the wind in their faces, feeling proud of their achievement."""
        },
        {
            "id": "story-004",
            "title": "The Clockmaker's Secret Diary",
            "category": "stories",
            "topic": "Historical Fiction",
            "level": "B2",
            "status": "published",
            "visibility": "public",
            "author_name": "Beatrice Campbell",
            "description": "An apprentice restorer discovers a coded journal hidden inside an eighteenth-century grandfather clock.",
            "tags": ["History", "Crafts", "Mystery", "Art"],
            "word_count": 412,
            "reading_time_minutes": 3,
            "is_sample": True,
            "created_at": base_time - timedelta(days=2),
            "updated_at": base_time - timedelta(days=2),
            "content": """As an apprentice at the Museum of Horology, Hannah spent countless hours examining delicate brass gears and pendulums. Her mentor, Master Higgins, frequently reminded her that clocks were not merely instruments for measuring time; they were mechanical reflections of human ingenuity.

One morning in November, an eighteenth-century longcase clock arrived from an estate in Yorkshire. The mahogany exterior was damaged by dampness, but the internal movement remained surprisingly intact. While carefully disassembling the weight chambers, Hannah noticed a small wooden panel that seemed slightly thicker than usual. When she pressed the brass corner ornament, the panel clicked open, revealing a hidden compartment.

Inside lay a notebook bound in worn green cloth. The pages were filled with intricate sketches of astronomical clocks, accompanied by notes written in a mixture of English and Latin. Hannah realized that the author was not just documenting pendulum lengths; he was recording observations of comet movements that had never been published.

Over the following weeks, Hannah collaborated with university researchers to transcribe the diary. The findings demonstrated that the provincial craftsman had independently calculated planetary orbits decades before more famous scholars. For Hannah, this discovery was a powerful reminder that history often conceals its most brilliant contributors in quiet corners."""
        },

        # ================= LETTERS =================
        {
            "id": "letter-001",
            "title": "Letter of Complaint Regarding Noise and Recycling",
            "category": "letters",
            "topic": "Formal Complaint",
            "level": "B1",
            "status": "published",
            "visibility": "public",
            "author_name": "David Miller",
            "description": "A polite but firm formal letter to the local municipal council regarding irregular rubbish collection.",
            "tags": ["Formal", "Community", "Complaint", "Environment"],
            "word_count": 268,
            "reading_time_minutes": 2,
            "is_sample": True,
            "created_at": base_time - timedelta(days=15),
            "updated_at": base_time - timedelta(days=15),
            "content": """Dear Members of the Town Council,

I am writing to express my concern regarding the recent changes to the recycling collection schedule in the Oakwood residential area. Over the past four weeks, bins have been emptied irregularly, leading to significant inconvenience for local residents.

According to the official calendar published on your website, paper and plastic collections should take place every Tuesday morning. However, during the last two weeks, collection trucks did not arrive until Friday afternoon. Because our bins were already full, several bags had to be left on the pavement. Unfortunately, foxes tore open some bags during the night, scattering plastic packaging across our street.

In addition, the collection team now operates at 5:30 a.m., which causes a great deal of noise and disturbs families with young children who are still sleeping. While we fully support recycling and appreciate the hard work of council employees, we believe that the current timetable is unsuitable for a quiet neighbourhood.

I would be grateful if you could investigate this situation and inform residents whether the timetable can be adjusted to regular morning hours. Furthermore, providing larger bins could prevent waste from overflowing onto the pavement.

Thank you for your time and attention to this matter. I look forward to receiving your prompt reply.

Yours sincerely,  
David Miller  
Representative of the Oakwood Residents Association"""
        },
        {
            "id": "letter-002",
            "title": "Letter of Gratitude to a Former English Teacher",
            "category": "letters",
            "topic": "Personal Reflection",
            "level": "B1",
            "status": "published",
            "visibility": "public",
            "author_name": "Maria Santos",
            "description": "A heartfelt semi-formal letter thanking a teacher whose encouragement inspired a university degree.",
            "tags": ["Gratitude", "Education", "Inspiration", "Life Journey"],
            "word_count": 272,
            "reading_time_minutes": 2,
            "is_sample": True,
            "created_at": base_time - timedelta(days=10),
            "updated_at": base_time - timedelta(days=10),
            "content": """Dear Mrs Harrison,

I hope this letter finds you well. I am writing to share some exciting news and to thank you for the tremendous impact you had on my life during my years at Highfield Secondary School.

Last week, I officially graduated from university with a degree in International Relations and Modern Languages. As I walked onto the stage to receive my diploma, I thought about our English classes five years ago. At that time, I was extremely shy and lacked confidence when speaking English in front of others. I still remember the afternoon when you encouraged me to enter the school essay competition. You told me that having a unique voice was far more important than making occasional grammar mistakes.

Your patience, creative lessons, and belief in my abilities changed the way I thought about learning. Because of your guidance, I decided to study abroad for a semester in Bristol, which was one of the most rewarding experiences of my life.

I am starting a position next month at an educational charity that supports young refugees with language learning. I hope to inspire my students with the same kindness and enthusiasm that you demonstrated every single day in your classroom.

Thank you once again for being such an extraordinary teacher.

Warmest regards,  
Maria Santos"""
        },
        {
            "id": "letter-003",
            "title": "Inquiry Letter for a Language Immersion Course",
            "category": "letters",
            "topic": "Formal Inquiry",
            "level": "B1",
            "status": "published",
            "visibility": "public",
            "author_name": "Kenji Takahashi",
            "description": "A formal inquiry regarding accommodation, placement tests, and fees for a four-week English course.",
            "tags": ["Inquiry", "Study Abroad", "Language", "Formal"],
            "word_count": 238,
            "reading_time_minutes": 2,
            "is_sample": True,
            "created_at": base_time - timedelta(days=6),
            "updated_at": base_time - timedelta(days=6),
            "content": """Dear Admissions Director,

I am writing to inquire about the Intensive B1-B2 English Course advertised in your summer programme brochure. I am planning to visit the UK for four weeks in July to improve my spoken English and prepare for the Cambridge B2 First examination.

Could you please provide additional details regarding the following points?

1. Placement Test: Does the school conduct an online assessment before arrival, or is the test administered on the first morning of the course?
2. Class Sizes: What is the maximum number of students per class during the summer term?
3. Accommodation Options: Could you send information about host families located within walking distance of the campus? I would prefer a single room with half-board meals included.
4. Social Activities: Are weekend cultural excursions to Oxford and London included in the tuition fee, or are they charged separately?

I have attached my current educational certificates for your reference. If there are any early registration discounts available, please let me know before the deadline.

Thank you very much for your assistance. I look forward to hearing from you soon.

Yours faithfully,  
Kenji Takahashi"""
        },

        # ================= ARTICLES =================
        {
            "id": "article-001",
            "title": "Why Learning to Cook is the Best Habit for Students",
            "category": "articles",
            "topic": "Lifestyle & Health",
            "level": "B1",
            "status": "published",
            "visibility": "public",
            "author_name": "Chloe Bennett",
            "description": "How basic cooking skills can save money, boost energy, and bring friends together at university.",
            "tags": ["Food", "Healthy Living", "Student Life", "Money"],
            "word_count": 362,
            "reading_time_minutes": 2,
            "is_sample": True,
            "created_at": base_time - timedelta(days=14),
            "updated_at": base_time - timedelta(days=14),
            "content": """When young people move away from home for university or their first job, they face many new responsibilities. Between attending lectures, doing homework, and managing a tight budget, preparing healthy meals is often the first thing they neglect. Many rely on frozen pizzas or expensive takeaway food. However, learning to cook simple meals is one of the most rewarding habits you can develop.

First and foremost, cooking at home saves an astonishing amount of money. A single takeaway meal often costs as much as three days of fresh groceries from the supermarket. Basic ingredients such as pasta, eggs, rice, seasonal vegetables, and canned beans are inexpensive and easy to store. With a few herbs and spices, you can turn these simple ingredients into delicious, nutritious dinners without spending a fortune.

Secondly, home-cooked food is much healthier than restaurant meals. Fast food often contains excessive amounts of salt, sugar, and saturated fat. When you prepare your own dishes, you know exactly what is on your plate. Eating balanced meals gives you steady energy throughout the day, which helps you concentrate better during study sessions and exam periods.

Finally, cooking is a wonderful social activity. Inviting flatmates or classmates over to prepare a curry or homemade tacos is far more memorable than sitting in a crowded café. It builds teamwork and provides a relaxing break from computer screens.

You do not need to become a master chef overnight. Start by learning three straightforward recipes—such as vegetable stir-fry, tomato pasta, and vegetable soup. Once you master those, you will realize that cooking is not a chore, but an enjoyable creative hobby."""
        },
        {
            "id": "article-002",
            "title": "Cycling vs Public Transport: Which is Better for Your Town?",
            "category": "articles",
            "topic": "Environment & City Life",
            "level": "B1",
            "status": "published",
            "visibility": "public",
            "author_name": "Marcus Aurel",
            "description": "An analysis of urban mobility comparing bicycles with buses and metro systems for daily commutes.",
            "tags": ["Environment", "Cities", "Transport", "Green Living"],
            "word_count": 384,
            "reading_time_minutes": 2,
            "is_sample": True,
            "created_at": base_time - timedelta(days=7),
            "updated_at": base_time - timedelta(days=7),
            "content": """As cities grow increasingly crowded, municipal leaders around the world are asking the same question: how can we encourage citizens to leave their private cars at home? The two most popular green alternatives are cycling and public transport. While both options reduce air pollution, each has unique advantages and challenges.

Cycling has become extremely popular over the last five years, especially in European capitals. The primary benefit of riding a bicycle is independence. Cyclists never have to wait at bus stops or worry about delayed trains. Furthermore, cycling provides daily cardiovascular exercise, helping commuters stay fit and reduce stress before arriving at work. It is also practically free after the initial purchase of the bicycle and safety equipment.

On the other hand, public transport remains essential for longer journeys and inclement weather. Not everyone is able to cycle ten kilometres in heavy rain or freezing winter temperatures. Buses, trams, and underground trains allow elderly citizens, families with strollers, and people with disabilities to travel comfortably across entire metropolitan regions. Moreover, riding a bus allows passengers to read books, listen to podcasts, or catch up on emails while someone else does the driving.

However, both systems require modern infrastructure to succeed. Cyclists need safe, separated bike lanes so they do not have to compete with large delivery lorries. Meanwhile, public transport must be frequent, punctual, and reasonably priced; otherwise, commuters will return to their private vehicles.

In conclusion, the most livable towns do not choose between cycling and public transport. Instead, they combine both. When train stations provide secure bike parking and allow bicycles on board during quiet hours, residents enjoy the best of both worlds."""
        },
        {
            "id": "article-003",
            "title": "How Podcasts Can Supercharge Your Language Learning",
            "category": "articles",
            "topic": "Education & Technology",
            "level": "B1",
            "status": "published",
            "visibility": "public",
            "author_name": "Amina Touré",
            "description": "Practical strategies for using audio podcasts to enhance listening comprehension and everyday vocabulary.",
            "tags": ["Podcasts", "Language Tips", "Technology", "Learning"],
            "word_count": 326,
            "reading_time_minutes": 2,
            "is_sample": True,
            "created_at": base_time - timedelta(days=3),
            "updated_at": base_time - timedelta(days=3),
            "content": """Listening is often the most challenging skill for intermediate English learners. Native speakers speak quickly, connect words together, and use slang expressions that you rarely find in standard grammar textbooks. Fortunately, the explosion of free podcasts has made natural listening practice more accessible than ever before.

Why are podcasts so effective for language learners? First, they fit seamlessly into your everyday routine. You do not need to sit at a desk with a notebook. You can listen while washing the dishes, walking the dog, or commuting on the train. By replacing empty moments with English audio, you can easily practice for thirty minutes every day without disrupting your schedule.

Second, podcasts cover every topic imaginable. Whether you are interested in space exploration, cinema, psychology, or football, you can find hundreds of shows discussing your favourite subject. When you genuinely care about the topic, your brain stays focused, and you acquire new vocabulary naturally rather than through boring memorization.

To get the most out of your listening sessions, here are three simple tips:

1. **Slow down the speed:** Most podcast apps allow you to adjust playback speed to 0.8x or 0.9x if the speakers talk too fast.
2. **Listen twice:** Listen once without reading to test your general comprehension, then listen a second time while reading the transcript.
3. **Repeat aloud:** Pause the episode after an interesting sentence and repeat it, imitating the speaker's rhythm and pronunciation.

Consistent practice will soon make English conversations feel natural and effortless."""
        },

        # ================= EMAILS =================
        {
            "id": "email-001",
            "title": "Catching Up and Planning Our Weekend Trip",
            "category": "emails",
            "topic": "Informal Friendship",
            "level": "B1",
            "status": "published",
            "visibility": "public",
            "author_name": "Sophie Turner",
            "description": "A warm, informal email to an old friend proposing dates, hiking routes, and accommodation in the Lake District.",
            "tags": ["Informal", "Travel", "Friends", "Weekend"],
            "word_count": 218,
            "reading_time_minutes": 1,
            "is_sample": True,
            "created_at": base_time - timedelta(days=9),
            "updated_at": base_time - timedelta(days=9),
            "content": """Hi Jessica,

How are things going with your new job? I hope you are settling in well and that your colleagues are friendly!

It feels like ages since we last met for coffee. I am writing because I was thinking about our plan to visit the Lake District for a hiking weekend. Are you still interested? 

I checked the train timetable, and we could leave on Friday afternoon, May 14th, right after work. I found a lovely little bed-and-breakfast near Keswick that has great reviews and includes a full English breakfast. It is only a ten-minute walk from the lake, and they even lend walking poles and maps to guests.

On Saturday, we could do the hike around Derwentwater, which is about sixteen kilometres and relatively flat. Afterwards, we can have dinner at that traditional pub you recommended last year. If the weather is nice on Sunday, we could rent a rowing boat before heading back to London.

Let me know if that weekend works for your schedule. If not, the following weekend (May 21st-23rd) is also completely fine with me.

Can’t wait to catch up properly!

Lots of love,  
Sophie"""
        },
        {
            "id": "email-002",
            "title": "Apology and Rescheduling of the Project Review Meeting",
            "category": "emails",
            "topic": "Semi-formal Work",
            "level": "B1",
            "status": "published",
            "visibility": "public",
            "author_name": "Liam Davies",
            "description": "A polite business email apologizing for an urgent conflict and proposing two alternative meeting slots.",
            "tags": ["Workplace", "Polite", "Scheduling", "Professional"],
            "word_count": 178,
            "reading_time_minutes": 1,
            "is_sample": True,
            "created_at": base_time - timedelta(days=5),
            "updated_at": base_time - timedelta(days=5),
            "content": """Dear Alex,

I hope you are having a productive week.

I am writing to apologize, but I will unfortunately need to reschedule our project review meeting originally scheduled for tomorrow, Thursday at 2:00 p.m. An urgent client presentation has been called by senior management for the exact same time slot, and my attendance is mandatory.

I am very sorry for any inconvenience this late change may cause to your schedule. Our discussion regarding the website relaunch is very important to me, and I would like to meet as soon as possible.

Would either of the following times suit you?

- Friday, November 14th at 10:30 a.m.
- Monday, November 17th at 2:00 p.m.

If neither of these options is convenient, please suggest a time that works better for you, and I will do my best to accommodate it.

Thank you very much for your understanding.

Best regards,  
Liam Davies  
Digital Communications Lead"""
        },
        {
            "id": "email-003",
            "title": "Invitation to the Annual Summer Street Barbecue",
            "category": "emails",
            "topic": "Community & Social",
            "level": "B1",
            "status": "published",
            "visibility": "public",
            "author_name": "Claremont Residents Team",
            "description": "A friendly community email inviting neighbourhood families to a potluck barbecue with activities.",
            "tags": ["Community", "Social", "Invitation", "Neighbours"],
            "word_count": 214,
            "reading_time_minutes": 1,
            "is_sample": True,
            "created_at": base_time - timedelta(days=1),
            "updated_at": base_time - timedelta(days=1),
            "content": """Dear Neighbours,

Summer is finally here, and it is time for our annual Claremont Crescent Street Barbecue! 

The event will take place on Saturday, June 26th from 1:00 p.m. to 6:00 p.m. in the communal garden behind building number 12. As in previous years, the street association will provide the barbecue grills, charcoal, paper plates, and soft drinks. 

To make the afternoon enjoyable for everyone, we kindly ask each household to bring a dish to share:

- Even-numbered flats: Please bring a salad, appetizers, or side dish (e.g. potato salad, garlic bread, chips and dips).
- Odd-numbered flats: Please bring a dessert or fresh fruit (e.g. brownies, cupcakes, sliced watermelon).

We will also have face-painting and fun outdoor games for children, as well as a friendly trivia quiz for adults at 3:30 p.m. Feel free to bring your own camping chairs or picnic blankets.

In order to help us estimate quantities for drinks and burgers, please reply to this email by Wednesday, June 23rd with the number of people attending from your home.

We look forward to seeing both familiar faces and welcoming new residents!

Warm wishes,  
The Claremont Street Social Committee"""
        },

        # ================= A1, C1 & C2 EXPANSIONS =================
        {
            "id": "story-005",
            "title": "A Morning in the Green Park",
            "category": "stories",
            "topic": "Daily Life",
            "level": "A1",
            "status": "published",
            "visibility": "public",
            "author_name": "Anna Green",
            "description": "A very simple story about a girl and her friendly brown dog walking in the sun.",
            "tags": ["Nature", "Pets", "Morning", "Simple"],
            "word_count": 112,
            "reading_time_minutes": 1,
            "is_sample": True,
            "created_at": base_time - timedelta(days=1),
            "updated_at": base_time - timedelta(days=1),
            "content": """My name is Anna. Today is Saturday. The sun is in the sky, and it is a warm morning.

I walk to the green park with my dog, Bruno. Bruno is a big brown dog with happy eyes. He runs on the green grass. I throw a small red ball, and Bruno catches it. Many children are in the park. They laugh and ride small bikes.

At ten o'clock, we sit under a tall tree. I drink cold water, and Bruno drinks water from his blue bowl. We are very happy."""
        },
        {
            "id": "story-006",
            "title": "The Cartographer of Saint-Malo",
            "category": "stories",
            "topic": "Literary Fiction",
            "level": "C1",
            "status": "published",
            "visibility": "public",
            "author_name": "Julian Vane",
            "description": "An intricate narrative examining memory, coastal tides, and hand-drawn maritime navigational charts.",
            "tags": ["Maritime", "Philosophy", "Art", "Intricate"],
            "word_count": 418,
            "reading_time_minutes": 3,
            "is_sample": True,
            "created_at": base_time - timedelta(days=1),
            "updated_at": base_time - timedelta(days=1),
            "content": """In the granite-walled citadel of Saint-Malo, Monsieur Laurent preserved an art that the modern world had deemed antiquated. His atelier was cluttered with brass dividers, vellum scrolls, and copperplate engravings depicting coastal shoals and deceptive tidal currents. To Laurent, a map was not merely a pragmatic navigational instrument; it was a philosophical dialogue between terrestrial permanence and maritime volatility.

One evening in late October, a tempest battered the Brittany coastline. The howling Atlantic gale rattled the leaded glass panes of the workshop, extinguishing the oil lamps. In the dim flickering candlelight, an enigmatic young sailor presented Laurent with a fragmented sea chart salvaged from an eighteenth-century frigate. The ink was faded, yet the meticulous precision of the subterranean reef bathymetry was unmistakable.

Laurent examined the parchment under his magnifying lens. The anonymous draughtsman had incorporated esoteric symbols signifying subterranean magnetic anomalies and shifts in abyssal topography. "This was charted by someone who did not merely observe the seabed," Laurent murmured, his voice steeped in reverence, "but who comprehended its primordial rhythm."

Collaborating through the long winter nights, Laurent and the maritime scholar reconstructed the coordinates. Their scholarly enterprise culminated in an exquisite exhibition at the Regional Maritime Archive. For Laurent, the chart affirmed his lifelong conviction: true cartography does not subjugate the ocean; rather, it yields humility before its unfathomable mysteries."""
        },
        {
            "id": "letter-004",
            "title": "A Friendly Postcard to My Friend Tom",
            "category": "letters",
            "topic": "Holiday Greeting",
            "level": "A1",
            "status": "published",
            "visibility": "public",
            "author_name": "Lucas Diaz",
            "description": "A short, easy postcard greeting describing beach weather and family holidays.",
            "tags": ["Holiday", "Friend", "Postcard", "Simple"],
            "word_count": 78,
            "reading_time_minutes": 1,
            "is_sample": True,
            "created_at": base_time - timedelta(days=1),
            "updated_at": base_time - timedelta(days=1),
            "content": """Dear Tom,

Greetings from Brighton! 

I am here with my parents and my sister. The beach is very nice and the sea is blue. We eat fish and chips every day. Yesterday, we visited the big pier and played fun games. 

The weather is sunny. I hope you are having a good week at school. See you next Monday!

Best wishes,  
Lucas"""
        },
        {
            "id": "letter-005",
            "title": "Formal Petition to the Historical Architectural Trust",
            "category": "letters",
            "topic": "Civic Advocacy",
            "level": "C2",
            "status": "published",
            "visibility": "public",
            "author_name": "Evelyn Montgomery, PhD",
            "description": "An eloquent, sophisticated academic appeal arguing for the preservation of nineteenth-century ironworks.",
            "tags": ["Heritage", "Civic", "Architecture", "Mastery"],
            "word_count": 365,
            "reading_time_minutes": 3,
            "is_sample": True,
            "created_at": base_time - timedelta(days=1),
            "updated_at": base_time - timedelta(days=1),
            "content": """To the Board of Trustees,  
The Royal Architectural Preservation Trust

It is with an acute sense of urgency and profound civic responsibility that I submit this formal petition concerning the impending demolition of the Victorian foundry complex situated on St. Jude’s Wharf.

While commercial imperatives frequently dictate urban reconfiguration, to raze these seminal structures would constitute an irreparable act of cultural vandalism. Erected in 1868, the foundry represents an extraordinary manifestation of industrial vernacular design, characterized by soaring cast-iron trusses, polychromatic brickwork, and an ingenious natural ventilation paradigm that prefigured contemporary sustainable architecture by over a century.

Furthermore, the site is indelibly intertwined with the socio-economic evolution of the municipality. It stands as an eloquent testament to the working-class artisans whose collective industriousness propelled this region into global prominence. To dismantle this edifice in favour of generic residential monoliths would be to sever our collective consciousness from the physical hallmarks of our heritage.

I implore the Trust to exercise its statutory prerogative by initiating an expedited preservation audit. Adaptive reuse proposals developed by civic architects demonstrate unequivocally that the foundry can be conscientiously repurposed into thriving cultural ateliers and community archives while preserving its structural integrity.

I remain entirely at your disposal should the Board wish to review our comprehensive historiographical dossier.

Yours with utmost esteem,  
Dr. Evelyn Montgomery, FSA  
Honorary Chair of the Heritage Antiquarian Society"""
        },
        {
            "id": "article-004",
            "title": "My Weekend Morning Routine",
            "category": "articles",
            "topic": "Daily Habits",
            "level": "A1",
            "status": "published",
            "visibility": "public",
            "author_name": "Maya Patel",
            "description": "Simple sentences describing breakfast, music, and quiet mornings.",
            "tags": ["Routine", "Breakfast", "Weekend", "Simple"],
            "word_count": 96,
            "reading_time_minutes": 1,
            "is_sample": True,
            "created_at": base_time - timedelta(days=1),
            "updated_at": base_time - timedelta(days=1),
            "content": """Sunday is my favorite day of the week. 

I wake up at eight o'clock in the morning. I do not wear my school uniform. I put on warm clothes and drink hot tea with milk. My father makes eggs and toast in the kitchen. The kitchen smells good.

After breakfast, I listen to quiet music in my room and read a picture book. Later, my brother and I clean our desks. It is a calm and peaceful day."""
        },
        {
            "id": "article-005",
            "title": "The Epistemic Nuances of Urban Acoustic Ecology",
            "category": "articles",
            "topic": "Environment & Philosophy",
            "level": "C1",
            "status": "published",
            "visibility": "public",
            "author_name": "Dr. Sterling Thorne",
            "description": "An advanced exploration of soundscapes, anthropogenic noise pollution, and sensory design in twenty-first-century cities.",
            "tags": ["Acoustics", "Ecology", "Urban Design", "Advanced"],
            "word_count": 412,
            "reading_time_minutes": 3,
            "is_sample": True,
            "created_at": base_time - timedelta(days=1),
            "updated_at": base_time - timedelta(days=1),
            "content": """The auditory dimension of urban habitability has long languished in the periphery of municipal planning discourse. While contemporary planners demonstrate commendable vigilance regarding air particulates and carbon metrics, the acoustic tapestry of the metropolis is predominantly treated as an inevitable, albeit regrettable, byproduct of human concentration. However, emerging disciplines within psychoacoustics and environmental phenomenology argue persuasively that the sonic landscape constitutes a vital determinant of neurological well-being and social cohesion.

Anthropogenic noise—characterized by the pervasive hum of combustion engines, pneumatic ventilation shafts, and relentless infrastructural construction—exerts a corrosive, chronic stress response upon urban inhabitants. Far from merely presenting a superficial nuisance, sustained auditory overstimulation impairs cognitive development in children, disrupts circadian homeostasis, and diminishes empathetic interpersonal engagement.

Conversely, acoustic ecologists advocate for the intentional integration of biophonic sound sanctuaries. Incorporating cascading water features, dense botanical windbreaks, and resonant stone colonnades does not merely attenuate decibel spikes; it reintroduces harmonic equilibrium into the civic arena. When city residents are granted moments to perceive the rustle of deciduous leaves or the melodic cadence of avian calls, their sensory faculties experience a quantifiable restorative respite.

Ultimately, reimagining the urban acoustic environment necessitates an ideological transition. We must cease construing silence as an empty void to be colonized by mechanical dissonance, and instead cultivate acoustic biodiversity as an indispensable public commons."""
        },
        # ================= C2 STORY =================
        {
            "id": "story-007",
            "title": "The Resonant Chamber of Master Alistair",
            "category": "stories",
            "topic": "Mastery Fiction",
            "level": "C2",
            "status": "published",
            "visibility": "public",
            "author_name": "Valerie Saint-Clair",
            "description": "A profound exploration of acoustic architecture, generational artistry, and existential impermanence in an alpine luthier workshop.",
            "tags": ["Luthier", "Mastery", "Art", "Acoustics"],
            "word_count": 445,
            "reading_time_minutes": 3,
            "is_sample": True,
            "created_at": base_time - timedelta(days=1),
            "updated_at": base_time - timedelta(days=1),
            "content": """Perched precipitously above the misty gorges of the Val d'Aosta, Master Alistair’s atelier smelled faintly of aged spruce resin, colophony, and centuries of dried animal glue. For five decades, musicians from Vienna to Saint Petersburg had ascended this alpine path not merely to commission violoncellos, but to submit to Alistair’s relentless auditory interrogation. To him, timbre was never an accidental consequence of craftsmanship; it was an existential dialogue between organic decay and acoustic transcendence.

On an autumn morning punctuated by crisp alpine winds, an internationally renowned concertmaster arrived bearing an heirloom instrument whose resonance had mysteriously calcified. The performer lamented that despite immaculate mechanical adjustments, the violoncello resisted emotional inflection. Alistair examined the arching of the belly with calloused, discerning fingertips. He discerned microscopic fissures along the purfling where timber harvested in 1720 had subtly warped under unfamiliar continental humidity.

Rather than imposing aggressive corrective interventions, Alistair withdrew to his drying vault to select a sliver of Bosnian maple seasoned during his own grandfather’s tenure. Over three weeks of contemplative labor, he refashioned the soundpost with micrometric precision. When the bow finally grazed the strings in the twilight chamber, the resultant tone surged through the rafters—not as an arrogant exhibition of volume, but as an ethereal, mournful luminescence that held both luthier and virtuoso in breathless reverie."""
        },
        # ================= A2 & B2 & C1 LETTERS =================
        {
            "id": "letter-006",
            "title": "Thank You for the Wonderful Weekend Visit",
            "category": "letters",
            "topic": "Personal Gratitude",
            "level": "A2",
            "status": "published",
            "visibility": "public",
            "author_name": "Ben Taylor",
            "description": "A warm elementary letter thanking relatives for hospitality, home-cooked food, and weekend walks.",
            "tags": ["Family", "Gratitude", "Weekend", "Friendly"],
            "word_count": 148,
            "reading_time_minutes": 1,
            "is_sample": True,
            "created_at": base_time - timedelta(days=2),
            "updated_at": base_time - timedelta(days=2),
            "content": """Dear Aunt Claire and Uncle George,

Thank you so much for the wonderful weekend at your countryside cottage. I had a great time with you and my cousins.

The bedroom was very comfortable, and I slept very well after our long walk around the lake. Aunt Claire, your homemade apple pie was delicious! I told my mother about it, and she wants you to share the recipe with her.

I arrived home safely on Sunday evening at six o'clock. The train was on time, and my father met me at the station. 

Please visit us in the city next month. We can have dinner together at our favorite Italian restaurant near the river.

With lots of love,  
Ben"""
        },
        {
            "id": "letter-007",
            "title": "Formal Application for an Environmental Internship",
            "category": "letters",
            "topic": "Job Application",
            "level": "B2",
            "status": "published",
            "visibility": "public",
            "author_name": "Julianna Meyer",
            "description": "A structured, persuasive cover letter applying for a sustainability policy internship with an international NGO.",
            "tags": ["Career", "Environment", "Internship", "Formal"],
            "word_count": 310,
            "reading_time_minutes": 2,
            "is_sample": True,
            "created_at": base_time - timedelta(days=3),
            "updated_at": base_time - timedelta(days=3),
            "content": """Dear Hiring Committee,

I am writing to express my enthusiastic interest in the Sustainability Policy Internship currently advertised on your organization's website. As a final-year undergraduate student in Environmental Economics at the University of Edinburgh, I have long admired your advocacy for circular economic frameworks across Northern Europe.

Throughout my academic coursework, I have developed a robust command of qualitative policy analysis and quantitative environmental data modeling. For my undergraduate dissertation, I conducted empirical research on municipal waste reduction schemes across twelve Scottish municipalities, analyzing how targeted financial incentives influence household recycling compliance. This project required extensive statistical evaluation using R and Python, as well as synthesizing complex regulatory directives into accessible policy briefs for civic stakeholders.

Furthermore, my experience as Vice-President of our campus Green Society has honed my project coordination and cross-cultural communication abilities. Last semester, I spearheaded a renewable energy petition campaign that engaged over 2,500 students and resulted in the university administration committing to a 20% increase in rooftop solar installations by 2028.

Your organization's upcoming urban resilience initiative aligns seamlessly with my long-term commitment to sustainable metropolitan development. I am eager to contribute my analytical rigour, meticulous research capabilities, and collaborative mindset to your team.

Thank you for your consideration. I have attached my curriculum vitae and writing sample for your review, and I welcome the opportunity to discuss my qualifications further in an interview.

Yours faithfully,  
Julianna Meyer"""
        },
        {
            "id": "letter-008",
            "title": "Formal Proposal to the Heritage Conservation Trust",
            "category": "letters",
            "topic": "Policy & Heritage",
            "level": "C1",
            "status": "published",
            "visibility": "public",
            "author_name": "Arthur Pendelton",
            "description": "A high-level scholarly proposal articulating adaptive conservation strategies for a maritime shipyard.",
            "tags": ["Heritage", "Conservation", "Maritime", "Scholarly"],
            "word_count": 348,
            "reading_time_minutes": 2,
            "is_sample": True,
            "created_at": base_time - timedelta(days=2),
            "updated_at": base_time - timedelta(days=2),
            "content": """Dear Members of the Heritage Advisory Council,

I am submitting for your formal appraisal this strategic policy recommendation regarding the preservation and adaptive reuse of the historic dry docks situated along the western estuary.

As urban developers accelerate speculative real estate endeavors throughout the maritime corridor, our civic landscape confronts the imminent eradication of an architectural corpus indispensable to our industrial lineage. These eighteenth-century dry docks embody extraordinary stone masonry techniques and hydraulic ingenuity that earned the port its esteemed international reputation.

Rather than succumbing to anachronistic demolition or superficial facadism, we advocate for an enlightened conservation paradigm. Precedents established across comparable Baltic and North Sea ports demonstrate that such monumental maritime infrastructure can be imaginatively transformed into thriving cultural arenas, artisanal boatbuilding conservatories, and interactive civic spaces. Such adaptive reuse simultaneously invigorates economic vitality and honors our intangible working-class maritime heritage.

We respectfully request an audience during your forthcoming quarterly convened session to deliver an exhaustive architectural and structural feasibility report.

With profound respect and civic dedication,  
Arthur Pendelton, MA  
Director of the Estuary Heritage Conservancy"""
        },
        # ================= A2 & B2 & C2 ARTICLES =================
        {
            "id": "article-006",
            "title": "Why Walking to Work Changes Your Morning",
            "category": "articles",
            "topic": "Healthy Living",
            "level": "A2",
            "status": "published",
            "visibility": "public",
            "author_name": "Daniel Kim",
            "description": "How a simple 20-minute daily morning walk can boost energy, improve focus, and reduce stress.",
            "tags": ["Health", "Walking", "Routine", "Energy"],
            "word_count": 185,
            "reading_time_minutes": 1,
            "is_sample": True,
            "created_at": base_time - timedelta(days=3),
            "updated_at": base_time - timedelta(days=3),
            "content": """Many people take the bus or drive their car to work every day. But last year, I made a big change: I started walking twenty minutes to my office every morning.

At first, it was difficult to wake up earlier. However, after two weeks, I noticed amazing benefits. When you walk in the fresh air, your body wakes up naturally. You can listen to the birds, watch the trees change colors in autumn, and see friendly neighbors walking their dogs.

Also, walking is very good for your health. Doctors say that thirty minutes of light exercise every day helps your heart and makes you feel less stressed. Because I walk in the morning, I feel more energetic and ready to work.

If your office is too far, you can try getting off the bus two stops earlier. Try it for one week, and you will see how much better your mornings become!"""
        },
        {
            "id": "article-007",
            "title": "Urban Green Rooftops: Reimagining European Cities",
            "category": "articles",
            "topic": "Environment & Architecture",
            "level": "B2",
            "status": "published",
            "visibility": "public",
            "author_name": "Siddharth Rao",
            "description": "Examining how living roofs mitigate the urban heat island effect, enhance biodiversity, and improve mental wellbeing.",
            "tags": ["Architecture", "Cities", "Green Energy", "Sustainability"],
            "word_count": 332,
            "reading_time_minutes": 2,
            "is_sample": True,
            "created_at": base_time - timedelta(days=2),
            "updated_at": base_time - timedelta(days=2),
            "content": """As metropolitan areas contend with escalating summer heatwaves and dense concrete infrastructure, urban planners are turning their attention upward. Green roofs—architectural systems that replace conventional asphalt with living blankets of sedum, wild grasses, and native flowering flora—are transitioning from niche ecological experiments into mandatory municipal standards across major European cities.

The ecological merits of vegetative roofs are both diverse and measurable. Foremost among them is their capacity to counteract the 'urban heat island' effect. Dense concrete buildings absorb solar radiation during daylight hours and release it slowly throughout the night, drastically elevating ambient city temperatures. Living vegetation, through natural evapotranspiration, cools surrounding air by up to four degrees Celsius. Furthermore, green roofs absorb up to 70% of sudden precipitation, relieving immense pressure from overwhelmed stormwater drainage networks during heavy thunderstorms.

Beyond infrastructural resilience, these rooftop oases foster vital urban biodiversity. In cities such as Basel and Paris, rooftop gardens have become sanctuaries for wild bee colonies, migratory songbirds, and pollinating butterflies that struggle to survive at street level. Moreover, when designed as accessible community gardens, they offer office workers restorative green sanctuaries that measurably reduce psychological stress.

Implementing green roofs requires rigorous engineering—particularly regarding root barriers and load-bearing capacities. Nonetheless, as climate adaptation demands immediate civic action, living roofs illustrate how thoughtful design can harmonize urban development with nature."""
        },
        {
            "id": "article-008",
            "title": "On the Epistemology of Silence in Modern Prose",
            "category": "articles",
            "topic": "Literary Philosophy",
            "level": "C2",
            "status": "published",
            "visibility": "public",
            "author_name": "Prof. Alistair Sterling",
            "description": "A profound literary critique analyzing subtext, syntactic omission, and negative space in contemporary writing.",
            "tags": ["Philosophy", "Literature", "Critique", "Mastery"],
            "word_count": 420,
            "reading_time_minutes": 3,
            "is_sample": True,
            "created_at": base_time - timedelta(days=1),
            "updated_at": base_time - timedelta(days=1),
            "content": """Contemporary prose frequently mistakes informational density for aesthetic profundity. In an era inundated with incessant communicative excess, literary works that aggressively over-articulate every psychological nuance invariably deaden the reader’s imaginative complicity. By contrast, the hallmarks of truly consummate literary mastery lie not in exhaustive verbosity, but in the deliberate, rigorous choreography of negative space—the syntactic cadence of silence.

From the sparser late narratives of Beckett to the deceptive surface simplicity of J.M. Coetzee, the most indelible aesthetic reverberations occur precisely where language falters or deliberately recedes. The unsaid is never a vacuum; rather, it is a pressurized container of latent consequence. When an author withholds an explicit psychological deduction, the burden of ethical interpretation shifts to the reader. Language ceases to function as a didactic vessel and transforms into an evocative acoustic threshold.

Furthermore, syntactic ellipsis mirrors the fundamental fallibility of human recollection. Our psychic architecture does not experience reality as a seamless cinematic continuum, but as fractured, luminous epiphanies suspended between expanses of ambiguity. A prose style that presumes to eradicate this natural hesitation produces an artificial, sterile facsimile of consciousness.

Ultimately, cultivating an appreciation for prose silence demands an epistemic surrender. Writers must overcome the narcissistic urge to dictate every semantic boundary, recognizing that words derive their enduring resonance exclusively from the pregnant stillness against which they are placed."""
        },
        # ================= A1, A2, B2, C1 & C2 EMAILS =================
        {
            "id": "email-004",
            "title": "Invitation to My Birthday Picnic",
            "category": "emails",
            "topic": "Celebration",
            "level": "A1",
            "status": "published",
            "visibility": "public",
            "author_name": "Sara Miller",
            "description": "A very simple, clear party invitation email for friends with time and place.",
            "tags": ["Birthday", "Picnic", "Friends", "Simple"],
            "word_count": 92,
            "reading_time_minutes": 1,
            "is_sample": True,
            "created_at": base_time - timedelta(days=2),
            "updated_at": base_time - timedelta(days=2),
            "content": """Hi Maria,

How are you? 

Next Saturday is my birthday! I am very happy. I want to celebrate with my friends. 

We will have a picnic in the park near my house at 2:00 in the afternoon. We will eat cake, fruit, and sandwiches. We will also play music.

Can you come to my party? Please tell me before Friday. 

I hope to see you there!

Love,  
Sara"""
        },
        {
            "id": "email-005",
            "title": "Meeting at the Coffee Shop on Friday",
            "category": "emails",
            "topic": "Casual Catchup",
            "level": "A2",
            "status": "published",
            "visibility": "public",
            "author_name": "Tom Bradley",
            "description": "An elementary friendly email arranging a coffee catchup after work.",
            "tags": ["Coffee", "Catchup", "Plans", "Friendly"],
            "word_count": 140,
            "reading_time_minutes": 1,
            "is_sample": True,
            "created_at": base_time - timedelta(days=2),
            "updated_at": base_time - timedelta(days=2),
            "content": """Hi James,

I hope you are having a nice week. 

I am writing to see if you are free this Friday afternoon. We haven't talked for a long time, and I want to hear about your summer holiday in Spain.

Are you free around 4:30 p.m.? We could meet at the Central Coffee Shop on King Street. They have great coffee and very quiet tables in the back. If you are busy at that time, Saturday morning is also good for me.

Please let me know which time is better for you. 

See you soon,  
Tom"""
        },
        {
            "id": "email-006",
            "title": "Project Coordination: Q3 Marketing Launch Timeline",
            "category": "emails",
            "topic": "Workplace Project",
            "level": "B2",
            "status": "published",
            "visibility": "public",
            "author_name": "Rachel Vance",
            "description": "A well-structured corporate email coordinating deliverables, deadlines, and review cycles.",
            "tags": ["Workplace", "Project", "Marketing", "Coordination"],
            "word_count": 248,
            "reading_time_minutes": 1,
            "is_sample": True,
            "created_at": base_time - timedelta(days=1),
            "updated_at": base_time - timedelta(days=1),
            "content": """Dear Team,

Following our strategy briefing yesterday, I am writing to outline the operational milestones for our upcoming Q3 promotional campaign. Our primary objective is to finalize all digital collateral by Friday, August 18th to allow sufficient time for stakeholder sign-off.

Please take note of the agreed deadlines:

1. Copywriting & Asset Drafting: All promotional headlines, case study snippets, and email newsletters must be submitted to the shared folder by Tuesday, August 12th at 5:00 p.m.
2. Design & Layout Review: Marcus's team will integrate the revised visual identity and brand guidelines by Thursday, August 14th.
3. Quality Assurance & Legal Compliance: The legal affairs committee will review customer privacy disclosures and prize draw terms on Monday, August 17th.

Should anyone anticipate bottlenecks regarding translation files or localized image assets, please alert me by tomorrow noon so that we can reallocate resources accordingly. 

We will hold a concise twenty-minute stand-up on Wednesday morning via video conference to address any outstanding dependencies.

Thank you for your dedicated efforts on this launch.

Best regards,  
Rachel Vance  
Senior Campaign Project Manager"""
        },
        {
            "id": "email-007",
            "title": "Strategic Partnership Memorandum & Executive Overview",
            "category": "emails",
            "topic": "Executive Strategy",
            "level": "C1",
            "status": "published",
            "visibility": "public",
            "author_name": "Eleanor Sterling",
            "description": "An advanced executive email detailing cross-institutional syndication and governance protocols.",
            "tags": ["Executive", "Partnership", "Strategy", "Advanced"],
            "word_count": 310,
            "reading_time_minutes": 2,
            "is_sample": True,
            "created_at": base_time - timedelta(days=1),
            "updated_at": base_time - timedelta(days=1),
            "content": """Dear Marcus,

I am writing to summarize the overarching consensus reached during our executive consortium yesterday regarding the proposed cross-border educational technology alliance.

Both steering committees concurred that consolidating our respective instructional platforms presents an exceptional opportunity to accelerate digital literacy initiatives across Central Europe. By harmonizing our proprietary adaptive learning algorithms with your extensive network of accredited academic institutions, we can establish an unprecedented benchmark for pedagogy-driven software solutions.

To ensure governance equilibrium and mitigate operational friction, we suggest formalizing the following preliminary milestones prior to executing the definitive joint venture agreement:

1. Regulatory & Data Sovereign Compliance: Our respective legal counsels will conduct a coordinated audit assessing GDPR compliance, specifically focusing on cross-border student telemetry encryption standards.
2. Interoperability Testing: A technical taskforce will evaluate API integration parameters, targeting a latency threshold under 120 milliseconds across regional nodes.
3. Steering Committee Composition: The governing board will maintain egalitarian representation, consisting of three delegates from each organization alongside an independent pedagogical ombudsperson.

Provided your executive board concurs with the enclosed memorandum of understanding, we propose convening the formal signing ceremony in Zurich on October 14th.

I look forward to your considered perspective.

Warm personal regards,  
Eleanor Sterling  
Chief Executive Officer"""
        },
        {
            "id": "email-008",
            "title": "Diplomatic Communiqué & Multi-Lateral Protocol Directive",
            "category": "emails",
            "topic": "Diplomatic Protocol",
            "level": "C2",
            "status": "published",
            "visibility": "public",
            "author_name": "Ambassador Henri de Beaufort",
            "description": "A masterfully nuanced diplomatic dispatch establishing bilateral negotiating frameworks and multilateral compliance obligations.",
            "tags": ["Diplomacy", "Governance", "Policy", "Mastery"],
            "word_count": 380,
            "reading_time_minutes": 2,
            "is_sample": True,
            "created_at": base_time - timedelta(days=1),
            "updated_at": base_time - timedelta(days=1),
            "content": """Excellency,

I have the honour to convey to your esteemed delegation the supplementary protocols formulated in the wake of the plenary deliberations on maritime boundary demarcations and transboundary environmental stewardship.

While the preliminary accords articulated during the Geneva summit represent a salutary convergence of sovereign interests, sustained progress remains contingent upon reconciling diverging interpretations of jurisdictional sovereignty within contiguous exclusive economic zones. The persistence of unilateral enforcement measures threatens to undermine the delicate multilateral equilibrium so painstakingly cultivated over the past triennium.

To obviate diplomatic impasse and insulate bilateral relations from precipitous escalation, my government advocates for the immediate convening of an extraordinary conciliation panel under the auspices of the Permanent Court of Arbitration. Such an institutional mechanism would afford our respective technical delegations the requisite neutral forum to scrutinize hydrographic surveys, establish binding resource extraction quotas, and institute joint surveillance protocols without prejudice to either party’s definitive territorial claims.

Furthermore, we respectfully submit that the interim cessation of exploratory drilling along the contested Continental Shelf constitutes an indispensable prerequisite for cultivating mutual trust. We remain steadfast in our conviction that international law and multilateral dialogue provide the sole legitimate architecture through which enduring regional stability may be achieved.

Please accept, Excellency, the renewed assurances of my highest consideration and distinguished esteem.

Henri de Beaufort  
Special Envoy for Maritime & Multilateral Affairs"""
        },
        {
            "id": "w-d808ee24",
            "title": "**The Weight of Masonry**",
            "category": "stories",
            "topic": "Family & Legacy",
            "level": "B1",
            "status": "published",
            "visibility": "public",
            "author_name": "Luna Contributor",
            "description": "Arthur wrestles with an agonizing dilemma over selling his crumbling ancestral estate until Clara helps him see the difference between memory and masonry.",
            "tags": ["Family", "Heritage", "Reflection"],
            "word_count": 503,
            "reading_time_minutes": 3,
            "is_sample": False,
            "created_at": base_time - timedelta(days=12),
            "updated_at": base_time - timedelta(days=12),
            "content": """The crisp autumn air carried the sharp, resinous scent of pine, yet Arthur remained oblivious to the sensory richness of the forest. He sat on the decaying trunk of a fallen oak, his hands clasped tightly, staring at the tarnished silver pocket watch resting in his palm. It was an heirloom, passed down through four generations of men who had all, in their own time, succumbed to the quiet tyranny of regret.

For months, Arthur had wrestled with an agonizing dilemma—one that threatened to dismantle the fragile architecture of his family's legacy. The old estate, crumbling beneath the weight of unpaid taxes and neglected maintenance, had to be sold. Yet, doing so felt like an unforgiving betrayal of his ancestors, a tacit admission that he was the weak link in an unbroken chain of stoic resilience. Every room in the manor house exhaled memories: the faint aroma of his grandfather’s pipe tobacco, the creak of the floorboards outside the nursery, the sunlit library where his father had imparted lessons on honor and endurance.

A rustle of dry leaves broke his reverie. Arthur looked up to see Clara, his younger sister, walking down the winding trail. Unlike Arthur, who wore his anxiety like heavy armor, Clara moved with an unburdened lightness, her expression serene despite the impending crisis.

"I knew I’d find you here," she said gently, coming to a halt beside the fallen oak. "You always retreat to the woods when the world becomes too noisy."

Arthur sighed, rubbing his weary eyes. "I’m trying to discern the right path, Clara. But every option seems fraught with irreversible consequences. If we sell the estate, we erase our past. If we keep it, we plunge ourselves into financial ruin. It’s an insuperable paradox."

Clara leaned against a nearby birch tree, crossing her arms. "You’re confusing memory with masonry, Arthur. The house is merely brick and mortar—an edifice that requires capital we simply do not possess. Our ancestors didn’t build a legacy so that we would become its prisoners. They built it to give us a foundation to live our own lives."

Her words hung in the stillness of the afternoon. Arthur looked down at the pocket watch again. The second hand ticked rhythmically, oblivious to his anguish, marking the relentless passage of time. He realized then that his reluctance to let go was rooted not in reverence, but in a profound fear of the unknown. He had conflated preservation with loyalty, failing to see that holding onto a dying past was stifling their future.

"Perhaps," Arthur admitted softly, the tension in his shoulders beginning to yield, "I have been measuring our worth by what we retain, rather than what we create."

Clara offered a warm, subtle smile. "Then let us create something new."

With a deliberate click, Arthur closed the pocket watch and slipped it into his coat pocket. As they turned to walk back toward the house together, the burden of indecision finally lifted, replaced by a quiet, resolute acceptance of whatever lay ahead."""
        },
        {
            "id": "w-8dfe8ab8",
            "title": "Children's Day",
            "category": "stories",
            "topic": "Childhood & Joy",
            "level": "A2",
            "status": "published",
            "visibility": "public",
            "author_name": "Luna Contributor",
            "description": "Teacher Colson shares the heartwarming story of David to remind his exhausted students to cherish the joy of childhood.",
            "tags": ["School", "Childhood", "Inspiration"],
            "word_count": 796,
            "reading_time_minutes": 5,
            "is_sample": False,
            "created_at": base_time - timedelta(days=10),
            "updated_at": base_time - timedelta(days=10),
            "content": """On the bright, crisp morning of November 14th, a witty teacher named Colson found his students looking unusually downcast. Hoping to lift their spirits, he turned toward them and grabbed their attention.

"Good morning, students! I know you are all bored and exhausted after your examinations, aren't you?" Colson asked with a gentle smile.

"Yeah, sir, indeed we are. We are bored and exhausted after the examination; it doesn't even feel like Children's Day," one student replied.

Colson nodded thoughtfully. "Hmm, that being said, let me narrate to you the story of a man who had never been happy and never enjoyed his childhood. If you are ready to listen, I would convey the story to you."

The students readily and eagerly agreed, and the teacher began to narrate.

On a cold, foggy day, a noble man named David was walking through his hometown. It had been decades since he last visited, and as he crossed a street, a vivid flash of memory suddenly sparked in his mind.

He visualized two boys playing together at a park alongside his younger self—and soon, David recognized them as none other than his childhood friends. In the memory, he watched his younger self take his bike and ride eagerly toward the park. Once he reached it, a strange, unusual sensation washed over his mind. In the vision, the young David suddenly turned, looked elsewhere, and recollected a moment when he and his father were together.

"David, it is already late!" his father's voice echoed in the memory. "Now stop playing. We have to reach school before 8:00, so get on the bike."

With that sudden thought snapping him back to reality, older David felt a heavy wave of exhaustion—yet there was something deeply fascinating about the memory. He sat down on a wooden bench, watching other children play. The joyous scene made him realize just how stressful his own life had been, and he felt a deep ache for the joy he had missed in himself for the past twenty-one years.

After some time, the sky turned dark, and heavy water droplets began to fall. Seeking shelter from the rain at a nearby tea shop to keep himself from getting wet, David paused to rest. Exhausted after a long, busy adventure, sipping a hot cup of tea felt simple, yet the warmth and emotion it conveyed were spectacular. As the rain began to settle outside, David felt refreshed, listening quietly to the local radio playing in the background.

Once the rain stopped, he took his bike and rode on to visit his old school. The moment he arrived, his mind filled with peace and calm. It was already 4:00 PM, and the final bell rang. David watched students rushing out to go home, and after some time, parents arrived to pick them all up. Soon, the campus became completely still and silent.

David walked into the management office, where he recognized one of his old friends working as a teacher.

"Hey, Tim! It's so nice to see you," David said, stepping over. "How are you? How long have you been working here?"

Tim looked up, surprised and delighted. "Hey, David! It has been years since we last met. You were always so busy abroad—and even during our school days, you were so studious and did not enjoy even a single moment. Sorry, I forgot to inform you how long I have been working here; it has been almost five years now."

Sitting down together, David and Tim shared a heartfelt discussion that eventually helped relieve David from the stress of his life abroad. Continuing their amusing conversation, the two walked together to Tim's house.

"It is one of my best moments ever in my life, and I would never forget this," David said warmly to Tim.

Tim smiled and looked at his friend. "You had wasted your childhood, David, but make your present memorable and pleasant. Come to my house often—we can make our lives truly precious."

David nodded with quiet resolve. "Of course, I would come. I feel bad for my past, but I am resolute that my life from here onwards will be filled with joy and pleasure."

Teacher Colson paused his story, looking around the classroom at his engaged students.

"That is the end of the story," Colson said softly.

One of the students raised a hand and asked, "Now, is David happily living?"

Colson smiled warmly. "From then on, David spent his life happily. From this story, we can understand that we must enjoy our childhood happily, as those are the most precious moments in our lives. So enjoy your childhood—and enjoy your Children's Day!"

After that day, the students enjoyed each and every moment of their lives, while learning wholeheartedly for their academics too."""
        },
        {
            "id": "w-94cad4cb",
            "title": "Lighthouse at the end of the time.",
            "category": "stories",
            "topic": "Fantasy & Wonder",
            "level": "B1",
            "status": "published",
            "visibility": "public",
            "author_name": "Luna Contributor",
            "description": "Every night at 11:59, Mara watches a mysterious light on the horizon—until the night she takes her grandfather's brass key up the locked stairs.",
            "tags": ["Fantasy", "Mystery", "Moon"],
            "word_count": 501,
            "reading_time_minutes": 3,
            "is_sample": False,
            "created_at": base_time - timedelta(days=5),
            "updated_at": base_time - timedelta(days=5),
            "content": """Every night at 11:59, a lighthouse appeared on the horizon.

Mara was the only one who saw it.

She lived on a cliff above the sea, where the old lighthouse had been dark for thirty years. The village said it was haunted. Mara’s grandfather, who had built it, said it was broken. Before he died, he gave her the brass key to its locked lantern room.

“Don’t go up there after midnight,” he told her.

Then he smiled, as if he’d just told a joke.

For years, Mara obeyed. She watched the distant light blink once, twice, three times—and vanish at midnight exactly.

On the night the sea froze, she took the key upstairs.

The lantern room smelled of salt and burnt sugar. At its center stood a little brass door that hadn’t been there before. Mara turned the key. The door swung open onto a staircase spiraling down into darkness.

At the bottom waited a boy with wet hair and a paper crown.

“You’re late,” he said.

“Late for what?”

“For saving the moon.”

He pointed through a round window. Beyond it, the sea was not frozen. It stretched beneath a sky thick with stars—and the moon was sinking into the water, trailing silver sparks.

Mara looked back at the boy. “Who are you?”

“Jonah. I was the lighthouse keeper before your grandfather.”

“That was a hundred years ago.”

“Time gets tangled around here.” He handed her the paper crown. “The moon fell once before. Someone has to guide it home.”

Mara almost laughed. Then she saw the moon’s reflection shudder. A black shape moved beneath it, vast as a mountain.

“What happens if it reaches the bottom?”

“Night forgets how to end.”

The lighthouse’s beam swept across the water. Wherever it touched, the black shape recoiled. Mara understood then: the light wasn’t meant for ships. It was a path, stretched across impossible distance.

“But the lamp is broken.”

Jonah nodded toward the crown. “It needs a name.”

Mara stared at him. “A name?”

“Everything lost needs someone to call it back.”

The black shape rose. The water climbed the window.

Mara thought of her grandfather’s hands, forever smelling of brass polish. She thought of the village asleep beneath the cliff, trusting the dark to pass. Then she thought of the moon—lonely, luminous, slipping away.

“Come home,” she said.

The lighthouse blazed.

Its beam crossed the sea and wrapped around the moon like a golden thread. The black shape shrieked without sound. The moon climbed the thread, higher and higher, until it settled back into the sky.

The window filled with dawn.

When Mara blinked, she stood alone in the lantern room. The brass door was gone. In her hands lay the paper crown, damp with seawater.

Outside, the old lighthouse shone for the first time in thirty years.

And far above it, the moon gave one small, silver wink.

The next night, at 11:59, Mara saw a light on the horizon.

This time, it blinked three times.

Then waited."""
        }
    ]
