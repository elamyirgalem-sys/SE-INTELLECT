import { mcq, short, structured, topic } from '../helpers.js';

export default {
  slug: 'english',
  name: 'English',
  icon: 'BookOpenText',
  color: '#7A5C3E',
  tagline: 'Reading, writing and critical voice',
  description:
    'Read closely, analyse language with precision and write with clarity, control and a genuine sense of audience.',
  topics: [
    topic({
      slug: 'reading-comprehension',
      title: 'Reading Comprehension',
      summary: 'Read unseen passages closely, identify explicit and implicit meaning, and select precise evidence for every answer.',
      estMinutes: 35,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Comprehension questions test whether you can retrieve information, interpret implied meaning and recognise how writers use language to shape a reader’s response. The best answers are anchored in the text.',
          'Read the passage twice: first for the general idea, then with the questions in mind. Underline key words in each question so you know exactly what is being asked — for example, “two reasons” or “using your own words”.',
        ],
        keyPoints: [
          'Use your own words when the question says “in your own words”; lifting long chunks usually loses marks.',
          'Match the number of points you give to the number of marks available.',
          'For inference questions, combine a quotation with a short explanation of what it suggests.',
          'Pay attention to the line references; answers must come from the specified part of the text.',
        ],
        definitions: [
          { term: 'Explicit meaning', meaning: 'Information stated directly in the text.' },
          { term: 'Implicit meaning', meaning: 'An idea suggested by the text rather than stated outright; reading between the lines.' },
          { term: 'Inference', meaning: 'A conclusion drawn from evidence in the text and your own reasoning.' },
        ],
        formulas: [
          { name: 'Point–Evidence–Explanation', latex: '\\text{Point} \\rightarrow \\text{Quotation} \\rightarrow \\text{Explanation}', note: 'Use this structure for every interpretive answer.' },
          { name: 'Own-words technique', latex: '\\text{Original phrase} \\xrightarrow{\\text{paraphrase}} \\text{synonym + grammar change}', note: 'Change both vocabulary and sentence structure to show understanding.' },
        ],
        workedExamples: [
          {
            title: 'Answering an inference question',
            problem: 'The passage says: “Maya clutched the envelope so tightly that its corners softened, and checked the clock for the fourth time in ten minutes.” What does this suggest about Maya’s feelings?',
            steps: [
              'Point: Maya is anxious and impatient.',
              'Evidence: “checked the clock for the fourth time in ten minutes” and “clutched the envelope so tightly”.',
              'Explanation: Repeatedly checking the time suggests she is waiting nervously, and gripping the envelope shows tension and anticipation.',
            ],
            answer: 'Maya feels anxious and eager: her repeated clock-checking shows impatience, while her tight grip reveals nervous tension.',
          },
        ],
        commonMistakes: [
          'Copying whole sentences when asked for “your own words”.',
          'Giving one long point when three separate marks are available.',
          'Offering a personal opinion that is not supported by the text.',
        ],
        examTips: [
          'Annotate the passage as you read: mark shifts in tone, repeated words and contrasting ideas.',
          'For “how does the writer…” questions, focus on the writer’s methods, not just the content.',
        ],
      },
      questions: [
        mcq('easy', 'A question asks you to explain an idea “in your own words”. What is the best approach?', ['Copy the sentence exactly', 'Paraphrase using different vocabulary and sentence structure', 'Give your personal opinion', 'Quote a single word only'], 1, '“In your own words” means you must paraphrase: change the vocabulary and sentence structure while keeping the meaning.'),
        short('medium', 'A writer describes a market as “a riot of colour and noise, where voices tumbled over one another like stones in a stream”. Explain what the simile suggests about the market.', 'The simile “like stones in a stream” suggests the voices are continuous, overlapping and energetic, as if the sounds are tumbling and competing with each other. It creates a sense of lively, chaotic movement.', [
          ['Identifies the comparison to stones in a stream', ['stones', 'stream', 'simile']],
          ['Explains overlapping or continuous sound', ['overlap', 'continuous', 'tumbling', 'competing', 'chaotic']],
          ['Links to energy or liveliness', ['lively', 'energy', 'busy', 'chaotic', 'vibrant']],
        ]),
      ],
    }),
    topic({
      slug: 'summary-and-note-making',
      title: 'Summary & Note-Making',
      summary: 'Identify main ideas, discard examples and produce concise, well-organised summaries and notes.',
      estMinutes: 30,
      diagram: 'conceptMap',
      content: {
        overview: [
          'A summary rewards selection and compression. You must find the main ideas, ignore examples and repetition, and express the writer’s meaning in your own words within a strict word limit.',
          'Note-making is the practical version of the same skill: it turns dense text into a clear, scannable structure that you can revise from later.',
        ],
        keyPoints: [
          'Read the whole passage first and identify the topic of each paragraph.',
          'Underline topic sentences and key connectives such as “however” and “therefore”.',
          'Cross out examples, statistics and figurative language unless they are essential to the main point.',
          'Write in complete sentences for a summary; bullet points are fine for study notes.',
        ],
        definitions: [
          { term: 'Topic sentence', meaning: 'The sentence that states the main idea of a paragraph, often at the beginning.' },
          { term: 'Paraphrase', meaning: 'To express someone else’s meaning using different words and sentence structures.' },
          { term: 'Concision', meaning: 'The quality of expressing much in few words, without losing essential meaning.' },
        ],
        formulas: [
          { name: 'Summary selection test', latex: '\\text{Main idea?} \\rightarrow \\text{Yes: keep} \\; / \\; \\text{Example or repetition?} \\rightarrow \\text{Cut}', note: 'Aim for roughly one idea per mark available.' },
          { name: 'Note hierarchy', latex: '\\text{Heading} \\rightarrow \\text{Sub-heading} \\rightarrow \\text{Key point} \\rightarrow \\text{Example}', note: 'Use indentation to show relationships between ideas.' },
        ],
        workedExamples: [
          {
            title: 'Compressing a paragraph',
            problem: 'Original: “Many students revise by rereading their notes repeatedly. However, research shows that rereading is a passive activity. Students who test themselves recall more information, and they also identify gaps in their knowledge earlier.” Summarise the paragraph in 20 words.',
            steps: [
              'Main idea: rereading notes is passive, whereas self-testing improves recall and reveals gaps.',
              'Remove examples and repeated wording.',
              'Combine the two main points into one concise sentence.',
            ],
            answer: 'Rereading notes is passive; testing yourself improves recall and exposes gaps in knowledge earlier.',
          },
        ],
        commonMistakes: [
          'Copying whole phrases from the passage instead of paraphrasing.',
          'Including examples and quotations in a summary.',
          'Writing more than the word limit and expecting the extra words to be ignored.',
        ],
        examTips: [
          'Count your words at the end; being slightly under the limit is safer than going over.',
          'Use connectives such as “although”, “whereas” and “therefore” to compress contrasts and consequences.',
        ],
      },
      questions: [
        mcq('easy', 'Which of the following should usually be left out of a summary?', ['The main argument of each paragraph', 'A detailed example supporting a point', 'A contrasting viewpoint stated by the writer', 'The overall conclusion'], 1, 'Examples and detailed illustrations are usually cut from a summary; the main ideas, contrasts and conclusions should be kept.'),
        short('medium', 'Rewrite the following sentence as a concise note: “Because the library opens late on Sundays and closes early on Fridays, students often struggle to find quiet study space at weekends.”', 'Library weekend hours are limited, making quiet study space harder to find.', [
          ['Mentions weekend or limited hours', ['weekend', 'hours', 'limited', 'late', 'early']],
          ['Mentions study space or quiet space difficulty', ['study space', 'quiet', 'harder', 'difficult']],
        ]),
      ],
    }),
    topic({
      slug: 'directed-writing',
      title: 'Directed Writing',
      summary: 'Adapt tone, register and structure for letters, articles, speeches and reports with a clear sense of audience and purpose.',
      estMinutes: 35,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Directed writing asks you to write for a specific audience, purpose and form. The examiner rewards accurate awareness of these three elements as much as fluent prose.',
          'A formal letter sounds different from a speech to peers, and an article needs a headline and engaging opening. Plan your register and structure before you begin.',
        ],
        keyPoints: [
          'Identify the form, audience and purpose (FAP) in the first minute and keep them visible while writing.',
          'Use a clear structure: opening, developed body paragraphs, and a conclusion that fulfils the purpose.',
          'Match register to audience: formal letters avoid contractions and slang; speeches may use direct address and rhetorical questions.',
          'Develop each point with explanation and specific detail rather than listing ideas.',
        ],
        definitions: [
          { term: 'Register', meaning: 'The level of formality in language, adjusted for audience and purpose.' },
          { term: 'Discourse marker', meaning: 'A word or phrase such as “Furthermore” or “On the other hand” that signals the direction of an argument.' },
          { term: 'Rhetorical question', meaning: 'A question asked for effect rather than to obtain an answer, often used in speeches.' },
        ],
        formulas: [
          { name: 'Form–Audience–Purpose', latex: '\\text{FAP} = \\text{Form} + \\text{Audience} + \\text{Purpose}', note: 'Decide all three before writing your opening line.' },
          { name: 'Paragraph structure', latex: '\\text{Topic sentence} \\rightarrow \\text{Explain} \\rightarrow \\text{Evidence/Example} \\rightarrow \\text{Link}', note: 'This keeps each paragraph focused and developed.' },
        ],
        workedExamples: [
          {
            title: 'Choosing the right register',
            problem: 'You are asked to write a letter to the principal persuading her to extend library opening hours. Rewrite “The library shuts way too early and it’s a total nightmare” in an appropriate register.',
            steps: [
              'Identify the audience: a principal, so formal and respectful.',
              'Identify the purpose: persuade, so use reasoned argument rather than emotional slang.',
              'Replace informal wording with precise, polite language and a clear request.',
            ],
            answer: 'I am writing to request that the library’s opening hours be extended, as many students find the current closing time too early to complete their revision.',
          },
        ],
        commonMistakes: [
          'Writing a speech with no direct address to the audience.',
          'Using contractions and slang in a formal letter.',
          'Forgetting the conventions of the form, such as a headline for an article or “Yours faithfully” for a formal letter.',
        ],
        examTips: [
          'Spend three minutes planning: FAP, three or four developed points, and the order that will be most persuasive.',
          'Leave two minutes to check subject–verb agreement, tense consistency and punctuation.',
        ],
      },
      questions: [
        mcq('easy', 'Which opening is most appropriate for a formal letter to a newspaper editor?', ['Hey, so I’ve got a problem with your article…', 'I am writing to express my concern regarding the article published on 14 May.', 'You won’t believe what I read today!', 'Anyway, about that article…'], 1, 'A formal letter should use courteous, precise language and state the purpose clearly; the other options are too informal.'),
        short('medium', 'Give two features of a speech that would make it engaging for a student audience.', 'Direct address such as “you” or “we” to involve the audience, and rhetorical questions to make listeners reflect and stay engaged.', [
          ['Direct address to audience', ['direct address', 'you', 'we']],
          ['Rhetorical question or repetition', ['rhetorical', 'repetition', 'rule of three', 'anecdote']],
        ]),
      ],
    }),
    topic({
      slug: 'composition-and-narrative',
      title: 'Composition & Narrative',
      summary: 'Plan and craft descriptive and narrative writing with controlled structure, vivid detail and a clear narrative voice.',
      estMinutes: 40,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Composition rewards controlled, engaging writing rather than a sequence of dramatic events. Strong pieces often focus on a single moment, place or character and use precise sensory detail.',
          'Whether you choose description or narrative, structure matters: a hook, rising tension, a turning point and a resonant ending. Show rather than tell, and vary sentence length for rhythm.',
        ],
        keyPoints: [
          'Plan for five minutes: setting, central image, sequence and ending.',
          'Use the five senses to create vivid description without overloading adjectives.',
          'Show emotion through action, dialogue and physical detail rather than naming the feeling.',
          'A circular ending that returns to the opening image can give a piece a satisfying shape.',
        ],
        definitions: [
          { term: 'Narrative hook', meaning: 'An opening that immediately captures the reader’s attention, often in the middle of action or with a striking image.' },
          { term: 'Pathetic fallacy', meaning: 'Using weather or setting to reflect a character’s mood or the emotional atmosphere.' },
          { term: 'Semantic field', meaning: 'A group of words related in meaning, used to build a consistent atmosphere.' },
        ],
        formulas: [
          { name: 'Narrative arc', latex: '\\text{Hook} \\rightarrow \\text{Development} \\rightarrow \\text{Climax} \\rightarrow \\text{Resolution}', note: 'Even a short piece needs a sense of movement.' },
          { name: 'Show, don’t tell', latex: '\\text{Emotion} \\rightarrow \\text{Action} + \\text{Sensory detail} + \\text{Inner thought}', note: 'Instead of “she was nervous”, describe her tapping fingers and shallow breathing.' },
        ],
        workedExamples: [
          {
            title: 'Turning telling into showing',
            problem: 'Improve this sentence using sensory detail and action: “The old station was empty and I felt scared.”',
            steps: [
              'Replace the abstract “empty” with specific details: platform, departures board, silence.',
              'Show fear through physical sensation and action rather than naming it.',
              'Use a varied sentence structure for rhythm.',
            ],
            answer: 'The departures board flickered over an empty platform, its blank rows humming in the half-light. I pulled my coat tighter and listened for footsteps that never came.',
          },
        ],
        commonMistakes: [
          'Starting with “It was a dark and stormy night” or waking up from a dream.',
          'Trying to tell an entire life story in three pages instead of focusing on one moment.',
          'Overloading every sentence with adjectives and adverbs, which weakens the imagery.',
        ],
        examTips: [
          'Choose the descriptive or narrative prompt that lets you use a setting or character you already know well.',
          'End on an image or a short sentence; abrupt endings often feel more deliberate than a long moral summary.',
        ],
      },
      questions: [
        mcq('easy', 'Which technique best demonstrates “show, don’t tell” for a character who is cold?', ['She was very cold.', 'She wrapped her scarf twice around her neck and blew into her cupped hands.', 'The weather was freezing and unpleasant.', 'It was cold outside that day.'], 1, 'The second option shows cold through specific actions and sensory detail instead of simply naming the feeling.'),
        short('medium', 'Explain one way a writer can create a sense of tension in a narrative.', 'A writer can use short, clipped sentences and a focus on small physical details, which quickens the pace and makes the reader feel that something is about to happen.', [
          ['Names a technique such as short sentences or pacing', ['short sentence', 'pace', 'pacing', 'cliffhanger', 'dialogue']],
          ['Explains the effect on the reader or atmosphere', ['tension', 'reader', 'anticipation', 'anxiety', 'something is about']],
        ]),
      ],
    }),
    topic({
      slug: 'language-analysis',
      title: 'Language Analysis',
      summary: 'Identify and explain how writers use words, imagery, sentence structure and sound to create effects on the reader.',
      estMinutes: 35,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Language analysis moves beyond naming techniques. Examiners want you to explain how a specific word or structure shapes meaning and affects the reader in context.',
          'Use short, precise quotations and zoom in on individual words. Consider denotation (literal meaning) and connotation (associated feelings), as well as the effect of sentence length, punctuation and sound.',
        ],
        keyPoints: [
          'Analyse words and phrases, not whole sentences; zoom in on the most powerful word.',
          'Link every technique to the writer’s purpose and the reader’s response.',
          'Comment on sentence structure and punctuation: short sentences can create tension, while lists can suggest abundance or chaos.',
          'Avoid feature-spotting lists such as “this is a metaphor and a simile”; explain one technique deeply instead.',
        ],
        definitions: [
          { term: 'Connotation', meaning: 'The feelings or associations a word carries beyond its literal meaning.' },
          { term: 'Onomatopoeia', meaning: 'A word that imitates the sound it describes, such as “crash” or “whisper”.' },
          { term: 'Juxtaposition', meaning: 'Placing two contrasting ideas, images or words close together for effect.' },
        ],
        formulas: [
          { name: 'Analytical paragraph', latex: '\\text{Method} \\rightarrow \\text{Quotation} \\rightarrow \\text{Connotation} \\rightarrow \\text{Reader effect} \\rightarrow \\text{Writer’s purpose}', note: 'Zoom in on one or two words from the quotation.' },
          { name: 'Effect vocabulary', latex: '\\text{suggests, implies, evokes, highlights, creates a sense of, positions the reader to…}', note: 'Avoid vague phrases such as “makes the reader interested”.' },
        ],
        workedExamples: [
          {
            title: 'Analysing a single word',
            problem: 'Analyse the effect of the word “crept” in: “Silence crept through the corridors of the abandoned school.”',
            steps: [
              'Identify the method: personification / verb choice.',
              'Connotation: “crept” suggests slow, secretive, almost human movement.',
              'Reader effect: silence seems alive and deliberate, creating an eerie, unsettling atmosphere.',
              'Link to purpose: the writer makes the empty school feel watchful and threatening.',
            ],
            answer: 'The verb “crept” personifies silence, suggesting it moves slowly and secretly like an intruder. This creates an eerie, watchful atmosphere, positioning the reader to feel uneasy about the abandoned school.',
          },
        ],
        commonMistakes: [
          'Naming a technique without explaining its effect.',
          'Using vague effect phrases such as “it makes the reader want to read on”.',
          'Quoting long sentences and analysing only one word; use a short quotation instead.',
        ],
        examTips: [
          'Keep a bank of precise effect verbs: conveys, exposes, intensifies, unsettles, celebrates, undermines.',
          'Always finish an analysis with “so that…” or “which makes the reader…”.',
        ],
      },
      questions: [
        mcq('easy', 'Which word best describes the connotation of “slithered” in “The rumour slithered through the office”?', ['Trustworthy and clear', 'Secretive and unpleasant', 'Loud and energetic', 'Warm and welcoming'], 1, '“Slithered” suggests something sneaky, smooth and slightly distasteful, like a snake — fitting for a rumour spreading quietly.'),
        short('medium', 'Analyse the effect of the short sentence “Then the lights went out.” in a suspense story.', 'The short sentence creates a sudden jolt and speeds up the pace, mirroring the abrupt loss of light. It leaves the reader in uncertainty and builds suspense about what will happen next.', [
          ['Mentions short sentence or abruptness', ['short sentence', 'abrupt', 'sudden', 'jolt', 'pace']],
          ['Explains suspense or uncertainty', ['suspense', 'uncertainty', 'tension', 'what will happen']],
        ]),
      ],
    }),
    topic({
      slug: 'poetry-and-prose',
      title: 'Poetry & Prose',
      summary: 'Explore themes, voice, form and structure in poetry and prose, and support interpretations with well-chosen quotations.',
      estMinutes: 40,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Studying poetry and prose develops your ability to interpret texts and appreciate how form and structure shape meaning. In exams, you need to move fluently between the text’s big ideas and the precise details that create them.',
          'For poetry, consider voice, form, rhythm, rhyme, imagery and shifts in tone. For prose, examine characterisation, setting, narrative perspective and the writer’s use of detail.',
        ],
        keyPoints: [
          'Always connect a technique to a theme or idea; analysis should serve interpretation.',
          'Consider structure: stanza lengths, line breaks, punctuation and shifts in focus.',
          'Use embedded quotations rather than long block quotes.',
          'A strong response acknowledges complexity and alternative readings rather than forcing a single meaning.',
        ],
        definitions: [
          { term: 'Voice', meaning: 'The speaker or persona through whom a poem is presented; it is not necessarily the poet.' },
          { term: 'Enjambment', meaning: 'The continuation of a sentence across a line break without punctuation.' },
          { term: 'Form', meaning: 'The overall shape and structure of a poem, such as a sonnet, free verse or dramatic monologue.' },
        ],
        formulas: [
          { name: 'Poetry analysis sequence', latex: '\\text{Theme} \\rightarrow \\text{Technique} \\rightarrow \\text{Quotation} \\rightarrow \\text{Effect} \\rightarrow \\text{Theme}', note: 'Return to the big idea at the end of each paragraph.' },
          { name: 'Comparison structure', latex: '\\text{Similarity} \\rightarrow \\text{Text A} \\rightarrow \\text{Text B} \\rightarrow \\text{Difference}', note: 'Compare ideas first, then methods.' },
        ],
        workedExamples: [
          {
            title: 'Analysing enjambment',
            problem: 'A poem about migration has a sentence that runs across three short lines without punctuation, then ends with the single word “home.” What is the effect?',
            steps: [
              'Identify the structure: enjambment across three lines followed by a one-word line.',
              'Effect of enjambment: it creates a sense of continuous movement or breathless journey.',
              'Effect of the isolated word “home.”: it lands with emphasis, suggesting relief and arrival.',
              'Link to theme: the structure mirrors the migrant’s journey and the emotional weight of belonging.',
            ],
            answer: 'The enjambment enacts the continuous, unsettled movement of migration, while the isolated final word “home.” lands with emphasis, conveying relief and the emotional significance of belonging.',
          },
        ],
        commonMistakes: [
          'Retelling the plot or paraphrasing the poem instead of analysing.',
          'Calling the speaker “the poet” when the voice may be a persona.',
          'Listing poetic devices without linking them to meaning.',
        ],
        examTips: [
          'Plan by idea, not by technique: choose two or three key moments and explore them in depth.',
          'Use comparative connectives such as “similarly”, “whereas” and “both writers” to keep comparison explicit.',
        ],
      },
      questions: [
        mcq('easy', 'What is enjambment?', ['A repeated line at the end of each stanza', 'The continuation of a sentence across a line break', 'A comparison using “like” or “as”', 'The use of words that imitate sounds'], 1, 'Enjambment occurs when a sentence or phrase runs over from one line to the next without punctuation.'),
        short('medium', 'Explain why a poet might repeat the same line at the end of each stanza.', 'Repetition creates a refrain that emphasises the central idea and gives the poem a cyclical or haunting structure. It can also show that the speaker cannot escape a particular thought or memory.', [
          ['Mentions emphasis or refrain', ['emphasise', 'refrain', 'repeat', 'central idea']],
          ['Explains cyclical or inescapable effect', ['cyclical', 'haunting', 'cannot escape', 'obsession', 'memory', 'structure']],
        ]),
      ],
    }),
  ],
};
