from typing import Any, Dict, List


def _count_turns_words(turns: List[Dict[str, Any]]) -> int:
    return sum(len(str(t["text"]).split()) for t in turns)


def get_curated_conversations() -> List[Dict[str, Any]]:
    raw_items: List[Dict[str, Any]] = [{
        "id": "conv-neptune-01",
        "title": "Neptune: Uncovering the Mysteries of the Blue Giant",
        "main_topic": "Exploring Neptune's supersonic winds, methane blue mirage, internal heat engine, captured moon Triton, and 165-year orbit.",
        "context": "Space & Science",
        "level": "C1",
        "description": "Listeners explore Neptune's supersonic winds and diamond rain while following a dynamic two-host dialogue that transitions from atmospheric illusions to complex orbital mechanics.",
        "speakers": [
                "Host",
                "Co-Host"
        ],
        "tags": [
                "Neptune",
                "Planetary Physics",
                "Space Exploration",
                "Triton"
        ],
        "estimated_listening_minutes": 19,
        "audio_url": "/audio/neptune-deep-dive.m4a",
        "turns": [
                {
                        "id": "t1",
                        "speaker": "Host",
                        "start_seconds": 0,
                        "end_seconds": 6,
                        "text": "Imagine a storm, right? But with winds that are whipping at like 2,000 kilometers per hour."
                },
                {
                        "id": "t2",
                        "speaker": "Co-Host",
                        "start_seconds": 6,
                        "end_seconds": 9,
                        "text": "Which is just—it's hard to even picture."
                },
                {
                        "id": "t3",
                        "speaker": "Host",
                        "start_seconds": 9,
                        "end_seconds": 17,
                        "text": "Right. I mean that is fast enough to instantly tear apart a commercial airliner. It would level literally any building we could construct on Earth."
                },
                {
                        "id": "t4",
                        "speaker": "Co-Host",
                        "start_seconds": 17,
                        "end_seconds": 18,
                        "text": "Oh, absolutely."
                },
                {
                        "id": "t5",
                        "speaker": "Host",
                        "start_seconds": 18,
                        "end_seconds": 29,
                        "text": "And now imagine that storm isn't on some, you know, hot, volatile world right next to a star. It's raging on a planet that is so starved of sunlight that its upper atmosphere hovers near absolute zero."
                },
                {
                        "id": "t6",
                        "speaker": "Co-Host",
                        "start_seconds": 29,
                        "end_seconds": 32,
                        "text": "Yeah, the deep freeze of the solar system."
                },
                {
                        "id": "t7",
                        "speaker": "Host",
                        "start_seconds": 32,
                        "end_seconds": 43,
                        "text": "Exactly. Welcome to today's deep dive. We are taking a journey beyond the stars to Neptune. Today we are looking far past the basic planetary facts, you know, the stuff you learn in grade school."
                },
                {
                        "id": "t8",
                        "speaker": "Co-Host",
                        "start_seconds": 43,
                        "end_seconds": 45,
                        "text": "Right, the textbook stuff."
                },
                {
                        "id": "t9",
                        "speaker": "Host",
                        "start_seconds": 45,
                        "end_seconds": 65,
                        "text": "Yeah. We want to uncover how this distant, highly mysterious blue giant fundamentally challenges our understanding of time, of space, and, well, honestly of planetary physics itself. So what does this all mean? How do you even begin to wrap your head around a reality that operates just so completely differently from our own?"
                },
                {
                        "id": "t10",
                        "speaker": "Co-Host",
                        "start_seconds": 65,
                        "end_seconds": 70,
                        "text": "Well, I think, first of all, it requires us to completely abandon our Earth-centric biases."
                },
                {
                        "id": "t11",
                        "speaker": "Host",
                        "start_seconds": 70,
                        "end_seconds": 72,
                        "text": "Makes sense."
                },
                {
                        "id": "t12",
                        "speaker": "Co-Host",
                        "start_seconds": 72,
                        "end_seconds": 77,
                        "text": "Because the universe, it just does not move according to our clocks, and it certainly doesn't play by our atmospheric rules."
                },
                {
                        "id": "t13",
                        "speaker": "Host",
                        "start_seconds": 77,
                        "end_seconds": 79,
                        "text": "No, definitely not."
                },
                {
                        "id": "t14",
                        "speaker": "Co-Host",
                        "start_seconds": 79,
                        "end_seconds": 87,
                        "text": "When we study the outer solar system, our instinct is to apply what we know about our own environment here on Earth, like we expect sunlight to drive the weather, right?"
                },
                {
                        "id": "t15",
                        "speaker": "Host",
                        "start_seconds": 87,
                        "end_seconds": 89,
                        "text": "Right, heat rises, wind blows."
                },
                {
                        "id": "t16",
                        "speaker": "Co-Host",
                        "start_seconds": 89,
                        "end_seconds": 105,
                        "text": "Exactly. We expect there to be solid ground beneath the clouds, we expect orbits to behave in this nice, orderly, clockwork fashion. But the moment you actually look closely at Neptune, every single one of those terrestrial assumptions just totally collapses."
                },
                {
                        "id": "t17",
                        "speaker": "Host",
                        "start_seconds": 105,
                        "end_seconds": 106,
                        "text": "It's like throwing out the rule book."
                },
                {
                        "id": "t18",
                        "speaker": "Co-Host",
                        "start_seconds": 106,
                        "end_seconds": 115,
                        "text": "Pretty much. We really have to examine a world that operates on scales and under chemical pressures that are entirely foreign to human experience."
                },
                {
                        "id": "t19",
                        "speaker": "Host",
                        "start_seconds": 115,
                        "end_seconds": 127,
                        "text": "So let's start with the visual deception. Because the images we have of Neptune are undeniably stunning. I mean it looks like this giant pristine blue pearl floating in this endless ocean of darkness."
                },
                {
                        "id": "t20",
                        "speaker": "Co-Host",
                        "start_seconds": 127,
                        "end_seconds": 128,
                        "text": "It is a beautiful planet."
                },
                {
                        "id": "t21",
                        "speaker": "Host",
                        "start_seconds": 128,
                        "end_seconds": 140,
                        "text": "It is. And when you see that serene, calming blue color, your brain just instantly screams water. Like you look at it and you think, oh, it's an idyllic ocean world, just completely tranquil."
                },
                {
                        "id": "t22",
                        "speaker": "Co-Host",
                        "start_seconds": 140,
                        "end_seconds": 144,
                        "text": "Yeah, but that color is, well, it's a complete cosmic mirage."
                },
                {
                        "id": "t23",
                        "speaker": "Host",
                        "start_seconds": 144,
                        "end_seconds": 147,
                        "text": "A mirage. So there's no ocean."
                },
                {
                        "id": "t24",
                        "speaker": "Co-Host",
                        "start_seconds": 147,
                        "end_seconds": 160,
                        "text": "Not a water ocean like we think of, no. It is entirely an optical illusion. What's fascinating here is the specific mechanism behind that blue color. You know, you are not looking at an ocean of water reflecting a blue sky."
                },
                {
                        "id": "t25",
                        "speaker": "Host",
                        "start_seconds": 160,
                        "end_seconds": 162,
                        "text": "Okay, so what am I actually looking at then?"
                },
                {
                        "id": "t26",
                        "speaker": "Co-Host",
                        "start_seconds": 162,
                        "end_seconds": 168,
                        "text": "You're looking at an incredibly thick atmosphere. It's composed mostly of hydrogen and helium."
                },
                {
                        "id": "t27",
                        "speaker": "Host",
                        "start_seconds": 168,
                        "end_seconds": 169,
                        "text": "Okay."
                },
                {
                        "id": "t28",
                        "speaker": "Co-Host",
                        "start_seconds": 169,
                        "end_seconds": 177,
                        "text": "But there's this critical fraction of methane gas mixed in. And methane has a very specific optical property: it absorbs red light."
                },
                {
                        "id": "t29",
                        "speaker": "Host",
                        "start_seconds": 177,
                        "end_seconds": 180,
                        "text": "Oh, wait. So it acts like a filter."
                },
                {
                        "id": "t30",
                        "speaker": "Co-Host",
                        "start_seconds": 180,
                        "end_seconds": 191,
                        "text": "Exactly like a filter. As the—and we're talking incredibly weak sunlight here—as that weak sunlight hits Neptune's atmosphere, the methane molecules just swallow up the red wavelengths."
                },
                {
                        "id": "t31",
                        "speaker": "Host",
                        "start_seconds": 191,
                        "end_seconds": 192,
                        "text": "Wow."
                },
                {
                        "id": "t32",
                        "speaker": "Co-Host",
                        "start_seconds": 192,
                        "end_seconds": 204,
                        "text": "So the light that bounces back out into space, which is the light that our cameras and our telescopes capture, it's entirely on the blue end of the spectrum. The planet is literally filtering out the warm colors of the Sun."
                },
                {
                        "id": "t33",
                        "speaker": "Host",
                        "start_seconds": 204,
                        "end_seconds": 212,
                        "text": "That is wild. So the serene blue is just chemical filtration. It's not some watery oasis you could go sailing on."
                },
                {
                        "id": "t34",
                        "speaker": "Co-Host",
                        "start_seconds": 212,
                        "end_seconds": 214,
                        "text": "Definitely do not try to go sailing on Neptune."
                },
                {
                        "id": "t35",
                        "speaker": "Host",
                        "start_seconds": 214,
                        "end_seconds": 220,
                        "text": "Right. And the mirage gets even more extreme if you try to imagine, you know, actually landing on it. Because there is no surface."
                },
                {
                        "id": "t36",
                        "speaker": "Co-Host",
                        "start_seconds": 220,
                        "end_seconds": 223,
                        "text": "Nope. Zero solid ground."
                },
                {
                        "id": "t37",
                        "speaker": "Host",
                        "start_seconds": 223,
                        "end_seconds": 231,
                        "text": "Right. So if you descended into that atmosphere, you wouldn't eventually touch down on a rocky crust or splash into a liquid ocean, you would just sink."
                },
                {
                        "id": "t38",
                        "speaker": "Co-Host",
                        "start_seconds": 231,
                        "end_seconds": 232,
                        "text": "And keep sinking."
                },
                {
                        "id": "t39",
                        "speaker": "Host",
                        "start_seconds": 232,
                        "end_seconds": 249,
                        "text": "Yeah. And as you sink the pressure and temperature would just begin to crush and boil you simultaneously, which, you know, it's terrifying. We classify it as an ice giant, but honestly that term feels almost misleading when you look at the mechanics of what is actually beneath those blue clouds."
                },
                {
                        "id": "t40",
                        "speaker": "Co-Host",
                        "start_seconds": 249,
                        "end_seconds": 255,
                        "text": "Yeah, the term ice giant is an astrophysical classification that confuses a lot of people, I think."
                },
                {
                        "id": "t41",
                        "speaker": "Host",
                        "start_seconds": 255,
                        "end_seconds": 257,
                        "text": "Yeah, because we just picture a giant snowball."
                },
                {
                        "id": "t42",
                        "speaker": "Co-Host",
                        "start_seconds": 257,
                        "end_seconds": 263,
                        "text": "Exactly. But in planetary science, the word ices doesn't mean frozen water cubes like you have in your freezer at home."
                },
                {
                        "id": "t43",
                        "speaker": "Host",
                        "start_seconds": 263,
                        "end_seconds": 264,
                        "text": "Right."
                },
                {
                        "id": "t44",
                        "speaker": "Co-Host",
                        "start_seconds": 264,
                        "end_seconds": 270,
                        "text": "It refers to elements that are heavier than hydrogen and helium, so specifically things like water, ammonia, and methane."
                },
                {
                        "id": "t45",
                        "speaker": "Host",
                        "start_seconds": 270,
                        "end_seconds": 271,
                        "text": "Okay."
                },
                {
                        "id": "t46",
                        "speaker": "Co-Host",
                        "start_seconds": 271,
                        "end_seconds": 280,
                        "text": "And those were in a solid icy state when the planet originally formed billions of years ago. But today, deep inside Neptune, those materials are absolutely not frozen solid."
                },
                {
                        "id": "t47",
                        "speaker": "Host",
                        "start_seconds": 280,
                        "end_seconds": 281,
                        "text": "Because of the pressure, right?"
                },
                {
                        "id": "t48",
                        "speaker": "Co-Host",
                        "start_seconds": 281,
                        "end_seconds": 292,
                        "text": "Yes. Because the planet is so massive, the gravity creates just incomprehensible pressure. As you descend, the atmosphere transitions seamlessly into a supercritical fluid."
                },
                {
                        "id": "t49",
                        "speaker": "Host",
                        "start_seconds": 292,
                        "end_seconds": 293,
                        "text": "Wait, seamlessly?"
                },
                {
                        "id": "t50",
                        "speaker": "Co-Host",
                        "start_seconds": 293,
                        "end_seconds": 294,
                        "text": "Like there's no boundary."
                },
                {
                        "id": "t51",
                        "speaker": "Host",
                        "start_seconds": 294,
                        "end_seconds": 295,
                        "text": "No boundary at all."
                },
                {
                        "id": "t52",
                        "speaker": "Co-Host",
                        "start_seconds": 295,
                        "end_seconds": 305,
                        "text": "No boundary at all. You wouldn't hit a surface. You just gradually move from a thick gas into this churning, hot, dense soup of fluid water, ammonia, and methane."
                },
                {
                        "id": "t53",
                        "speaker": "Host",
                        "start_seconds": 305,
                        "end_seconds": 307,
                        "text": "Just a hot pressurized soup."
                },
                {
                        "id": "t54",
                        "speaker": "Co-Host",
                        "start_seconds": 307,
                        "end_seconds": 315,
                        "text": "A very hot soup. And the pressure is so extreme it fundamentally alters molecular bonds. It creates environments like superionic water."
                },
                {
                        "id": "t55",
                        "speaker": "Host",
                        "start_seconds": 315,
                        "end_seconds": 318,
                        "text": "Superionic water. What does that even mean?"
                },
                {
                        "id": "t56",
                        "speaker": "Co-Host",
                        "start_seconds": 318,
                        "end_seconds": 329,
                        "text": "It's basically a state of matter where oxygen crystallizes and the hydrogen ions just float freely around it. So it's essentially a hot, electrically conductive black ice."
                },
                {
                        "id": "t57",
                        "speaker": "Host",
                        "start_seconds": 329,
                        "end_seconds": 341,
                        "text": "Okay, let's unpack this, because you just described a churning, pressurized, electrically conductive fluid interior, and that brings us right back to those 2,000 kilometer per hour winds I mentioned at the start."
                },
                {
                        "id": "t58",
                        "speaker": "Co-Host",
                        "start_seconds": 341,
                        "end_seconds": 342,
                        "text": "Yes, the winds."
                },
                {
                        "id": "t59",
                        "speaker": "Host",
                        "start_seconds": 342,
                        "end_seconds": 350,
                        "text": "I am really struggling to reconcile the energy budget here. Because, okay, Neptune is roughly four and a half billion kilometers from the Sun."
                },
                {
                        "id": "t60",
                        "speaker": "Co-Host",
                        "start_seconds": 350,
                        "end_seconds": 354,
                        "text": "Correct. It's a distance so vast that it takes sunlight four hours just to travel there."
                },
                {
                        "id": "t61",
                        "speaker": "Host",
                        "start_seconds": 354,
                        "end_seconds": 364,
                        "text": "Right. Four hours at the literal speed of light. That means the sunlight hitting Neptune is something like a thousand times weaker than what we feel on a sunny day here on Earth."
                },
                {
                        "id": "t62",
                        "speaker": "Co-Host",
                        "start_seconds": 364,
                        "end_seconds": 365,
                        "text": "It's incredibly dim out there."
                },
                {
                        "id": "t63",
                        "speaker": "Host",
                        "start_seconds": 365,
                        "end_seconds": 374,
                        "text": "Right. And on our planet, the Sun is the engine for everything. The Sun heats the equator, that heat rises, cold air rushes in to fill the space, and boom, you have weather."
                },
                {
                        "id": "t64",
                        "speaker": "Co-Host",
                        "start_seconds": 374,
                        "end_seconds": 376,
                        "text": "You have winds, you have storms."
                },
                {
                        "id": "t65",
                        "speaker": "Host",
                        "start_seconds": 376,
                        "end_seconds": 392,
                        "text": "Exactly. But if Neptune is way out in the deep freeze of the outer solar system, entirely starved of solar radiation, how is it generating the fastest winds ever recorded? Where is the thermodynamic engine fueling these massive, violent dark storms if it's not the Sun?"
                },
                {
                        "id": "t66",
                        "speaker": "Co-Host",
                        "start_seconds": 392,
                        "end_seconds": 396,
                        "text": "Well, you've isolated one of the most aggressive debates in planetary meteorology right there."
                },
                {
                        "id": "t67",
                        "speaker": "Host",
                        "start_seconds": 396,
                        "end_seconds": 399,
                        "text": "Oh, really? So, we don't totally know."
                },
                {
                        "id": "t68",
                        "speaker": "Co-Host",
                        "start_seconds": 399,
                        "end_seconds": 405,
                        "text": "We have theories. Because if the Sun isn't paying the energy bill, the planet has to be paying it itself."
                },
                {
                        "id": "t69",
                        "speaker": "Host",
                        "start_seconds": 405,
                        "end_seconds": 406,
                        "text": "Makes sense."
                },
                {
                        "id": "t70",
                        "speaker": "Co-Host",
                        "start_seconds": 406,
                        "end_seconds": 411,
                        "text": "We know for a fact that Neptune radiates more than twice as much energy out into space as it receives from the Sun."
                },
                {
                        "id": "t71",
                        "speaker": "Host",
                        "start_seconds": 411,
                        "end_seconds": 413,
                        "text": "Wow. Twice as much."
                },
                {
                        "id": "t72",
                        "speaker": "Co-Host",
                        "start_seconds": 413,
                        "end_seconds": 429,
                        "text": "Yeah. So the leading theory is that this energy comes from primordial heat, heat that was left over from the planet's actual formation four and a half billion years ago. Neptune is essentially slowly contracting under its own massive gravity."
                },
                {
                        "id": "t73",
                        "speaker": "Host",
                        "start_seconds": 429,
                        "end_seconds": 430,
                        "text": "Oh, it's shrinking."
                },
                {
                        "id": "t74",
                        "speaker": "Co-Host",
                        "start_seconds": 430,
                        "end_seconds": 438,
                        "text": "Slowly, yes. And as it shrinks, that gravitational energy is converted into heat, which then radiates outward from the core."
                },
                {
                        "id": "t75",
                        "speaker": "Host",
                        "start_seconds": 438,
                        "end_seconds": 444,
                        "text": "So it's essentially like a dying planetary ember, just squeezing itself to stay warm."
                },
                {
                        "id": "t76",
                        "speaker": "Co-Host",
                        "start_seconds": 444,
                        "end_seconds": 450,
                        "text": "That's a great way to put it, yeah. That's one mechanism, but there's also a secondary, much more exotic theory."
                },
                {
                        "id": "t77",
                        "speaker": "Host",
                        "start_seconds": 450,
                        "end_seconds": 453,
                        "text": "Okay, I love exotic theories. Lay it on me."
                },
                {
                        "id": "t78",
                        "speaker": "Co-Host",
                        "start_seconds": 453,
                        "end_seconds": 461,
                        "text": "So at those extreme depths and pressures we just talked about, where that superionic water is, the methane molecules are literally crushed apart."
                },
                {
                        "id": "t79",
                        "speaker": "Host",
                        "start_seconds": 461,
                        "end_seconds": 464,
                        "text": "The pressure just breaks the molecules."
                },
                {
                        "id": "t80",
                        "speaker": "Co-Host",
                        "start_seconds": 464,
                        "end_seconds": 471,
                        "text": "Exactly. The carbon atoms separate completely from the hydrogen, and then that carbon is compressed into diamonds."
                },
                {
                        "id": "t81",
                        "speaker": "Host",
                        "start_seconds": 471,
                        "end_seconds": 472,
                        "text": "Wait, actual diamonds."
                },
                {
                        "id": "t82",
                        "speaker": "Co-Host",
                        "start_seconds": 472,
                        "end_seconds": 474,
                        "text": "Actual diamonds."
                },
                {
                        "id": "t83",
                        "speaker": "Host",
                        "start_seconds": 474,
                        "end_seconds": 475,
                        "text": "Like literal diamonds."
                },
                {
                        "id": "t84",
                        "speaker": "Co-Host",
                        "start_seconds": 475,
                        "end_seconds": 481,
                        "text": "Literal diamonds. And because these diamonds are heavier than the surrounding fluid, they sink toward the core."
                },
                {
                        "id": "t85",
                        "speaker": "Host",
                        "start_seconds": 481,
                        "end_seconds": 482,
                        "text": "Oh my god."
                },
                {
                        "id": "t86",
                        "speaker": "Co-Host",
                        "start_seconds": 482,
                        "end_seconds": 489,
                        "text": "So imagine a relentless, global rain of diamonds slowly sinking thousands of kilometers through this fluid."
                },
                {
                        "id": "t87",
                        "speaker": "Host",
                        "start_seconds": 489,
                        "end_seconds": 491,
                        "text": "That is the most incredibly sci-fi thing I've ever heard."
                },
                {
                        "id": "t88",
                        "speaker": "Co-Host",
                        "start_seconds": 491,
                        "end_seconds": 492,
                        "text": "That's amazing, right?"
                },
                {
                        "id": "t89",
                        "speaker": "Host",
                        "start_seconds": 492,
                        "end_seconds": 493,
                        "text": "Yeah."
                },
                {
                        "id": "t90",
                        "speaker": "Co-Host",
                        "start_seconds": 493,
                        "end_seconds": 510,
                        "text": "And as they sink, they create friction. That friction releases gravitational potential energy as heat. So this internal furnace, whether it's from the planetary contraction or the diamond rain, or maybe a combination of both, it boils up from the interior, and that drives these massive convection currents up into the atmosphere."
                },
                {
                        "id": "t91",
                        "speaker": "Host",
                        "start_seconds": 510,
                        "end_seconds": 514,
                        "text": "And because there's no solid surface, there is literally nothing to stop the wind."
                },
                {
                        "id": "t92",
                        "speaker": "Co-Host",
                        "start_seconds": 514,
                        "end_seconds": 515,
                        "text": "Precisely."
                },
                {
                        "id": "t93",
                        "speaker": "Host",
                        "start_seconds": 515,
                        "end_seconds": 524,
                        "text": "I mean, if you have a massive hurricane on Earth, it eventually hits a continent, right? It hits mountains, forests, land masses. All of that creates friction and just tears the storm apart."
                },
                {
                        "id": "t94",
                        "speaker": "Co-Host",
                        "start_seconds": 524,
                        "end_seconds": 526,
                        "text": "Right, land breaks up the weather systems."
                },
                {
                        "id": "t95",
                        "speaker": "Host",
                        "start_seconds": 526,
                        "end_seconds": 539,
                        "text": "But on Neptune, there's no topography. It's just a smooth, frictionless sphere of gas. So those convection currents get whipped around by the planet's rotation, and the winds just accelerate, and accelerate, and accelerate."
                },
                {
                        "id": "t96",
                        "speaker": "Co-Host",
                        "start_seconds": 539,
                        "end_seconds": 541,
                        "text": "There's nothing to slow them down."
                },
                {
                        "id": "t97",
                        "speaker": "Host",
                        "start_seconds": 541,
                        "end_seconds": 547,
                        "text": "It is literally like finding a roaring, massive bonfire inside a glacier, fueled entirely from the inside out."
                },
                {
                        "id": "t98",
                        "speaker": "Co-Host",
                        "start_seconds": 547,
                        "end_seconds": 565,
                        "text": "That's it, exactly. The lack of a solid surface is the absolute key to the sheer velocity of those 2,000 kilometer per hour winds. It proves that a planet doesn't need to be sitting right next to a star to be an incredibly active, violent, dynamic world. The planetary engine is entirely internal."
                },
                {
                        "id": "t99",
                        "speaker": "Host",
                        "start_seconds": 565,
                        "end_seconds": 578,
                        "text": "Wow. And you know, with an interior engine that violent, and gravity massive enough to literally crush carbon into diamonds, it makes total sense that Neptune's influence doesn't just stop at its atmosphere."
                },
                {
                        "id": "t100",
                        "speaker": "Co-Host",
                        "start_seconds": 578,
                        "end_seconds": 582,
                        "text": "Oh, no. Its gravity dominates everything in its neighborhood."
                },
                {
                        "id": "t101",
                        "speaker": "Host",
                        "start_seconds": 582,
                        "end_seconds": 589,
                        "text": "Right, because it has faint dusty rings, which I read are likely the pulverized remains of ancient moons that just got a little too close."
                },
                {
                        "id": "t102",
                        "speaker": "Co-Host",
                        "start_seconds": 589,
                        "end_seconds": 591,
                        "text": "Yeah, shredded by gravity."
                },
                {
                        "id": "t103",
                        "speaker": "Host",
                        "start_seconds": 591,
                        "end_seconds": 601,
                        "text": "And it has a current system of 16 known moons. And here's where it gets really interesting. We need to talk about its largest moon, Triton."
                },
                {
                        "id": "t104",
                        "speaker": "Co-Host",
                        "start_seconds": 601,
                        "end_seconds": 607,
                        "text": "Oh, Triton. Triton is arguably the most anomalous major moon in our entire solar system."
                },
                {
                        "id": "t105",
                        "speaker": "Host",
                        "start_seconds": 607,
                        "end_seconds": 609,
                        "text": "It makes absolutely no sense mechanically."
                },
                {
                        "id": "t106",
                        "speaker": "Co-Host",
                        "start_seconds": 609,
                        "end_seconds": 610,
                        "text": "None."
                },
                {
                        "id": "t107",
                        "speaker": "Host",
                        "start_seconds": 610,
                        "end_seconds": 619,
                        "text": "I mean every other major moon we look at orbits its host planet in the same direction the planet rotates. It's like water circling a drain; everything moves in unison, in the same direction."
                },
                {
                        "id": "t108",
                        "speaker": "Co-Host",
                        "start_seconds": 619,
                        "end_seconds": 623,
                        "text": "That's how solar system formation works, usually."
                },
                {
                        "id": "t109",
                        "speaker": "Host",
                        "start_seconds": 623,
                        "end_seconds": 633,
                        "text": "But Triton orbits in a retrograde direction. It orbits backwards. Neptune spins one way and Triton is just stubbornly driving the wrong way down a one-way street."
                },
                {
                        "id": "t110",
                        "speaker": "Co-Host",
                        "start_seconds": 633,
                        "end_seconds": 642,
                        "text": "Yeah, it's totally backwards. And if we connect this to the bigger picture, Triton's retrograde orbit completely rewrites how we view the history of the solar system itself."
                },
                {
                        "id": "t111",
                        "speaker": "Host",
                        "start_seconds": 642,
                        "end_seconds": 644,
                        "text": "Really? How so?"
                },
                {
                        "id": "t112",
                        "speaker": "Co-Host",
                        "start_seconds": 644,
                        "end_seconds": 653,
                        "text": "Well, think about the orderly, clockwork model we're all taught, where planets and moons all coalesced from the same spinning disk of dust all at the same time, moving the same way."
                },
                {
                        "id": "t113",
                        "speaker": "Host",
                        "start_seconds": 653,
                        "end_seconds": 654,
                        "text": "Right."
                },
                {
                        "id": "t114",
                        "speaker": "Co-Host",
                        "start_seconds": 654,
                        "end_seconds": 664,
                        "text": "That model cannot explain a massive moon orbiting backwards. The only physical way an object that large ends up in a retrograde orbit is if it wasn't born there in the first place."
                },
                {
                        "id": "t115",
                        "speaker": "Host",
                        "start_seconds": 664,
                        "end_seconds": 665,
                        "text": "It was stolen."
                },
                {
                        "id": "t116",
                        "speaker": "Co-Host",
                        "start_seconds": 665,
                        "end_seconds": 673,
                        "text": "Precisely. Triton is a captured object. Before it ever orbited Neptune, it was an independent planetary body in the Kuiper Belt."
                },
                {
                        "id": "t117",
                        "speaker": "Host",
                        "start_seconds": 673,
                        "end_seconds": 679,
                        "text": "Which is that massive donut-shaped ring of icy debris at the edge of the solar system, right? Where Pluto lives."
                },
                {
                        "id": "t118",
                        "speaker": "Co-Host",
                        "start_seconds": 679,
                        "end_seconds": 685,
                        "text": "Exactly. Triton likely spent millions, perhaps even billions of years just orbiting the Sun all on its own out there."
                },
                {
                        "id": "t119",
                        "speaker": "Host",
                        "start_seconds": 685,
                        "end_seconds": 701,
                        "text": "But how does a planet just grab something that massive? I mean, I imagine Triton was moving incredibly fast. If it just flew past Neptune, shouldn't it have just slingshotted away? Like you can't just catch a speeding bullet without something absorbing that energy."
                },
                {
                        "id": "t120",
                        "speaker": "Co-Host",
                        "start_seconds": 701,
                        "end_seconds": 712,
                        "text": "That is the crucial mechanical puzzle. You're completely right. The gravitational capture of a body the size of Triton requires a massive, massive loss of kinetic energy."
                },
                {
                        "id": "t121",
                        "speaker": "Host",
                        "start_seconds": 712,
                        "end_seconds": 715,
                        "text": "So where did the energy go?"
                },
                {
                        "id": "t122",
                        "speaker": "Co-Host",
                        "start_seconds": 715,
                        "end_seconds": 722,
                        "text": "Well, the prevailing theory—and this is just a brilliant piece of orbital mechanics—is that Triton was not a solo traveler."
                },
                {
                        "id": "t123",
                        "speaker": "Host",
                        "start_seconds": 722,
                        "end_seconds": 724,
                        "text": "Oh, it had a friend."
                },
                {
                        "id": "t124",
                        "speaker": "Co-Host",
                        "start_seconds": 724,
                        "end_seconds": 731,
                        "text": "It was likely part of a binary pair—two large Kuiper Belt objects orbiting each other, very similar to Pluto and its moon Charon."
                },
                {
                        "id": "t125",
                        "speaker": "Host",
                        "start_seconds": 731,
                        "end_seconds": 733,
                        "text": "Okay, I can picture that."
                },
                {
                        "id": "t126",
                        "speaker": "Co-Host",
                        "start_seconds": 733,
                        "end_seconds": 741,
                        "text": "So when this binary pair ventured just a little too close to Neptune, the immense gravity of the ice giant literally ripped the two objects apart."
                },
                {
                        "id": "t127",
                        "speaker": "Host",
                        "start_seconds": 741,
                        "end_seconds": 742,
                        "text": "Oh wow."
                },
                {
                        "id": "t128",
                        "speaker": "Co-Host",
                        "start_seconds": 742,
                        "end_seconds": 756,
                        "text": "Yeah. One object was flung out into deep space at extreme velocity. And by transferring its momentum to its partner during that violent ejection, it allowed Triton to slow down just enough to become permanently trapped in Neptune's gravity well."
                },
                {
                        "id": "t129",
                        "speaker": "Host",
                        "start_seconds": 756,
                        "end_seconds": 767,
                        "text": "That is nuts. It is essentially a violent cosmic exchange. Neptune just sacrificed half of this binary system to the void just to capture the other half."
                },
                {
                        "id": "t130",
                        "speaker": "Co-Host",
                        "start_seconds": 767,
                        "end_seconds": 769,
                        "text": "It's ruthless orbital physics."
                },
                {
                        "id": "t131",
                        "speaker": "Host",
                        "start_seconds": 769,
                        "end_seconds": 779,
                        "text": "It really is. It tells us that our solar system isn't just this, you know, static display of rocks sitting peacefully. It has a violent, dynamic, migrating history."
                },
                {
                        "id": "t132",
                        "speaker": "Co-Host",
                        "start_seconds": 779,
                        "end_seconds": 790,
                        "text": "It is a history of utter chaos. The planets didn't just quietly settle into their current positions. They moved, they migrated, they threw objects at each other, and they captured rogue worlds."
                },
                {
                        "id": "t133",
                        "speaker": "Host",
                        "start_seconds": 790,
                        "end_seconds": 796,
                        "text": "And the really tragic part of Triton's story is that its capture actually doomed it."
                },
                {
                        "id": "t134",
                        "speaker": "Co-Host",
                        "start_seconds": 796,
                        "end_seconds": 799,
                        "text": "Yes. It's a slow death sentence."
                },
                {
                        "id": "t135",
                        "speaker": "Host",
                        "start_seconds": 799,
                        "end_seconds": 808,
                        "text": "Because it is in that retrograde orbit, the gravitational tidal forces are slowly robbing Triton of its orbital energy. So it is spiraling inward."
                },
                {
                        "id": "t136",
                        "speaker": "Co-Host",
                        "start_seconds": 808,
                        "end_seconds": 810,
                        "text": "Very slowly, but yes."
                },
                {
                        "id": "t137",
                        "speaker": "Host",
                        "start_seconds": 810,
                        "end_seconds": 821,
                        "text": "Over the next few billion years, it will eventually cross the Roche limit, which is the point where Neptune's gravity will just literally tear the moon completely apart."
                },
                {
                        "id": "t138",
                        "speaker": "Co-Host",
                        "start_seconds": 821,
                        "end_seconds": 823,
                        "text": "It'll be completely pulverized."
                },
                {
                        "id": "t139",
                        "speaker": "Host",
                        "start_seconds": 823,
                        "end_seconds": 829,
                        "text": "And transform Triton into this massive, spectacular ring system that might honestly rival Saturn's."
                },
                {
                        "id": "t140",
                        "speaker": "Co-Host",
                        "start_seconds": 829,
                        "end_seconds": 832,
                        "text": "It'll be a beautiful ring, but, yeah, poor Triton."
                },
                {
                        "id": "t141",
                        "speaker": "Host",
                        "start_seconds": 832,
                        "end_seconds": 844,
                        "text": "That is incredible to think about. And you know, the timeline of this system is just entirely divorced from our concept of history. Speaking of timelines, we really have to look at Neptune's own orbital mechanics."
                },
                {
                        "id": "t142",
                        "speaker": "Co-Host",
                        "start_seconds": 844,
                        "end_seconds": 846,
                        "text": "The time scales are staggering."
                },
                {
                        "id": "t143",
                        "speaker": "Host",
                        "start_seconds": 846,
                        "end_seconds": 864,
                        "text": "Because of how incredibly far away it is, its path around the Sun is massive, and it is moving at a much slower relative speed than Earth. It takes Neptune 165 Earth years to complete one single orbit. One Neptune year is 165 Earth years."
                },
                {
                        "id": "t144",
                        "speaker": "Co-Host",
                        "start_seconds": 864,
                        "end_seconds": 868,
                        "text": "The math on that fundamentally recontextualizes human history, I think."
                },
                {
                        "id": "t145",
                        "speaker": "Host",
                        "start_seconds": 868,
                        "end_seconds": 877,
                        "text": "It really does. Think about this: Neptune was discovered by astronomers mathematically before it was seen observationally, way back in 1846."
                },
                {
                        "id": "t146",
                        "speaker": "Co-Host",
                        "start_seconds": 877,
                        "end_seconds": 880,
                        "text": "Right, they noticed irregularities in Uranus's orbit."
                },
                {
                        "id": "t147",
                        "speaker": "Host",
                        "start_seconds": 880,
                        "end_seconds": 894,
                        "text": "Exactly. But it took until the year 2011 for Neptune to complete a single orbit since its discovery. I was looking at these dates before we started, and the amount of human history that happened in a single Neptune year is staggering."
                },
                {
                        "id": "t148",
                        "speaker": "Co-Host",
                        "start_seconds": 894,
                        "end_seconds": 896,
                        "text": "Oh, it's pretty much modern history."
                },
                {
                        "id": "t149",
                        "speaker": "Host",
                        "start_seconds": 896,
                        "end_seconds": 915,
                        "text": "Yeah. The American Civil War, the invention of the telephone, the airplane, two World Wars, the moon landing, the invention of the internet. Entire generations of human beings lived, made history, aged, and passed away. And during all of that time, Neptune hadn't even celebrated its first birthday since we found it."
                },
                {
                        "id": "t150",
                        "speaker": "Co-Host",
                        "start_seconds": 915,
                        "end_seconds": 922,
                        "text": "That's wild. And it brings us right back to our initial premise, honestly. The universe does not care about our biological clocks."
                },
                {
                        "id": "t151",
                        "speaker": "Host",
                        "start_seconds": 922,
                        "end_seconds": 923,
                        "text": "Not at all."
                },
                {
                        "id": "t152",
                        "speaker": "Co-Host",
                        "start_seconds": 923,
                        "end_seconds": 933,
                        "text": "A 165-year orbit is just a single casual revolution for this giant. When we look up at the night sky, we are forced to confront our own ephemerality."
                },
                {
                        "id": "t153",
                        "speaker": "Host",
                        "start_seconds": 933,
                        "end_seconds": 934,
                        "text": "Yeah, how fleeting we are."
                },
                {
                        "id": "t154",
                        "speaker": "Co-Host",
                        "start_seconds": 934,
                        "end_seconds": 946,
                        "text": "We measure our lives in these tiny, frantic increments of days and years, but planetary rhythms operate on a scale that makes human history look like a brief flash of static."
                },
                {
                        "id": "t155",
                        "speaker": "Host",
                        "start_seconds": 946,
                        "end_seconds": 947,
                        "text": "A blink of an eye."
                },
                {
                        "id": "t156",
                        "speaker": "Co-Host",
                        "start_seconds": 947,
                        "end_seconds": 952,
                        "text": "And what makes it even more humbling is how incredibly limited our interaction with this system has been."
                },
                {
                        "id": "t157",
                        "speaker": "Host",
                        "start_seconds": 952,
                        "end_seconds": 964,
                        "text": "Exactly. Because it is so unbelievably far away, and its orbit is so massive, we have barely even scratched the surface of studying it. Only one human-made object has ever visited Neptune."
                },
                {
                        "id": "t158",
                        "speaker": "Co-Host",
                        "start_seconds": 964,
                        "end_seconds": 965,
                        "text": "Just one?"
                },
                {
                        "id": "t159",
                        "speaker": "Host",
                        "start_seconds": 965,
                        "end_seconds": 972,
                        "text": "NASA's Voyager 2 spacecraft flew past it in August of 1989. And it didn't even stop to orbit. It couldn't."
                },
                {
                        "id": "t160",
                        "speaker": "Co-Host",
                        "start_seconds": 972,
                        "end_seconds": 973,
                        "text": "No, it was moving way too fast."
                },
                {
                        "id": "t161",
                        "speaker": "Host",
                        "start_seconds": 973,
                        "end_seconds": 979,
                        "text": "It just sailed past, snapping photos and taking readings as quickly as it could before it zoomed out into deep space."
                },
                {
                        "id": "t162",
                        "speaker": "Co-Host",
                        "start_seconds": 979,
                        "end_seconds": 989,
                        "text": "Yeah, Voyager 2's trajectory took advantage of a rare planetary alignment called the Grand Tour. It's an alignment that only happens once every 175 years."
                },
                {
                        "id": "t163",
                        "speaker": "Host",
                        "start_seconds": 989,
                        "end_seconds": 991,
                        "text": "Huh, talk about timing."
                },
                {
                        "id": "t164",
                        "speaker": "Co-Host",
                        "start_seconds": 991,
                        "end_seconds": 1001,
                        "text": "Seriously. It used the gravity of Jupiter, Saturn, and Uranus to slingshot itself all the way out to Neptune. By the time it arrived, it had been traveling for 12 years."
                },
                {
                        "id": "t165",
                        "speaker": "Host",
                        "start_seconds": 1001,
                        "end_seconds": 1003,
                        "text": "12 years in the dark."
                },
                {
                        "id": "t166",
                        "speaker": "Co-Host",
                        "start_seconds": 1003,
                        "end_seconds": 1012,
                        "text": "And the encounter itself was so brief. Because of the incredible speeds involved, the most critical observations were taken over a matter of mere hours."
                },
                {
                        "id": "t167",
                        "speaker": "Host",
                        "start_seconds": 1012,
                        "end_seconds": 1013,
                        "text": "Just a few hours."
                },
                {
                        "id": "t168",
                        "speaker": "Co-Host",
                        "start_seconds": 1013,
                        "end_seconds": 1031,
                        "text": "Almost everything we have discussed today—the 2,000 kilometer per hour winds, the great dark storms, the confirmation of those faint rings, the detailed images of Triton's frozen surface and its erupting geysers—nearly all of our primary data comes from that one fleeting flyby in 1989."
                },
                {
                        "id": "t169",
                        "speaker": "Host",
                        "start_seconds": 1031,
                        "end_seconds": 1042,
                        "text": "We have spent decades just analyzing the data from a single afternoon in 1989. That just completely shatters the illusion that we've got the solar system figured out."
                },
                {
                        "id": "t170",
                        "speaker": "Co-Host",
                        "start_seconds": 1042,
                        "end_seconds": 1045,
                        "text": "Oh, we've barely started. We've been doing this for how many centuries now?"
                },
                {
                        "id": "t171",
                        "speaker": "Host",
                        "start_seconds": 1045,
                        "end_seconds": 1064,
                        "text": "So we started this journey looking at what seemed like a serene blue optical illusion. And we descended through freezing clouds into this pressurized, superionic fluid ocean where diamonds might literally be raining down to the core."
                },
                {
                        "id": "t172",
                        "speaker": "Co-Host",
                        "start_seconds": 1064,
                        "end_seconds": 1065,
                        "text": "Such a wild image."
                },
                {
                        "id": "t173",
                        "speaker": "Host",
                        "start_seconds": 1065,
                        "end_seconds": 1098,
                        "text": "Right? So we found this internal heat engine driving supersonic winds and a rogue stolen moon driving backwards down an orbital highway, destined to be torn to shreds. And when you think of it, all of it is operating on this timeframe—this whole process we're watching now—it makes our existence look like a literal blink."
                },
                {
                        "id": "t174",
                        "speaker": "Co-Host",
                        "start_seconds": 1098,
                        "end_seconds": 1101,
                        "text": "Which leaves us with a final thought to ponder, I think."
                },
                {
                        "id": "t175",
                        "speaker": "Host",
                        "start_seconds": 1101,
                        "end_seconds": 1102,
                        "text": "Go for it."
                },
                {
                        "id": "t176",
                        "speaker": "Co-Host",
                        "start_seconds": 1102,
                        "end_seconds": 1116,
                        "text": "We pulled back the curtain on a violent, chaotic, and chemically bizarre world based almost entirely on a few hours of data collected by 1970s technology hurtling past at tens of thousands of kilometers per hour."
                },
                {
                        "id": "t177",
                        "speaker": "Host",
                        "start_seconds": 1116,
                        "end_seconds": 1117,
                        "text": "Right."
                },
                {
                        "id": "t178",
                        "speaker": "Co-Host",
                        "start_seconds": 1117,
                        "end_seconds": 1138,
                        "text": "If that single brief glimpse was enough to fundamentally disrupt our understanding of planetary physics, imagine what is still hiding in the dark out there—what chemical processes, what massive storms, what active geology is happening right now, four and a half billion kilometers away, in a system that we haven't touched in nearly 40 years."
                },
                {
                        "id": "t179",
                        "speaker": "Host",
                        "start_seconds": 1138,
                        "end_seconds": 1139,
                        "text": "Gives you chills."
                },
                {
                        "id": "t180",
                        "speaker": "Co-Host",
                        "start_seconds": 1139,
                        "end_seconds": 1144,
                        "text": "It is simply waiting for a future generation to finally go back and uncover the rest of the story."
                },
                {
                        "id": "t181",
                        "speaker": "Host",
                        "start_seconds": 1144,
                        "end_seconds": 1165,
                        "text": "That is the perfect way to look at it. The next time you step outside on a clear night, try to spot where the outer planets sit in the darkness. Remember that beneath that tranquil, silent cosmic ocean, our little blue mystery is still furiously churning, silently keeping its secrets for tomorrow. Thanks for taking this journey beyond the stars with us on this deep dive."
                }
        ]
}]

    for item in raw_items:
        item["word_count"] = _count_turns_words(item["turns"])
    return raw_items
