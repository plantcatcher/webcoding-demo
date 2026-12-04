/* The Grammar Garden — interactions */
(() => {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ============================================================
     COVER ILLUSTRATIONS (pure SVG, one per article)
     ============================================================ */
  const COVERS = {
    comma: `
      <svg viewBox="0 0 400 210" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="400" height="210" fill="#efe7d2"/>
        <path d="M0 168c46-16 82 10 126-4s88-20 128-6 100 12 146-6v58H0Z" fill="#dbe3cf"/>
        <path d="M60 176c4-22 16-36 34-44-4 20-14 34-34 44Z" fill="#4f6b4a"/>
        <path d="M338 172c-6-20-18-32-36-38 5 19 16 31 36 38Z" fill="#4f6b4a" opacity=".8"/>
        <circle cx="205" cy="92" r="56" fill="#fffdf6" stroke="#c2683f" stroke-width="2"/>
        <path d="M214 62c14 0 24 10 24 24 0 18-12 32-28 44 2-16 6-26 14-32-12 4-20 12-24 22-2-26 0-58 14-58Z" fill="#c2683f"/>
        <circle cx="92" cy="58" r="3" fill="#d9a441"/><circle cx="318" cy="48" r="2.5" fill="#d9a441"/>
        <circle cx="352" cy="96" r="2" fill="#4f6b4a"/><circle cx="48" cy="108" r="2" fill="#4f6b4a"/>
        <path d="M120 44c0-8 6-14 14-14M300 140c8 0 14 6 14 14" stroke="#4f6b4a" stroke-width="2" stroke-linecap="round"/>
      </svg>`,
    magnifier: `
      <svg viewBox="0 0 400 210" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="400" height="210" fill="#f0ead8"/>
        <path d="M0 44h400M0 84h400M0 124h400M0 164h400" stroke="#d8d0bb" stroke-width="1"/>
        <circle cx="182" cy="98" r="54" fill="#fffdf6" stroke="#4f6b4a" stroke-width="6"/>
        <circle cx="182" cy="98" r="54" fill="#d9a441" fill-opacity=".12"/>
        <path d="M222 138l44 44" stroke="#4f6b4a" stroke-width="12" stroke-linecap="round"/>
        <text x="150" y="112" font-family="Georgia,serif" font-size="42" fill="#23291f" font-style="italic">word</text>
        <path d="M300 62c10 4 16 12 18 22-12-2-20-10-18-22Z" fill="#4f6b4a"/>
        <path d="M306 96v30" stroke="#4f6b4a" stroke-width="2" stroke-linecap="round"/>
        <circle cx="64" cy="150" r="4" fill="#c2683f"/><circle cx="344" cy="40" r="3" fill="#d9a441"/>
      </svg>`,
    pen: `
      <svg viewBox="0 0 400 210" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="400" height="210" fill="#efe6d6"/>
        <path d="M48 30h304a6 6 0 0 1 6 6v150a6 6 0 0 1-6 6H48a6 6 0 0 1-6-6V36a6 6 0 0 1 6-6Z" fill="#fffdf6" stroke="#d8d0bb"/>
        <path d="M72 68h180M72 92h220M72 116h150M72 140h200" stroke="#cfc7b1" stroke-width="3" stroke-linecap="round"/>
        <path d="M272 24l30 30-104 104-38 8 8-38L272 24Z" fill="#c2683f"/>
        <path d="M272 24l30 30-14 14-30-30 14-14Z" fill="#a9542f"/>
        <path d="M168 150l-8 8 8-38 30 30-30 0Z" fill="#23291f"/>
        <circle cx="330" cy="170" r="18" fill="#d9a441" fill-opacity=".3"/>
        <path d="M330 156c8 4 12 10 12 18-8-1-13-7-12-18Z" fill="#4f6b4a"/>
      </svg>`,
    bubbles: `
      <svg viewBox="0 0 400 210" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="400" height="210" fill="#eef0e2"/>
        <path d="M62 40h180a14 14 0 0 1 14 14v62a14 14 0 0 1-14 14H108l-30 26v-26H62a14 14 0 0 1-14-14V54a14 14 0 0 1 14-14Z" fill="#fffdf6" stroke="#4f6b4a" stroke-width="2"/>
        <path d="M82 74h140M82 96h100" stroke="#4f6b4a" stroke-width="3" stroke-linecap="round" opacity=".55"/>
        <path d="M208 98h122a14 14 0 0 1 14 14v50a14 14 0 0 1-14 14h-40l-24 22v-22h-58a14 14 0 0 1-14-14v-50a14 14 0 0 1 14-14Z" fill="#c2683f"/>
        <path d="M226 128h96M226 148h64" stroke="#fffdf6" stroke-width="3" stroke-linecap="round" opacity=".7"/>
        <circle cx="346" cy="48" r="4" fill="#d9a441"/><circle cx="30" cy="170" r="3" fill="#c2683f"/>
      </svg>`,
    waves: `
      <svg viewBox="0 0 400 210" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="400" height="210" fill="#f2ead6"/>
        <circle cx="200" cy="105" r="42" fill="#fffdf6" stroke="#c2683f" stroke-width="2"/>
        <path d="M188 88v34M188 88c0 0 20 0 20 10s-20 10-20 10" stroke="#23291f" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path d="M138 105c-10-18-10-36 0-54M122 105c-18-28-18-56 0-84M262 105c10-18 10-36 0-54M278 105c18-28 18-56 0-84" stroke="#4f6b4a" stroke-width="3" stroke-linecap="round" opacity=".65"/>
        <path d="M138 135c-10 18-10 36 0 54M122 135c-18 28-18 56 0 84M262 135c10 18 10 36 0 54M278 135c18 28 18 56 0 84" stroke="#d9a441" stroke-width="3" stroke-linecap="round" opacity=".7"/>
        <circle cx="330" cy="52" r="4" fill="#c2683f"/><circle cx="66" cy="164" r="3" fill="#4f6b4a"/>
      </svg>`,
    map: `
      <svg viewBox="0 0 400 210" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="400" height="210" fill="#eef0e0"/>
        <path d="M0 152c54-30 96 4 150-18s94-42 150-20 70 18 100 8v88H0Z" fill="#dbe3cf"/>
        <path d="M52 160c30-40 54-26 78-58s44-56 76-46 38 50 72 54 52-16 78-8" stroke="#c2683f" stroke-width="3" stroke-dasharray="8 8" fill="none"/>
        <circle cx="52" cy="160" r="9" fill="#4f6b4a"/><circle cx="130" cy="102" r="7" fill="#d9a441"/>
        <circle cx="206" cy="56" r="7" fill="#d9a441"/><circle cx="282" cy="110" r="7" fill="#d9a441"/>
        <path d="M356 52c0 14-14 26-14 26s-14-12-14-26a14 14 0 0 1 28 0Z" fill="#c2683f"/>
        <circle cx="342" cy="52" r="5" fill="#fffdf6"/>
        <path d="M70 40h44M70 52h28" stroke="#4f6b4a" stroke-width="2" stroke-linecap="round" opacity=".5"/>
      </svg>`,
    clock: `
      <svg viewBox="0 0 400 210" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="400" height="210" fill="#f0ead8"/>
        <circle cx="200" cy="105" r="66" fill="#fffdf6" stroke="#23291f" stroke-width="2"/>
        <circle cx="200" cy="105" r="58" stroke="#d9a441" stroke-width="1.5" stroke-dasharray="3 6"/>
        <path d="M200 105V64" stroke="#c2683f" stroke-width="4" stroke-linecap="round"/>
        <path d="M200 105l30 22" stroke="#23291f" stroke-width="4" stroke-linecap="round"/>
        <circle cx="200" cy="105" r="5" fill="#4f6b4a"/>
        <path d="M296 74c14-10 26-6 30 4-12 4-24 4-30-4Z" fill="#4f6b4a"/>
        <path d="M104 138c-14 10-26 6-30-4 12-4 24-4 30 4Z" fill="#4f6b4a" opacity=".7"/>
        <path d="M60 60c0-8 6-14 14-14M340 148c0 8-6 14-14 14" stroke="#c2683f" stroke-width="2" stroke-linecap="round"/>
      </svg>`,
    tree: `
      <svg viewBox="0 0 400 210" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="400" height="210" fill="#eef0e2"/>
        <path d="M200 190v-70M200 130c-20-10-34-26-40-48M200 120c18-12 30-28 34-50M200 148c-24 2-42-8-54-26M200 156c24 0 42-8 54-24" stroke="#4f6b4a" stroke-width="4" stroke-linecap="round"/>
        <circle cx="160" cy="80" r="26" fill="#dbe3cf" stroke="#4f6b4a" stroke-width="2"/>
        <circle cx="234" cy="68" r="24" fill="#f2ead6" stroke="#c2683f" stroke-width="2"/>
        <circle cx="146" cy="124" r="20" fill="#f2ead6" stroke="#d9a441" stroke-width="2"/>
        <circle cx="254" cy="132" r="20" fill="#dbe3cf" stroke="#4f6b4a" stroke-width="2"/>
        <circle cx="200" cy="44" r="18" fill="#c2683f" fill-opacity=".85"/>
        <text x="150" y="86" font-family="Georgia,serif" font-size="15" fill="#23291f" font-style="italic">say</text>
        <text x="222" y="74" font-family="Georgia,serif" font-size="15" fill="#23291f" font-style="italic">tell</text>
        <text x="132" y="130" font-family="Georgia,serif" font-size="15" fill="#23291f" font-style="italic">speak</text>
        <text x="236" y="138" font-family="Georgia,serif" font-size="15" fill="#23291f" font-style="italic">talk</text>
      </svg>`,
    semicolon: `
      <svg viewBox="0 0 400 210" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="400" height="210" fill="#f1ead6"/>
        <path d="M44 120h312" stroke="#23291f" stroke-width="2" opacity=".18"/>
        <path d="M196 52c26 0 44 20 44 46 0 34-22 58-52 76 4-30 12-46 26-56-20 6-34 20-40 38-2-46 2-104 22-104Z" fill="#4f6b4a"/>
        <circle cx="210" cy="150" r="7" fill="#4f6b4a"/>
        <path d="M298 58c12 2 20 10 22 22-14 0-22-8-22-22Z" fill="#c2683f"/>
        <path d="M302 84v34" stroke="#c2683f" stroke-width="2" stroke-linecap="round"/>
        <path d="M86 70c-10 0-18 8-18 18s8 18 18 18" stroke="#d9a441" stroke-width="3" stroke-linecap="round"/>
        <path d="M70 150c-10 0-18 8-18 18s8 18 18 18" stroke="#d9a441" stroke-width="3" stroke-linecap="round"/>
      </svg>`,
    dialogue: `
      <svg viewBox="0 0 400 210" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="400" height="210" fill="#eef0e2"/>
        <path d="M44 34h150a14 14 0 0 1 14 14v56a14 14 0 0 1-14 14h-58l-26 24v-24H44a14 14 0 0 1-14-14V48a14 14 0 0 1 14-14Z" fill="#fffdf6" stroke="#4f6b4a" stroke-width="2"/>
        <path d="M64 66h110M64 88h74" stroke="#4f6b4a" stroke-width="3" stroke-linecap="round" opacity=".5"/>
        <path d="M206 92h150a14 14 0 0 1 14 14v54a14 14 0 0 1-14 14h-60l-26 24v-24h-64a14 14 0 0 1-14-14v-54a14 14 0 0 1 14-14Z" fill="#c2683f"/>
        <path d="M226 120h110M226 142h78" stroke="#fffdf6" stroke-width="3" stroke-linecap="round" opacity=".7"/>
        <path d="M336 46c8 2 14 8 16 16-10 0-16-6-16-16Z" fill="#d9a441"/>
      </svg>`
  };

  const TAG_STYLES = {
    Grammar: ['#4f6b4a', '#4f6b4a1c'],
    Vocabulary: ['#b1702f', '#d9a44126'],
    Writing: ['#b95f37', '#c2683f1c'],
    Pronunciation: ['#4a6580', '#4a65801c']
  };

  /* ============================================================
     ARTICLES
     ============================================================ */
  const ARTICLES = [
    {
      id: 'comma-garden',
      title: 'The comma is a gardener, not a fence',
      tag: 'Grammar',
      minutes: 6,
      date: 'Nov 28, 2026',
      cover: 'comma',
      excerpt: 'Most comma mistakes come from treating punctuation as decoration. Think of it as a set of paths through a sentence — and every path should lead somewhere.',
      dek: 'A short walk through the four commas that do real work, and the two that mostly make noise.',
      body: [
        'A student once told me she added commas wherever a sentence "felt long." I understood the instinct. Commas look like little breaths on the page, and a long sentence does seem to need more air. But punctuation is not breathing. It is architecture.',
        'The comma has four dependable jobs. It separates items in a list. It sets off an introductory phrase. It marks the seam between two independent clauses joined by a conjunction. And it wraps around information that could be lifted out without breaking the sentence. Learn those four and you will handle ninety percent of what you write.',
        'The trouble starts when we treat the comma as a pause button. A pause is a matter of performance; a comma is a matter of structure. If you read your sentence aloud and stop wherever your voice drops, you will punctuate your lungs, not your grammar.',
        'There is one more thing worth knowing: the comma can change meaning without anyone noticing. "Let\'s eat, Grandma" and "Let\'s eat Grandma" differ by a single mark. Most of the time the stakes are lower, but the principle holds — the comma tells the reader how the pieces fit.'
      ],
      quote: 'A comma is not a rest. It is a signpost that says: this part is finished, and the next part is related.',
      takeaway: 'Before adding a comma, name its job: list, opener, clause seam, or aside. If you cannot name it, you probably do not need it.',
      quiz: [
        {
          q: 'Which sentence uses the comma correctly?',
          opts: [
            'We packed bread, cheese and apples, for the picnic.',
            'We packed bread, cheese, and apples for the picnic.',
            'We packed, bread cheese and apples for the picnic.'
          ],
          answer: 1,
          why: 'In a list of three or more items, commas separate the items. The serial comma before "and" is optional but consistent. No comma belongs before the prepositional phrase "for the picnic."'
        },
        {
          q: 'Choose the sentence with the correct comma before a conjunction.',
          opts: [
            'The rain stopped and we walked home.',
            'The rain stopped, and we walked home.',
            'The rain, stopped and we walked home.'
          ],
          answer: 1,
          why: '"The rain stopped" and "we walked home" are both independent clauses. When a coordinating conjunction joins them, a comma marks the seam.'
        },
        {
          q: 'Where does the comma belong in "My brother who lives in Leeds is a teacher"?',
          opts: [
            'After "brother" and after "Leeds"',
            'After "Leeds" only',
            'No comma is needed'
          ],
          answer: 2,
          why: 'If the clause "who lives in Leeds" is essential to identifying which brother, it takes no commas. Add commas only if the clause is extra information about a brother you have already identified.'
        }
      ]
    },
    {
      id: 'magnifier-words',
      title: 'Look closer: how to learn a word properly',
      tag: 'Vocabulary',
      minutes: 7,
      date: 'Nov 21, 2026',
      cover: 'magnifier',
      excerpt: 'A dictionary definition is a starting point, not a destination. The real meaning of a word lives in the sentences people build with it.',
      dek: 'Why collocations, register, and one good example matter more than a longer word list.',
      body: [
        'When we meet a new word, most of us do the same thing: look it up, read the definition, nod, and move on. A week later the word is gone. The definition was never the problem. The problem is that we filed the word as a fact instead of learning it as a habit.',
        'Words live in company. "Make" and "do" are both common, but we make a decision and do the washing. "Heavy" rain is normal; "weighty" rain is not, even though both words mean roughly the same thing. These partnerships are called collocations, and they are what make a sentence sound native rather than translated.',
        'Register matters just as much. "Kids" belongs in a chat with a friend; "children" belongs in a school report; "offspring" belongs in a biology paper. A word can be perfectly correct and still be the wrong word for the room.',
        'So here is a better routine. When you meet a word you want to keep, copy the sentence you found it in. Then write one sentence of your own about your own life. Say it out loud once. That is five minutes, and it will outlast an hour of scrolling through word lists.'
      ],
      quote: 'You do not know a word until you know what it keeps company with.',
      takeaway: 'For every new word, record one real sentence, one collocation, and one note about where the word belongs.',
      quiz: [
        {
          q: 'Which collocation is the most natural in standard English?',
          opts: ['do a decision', 'make a decision', 'take a decision of'],
          answer: 1,
          why: '"Make a decision" is the standard collocation. "Do a decision" is not used. Some varieties say "take a decision," but it is less common and never takes "of."'
        },
        {
          q: 'Which word fits a formal school report?',
          opts: ['The kids did well this term.', 'The children performed well this term.', 'The offspring did well this term.'],
          answer: 1,
          why: '"Children" is neutral and appropriate. "Kids" is informal; "offspring" is technical or humorous and would sound strange in a school report.'
        },
        {
          q: 'What is the best first step when you meet a useful new word?',
          opts: ['Memorise its definition in isolation', 'Copy the sentence you found it in', 'Add it to a list of 100 words'],
          answer: 1,
          why: 'The sentence shows the word in context, including its grammar and its companions. A definition alone rarely sticks.'
        }
      ]
    },
    {
      id: 'sentence-rhythm',
      title: 'The sentence has a pulse. Learn to hear it.',
      tag: 'Writing',
      minutes: 8,
      date: 'Nov 14, 2026',
      cover: 'pen',
      excerpt: 'Good prose is not a string of correct sentences. It is a rhythm — long, short, long — and the writer is the one keeping time.',
      dek: 'On sentence length, stress, and the quiet music that makes writing readable.',
      body: [
        'Read this aloud: "The committee met on Tuesday. It discussed the budget. The budget was approved. The meeting ended." Every sentence is correct. Every sentence is also the same length, the same shape, the same dull thud. Correctness alone does not make prose readable.',
        'English sentences carry stress at the end. The last few words land hardest, which is why "She opened the letter with trembling hands" feels different from "With trembling hands, she opened the letter." Same facts, different emphasis. The writer chooses where the weight falls.',
        'The most useful tool is contrast. A long, winding sentence that gathers several ideas and carries the reader along can be followed by a short one. That short sentence hits like a drum. Then the next long sentence has room to breathe again. This is not a formula; it is a sense of timing you can train.',
        'Try this exercise. Take a paragraph you have written and count the words in each sentence. If three or more in a row are within five words of each other, break one or merge two. You are not chasing variety for its own sake. You are giving the reader places to land.'
      ],
      quote: 'Prose rhythm is not decoration added at the end. It is the shape of the thought as it arrives.',
      takeaway: 'Read your draft aloud. Where you run out of breath, the sentence is probably too long; where you speed up without meaning to, it is probably too short.',
      quiz: [
        {
          q: 'Which revision creates the strongest contrast in rhythm?',
          opts: [
            'The storm arrived. The lights went out. We waited. The morning came.',
            'The storm arrived with a violence that shook the windows and sent the lights out across the whole street. We waited. By morning, the world was quiet again.',
            'The storm arrived and the lights went out and we waited and the morning came.'
          ],
          answer: 1,
          why: 'A long opening sentence followed by a short, flat "We waited" creates a strong beat. Option A is uniformly short; option C strings clauses together with "and," flattening the rhythm.'
        },
        {
          q: 'Where does the main stress usually fall in an English sentence?',
          opts: ['At the beginning', 'In the middle', 'Near the end'],
          answer: 2,
          why: 'English tends to place emphasis at the end of a sentence. The final words carry the most weight, so writers move important information there.'
        },
        {
          q: 'You find four consecutive sentences of 18, 20, 19, and 21 words. What is the best fix?',
          opts: ['Make all four shorter', 'Break one and merge two others', 'Add more adjectives'],
          answer: 1,
          why: 'The problem is monotony, not length. Varying the pattern — one short sentence, one longer one — restores rhythm without losing content.'
        }
      ]
    },
    {
      id: 'small-talk',
      title: 'Small talk is a grammar of its own',
      tag: 'Pronunciation',
      minutes: 5,
      date: 'Nov 7, 2026',
      cover: 'bubbles',
      excerpt: 'The phrases that keep a conversation alive are short, soft, and almost invisible on the page. Here is how they actually sound.',
      dek: 'Why "How\'s it going?" is not a question, and other truths about conversational English.',
      body: [
        'Learners often prepare for conversation by studying questions. But real conversation runs on a different engine: short responses, softeners, and the small noises we make to show we are listening. On paper they look trivial. In speech they are the difference between a conversation and an interrogation.',
        '"How\'s it going?" is technically a question, but it usually expects "Good, you?" rather than a report on your week. The same is true of "How are you?" and "What\'s up?" These are greetings wearing question marks. Answering them too fully can feel strangely formal.',
        'Then there are the softeners. "Actually," "I mean," "sort of," "to be honest" — these phrases do not add information. They manage the social temperature. "That\'s wrong" is a verdict. "I think that might be slightly off" is an invitation to talk. The grammar of small talk is the grammar of not cornering people.',
        'The best way to learn this layer is not from a textbook but from a transcript. Watch a short interview with subtitles, then read the subtitles without the sound. Notice how many of the words are doing social work rather than carrying meaning. That is the grammar you were missing.'
      ],
      quote: 'Fluency is not knowing more words. It is knowing which small words keep the door open.',
      takeaway: 'Learn three softeners and three listening noises. Use them in your next conversation and notice how much longer it lasts.',
      quiz: [
        {
          q: 'Someone asks "How\'s it going?" What is the most natural reply?',
          opts: ['I have had a difficult week at work, thank you for asking.', 'Good, thanks — you?', 'It is going.'],
          answer: 1,
          why: '"Good, thanks — you?" matches the ritual. A long report is grammatically fine but socially mismatched. "It is going" is a joke reply, not a default.'
        },
        {
          q: 'Which phrase softens a disagreement?',
          opts: ['You are wrong.', 'That is not correct.', 'I think that might be slightly off.'],
          answer: 2,
          why: 'Softeners such as "I think," "might," and "slightly" lower the social temperature. The other two are direct verdicts.'
        },
        {
          q: 'What do fillers like "I mean" and "sort of" usually do?',
          opts: ['Add factual information', 'Manage the social tone of the conversation', 'Correct a grammar mistake'],
          answer: 1,
          why: 'They are pragmatic markers. They signal hesitation, soften a claim, or keep the floor while you think — they carry social meaning, not facts.'
        }
      ]
    },
    {
      id: 'preposition-map',
      title: 'A map of prepositions (and why it is not random)',
      tag: 'Grammar',
      minutes: 9,
      date: 'Oct 31, 2026',
      cover: 'map',
      excerpt: 'In, on, at, by, for, with — learners are often told to memorise them. But prepositions follow patterns, and the patterns are visual.',
      dek: 'From containers to surfaces to points, a spatial logic that explains most of the "exceptions."',
      body: [
        'Prepositions are the great complaint of English learners. Why are we "in a car" but "on a bus"? Why "at the station" but "in the station"? The usual answer — "memorise it" — is unhelpful and, more importantly, not quite true.',
        'Start with three basic pictures. "In" is a container: something inside a boundary. "On" is a surface: something touching a line or plane. "At" is a point: a location without size. These pictures explain far more than they should. We are in a car because a car wraps around us like a container. We are on a bus because we stand or sit on its floor, a surface we share with others.',
        'Time uses the same pictures. "In" a month or year (a container of days), "on" a day (a point on the calendar surface), "at" a clock time (a precise point). The metaphor is consistent; only the domain changes.',
        'The "exceptions" are usually older pictures that have hardened into idiom. "At the station" treats the station as a point on your journey; "in the station" treats it as a building you are inside. Both are correct, and the choice depends on what you want the reader to picture. That is not randomness. That is meaning.'
      ],
      quote: 'Prepositions are tiny pictures. Once you see the picture, the rule stops being a rule.',
      takeaway: 'When a preposition surprises you, ask what shape it draws: container, surface, or point. The answer is usually hiding in the image.',
      quiz: [
        {
          q: 'Why do we say "on the bus" rather than "in the bus"?',
          opts: ['Because buses are large', 'Because we treat the bus floor as a shared surface', 'Because "in" is only for buildings'],
          answer: 1,
          why: 'The "on" picture is a surface. Passengers stand or sit on the floor of a bus, a shared surface. A car wraps around you like a container, so it takes "in."'
        },
        {
          q: 'Which sentence treats time as a container?',
          opts: ['We meet on Monday.', 'We meet at 9am.', 'We meet in December.'],
          answer: 2,
          why: 'A month is pictured as a container of days, so it takes "in." A day is a point on the calendar ("on"); a clock time is a precise point ("at").'
        },
        {
          q: 'Choose the most natural sentence.',
          opts: ['She arrived in the airport at midnight.', 'She arrived at the airport at midnight.', 'She arrived on the airport at midnight.'],
          answer: 1,
          why: '"At the airport" treats the airport as a point in a journey, which is the normal way we talk about arrival. "In the airport" is possible but shifts the picture to being inside the building.'
        }
      ]
    },
    {
      id: 'tense-clock',
      title: 'Tenses are not a timeline. They are a camera.',
      tag: 'Grammar',
      minutes: 7,
      date: 'Oct 24, 2026',
      cover: 'clock',
      excerpt: 'The present perfect confuses almost everyone until they stop thinking of time as a line and start thinking of it as a viewpoint.',
      dek: 'A gentler way to think about aspect, and why "I have eaten" is not just "I ate" with extra words.',
      body: [
        'Most grammar books draw tenses on a timeline: past on the left, present in the middle, future on the right. It is a tidy picture, and it causes a great deal of confusion. Time is not the only thing a tense expresses. The other thing is viewpoint — where the camera is standing.',
        'Compare "I ate lunch" and "I have eaten lunch." Both describe a completed meal. The difference is what the speaker is looking at. "I ate lunch" looks at a finished event in the past: it has a place, usually a time you could name. "I have eaten lunch" looks at the present result: the meal is done, and that fact matters now.',
        'This is why "I have eaten lunch yesterday" sounds wrong. "Yesterday" pins the event to a finished past moment, which pulls the camera back to the simple past. The present perfect refuses to be pinned; it keeps one foot in now.',
        'The continuous forms work the same way. "I was reading" zooms into the middle of an action; "I read" reports the whole thing from outside. Once you treat tense as a choice of camera angle rather than a position on a line, the "exceptions" start to look like consistent decisions.'
      ],
      quote: 'A tense does not only say when. It says where the speaker is standing.',
      takeaway: 'When choosing a tense, ask two questions: when did it happen, and what am I pointing at now?',
      quiz: [
        {
          q: 'Which sentence is correct?',
          opts: ['I have seen that film yesterday.', 'I saw that film yesterday.', 'I have saw that film yesterday.'],
          answer: 1,
          why: '"Yesterday" anchors the event to a finished past moment, so the simple past is required. The present perfect cannot take a definite finished time.'
        },
        {
          q: 'What does the present perfect usually connect?',
          opts: ['A past event and its present relevance', 'Two future plans', 'A habit and a command'],
          answer: 0,
          why: 'The present perfect keeps one foot in the present: the action is complete, but its result or relevance is current.'
        },
        {
          q: 'Which form zooms into the middle of an action?',
          opts: ['I read.', 'I was reading.', 'I had read.'],
          answer: 1,
          why: 'The past continuous places the camera inside an ongoing action, whereas the simple past reports the action as a whole.'
        }
      ]
    },
    {
      id: 'synonym-tree',
      title: 'Synonyms are cousins, not twins',
      tag: 'Vocabulary',
      minutes: 6,
      date: 'Oct 17, 2026',
      cover: 'tree',
      excerpt: 'No two words mean exactly the same thing. The moment you treat them as interchangeable, your sentences lose their precision.',
      dek: 'Say, tell, speak, talk — four words that look alike and behave nothing alike.',
      body: [
        'A thesaurus is a dangerous gift. It offers you "said" and "stated" and "remarked" as if they were the same coin in different pockets. They are not. Each word carries a history, a register, and a set of grammatical habits that the others do not share.',
        'Take the family of speaking verbs. You tell someone something. You say something to someone. You speak a language, or speak to a person, often in a more formal register. You talk to someone, usually about something, and usually at greater length. Four words, four different sentence shapes.',
        '"Tell" needs a listener: "She told me the news." "Say" does not: "She said the news was bad." You can say something without naming who heard it, but you cannot tell without someone being told. This is not a fine point of style; it is the grammar of the word.',
        'The same is true across the language. "House" and "home" overlap, but one is a building and the other is a feeling. "Childish" and "childlike" share a root and oppose each other in tone. Precision is not about using rarer words. It is about choosing the word whose habits match your sentence.'
      ],
      quote: 'Thesaurus entries are neighbours, not synonyms. Visit them, but check the address before you move in.',
      takeaway: 'Before swapping a word, check three things: its grammar, its register, and the feeling it carries.',
      quiz: [
        {
          q: 'Which sentence is grammatical?',
          opts: ['She said me the news.', 'She told me the news.', 'She told the news to.'],
          answer: 1,
          why: '"Tell" takes a listener as its object: tell someone something. "Say" does not take a person object directly; we say something to someone.'
        },
        {
          q: 'Which pair differs mainly in tone rather than meaning?',
          opts: ['childish / childlike', 'house / home', 'say / tell'],
          answer: 0,
          why: '"Childish" is negative and "childlike" is positive, though both describe child-like qualities. "House/home" differ in meaning, and "say/tell" differ in grammar.'
        },
        {
          q: 'What is the safest way to use a thesaurus?',
          opts: ['Replace every repeated word', 'Check grammar, register, and connotation first', 'Prefer the longest word offered'],
          answer: 1,
          why: 'A thesaurus lists neighbours, not equivalents. Grammar, register, and connotation decide whether a substitute actually fits.'
        }
      ]
    },
    {
      id: 'semicolon-bridge',
      title: 'The semicolon is a bridge, not a decoration',
      tag: 'Writing',
      minutes: 5,
      date: 'Oct 10, 2026',
      cover: 'semicolon',
      excerpt: 'Writers either love the semicolon or avoid it entirely. Both reactions miss the point: it does one job, and it does it well.',
      dek: 'When two sentences are close enough to hold hands.',
      body: [
        'The semicolon has a reputation problem. Some writers sprinkle it through their prose like parsley, hoping it will look sophisticated. Others refuse to use it at all, as if it were a punctuation mark for people who own too many books about punctuation. Both groups are overthinking a simple tool.',
        'A semicolon joins two independent clauses that are closely related. It says: these could be separate sentences, but the connection between them is strong enough to keep them in one. "The train was late; we missed the opening." Two complete sentences, one thought.',
        'What it is not: a colon, a comma, or a pause. A colon introduces an explanation or a list. A comma before two independent clauses without a conjunction creates a comma splice. A semicolon is not a dramatic pause — it is a structural joint, and it should be doing structural work.',
        'If you are unsure, try replacing the semicolon with a full stop. If the two sentences still read well and the connection still feels obvious, the semicolon is optional. If the full stop makes the link feel severed, the semicolon is earning its place.'
      ],
      quote: 'Use a semicolon when two sentences are holding hands. If they are merely standing near each other, let them stand apart.',
      takeaway: 'Test a semicolon by swapping in a full stop. If the meaning survives, the mark is optional; if the link breaks, keep it.',
      quiz: [
        {
          q: 'Which sentence uses a semicolon correctly?',
          opts: ['I packed a bag; and left.', 'The train was late; we missed the opening.', 'I packed; a bag, a map, and a coat.'],
          answer: 1,
          why: 'Both halves are independent clauses with a close relationship. Option A uses a semicolon before a conjunction with no second subject; option C uses it to introduce a list, which is a colon\'s job.'
        },
        {
          q: 'What is the main job of a semicolon?',
          opts: ['To introduce a list', 'To join two closely related independent clauses', 'To mark a dramatic pause'],
          answer: 1,
          why: 'The semicolon is a structural joint between two independent clauses. Colons introduce; semicolons join.'
        },
        {
          q: 'Which punctuation mark introduces an explanation?',
          opts: ['Semicolon', 'Colon', 'Comma'],
          answer: 1,
          why: 'A colon introduces an explanation, example, or list. A semicolon joins clauses of equal weight.'
        }
      ]
    },
    {
      id: 'dialogue-tags',
      title: 'Dialogue tags: let the words do the acting',
      tag: 'Writing',
      minutes: 6,
      date: 'Oct 3, 2026',
      cover: 'dialogue',
      excerpt: '“He said” is not boring. It is invisible, and invisible is exactly what a dialogue tag should be.',
      dek: 'On said-bookisms, punctuation inside quotes, and the quiet craft of letting characters speak.',
      body: [
        'New writers often worry that "said" is too plain. So they reach for "he exclaimed," "she retorted," "they opined." The result is a page of characters who cannot simply speak; every line arrives with a stage direction attached. The prose starts to sweat.',
        'The reason "said" works is that readers stop seeing it. It is a signpost, not a performance. The performance belongs to the dialogue itself. If the line is angry, the reader will hear the anger; you do not need to write "he snarled angrily." Trust the words.',
        'Punctuation inside quotation marks trips up even experienced writers. In British style, a comma or full stop usually sits outside the closing quote unless it belongs to the quoted speech; in American style, it sits inside. Choose one convention and keep it. Consistency matters more than the choice.',
        'A useful test: cover the dialogue tags and read only the spoken lines. If you can tell who is speaking and how they feel, the tags are doing their job. If you cannot, the problem is not the tag — it is the dialogue.'
      ],
      quote: 'A good dialogue tag is a waiter: present when needed, invisible when not.',
      takeaway: 'Default to "said" and "asked." Reserve louder tags for moments that truly need them.',
      quiz: [
        {
          q: 'Which tag is usually the safest default?',
          opts: ['He ejaculated', 'He said', 'He vociferated'],
          answer: 1,
          why: '"Said" is neutral and nearly invisible, letting the dialogue carry the emotion. The others draw attention to the tag itself.'
        },
        {
          q: 'What is a "said-bookism"?',
          opts: ['A book about dialogue', 'An elaborate substitute for "said"', 'A punctuation rule for quotes'],
          answer: 1,
          why: 'A said-bookism is a fancy replacement for "said" — such as "opined" or "retorted" — that often feels forced.'
        },
        {
          q: 'How can you test whether your dialogue tags are working?',
          opts: ['Count the adjectives', 'Read only the spoken lines and see if the scene still works', 'Replace every "said" with a stronger verb'],
          answer: 1,
          why: 'If the spoken lines alone convey who is speaking and how, the tags are doing their quiet job.'
        }
      ]
    },
    {
      id: 'read-aloud',
      title: 'Read it aloud: the cheapest editing tool you own',
      tag: 'Pronunciation',
      minutes: 5,
      date: 'Sep 26, 2026',
      cover: 'waves',
      excerpt: 'Your ear catches what your eye forgives. A single read-aloud pass will find more problems than an hour of staring.',
      dek: 'Why the mouth is a better proofreader than the eye, and how to use it.',
      body: [
        'Editing silently is a strange activity. Your eye moves faster than your understanding, skipping over small errors because it already knows what the sentence is supposed to say. The page becomes a mirror of your intention rather than a record of your words.',
        'Reading aloud breaks that spell. Your mouth has to pronounce every word, and your ear hears what actually made it onto the page. Repeated words, missing words, clumsy clauses, sentences that run out of breath — they all surface within a paragraph.',
        'The method is simple. Read at a normal speaking pace, not a dramatic one. When something trips you, stop and mark it. Do not fix it yet; keep reading to the end. The first pass is for finding, the second for fixing. Mixing the two slows you down and tempts you to defend the sentence instead of hearing it.',
        'You can also use your phone. Record yourself reading a paragraph, then listen back while following the text. The distance between your voice and your eye is where most of the remaining errors live. It feels awkward for about thirty seconds, and then it becomes the most reliable editing habit you have.'
      ],
      quote: 'The eye reads what you meant. The ear hears what you wrote.',
      takeaway: 'Read every draft aloud once before publishing. Mark problems, finish the pass, then fix them in a second sweep.',
      quiz: [
        {
          q: 'Why does reading aloud catch more errors?',
          opts: ['It makes you read faster', 'Your mouth must pronounce every word, so your ear hears what is actually written', 'It improves your vocabulary'],
          answer: 1,
          why: 'Silent reading lets the eye skip ahead and fill gaps from memory. Speaking forces every word to be present.'
        },
        {
          q: 'What is the recommended editing rhythm?',
          opts: ['Fix each problem as you find it', 'Find problems in one pass, fix them in a second', 'Read only the first and last sentences'],
          answer: 1,
          why: 'Separating finding from fixing keeps you from defending sentences mid-read and helps you hear the whole paragraph.'
        },
        {
          q: 'What does recording yourself add to the process?',
          opts: ['It makes editing unnecessary', 'It creates distance between your voice and your eye', 'It replaces the need to proofread'],
          answer: 1,
          why: 'Hearing your own reading back adds distance, which makes mismatches between voice and text easier to notice.'
        }
      ]
    }
  ];

  /* ============================================================
     HELPERS
     ============================================================ */
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));

  let toastTimer;
  const toastEl = $('#toast');
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
  }

  /* ============================================================
     THEME
     ============================================================ */
  const root = document.documentElement;
  const themeBtn = $('#themeToggle');

  function applyTheme(theme) {
    if (theme === 'dark') root.dataset.theme = 'dark';
    else delete root.dataset.theme;
    const isDark = theme === 'dark';
    themeBtn.setAttribute('aria-pressed', String(isDark));
    themeBtn.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
  }
  function storedTheme() {
    try { return localStorage.getItem('gg-theme'); } catch (e) { return null; }
  }
  function saveTheme(theme) {
    try { localStorage.setItem('gg-theme', theme); } catch (e) { /* file:// may block storage */ }
  }
  const initialTheme = storedTheme();
  if (initialTheme === 'dark') applyTheme('dark');
  else if (initialTheme === 'light') applyTheme('light');
  else if (window.matchMedia('(prefers-color-scheme: dark)').matches) applyTheme('dark');
  else applyTheme('light');

  themeBtn.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    saveTheme(next);
    toast(next === 'dark' ? 'Lights down — evening theme on.' : 'Good morning — light theme on.');
  });

  /* ============================================================
     WORD OF THE DAY CARD
     ============================================================ */
  const wordCard = $('#wordCard');
  const flipTo = (flipped) => {
    wordCard.classList.toggle('flipped', flipped);
    wordCard.setAttribute('aria-label', flipped ? 'Word card, reverse side' : 'Word card, front side');
  };
  $('#flipBtn').addEventListener('click', () => flipTo(true));
  $('#flipBack').addEventListener('click', () => flipTo(false));
  $('#sayBtn').addEventListener('click', () => {
    if ('speechSynthesis' in window) {
      try {
        const u = new SpeechSynthesisUtterance('lucid');
        u.rate = 0.9;
        u.lang = 'en-GB';
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(u);
      } catch (e) { toast('/ˈluː.sɪd/ — lucid.'); }
    } else {
      toast('/ˈluː.sɪd/ — lucid.');
    }
  });
  const wcDate = $('#wcDate');
  if (wcDate) {
    wcDate.textContent = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }).toUpperCase();
  }

  /* ============================================================
     ARTICLE GRID + FILTER + SEARCH
     ============================================================ */
  const grid = $('#grid');
  const emptyEl = $('#empty');
  const chipsEl = $('#chips');
  const searchInput = $('#searchInput');
  const clearBtn = $('#clearSearch');

  let activeTag = 'all';
  let query = '';

  function tagStyle(tag) {
    const [color, bg] = TAG_STYLES[tag] || [null, null];
    return color ? ` style="--tag-color:${color};--tag-bg:${bg}"` : '';
  }

  function matches(a) {
    const byTag = activeTag === 'all' || a.tag === activeTag;
    if (!byTag) return false;
    if (!query) return true;
    const hay = `${a.title} ${a.excerpt} ${a.tag} ${a.dek}`.toLowerCase();
    return hay.includes(query);
  }

  function renderGrid() {
    const list = ARTICLES.filter(matches);
    grid.innerHTML = list.map((a, i) => `
      <article class="card" tabindex="0" role="button" data-id="${a.id}"
        aria-label="Read: ${esc(a.title)}" style="animation-delay:${Math.min(i * 55, 330)}ms">
        <div class="card-cover"><div class="cover-art">${COVERS[a.cover] || ''}</div></div>
        <div class="card-body">
          <span class="card-tag"${tagStyle(a.tag)}>${esc(a.tag)}</span>
          <h3>${esc(a.title)}</h3>
          <p class="card-excerpt">${esc(a.excerpt)}</p>
          <div class="card-foot">
            <span class="read">${a.minutes} min read · ${esc(a.date)}</span>
            <span class="card-arrow" aria-hidden="true">→</span>
          </div>
        </div>
      </article>`).join('');

    emptyEl.hidden = list.length > 0;

    $$('.card', grid).forEach((card) => {
      const open = () => openReader(card.dataset.id);
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
      });
    });
  }

  function syncChips() {
    $$('.chip', chipsEl).forEach((c) => {
      const on = c.dataset.tag === activeTag;
      c.classList.toggle('on', on);
      c.setAttribute('aria-selected', String(on));
    });
  }

  chipsEl.addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    activeTag = chip.dataset.tag;
    syncChips();
    renderGrid();
  });

  let debounce;
  searchInput.addEventListener('input', () => {
    clearTimeout(debounce);
    debounce = setTimeout(() => {
      query = searchInput.value.trim().toLowerCase();
      clearBtn.hidden = query.length === 0;
      renderGrid();
    }, 180);
  });
  clearBtn.addEventListener('click', () => {
    searchInput.value = '';
    query = '';
    clearBtn.hidden = true;
    renderGrid();
    searchInput.focus();
  });
  $('#resetFilters').addEventListener('click', () => {
    activeTag = 'all';
    query = '';
    searchInput.value = '';
    clearBtn.hidden = true;
    syncChips();
    renderGrid();
  });

  /* ============================================================
     READER DRAWER
     ============================================================ */
  const reader = $('#reader');
  const readerBody = $('#readerBody');
  const readerPanel = $('.reader-panel');
  const progressBar = $('#readerProgress');
  let lastFocused = null;
  let quizState = null;

  function buildQuiz(a) {
    return `
      <div class="quiz" data-quiz>
        <div class="quiz-head">
          <h3>Try it yourself</h3>
          <span class="quiz-count" data-quiz-count>0 of ${a.quiz.length} answered</span>
        </div>
        <p class="quiz-intro">Three quick checks on the ideas above. Pick an answer and get an explanation right away.</p>
        ${a.quiz.map((q, qi) => `
          <div class="q" data-q="${qi}">
            <span class="q-num">Question ${qi + 1}</span>
            <p class="q-text">${esc(q.q)}</p>
            <div class="q-opts">
              ${q.opts.map((o, oi) => `
                <button class="opt" type="button" data-opt="${oi}">
                  <span class="key">${String.fromCharCode(65 + oi)}</span>
                  <span>${esc(o)}</span>
                </button>`).join('')}
            </div>
            <div class="q-explain" hidden></div>
          </div>`).join('')}
        <div class="score-card" data-score hidden></div>
      </div>`;
  }

  function renderArticle(a) {
    const paras = a.body.map((p) => `<p class="para">${esc(p)}</p>`);
    const quizAt = Math.min(2, paras.length);
    const quote = a.quote ? `<blockquote>“${esc(a.quote)}”</blockquote>` : '';
    const before = paras.slice(0, quizAt).join('');
    const after = paras.slice(quizAt).join('');
    const takeaway = a.takeaway ? `
      <div class="r-takeaway">
        <h4>Keep this</h4>
        <p>${esc(a.takeaway)}</p>
      </div>` : '';

    return `
      <div class="r-meta">
        <span>${esc(a.tag)}</span><span class="dot"></span>
        <span>${esc(a.date)}</span><span class="dot"></span>
        <span>${a.minutes} min read</span>
      </div>
      <h2 id="readerTitle">${esc(a.title)}</h2>
      <p class="r-dek">${esc(a.dek)}</p>
      <p class="r-byline">By <b>Mara Ellison</b> · The Grammar Garden</p>
      ${before}
      ${quote}
      ${after}
      ${buildQuiz(a)}
      ${takeaway}`;
  }

  function initQuiz(a) {
    const quiz = $('[data-quiz]', readerBody);
    if (!quiz) return;
    const countEl = $('[data-quiz-count]', quiz);
    const scoreEl = $('[data-score]', quiz);
    let answered = 0;
    let correct = 0;

    quizState = { answered: 0, total: a.quiz.length };

    $$('.q', quiz).forEach((qEl, qi) => {
      const q = a.quiz[qi];
      const explain = $('.q-explain', qEl);
      $$('.opt', qEl).forEach((btn) => {
        btn.addEventListener('click', () => {
          if (qEl.dataset.done) return;
          qEl.dataset.done = '1';
          answered += 1;
          const picked = Number(btn.dataset.opt);
          const isRight = picked === q.answer;

          $$('.opt', qEl).forEach((o) => {
            const idx = Number(o.dataset.opt);
            o.disabled = true;
            if (idx === q.answer) o.classList.add('correct');
            else if (idx === picked) o.classList.add('wrong');
            else o.classList.add('dim');
          });

          if (isRight) {
            correct += 1;
            explain.className = 'q-explain ok';
            explain.innerHTML = `<b>Exactly right.</b> ${esc(q.why)}`;
          } else {
            explain.className = 'q-explain no';
            explain.innerHTML = `<b>Not quite.</b> ${esc(q.why)}`;
          }
          explain.hidden = false;
          countEl.textContent = `${answered} of ${a.quiz.length} answered`;

          if (answered === a.quiz.length) {
            const pct = Math.round((correct / a.quiz.length) * 100);
            const verdict = pct === 100
              ? 'A clean sweep. This rule has taken root.'
              : pct >= 67
                ? 'Nicely done — the shape of the rule is clear.'
                : 'Good start. Re-read the middle section and try again tomorrow.';
            scoreEl.innerHTML = `
              <div class="score-num">${correct}<span>/${a.quiz.length}</span></div>
              <p>${verdict}</p>
              <button class="retry" type="button">Try again</button>`;
            scoreEl.hidden = false;
            $('.retry', scoreEl).addEventListener('click', () => initQuiz(a));
            scoreEl.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' });
          }
        });
      });
    });
  }

  function openReader(id) {
    const a = ARTICLES.find((x) => x.id === id);
    if (!a) return;
    lastFocused = document.activeElement;
    readerBody.innerHTML = renderArticle(a);
    reader.hidden = false;
    document.body.style.overflow = 'hidden';
    readerPanel.scrollTop = 0;
    progressBar.style.width = '0%';
    initQuiz(a);
    requestAnimationFrame(() => {
      const closeBtn = $('.reader-close');
      if (closeBtn) closeBtn.focus({ preventScroll: true });
    });
  }

  function closeReader() {
    reader.hidden = true;
    document.body.style.overflow = '';
    readerBody.innerHTML = '';
    quizState = null;
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus({ preventScroll: true });
    }
  }

  reader.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) closeReader();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !reader.hidden) closeReader();
  });

  readerPanel.addEventListener('scroll', () => {
    const max = readerPanel.scrollHeight - readerPanel.clientHeight;
    const pct = max > 0 ? (readerPanel.scrollTop / max) * 100 : 0;
    progressBar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
  }, { passive: true });

  /* ============================================================
     NEWSLETTER / SUBSCRIBE FORMS
     ============================================================ */
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function wireForm(form, input, msg, onSuccess) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const value = input.value.trim();
      if (!EMAIL_RE.test(value)) {
        input.classList.add('invalid');
        msg.className = 'form-msg err';
        msg.textContent = value ? 'That address looks incomplete — check for a missing @ or dot.' : 'Add your email first, and the letter will find you.';
        input.focus();
        return;
      }
      input.classList.remove('invalid');
      msg.className = 'form-msg ok';
      msg.textContent = 'You\'re in. Check your inbox on Sunday.';
      onSuccess(value);
    });
    input.addEventListener('input', () => {
      if (input.classList.contains('invalid') && EMAIL_RE.test(input.value.trim())) {
        input.classList.remove('invalid');
        msg.textContent = '';
      }
    });
  }

  wireForm($('#heroForm'), $('#heroEmail'), $('#heroMsg'), () => {
    $('#heroForm').reset();
    toast('Welcome to the garden — your first letter is on its way.');
  });

  wireForm($('#nlForm'), $('#nlEmail'), $('#nlMsg'), () => {
    $('#nlForm').hidden = true;
    $('#nlSuccess').hidden = false;
    toast('Subscribed. The Sunday letter will arrive with your coffee.');
  });

  /* ============================================================
     NAV: SEARCH / BURGER / FOOTER FILTERS
     ============================================================ */
  const navSearch = $('#navSearch');
  const navSearchInput = $('#navSearchInput');
  const searchToggle = $('#searchToggle');

  searchToggle.addEventListener('click', () => {
    const open = !navSearch.classList.contains('open');
    navSearch.classList.toggle('open', open);
    searchToggle.setAttribute('aria-expanded', String(open));
    if (open) {
      setTimeout(() => navSearchInput.focus(), reduced ? 0 : 220);
    } else if (!navSearchInput.value) {
      navSearchInput.blur();
    }
  });

  let navDebounce;
  navSearchInput.addEventListener('input', () => {
    clearTimeout(navDebounce);
    navDebounce = setTimeout(() => {
      const v = navSearchInput.value.trim().toLowerCase();
      query = v;
      searchInput.value = navSearchInput.value;
      clearBtn.hidden = v.length === 0;
      renderGrid();
      if (v) $('#lessons').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    }, 180);
  });
  navSearchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      $('#lessons').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    }
  });

  const burger = $('#burger');
  const mobileMenu = $('#mobileMenu');
  function closeMenu() {
    mobileMenu.hidden = true;
    burger.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
  }
  burger.addEventListener('click', () => {
    const open = mobileMenu.hidden;
    mobileMenu.hidden = !open;
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
  });
  $$('#mobileMenu a').forEach((a) => a.addEventListener('click', closeMenu));
  window.addEventListener('resize', () => { if (window.innerWidth > 860) closeMenu(); }, { passive: true });

  $$('.foot-col a[data-filter]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      activeTag = a.dataset.filter;
      query = '';
      searchInput.value = '';
      clearBtn.hidden = true;
      syncChips();
      renderGrid();
      $('#lessons').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    });
  });

  /* ============================================================
     REVEAL ON SCROLL
     ============================================================ */
  if ('IntersectionObserver' in window && !reduced) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    $$('.reveal').forEach((el) => io.observe(el));
  } else {
    $$('.reveal').forEach((el) => el.classList.add('in'));
  }

  /* ============================================================
     INIT
     ============================================================ */
  syncChips();
  renderGrid();
})();
