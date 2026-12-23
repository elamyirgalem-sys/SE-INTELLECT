import { db, parseJson } from './db.js';

/**
 * ELAM — the SE-INTELLECT study assistant.
 *
 * Two modes:
 *  - "ai":       an OpenAI-compatible chat model is configured through AI_API_KEY / AI_BASE_URL /
 *                AI_MODEL. ELAM then answers open-ended school questions with the model, using the
 *                SE-INTELLECT library for links.
 *  - "library":  no key configured. ELAM answers from the platform's own 79 revision topics, 168
 *                practice questions and study guides: greetings, subject overviews, definitions,
 *                formulas, worked examples, exam tips, arithmetic and more.
 */

const STOPWORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'if', 'then', 'than', 'so', 'because', 'as', 'of', 'to', 'in', 'on', 'at', 'by', 'for', 'with', 'about', 'from',
  'into', 'over', 'after', 'before', 'between', 'under', 'above', 'is', 'am', 'are', 'was', 'were', 'be', 'been', 'being', 'do', 'does', 'did', 'done',
  'have', 'has', 'had', 'i', 'me', 'my', 'mine', 'we', 'our', 'you', 'your', 'yours', 'he', 'she', 'it', 'its', 'they', 'them', 'their', 'this', 'that',
  'these', 'those', 'what', 'which', 'who', 'whom', 'whose', 'when', 'where', 'why', 'how', 'can', 'could', 'would', 'should', 'shall', 'will', 'may',
  'might', 'must', 'please', 'pls', 'kindly', 'elam', 'hey', 'hi', 'hello', 'ok', 'okay', 'just', 'some', 'any', 'much', 'many', 'more', 'most', 'very',
  'really', 'need', 'want', 'know', 'tell', 'give', 'show', 'help', 'explain', 'define', 'definition', 'meaning', 'mean', 'means', 'understand', 'learn',
  'study', 'revise', 'revision', 'question', 'questions', 'answer', 'answers', 'topic', 'topics', 'subject', 'subjects', 'thing', 'things', 'about', 'like',
  'get', 'make', 'use', 'using', 'used', 'also', 'there', 'here', 'not', 'no', 'yes', 'all', 'one', 'two', 'something', 'anything', 'someone', 'u', 'ur',
]);

// Common school words that students type but that do not appear verbatim in the library text.
const TOPIC_HINTS_RAW = {
  photosynthesis: ['cell-structure-and-organisation', 'ecology-and-ecosystems'],
  osmosis: ['transport-in-plants-and-animals'],
  diffusion: ['transport-in-plants-and-animals'],
  transpiration: ['transport-in-plants-and-animals'],
  mitosis: ['cell-structure-and-organisation', 'genetics-and-inheritance'],
  meiosis: ['genetics-and-inheritance'],
  'periodic table': ['atomic-structure-and-bonding'],
  isotope: ['atomic-structure-and-bonding'],
  isotopes: ['atomic-structure-and-bonding'],
  ionic: ['atomic-structure-and-bonding'],
  covalent: ['atomic-structure-and-bonding'],
  titration: ['acids-bases-and-salts'],
  neutralisation: ['acids-bases-and-salts'],
  neutralization: ['acids-bases-and-salts'],
  ph: ['acids-bases-and-salts'],
  momentum: ['motion-and-forces'],
  friction: ['motion-and-forces'],
  acceleration: ['motion-and-forces'],
  velocity: ['motion-and-forces'],
  speed: ['motion-and-forces'],
  refraction: ['light-and-optics'],
  reflection: ['light-and-optics'],
  lens: ['light-and-optics'],
  lenses: ['light-and-optics'],
  wavelength: ['waves-and-sound'],
  frequency: ['waves-and-sound'],
  echo: ['waves-and-sound'],
  voltage: ['electricity-and-circuits'],
  current: ['electricity-and-circuits'],
  resistance: ['electricity-and-circuits'],
  series: ['electricity-and-circuits'],
  parallel: ['electricity-and-circuits'],
  magnet: ['magnetism-and-electromagnetism'],
  electromagnet: ['magnetism-and-electromagnetism'],
  transformer: ['magnetism-and-electromagnetism'],
  fraction: ['algebra', 'quadratic-equations'],
  fractions: ['algebra'],
  percentage: ['algebra'],
  percentages: ['algebra'],
  inequality: ['algebra'],
  inequalities: ['algebra'],
  'simultaneous equations': ['algebra'],
  factorise: ['algebra', 'quadratic-equations'],
  factorize: ['algebra', 'quadratic-equations'],
  expand: ['algebra'],
  gradient: ['geometry', 'differentiation'],
  circle: ['geometry'],
  triangle: ['geometry', 'trigonometry'],
  sine: ['trigonometry'],
  cosine: ['trigonometry'],
  tangent: ['trigonometry'],
  sohcahtoa: ['trigonometry'],
  mean: ['statistics'],
  median: ['statistics'],
  mode: ['statistics'],
  histogram: ['statistics'],
  'standard deviation': ['statistics'],
  sin: ['trigonometry'],
  cos: ['trigonometry'],
  tan: ['trigonometry'],
  'chain rule': ['differentiation'],
  'product rule': ['differentiation'],
  derivative: ['differentiation', 'differentiation-and-integration'],
  integral: ['differentiation-and-integration'],
  integration: ['differentiation-and-integration'],
  essay: ['composition-and-narrative', 'directed-writing'],
  letter: ['directed-writing'],
  report: ['directed-writing'],
  summary: ['summary-and-note-making'],
  comprehension: ['reading-comprehension'],
  metaphor: ['language-analysis', 'poetry-and-prose'],
  simile: ['language-analysis', 'poetry-and-prose'],
  'break even': ['finance-and-accounting'],
  breakeven: ['finance-and-accounting'],
  'cash flow': ['finance-and-accounting'],
  'supply and demand': ['demand-supply-and-equilibrium'],
  'demand and supply': ['demand-supply-and-equilibrium'],
  gdp: ['macroeconomic-indicators'],
  unemployment: ['macroeconomic-indicators'],
  inflation: ['macroeconomic-indicators'],
  'exchange rate': ['international-trade-and-development'],
  'binary search': ['algorithms-and-logic'],
  'bubble sort': ['algorithms-and-logic'],
  pseudocode: ['algorithms-and-logic'],
  flowchart: ['algorithms-and-logic'],
  'two\'s complement': ['data-representation'],
  hexadecimal: ['data-representation'],
  'primary memory': ['computer-systems-and-architecture'],
  'secondary storage': ['computer-systems-and-architecture'],
  'operating system': ['digital-devices-and-operating-systems'],
  'input device': ['digital-devices-and-operating-systems'],
  'output device': ['digital-devices-and-operating-systems'],
  'spreadsheet': ['documents-and-spreadsheets'],
  formula: ['documents-and-spreadsheets'],
  'cyber security': ['cyber-security-and-ethics'],
  phishing: ['cyber-security-and-ethics'],
  malware: ['cyber-security-and-ethics'],
  encryption: ['cyber-security-and-ethics'],
  'grid reference': ['map-skills-and-fieldwork'],
  'contour': ['map-skills-and-fieldwork'],
  'scale': ['map-skills-and-fieldwork'],
  'erosion': ['rivers-and-coastal-environments'],
  'waterfall': ['rivers-and-coastal-environments'],
  'longshore drift': ['rivers-and-coastal-environments'],
  'climate change': ['weather-climate-and-ecosystems'],
  'water cycle': ['weather-climate-and-ecosystems'],
  'urbanisation': ['population-urbanisation-and-migration'],
  'urbanization': ['population-urbanisation-and-migration'],
  'migration': ['population-urbanisation-and-migration'],
  'ww1': ['first-world-war-and-its-aftermath'],
  'ww2': ['the-second-world-war'],
  'world war one': ['first-world-war-and-its-aftermath'],
  'world war two': ['the-second-world-war'],
  'world war 1': ['first-world-war-and-its-aftermath'],
  'world war 2': ['the-second-world-war'],
  'hitler': ['the-rise-of-dictatorships'],
  'treaty of versailles': ['first-world-war-and-its-aftermath'],
  'league of nations': ['first-world-war-and-its-aftermath'],
  'berlin wall': ['the-cold-war'],
  'colonialism': ['decolonisation-and-african-independence'],
  'independence': ['decolonisation-and-african-independence'],
  'apartheid': ['decolonisation-and-african-independence'],
  'log': ['logarithms-and-exponentials'],
  'ln': ['logarithms-and-exponentials'],
  'exponential': ['logarithms-and-exponentials'],
  'permutation': ['binomial-theorem'],
  'combination': ['binomial-theorem'],
  'pascal': ['binomial-theorem'],
  'matrix': ['vectors-and-matrices'],
  'determinant': ['vectors-and-matrices'],
  'radian': ['circular-measure-and-trigonometry'],
  'arc length': ['circular-measure-and-trigonometry'],
  'sector': ['circular-measure-and-trigonometry'],
};

const SUBJECT_ALIASES = [
  ['additional mathematics', 'additional-mathematics'],
  ['additional maths', 'additional-mathematics'],
  ['add maths', 'additional-mathematics'],
  ['add math', 'additional-mathematics'],
  ['addmath', 'additional-mathematics'],
  ['addmaths', 'additional-mathematics'],
  ['a math', 'additional-mathematics'],
  ['a maths', 'additional-mathematics'],
  ['computer science', 'computer-science'],
  ['computer studies', 'computer-science'],
  ['business studies', 'business-studies'],
  ['information technology', 'ict'],
  ['mathematics', 'mathematics'],
  ['maths', 'mathematics'],
  ['math', 'mathematics'],
  ['biology', 'biology'],
  ['bio', 'biology'],
  ['chemistry', 'chemistry'],
  ['chem', 'chemistry'],
  ['physics', 'physics'],
  ['phys', 'physics'],
  ['english', 'english'],
  ['eng', 'english'],
  ['business', 'business-studies'],
  ['commerce', 'business-studies'],
  ['economics', 'economics'],
  ['econ', 'economics'],
  ['computer', 'computer-science'],
  ['computing', 'computer-science'],
  ['programming', 'computer-science'],
  ['coding', 'computer-science'],
  ['ict', 'ict'],
  ['geography', 'geography'],
  ['geo', 'geography'],
  ['history', 'history'],
  ['hist', 'history'],
];

// ---------------------------------------------------------------- text helpers

function normalize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9%+\-*/^=.\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stem(word) {
  let w = word;
  if (w.length <= 3) return w;
  if (w.endsWith('ies') && w.length > 4) return `${w.slice(0, -3)}y`;
  if (w.endsWith('sses')) return w.slice(0, -2);
  if (w.endsWith('ing') && w.length > 5) return w.slice(0, -3);
  if (w.endsWith('ed') && w.length > 4) return w.slice(0, -2);
  if (w.endsWith('es') && w.length > 4 && !w.endsWith('ses')) return w.slice(0, -2);
  if (w.endsWith('s') && !w.endsWith('ss') && !w.endsWith('us')) return w.slice(0, -1);
  return w;
}

function rawTokens(text) {
  return normalize(text)
    .split(' ')
    .flatMap((w) => w.split(/[+\-*/^=.]+/))
    .filter((w) => w.length > 0);
}

function queryTokens(text) {
  const out = [];
  for (const w of rawTokens(text)) {
    if (w.length < 2 && !/\d/.test(w)) continue;
    if (STOPWORDS.has(w)) continue;
    const s = /^\d/.test(w) ? w : stem(w);
    if (STOPWORDS.has(s)) continue;
    if (!out.includes(s)) out.push(s);
  }
  return out;
}

function stemSet(text) {
  const set = new Set();
  for (const w of rawTokens(text)) {
    set.add(w);
    set.add(stem(w));
  }
  return set;
}

function splitSentences(text) {
  return String(text || '')
    .split(/(?<=[.!?])\s+(?=[A-Z0-9$“"'(])/)
    .map((s) => s.trim())
    .filter((s) => s.length > 12);
}

function buildHints() {
  const hints = {};
  for (const [key, slugs] of Object.entries(TOPIC_HINTS_RAW)) {
    const words = key.split(' ').map((w) => stem(w));
    for (const w of words) {
      if (!hints[w]) hints[w] = [];
      for (const slug of slugs) if (!hints[w].includes(slug)) hints[w].push(slug);
    }
  }
  return hints;
}
const HINTS = buildHints();

// ---------------------------------------------------------------- library index

function loadLibrary() {
  const subjects = db.prepare('SELECT id, slug, name, tagline, description FROM subjects ORDER BY sort_order, id').all();
  const subjectById = new Map(subjects.map((s) => [s.id, s]));
  const topicRows = db.prepare('SELECT * FROM topics ORDER BY subject_id, order_index, id').all();
  const topics = topicRows.map((row) => {
    const content = parseJson(row.content, {}) || {};
    const subject = subjectById.get(row.subject_id);
    const definitions = Array.isArray(content.definitions) ? content.definitions : [];
    const formulas = Array.isArray(content.formulas) ? content.formulas : [];
    const overview = Array.isArray(content.overview) ? content.overview : [];
    const keyPoints = Array.isArray(content.keyPoints) ? content.keyPoints : [];
    const workedExamples = Array.isArray(content.workedExamples) ? content.workedExamples : [];
    const commonMistakes = Array.isArray(content.commonMistakes) ? content.commonMistakes : [];
    const examTips = Array.isArray(content.examTips) ? content.examTips : [];
    const keywordText = [
      row.title, row.summary, ...definitions.map((d) => `${d.term} ${d.meaning || ''}`),
      ...formulas.map((f) => `${f.name} ${f.note || ''}`), ...keyPoints,
    ].join(' ');
    const fullText = [
      keywordText, ...overview, ...workedExamples.map((w) => `${w.title || ''} ${w.problem || ''}`),
      ...commonMistakes, ...examTips,
    ].join(' ');
    return {
      id: row.id,
      slug: row.slug,
      title: row.title,
      summary: row.summary || '',
      subject: { id: subject.id, slug: subject.slug, name: subject.name, tagline: subject.tagline || '', description: subject.description || '' },
      path: `/subjects/${subject.slug}/topics/${row.slug}`,
      overview, keyPoints, definitions, formulas, workedExamples, commonMistakes, examTips,
      titleTokens: new Set(queryTokens(row.title)),
      keywordTokens: stemSet(keywordText),
      searchText: normalize(fullText),
      searchStems: stemSet(fullText),
    };
  });
  const questionCount = db.prepare("SELECT COUNT(*) AS c FROM questions WHERE topic_id IS NOT NULL").get().c;
  const questionRows = db.prepare('SELECT id, topic_id, subject_id, prompt, model_answer, explanation, marks, type FROM questions').all();
  return { subjects, topics, questionCount, questionRows };
}

function subjectSlugInMessage(message) {
  const norm = normalize(message);
  for (const [alias, slug] of SUBJECT_ALIASES) {
    const re = new RegExp(`(^|\\s)${alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(\\s|$)`);
    if (re.test(norm)) return slug;
  }
  return null;
}

function scoreTopic(topic, qTokens, qNorm) {
  let score = 0;
  const titleNorm = normalize(topic.title);
  if (titleNorm && qNorm.includes(titleNorm)) score += 12;
  for (const token of qTokens) {
    if (topic.titleTokens.has(token)) score += 4;
    else if (topic.keywordTokens.has(token)) score += 2;
    else if (topic.searchStems.has(token)) score += 1;
    const hinted = HINTS[token];
    if (hinted && hinted.includes(topic.slug)) score += 3;
  }
  return score;
}

function rankTopics(library, message) {
  const qNorm = normalize(message);
  const qTokens = queryTokens(message);
  const scored = library.topics
    .map((topic) => ({ topic, score: scoreTopic(topic, qTokens, qNorm) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);
  return { qTokens, qNorm, scored };
}

// ---------------------------------------------------------------- answer builders

function overlapCount(tokens, set) {
  let n = 0;
  for (const t of tokens) if (set.has(t)) n += 1;
  return n;
}

function matchedDefinitions(topic, qTokens, qNorm) {
  const hits = [];
  for (const d of topic.definitions) {
    if (!d || !d.term) continue;
    const termNorm = normalize(d.term);
    const termTokens = queryTokens(d.term);
    const direct = termNorm.length > 2 && qNorm.includes(termNorm);
    const partial = termTokens.length > 0 && overlapCount(termTokens, new Set(qTokens)) === termTokens.length;
    if (direct || partial) hits.push(d);
  }
  // Prefer the longest (most specific) term first.
  return hits.sort((a, b) => b.term.length - a.term.length);
}

function matchedFormulas(topic, qTokens, qNorm) {
  const wantsFormula = /formula|equation|rule|law|identity/.test(qNorm);
  const hits = [];
  for (const f of topic.formulas) {
    if (!f || !f.name) continue;
    const nameNorm = normalize(f.name);
    const nameTokens = queryTokens(f.name);
    const direct = nameNorm.length > 2 && qNorm.includes(nameNorm);
    const partial = nameTokens.length > 0 && overlapCount(nameTokens, new Set(qTokens)) >= Math.max(1, nameTokens.length - 1);
    if (direct || (partial && (wantsFormula || qTokens.length <= 3))) hits.push(f);
    else if (wantsFormula && nameTokens.length > 0 && overlapCount(nameTokens, new Set(qTokens)) >= 1) hits.push(f);
  }
  return hits.slice(0, 3);
}

function bestSentences(topic, qTokens) {
  const pool = [];
  const add = (text, weight) => {
    for (const sentence of splitSentences(text)) {
      const stems = stemSet(sentence);
      const score = overlapCount(qTokens, stems);
      if (score > 0) pool.push({ sentence, score, weight });
    }
  };
  topic.overview.forEach((p) => add(p, 3));
  topic.keyPoints.forEach((p) => add(p, 2));
  topic.examTips.forEach((p) => add(p, 1));
  topic.commonMistakes.forEach((p) => add(p, 1));
  pool.sort((a, b) => (b.score * 10 + b.weight) - (a.score * 10 + a.weight));
  const seen = new Set();
  const out = [];
  for (const item of pool) {
    const key = normalize(item.sentence);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item.sentence);
    if (out.length >= 3) break;
  }
  return out;
}

function matchedExample(topic, qTokens, qNorm) {
  const wantsExample = /example|worked|step|how do|how to|solve/.test(qNorm);
  if (!wantsExample) return null;
  let best = null;
  for (const ex of topic.workedExamples) {
    if (!ex || !ex.title) continue;
    const titleStems = stemSet(`${ex.title} ${ex.problem || ''}`);
    const score = overlapCount(qTokens, titleStems);
    if (!best || score > best.score) best = { ex, score };
  }
  if (best && best.score >= 1) return best.ex;
  return topic.workedExamples[0] || null;
}

function buildTopicAnswer(topic, qTokens, qNorm, question) {
  const lines = [];
  const defs = matchedDefinitions(topic, qTokens, qNorm);
  const formulas = matchedFormulas(topic, qTokens, qNorm);
  const facts = bestSentences(topic, qTokens);
  const example = matchedExample(topic, qTokens, qNorm);

  if (defs.length) {
    for (const d of defs.slice(0, 2)) lines.push(`${d.term}: ${d.meaning}`);
  }
  if (formulas.length) {
    if (lines.length) lines.push('');
    lines.push(formulas.length === 1 ? 'Formula:' : 'Formulas:');
    for (const f of formulas) lines.push(`• ${f.name}: $${f.latex}$${f.note ? ` — ${f.note}` : ''}`);
  }
  if (example) {
    if (lines.length) lines.push('');
    lines.push(`Worked example — ${example.title}:`);
    if (example.problem) lines.push(example.problem);
    const steps = Array.isArray(example.steps) ? example.steps.slice(0, 4) : [];
    steps.forEach((s, i) => lines.push(`${i + 1}. ${s}`));
    if (example.answer) lines.push(`Answer: ${example.answer}`);
  }
  if (facts.length) {
    const existing = normalize(lines.join(' '));
    const fresh = facts.filter((s) => !existing.includes(normalize(s).slice(0, 40)));
    if (fresh.length) {
      if (lines.length) lines.push('');
      lines.push(...fresh.slice(0, 2));
    }
  }
  if (!lines.length) {
    const lead = topic.summary || topic.overview[0] || `${topic.title} is a key topic in ${topic.subject.name}.`;
    lines.push(lead);
    if (topic.keyPoints[0]) {
      lines.push('');
      lines.push(`Key point: ${topic.keyPoints[0]}`);
    }
  }
  lines.push('');
  lines.push(`This is from ${topic.subject.name} → ${topic.title}. Open the note below for the full explanation, worked examples and practice questions.`);

  const links = [
    { label: `${topic.title} — full revision note`, to: topic.path },
    { label: `Practise ${topic.subject.name} questions`, to: `/practice?subject=${topic.subject.slug}&topic=${topic.slug}&mode=practice` },
  ];
  return {
    text: lines.join('\n'),
    links,
    suggestions: [
      `Give me a worked example on ${topic.title}`,
      `Exam tips for ${topic.title}`,
      `What other topics are in ${topic.subject.name}?`,
    ],
  };
}

function buildSubjectOverview(library, subject, message) {
  const topics = library.topics.filter((t) => t.subject.id === subject.id);
  const lines = [];
  lines.push(`${subject.name}${subject.tagline ? ` — ${subject.tagline}` : ''}`);
  if (subject.description) {
    lines.push('');
    lines.push(subject.description);
  }
  lines.push('');
  lines.push(`Topics in ${subject.name}:`);
  for (const t of topics) lines.push(`• ${t.title}`);
  lines.push('');
  lines.push(`Tap ${subject.name} below to browse its notes, past papers and study resources.`);

  const matchedTopic = topics.find((t) => normalize(message).includes(normalize(t.title)));
  const suggestions = matchedTopic
    ? [`Explain ${matchedTopic.title}`, `Give me a worked example on ${matchedTopic.title}`, `Exam tips for ${subject.name}`]
    : topics.slice(0, 3).map((t) => `Explain ${t.title}`);
  return {
    text: lines.join('\n'),
    links: [
      { label: `${subject.name} — subject page`, to: `/subjects/${subject.slug}` },
      { label: `Practise ${subject.name}`, to: `/practice?subject=${subject.slug}&mode=practice` },
    ],
    suggestions,
  };
}

function buildQuestionAnswer(library, qRow, message) {
  const topic = library.topics.find((t) => t.id === qRow.topic_id);
  const lines = [];
  lines.push('That looks like one of our practice questions. Here is the model answer:');
  lines.push('');
  lines.push(qRow.prompt);
  lines.push('');
  lines.push(`Model answer: ${qRow.model_answer || 'See the explanation below.'}`);
  if (qRow.explanation) {
    lines.push('');
    lines.push(`Explanation: ${qRow.explanation}`);
  }
  lines.push('');
  lines.push('Try similar questions in Practice mode to lock it in.');
  const links = [];
  if (topic) links.push({ label: `${topic.title} — revision note`, to: topic.path });
  if (topic) links.push({ label: 'Practise this topic', to: `/practice?subject=${topic.subject.slug}&topic=${topic.slug}&mode=practice` });
  return {
    text: lines.join('\n'),
    links,
    suggestions: topic ? [`Explain ${topic.title}`, `Give me a worked example on ${topic.title}`, 'Exam tips'] : ['Exam tips', 'Give me practice questions'],
  };
}

// ---------------------------------------------------------------- small intents

function pick(list, seed) {
  const i = Math.abs(seed) % list.length;
  return list[i];
}

function greetingAnswer(message) {
  const norm = normalize(message);
  const hour = Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hour12: false, timeZone: 'Africa/Kampala' }).format(new Date()));
  let part = 'Hello';
  if (hour < 12) part = 'Good morning';
  else if (hour < 17) part = 'Good afternoon';
  else part = 'Good evening';
  const named = /\b(elam|elam ai)\b/.test(norm) || /^(hi|hello|hey|hiya|yo|greetings|good (morning|afternoon|evening|day)|habari|muli|mwaramutse|shalom|salam)\b/.test(norm);
  if (!named) return null;
  return {
    text: [
      `${part}! I'm ELAM, your SE-INTELLECT study assistant. 👋`,
      '',
      "I can help you with any school subject — Mathematics, Additional Mathematics, Biology, Chemistry, Physics, English, Business Studies, Economics, Computer Science, ICT, Geography and History.",
      '',
      'Ask me to explain a topic, give a definition or formula, show a worked example, or share exam tips. What are we studying today?',
    ].join('\n'),
    links: [{ label: 'Browse all subjects', to: '/subjects' }],
    suggestions: ['What can you do?', 'Explain photosynthesis', 'What is the quadratic formula?', 'How do I revise for exams?'],
  };
}

function thanksAnswer(message) {
  const norm = normalize(message);
  if (/^(thanks|thank you|thank u|thx|asante|asante sana|webale|merci|cheers)\b/.test(norm) || /\b(thanks|thank you|asante)\b/.test(norm) && norm.split(' ').length <= 6) {
    return {
      text: pick([
        "You're very welcome! Keep going — every focused study session adds up. Is there another topic I can help with?",
        'Anytime! I am glad I could help. Ask me again whenever you get stuck on a question or topic.',
        'Happy to help! Would you like a quick practice question on this, or shall we look at another topic?',
      ], Date.now()),
      links: [],
      suggestions: ['Give me practice questions', 'Exam tips', 'Explain another topic'],
    };
  }
  if (/^(bye|goodbye|good bye|see you|see ya|good night|goodnight|kwaheri|ttyl)\b/.test(norm)) {
    return {
      text: 'Goodbye for now — good luck with your studies! Come back to ELAM any time you need a hand. 📚',
      links: [],
      suggestions: [],
    };
  }
  return null;
}

function identityAnswer(message) {
  const norm = normalize(message);
  if (/\b(who are you|what are you|what is your name|whats your name|your name|are you (an? )?(ai|robot|bot|human)|what is elam|who is elam|introduce yourself|about elam)\b/.test(norm)) {
    return {
      text: [
        "I'm ELAM — the SE-INTELLECT study assistant, named after the platform's founder. I'm an AI tutor built into this website.",
        '',
        "I can help with any school subject: explain topics step by step, give definitions and formulas, show worked examples, suggest revision and exam technique, and even do quick calculations.",
        '',
        'What would you like to study?',
      ].join('\n'),
      links: [{ label: 'Browse all subjects', to: '/subjects' }],
      suggestions: ['What can you do?', 'Explain photosynthesis', 'Exam tips for mathematics'],
    };
  }
  if (/\b(what can you do|how can you help|what do you do|how do you work|help me|what should i ask|what can i ask|your features|capabilities)\b/.test(norm)) {
    return {
      text: [
        'Here are things you can ask me:',
        '• "Explain photosynthesis" or "What is a quadratic equation?" — clear explanations from your revision notes',
        '• "Define osmosis" or "What is the formula for Ohm\'s law?" — definitions and formulas',
        '• "Give me a worked example on trigonometry" — step-by-step examples',
        '• "Exam tips for biology" or "How do I revise?" — study and exam technique',
        '• "What subjects do you teach?" — the full subject list',
        '• "What is 15% of 200?" — quick calculations',
        '',
        'Go ahead — ask me anything about school!',
      ].join('\n'),
      links: [{ label: 'All subjects', to: '/subjects' }, { label: 'Study resources', to: '/study-resources' }],
      suggestions: ['What subjects do you teach?', 'Explain photosynthesis', 'How do I revise for exams?'],
    };
  }
  return null;
}

function subjectsListAnswer(library, message) {
  const norm = normalize(message);
  if (!/\b(what subjects|which subjects|list (of )?subjects|subjects (do you|can you|you) (teach|offer|cover|have|help)|what can you teach|which topics|what topics do you (cover|teach|have)|available subjects)\b/.test(norm)) {
    return null;
  }
  const names = library.subjects.map((s) => s.name);
  return {
    text: [
      `I can help you with all ${names.length} subjects on SE-INTELLECT:`,
      '',
      ...names.map((n) => `• ${n}`),
      '',
      'Ask me about any topic in these subjects — or tap "All subjects" below to explore.',
    ].join('\n'),
    links: [{ label: 'Browse all subjects', to: '/subjects' }],
    suggestions: ['Explain photosynthesis', 'What is the quadratic formula?', 'Exam tips for mathematics', 'What topics are in Biology?'],
  };
}

function practiceAnswer(library, message) {
  const norm = normalize(message);
  if (!/\b(practice|quiz|test me|exercise|exercises|past ?paper|mock|exam questions?|revision questions?)\b/.test(norm)) return null;
  if (/\b(how (do|can) i|tips|advice|prepare)\b/.test(norm) && !/\b(give|send|start|want|need)\b/.test(norm)) return null;
  const subjectSlug = subjectSlugInMessage(message);
  const subject = subjectSlug ? library.subjects.find((s) => s.slug === subjectSlug) : null;
  const to = subject ? `/practice?subject=${subject.slug}&mode=practice` : '/practice';
  const text = subject
    ? `Ready to test yourself on ${subject.name}? Practice mode marks each question instantly and explains every answer. Exam mode adds a timer and a full results breakdown.`
    : 'Ready to test yourself? Practice mode marks each question instantly and explains every answer. Exam mode adds a timer and a full results breakdown. You can also find past papers in the Past Papers library.';
  return {
    text,
    links: [
      { label: subject ? `Practise ${subject.name}` : 'Start practice', to },
      { label: 'Past papers library', to: '/past-papers' },
    ],
    suggestions: subject ? [`Explain a ${subject.name} topic`, `Exam tips for ${subject.name}`] : ['Exam tips', 'What subjects do you teach?'],
  };
}

// Short, exam-accurate definitions for the most-asked school terms. They give ELAM a confident
// answer even when a term is only mentioned in passing in the longer revision notes.
const GLOSSARY_RAW = [
  // Biology
  ['osmosis', 'the net movement of water molecules through a partially permeable membrane from a region of higher water potential (dilute solution) to a region of lower water potential (concentrated solution).', 'transport-in-plants-and-animals'],
  ['diffusion', 'the net movement of particles from a region of higher concentration to a region of lower concentration, down a concentration gradient, as a result of their random motion.', 'transport-in-plants-and-animals'],
  ['active transport', 'the movement of ions or molecules across a cell membrane against a concentration gradient, using energy from respiration and carrier proteins.', 'transport-in-plants-and-animals'],
  ['photosynthesis', 'the process by which green plants use light energy to convert carbon dioxide and water into glucose and oxygen: $6CO_2 + 6H_2O \\rightarrow C_6H_{12}O_6 + 6O_2$ (in the presence of light and chlorophyll).', 'ecology-and-ecosystems'],
  ['aerobic respiration', 'the release of energy from glucose in the presence of oxygen: $C_6H_{12}O_6 + 6O_2 \\rightarrow 6CO_2 + 6H_2O$ + energy, taking place mainly in the mitochondria.', 'respiration-and-gas-exchange'],
  ['anaerobic respiration', 'the release of a small amount of energy from glucose without oxygen — in muscles it produces lactic acid; in yeast it produces ethanol and carbon dioxide (fermentation).', 'respiration-and-gas-exchange'],
  ['enzyme', 'a biological catalyst, usually a protein, that speeds up a chemical reaction by lowering the activation energy without being used up; its active site is specific to its substrate.', 'biological-molecules-and-enzymes'],
  ['mitosis', 'cell division that produces two genetically identical diploid daughter cells — used for growth, repair and asexual reproduction.', 'cell-structure-and-organisation'],
  ['meiosis', 'cell division that produces four genetically different haploid gametes, halving the chromosome number; it creates variation through crossing over and independent assortment.', 'genetics-and-inheritance'],
  ['transpiration', 'the loss of water vapour from the leaves of a plant, mainly through the stomata, which pulls water up the xylem (the transpiration stream).', 'transport-in-plants-and-animals'],
  ['homeostasis', 'the maintenance of a constant internal environment in the body, for example regulating temperature, blood glucose and water content.', 'respiration-and-gas-exchange'],
  ['natural selection', 'the process by which organisms best adapted to their environment survive and reproduce, passing on their advantageous alleles, so the population changes over time.', 'genetics-and-inheritance'],
  // Chemistry
  ['periodic table', 'an arrangement of the elements in order of increasing atomic number, in groups (vertical columns with similar properties) and periods (horizontal rows).', 'atomic-structure-and-bonding'],
  ['isotope', 'atoms of the same element with the same number of protons but different numbers of neutrons — they have the same chemical properties but different masses.', 'atomic-structure-and-bonding'],
  ['ionic bond', 'the electrostatic attraction between oppositely charged ions formed when electrons are transferred from a metal atom to a non-metal atom.', 'atomic-structure-and-bonding'],
  ['covalent bond', 'a strong bond formed when a pair of electrons is shared between two non-metal atoms.', 'atomic-structure-and-bonding'],
  ['mole', 'the amount of substance that contains $6.02 \\times 10^{23}$ particles (Avogadro\'s constant); the mass of one mole of a substance is its relative formula mass in grams.', 'stoichiometry-and-the-mole'],
  ['electrolysis', 'the breaking down of an ionic compound (in molten or aqueous form) by passing an electric current through it, producing products at the electrodes.', 'metals-electrochemistry-and-extraction'],
  ['exothermic', 'a reaction that releases energy to the surroundings, so the temperature rises and the enthalpy change ($\\Delta H$) is negative.', 'energetics-rates-and-equilibrium'],
  ['endothermic', 'a reaction that takes in energy from the surroundings, so the temperature falls and the enthalpy change ($\\Delta H$) is positive.', 'energetics-rates-and-equilibrium'],
  ['catalyst', 'a substance that increases the rate of a reaction by providing an alternative pathway with lower activation energy, without being used up.', 'energetics-rates-and-equilibrium'],
  ['neutralisation', 'the reaction between an acid and a base to form a salt and water: $H^+ + OH^- \\rightarrow H_2O$.', 'acids-bases-and-salts'],
  ['ph', 'a measure of the concentration of hydrogen ions in a solution: pH below 7 is acidic, 7 is neutral and above 7 is alkaline.', 'acids-bases-and-salts'],
  ['oxidation', 'the loss of electrons or the gain of oxygen by a substance (remember OIL RIG: Oxidation Is Loss, Reduction Is Gain).', 'metals-electrochemistry-and-extraction'],
  ['reduction', 'the gain of electrons or the loss of oxygen by a substance.', 'metals-electrochemistry-and-extraction'],
  ['polymer', 'a large molecule made by joining many small repeating units (monomers) together, for example polythene from ethene.', 'organic-chemistry'],
  // Physics
  ['speed', 'the distance travelled per unit time: $\\text{speed} = \\frac{\\text{distance}}{\\text{time}}$ (a scalar quantity).', 'motion-and-forces'],
  ['velocity', 'speed in a given direction (a vector quantity): $\\text{velocity} = \\frac{\\text{displacement}}{\\text{time}}$.', 'motion-and-forces'],
  ['acceleration', 'the rate of change of velocity: $a = \\frac{v - u}{t}$; it is measured in m/s².', 'motion-and-forces'],
  ['momentum', 'the product of mass and velocity: $p = mv$ (kg m/s); momentum is conserved in a closed system.', 'motion-and-forces'],
  ['newton\'s first law', 'an object remains at rest or moves at constant velocity unless acted on by a resultant force.', 'motion-and-forces'],
  ['newton\'s second law', 'the resultant force on an object equals its mass times its acceleration: $F = ma$.', 'motion-and-forces'],
  ['newton\'s third law', 'for every action there is an equal and opposite reaction — forces act on two different bodies.', 'motion-and-forces'],
  ['density', 'mass per unit volume: $\\rho = \\frac{m}{V}$ (kg/m³ or g/cm³).', 'motion-and-forces'],
  ['pressure', 'force per unit area: $P = \\frac{F}{A}$ (measured in pascals, Pa).', 'motion-and-forces'],
  ['work done', 'the energy transferred when a force moves an object: $W = Fd$ (joules), where $d$ is the distance moved in the direction of the force.', 'energy-work-and-thermal-physics'],
  ['power', 'the rate of doing work or transferring energy: $P = \\frac{W}{t}$ (watts).', 'energy-work-and-thermal-physics'],
  ['kinetic energy', 'the energy an object has because of its motion: $E_k = \\frac{1}{2}mv^2$.', 'energy-work-and-thermal-physics'],
  ['potential energy', 'stored energy due to position or condition; gravitational potential energy is $E_p = mgh$.', 'energy-work-and-thermal-physics'],
  ['ohm\'s law', 'for a conductor at constant temperature, the current is directly proportional to the potential difference across it: $V = IR$.', 'electricity-and-circuits'],
  ['voltage', 'the potential difference between two points — the energy transferred per unit charge: $V = \\frac{W}{Q}$ (volts).', 'electricity-and-circuits'],
  ['electric current', 'the rate of flow of electric charge: $I = \\frac{Q}{t}$ (amperes); conventional current flows from positive to negative.', 'electricity-and-circuits'],
  ['resistance', 'the opposition to the flow of current: $R = \\frac{V}{I}$ (ohms); in series $R = R_1 + R_2$, in parallel $\\frac{1}{R} = \\frac{1}{R_1} + \\frac{1}{R_2}$.', 'electricity-and-circuits'],
  ['frequency', 'the number of complete waves passing a point per second: $f = \\frac{1}{T}$ (hertz); wave speed $v = f\\lambda$.', 'waves-and-sound'],
  ['wavelength', 'the distance between two consecutive identical points on a wave (for example crest to crest), measured in metres.', 'waves-and-sound'],
  ['refraction', 'the change in direction of a wave as it passes from one medium to another because its speed changes.', 'light-and-optics'],
  ['reflection', 'the bouncing of light (or another wave) off a surface; the angle of incidence equals the angle of reflection.', 'light-and-optics'],
  ['electromagnetic spectrum', 'the family of transverse waves arranged by frequency: radio, microwave, infrared, visible light, ultraviolet, X-rays and gamma rays.', 'waves-and-sound'],
  // Mathematics
  ['quadratic equation', 'an equation of the form $ax^2 + bx + c = 0$ where $a \\neq 0$; it can be solved by factorising, completing the square or the quadratic formula.', 'quadratic-equations'],
  ['quadratic formula', 'the solutions of $ax^2 + bx + c = 0$ are $x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$.', 'quadratic-equations'],
  ['discriminant', 'the expression $b^2 - 4ac$ in the quadratic formula: if it is positive there are two real roots, zero means one repeated root, and negative means no real roots.', 'quadratic-equations'],
  ['function', 'a rule that maps each input value to exactly one output value; $f(x)$ is read as "f of x".', 'functions'],
  ['gradient', 'the slope of a line — the rate of change of $y$ with respect to $x$: $m = \\frac{y_2 - y_1}{x_2 - x_1}$; for a curve it is the gradient of the tangent.', 'geometry'],
  ['pythagoras\' theorem', 'in a right-angled triangle, the square of the hypotenuse equals the sum of the squares of the other two sides: $a^2 + b^2 = c^2$.', 'geometry'],
  ['pythagoras theorem', 'in a right-angled triangle, the square of the hypotenuse equals the sum of the squares of the other two sides: $a^2 + b^2 = c^2$.', 'geometry'],
  ['sine rule', 'in any triangle: $\\frac{a}{\\sin A} = \\frac{b}{\\sin B} = \\frac{c}{\\sin C}$.', 'trigonometry'],
  ['cosine rule', 'in any triangle: $a^2 = b^2 + c^2 - 2bc\\cos A$.', 'trigonometry'],
  ['sohcahtoa', 'the trigonometric ratios in a right-angled triangle: $\\sin\\theta = \\frac{\\text{Opposite}}{\\text{Hypotenuse}}$, $\\cos\\theta = \\frac{\\text{Adjacent}}{\\text{Hypotenuse}}$, $\\tan\\theta = \\frac{\\text{Opposite}}{\\text{Adjacent}}$.', 'trigonometry'],
  ['probability', 'the likelihood of an event happening, measured from 0 to 1: $P(\\text{event}) = \\frac{\\text{number of favourable outcomes}}{\\text{total number of possible outcomes}}$.', 'probability'],
  ['mean', 'the average: the sum of all values divided by the number of values.', 'statistics'],
  ['median', 'the middle value when the data are arranged in order (or the mean of the two middle values for an even number of items).', 'statistics'],
  ['mode', 'the value that occurs most often in a set of data.', 'statistics'],
  ['vector', 'a quantity with both magnitude and direction (for example displacement or velocity), often written as a column vector $\\begin{pmatrix} x \\\\ y \\end{pmatrix}$.', 'vectors'],
  ['matrix', 'a rectangular array of numbers; matrices can be added, subtracted and multiplied, and a $2 \\times 2$ matrix $\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}$ has determinant $ad - bc$.', 'vectors-and-matrices'],
  ['derivative', 'the rate of change of a function — the gradient of its curve; for $y = ax^n$, $\\frac{dy}{dx} = nax^{n-1}$.', 'differentiation'],
  ['logarithm', 'the power to which a base must be raised to give a number: if $y = a^x$ then $x = \\log_a y$.', 'logarithms-and-exponentials'],
  ['binomial theorem', 'a formula for expanding $(a + b)^n$ using binomial coefficients: $(a+b)^n = \\sum_{r=0}^{n} \\binom{n}{r} a^{n-r} b^r$.', 'binomial-theorem'],
  ['bodmas', 'the order of operations for calculations: Brackets, Orders (powers and roots), Division and Multiplication (left to right), then Addition and Subtraction (left to right).', 'algebra'],
  ['order of operations', 'the order in which a calculation must be done: Brackets, Orders (powers and roots), Division and Multiplication (left to right), then Addition and Subtraction (left to right) — remembered as BODMAS.', 'algebra'],
  // English
  ['simile', 'a figure of speech that compares two things using "like" or "as", for example "as brave as a lion".', 'language-analysis'],
  ['metaphor', 'a figure of speech that describes one thing as if it were another, without using "like" or "as", for example "the classroom was a zoo".', 'language-analysis'],
  ['personification', 'giving human qualities to non-human things, for example "the wind whispered through the trees".', 'language-analysis'],
  ['alliteration', 'the repetition of the same initial consonant sound in nearby words, for example "the slippery, silent snake".', 'language-analysis'],
  ['onomatopoeia', 'a word that imitates the sound it describes, for example "buzz", "crash" or "sizzle".', 'poetry-and-prose'],
  ['inference', 'a conclusion you reach from evidence in the text rather than something stated directly.', 'reading-comprehension'],
  // Business & Economics
  ['opportunity cost', 'the benefit given up when choosing one option instead of the next best alternative.', 'basic-economic-problem'],
  ['demand', 'the quantity of a good or service that consumers are willing and able to buy at a given price over a period of time.', 'demand-supply-and-equilibrium'],
  ['supply', 'the quantity of a good or service that producers are willing and able to offer for sale at a given price over a period of time.', 'demand-supply-and-equilibrium'],
  ['equilibrium price', 'the price at which the quantity demanded equals the quantity supplied, so there is no shortage or surplus.', 'demand-supply-and-equilibrium'],
  ['elasticity', 'the responsiveness of demand or supply to a change in price or income; price elasticity of demand = % change in quantity demanded ÷ % change in price.', 'elasticity'],
  ['inflation', 'a sustained rise in the general price level of goods and services over time, which reduces the purchasing power of money.', 'macroeconomic-indicators'],
  ['gdp', 'gross domestic product — the total value of all final goods and services produced in a country in a year.', 'macroeconomic-indicators'],
  ['break-even', 'the level of output at which total revenue equals total costs, so the business makes neither a profit nor a loss.', 'finance-and-accounting'],
  ['cash flow', 'the money flowing into and out of a business over a period; a cash flow forecast predicts these inflows and outflows.', 'finance-and-accounting'],
  ['market research', 'the collection and analysis of information about customers, competitors and the market to support business decisions.', 'marketing-and-market-research'],
  // Computer Science & ICT
  ['algorithm', 'a step-by-step set of instructions for solving a problem or completing a task.', 'algorithms-and-logic'],
  ['binary', 'the base-2 number system that uses only the digits 0 and 1 — the language computers process data in.', 'data-representation'],
  ['hexadecimal', 'the base-16 number system using 0–9 and A–F; each hexadecimal digit represents four binary bits.', 'data-representation'],
  ['variable', 'a named location in memory that stores a value which can change while a program runs.', 'programming-fundamentals'],
  ['compiler', 'a program that translates the whole of a high-level language source program into machine code before it runs.', 'programming-fundamentals'],
  ['interpreter', 'a program that translates and executes a high-level program line by line at run time.', 'programming-fundamentals'],
  ['fetch-decode-execute cycle', 'the cycle the CPU repeats for every instruction: fetch it from memory, decode it, then execute it.', 'computer-systems-and-architecture'],
  ['ram', 'random access memory — volatile primary storage that holds the programs and data currently in use.', 'computer-systems-and-architecture'],
  ['protocol', 'a set of rules that govern how devices communicate over a network, for example TCP/IP, HTTP and FTP.', 'networks-and-the-internet'],
  ['ip address', 'a unique numeric address given to a device on a network so data can be routed to it.', 'networks-and-the-internet'],
  ['primary key', 'a field in a database table that uniquely identifies each record, such as a student ID.', 'databases-and-sql'],
  ['encryption', 'scrambling data using a key so that only someone with the matching key can read it.', 'cyber-security-and-ethics'],
  ['phishing', 'a social-engineering attack in which criminals send fake messages that trick people into revealing passwords or financial details.', 'cyber-security-and-ethics'],
  ['operating system', 'system software that manages hardware, files and programs and provides a user interface, for example Windows or Linux.', 'digital-devices-and-operating-systems'],
  // Geography & History
  ['weathering', 'the breakdown of rocks in situ by physical, chemical or biological processes, without the rock being moved.', 'rivers-and-coastal-environments'],
  ['erosion', 'the wearing away of rock and soil by moving agents such as rivers, the sea, ice or wind, and the transport of the material.', 'rivers-and-coastal-environments'],
  ['urbanisation', 'the increase in the proportion of a country\'s population living in towns and cities.', 'population-urbanisation-and-migration'],
  ['migration', 'the movement of people from one place to another to live, either within a country or between countries.', 'population-urbanisation-and-migration'],
  ['sustainable development', 'development that meets the needs of the present generation without compromising the ability of future generations to meet their own needs.', 'economic-activity-and-development'],
  ['treaty of versailles', 'the 1919 peace settlement that ended the First World War with Germany; it imposed territorial losses, disarmament, war guilt and heavy reparations.', 'first-world-war-and-its-aftermath'],
  ['appeasement', 'the policy of giving in to the demands of aggressive powers (especially Hitler in the 1930s) in the hope of keeping peace.', 'the-rise-of-dictatorships'],
  ['cold war', 'the period of rivalry and tension (about 1945–1991) between the USA and its allies and the USSR and its allies, short of direct war.', 'the-cold-war'],
  ['decolonisation', 'the process by which colonies gained independence from their colonial rulers, especially in Africa and Asia after 1945.', 'decolonisation-and-african-independence'],
];

function normalizeTerm(term) {
  return normalize(term).replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

const GLOSSARY = GLOSSARY_RAW.map(([term, definition, slug]) => ({
  term,
  key: normalizeTerm(term),
  definition,
  slug,
}));

function glossaryAnswer(library, message) {
  const norm = ` ${normalizeTerm(message)} `;
  const hits = [];
  for (const entry of GLOSSARY) {
    if (!entry.key) continue;
    if (!norm.includes(` ${entry.key} `)) continue;
    if (entry.key === 'mean' && /\b(mean by|do you mean|meant|meaning)\b/.test(norm)) continue;
    // Skip a term that is only a fragment of a longer term already matched (e.g. "ohm" inside "ohm's law").
    if (hits.some((h) => h.key.includes(entry.key))) continue;
    const idx = hits.findIndex((h) => entry.key.includes(h.key));
    if (idx >= 0) hits.splice(idx, 1);
    hits.push(entry);
  }
  if (!hits.length) return null;
  const picked = hits.slice(0, 3);
  const withTopics = picked.map((h) => ({ entry: h, topic: library.topics.find((t) => t.slug === h.slug) })).filter((x) => x.topic);
  if (!withTopics.length) return null;
  const display = (term) => term.charAt(0).toUpperCase() + term.slice(1);
  const lines = [];
  if (withTopics.length > 1) {
    lines.push('Here are the key definitions:');
    lines.push('');
    for (const { entry } of withTopics) lines.push(`${display(entry.term)}: ${entry.definition}`);
  } else {
    const { entry } = withTopics[0];
    lines.push(`${display(entry.term)}: ${entry.definition}`);
  }
  const primary = withTopics[0].topic;
  lines.push('');
  lines.push(withTopics.length > 1
    ? `These are covered in ${primary.subject.name} → ${primary.title}. Open the notes below for more detail and practice questions.`
    : `This is covered in ${primary.subject.name} → ${primary.title}. Open the note below for more detail, worked examples and practice questions.`);
  const links = withTopics.map(({ topic }) => ({ label: `${topic.title} — full revision note`, to: topic.path }));
  links.push({ label: `Practise ${primary.subject.name} questions`, to: `/practice?subject=${primary.subject.slug}&topic=${primary.slug}&mode=practice` });
  return {
    text: lines.join('\n'),
    links,
    suggestions: [
      `Give me a worked example on ${primary.title}`,
      `Exam tips for ${primary.subject.name}`,
      `What other topics are in ${primary.subject.name}?`,
    ],
  };
}

function examTipsAnswer(library, message) {
  const norm = normalize(message);
  if (!/\b(exam tips?|exam technique|exam advice|how (do|can|should) i (revise|study|prepare|pass|get (good )?grades?|improve)|revision (tips?|plan|techniques?|advice)|study (tips?|plan|skills?|techniques?|advice)|time management|command words|memor(y|ise|ize)|how to (study|revise|prepare)|stop procrastinat|stay focused|exam stress|exam anxiety)\b/.test(norm)) {
    return null;
  }
  const subjectSlug = subjectSlugInMessage(message);
  const subject = subjectSlug ? library.subjects.find((s) => s.slug === subjectSlug) : null;
  const subjectLine = subject
    ? `For ${subject.name} specifically: start with the topics you find hardest, then do timed past-paper questions from the ${subject.name} library and mark them yourself with the mark scheme.`
    : 'Pick one subject at a time, start with your weakest topic, and finish each session with a few past-paper questions marked against the mark scheme.';
  return {
    text: [
      'Here is how to revise effectively for exams:',
      '',
      '1. Plan short, focused sessions — 25–40 minutes of active study, then a 5-minute break. Little and often beats one long cram.',
      '2. Use active recall: close the notes and write down everything you remember, then check what you missed. Testing yourself beats re-reading.',
      '3. Practise real exam questions under timed conditions and mark them with the mark scheme — note the command word (state, explain, evaluate) and the marks available.',
      '4. Review your mistakes: keep a "mistake log" of errors and revisit it every week.',
      '5. Space it out: revisit each topic after 1 day, 3 days, 1 week and 1 month.',
      '6. Look after yourself: sleep, water and regular breaks keep your memory sharp.',
      '',
      subjectLine,
    ].join('\n'),
    links: [
      { label: 'Study guides & planners', to: '/study-resources' },
      { label: 'Revision notes library', to: '/revision-notes' },
      subject ? { label: `Practise ${subject.name}`, to: `/practice?subject=${subject.slug}&mode=practice` } : { label: 'Start practice', to: '/practice' },
    ],
    suggestions: subject ? [`Explain a ${subject.name} topic`, `Give me practice questions for ${subject.name}`] : ['What subjects do you teach?', 'Explain photosynthesis'],
  };
}

// ---------------------------------------------------------------- arithmetic

function evalArithmetic(expr) {
  const s = String(expr).replace(/\s+/g, '');
  let i = 0;
  const peek = () => s[i];
  function parseExpr() {
    let v = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const op = s[i++];
      const r = parseTerm();
      v = op === '+' ? v + r : v - r;
    }
    return v;
  }
  function parseTerm() {
    let v = parsePower();
    while (peek() === '*' || peek() === '/' || peek() === '%') {
      const op = s[i++];
      const r = parsePower();
      v = op === '*' ? v * r : op === '/' ? v / r : v % r;
    }
    return v;
  }
  function parsePower() {
    const base = parseUnary();
    if (peek() === '^') {
      i += 1;
      return base ** parsePower();
    }
    return base;
  }
  function parseUnary() {
    if (peek() === '-') { i += 1; return -parseUnary(); }
    if (peek() === '+') { i += 1; return parseUnary(); }
    return parsePrimary();
  }
  function parsePrimary() {
    if (peek() === '(') {
      i += 1;
      const v = parseExpr();
      if (peek() === ')') i += 1;
      return v;
    }
    const start = i;
    while (i < s.length && /[\d.]/.test(s[i])) i += 1;
    if (start === i) throw new Error('bad expression');
    return Number(s.slice(start, i));
  }
  const value = parseExpr();
  if (i !== s.length || !Number.isFinite(value)) throw new Error('bad expression');
  return value;
}

function formatNumber(n) {
  if (Number.isInteger(n)) return String(n);
  return String(Number(n.toFixed(6)));
}

export function arithmeticAnswer(message) {
  // Work on the raw message (not the normalised text) so brackets and the original expression survive.
  let text = String(message || '').toLowerCase().trim().replace(/[?=]+$/g, '').trim();
  text = text.replace(/^(what is|what's|whats|calculate|compute|evaluate|work out|how much is|find|solve)\s+(the\s+)?/, '');
  text = text.replace(/×/g, '*').replace(/÷/g, '/').replace(/(\d)\s*x\s*(\d)/g, '$1*$2').replace(/\s+/g, ' ').trim();
  try {
    let m = text.match(/^(?:square root of|sqrt of|sqrt|root of)\s*\(?\s*(-?\d+(?:\.\d+)?)\s*\)?$/);
    if (m) {
      const n = Number(m[1]);
      if (n < 0) return { text: 'The square root of a negative number is not a real number — check whether you meant the positive value.', links: [], suggestions: [] };
      return { text: `The square root of ${m[1]} is ${formatNumber(Math.sqrt(n))}.`, links: [], suggestions: [] };
    }
    m = text.match(/^(-?\d+(?:\.\d+)?)\s*(?:%|percent)\s+of\s+(-?\d+(?:\.\d+)?)$/);
    if (m) {
      const value = (Number(m[1]) / 100) * Number(m[2]);
      return { text: `${m[1]}% of ${m[2]} is ${formatNumber(value)}.\n\nMethod: ${m[1]}% = ${m[1]} ÷ 100 = ${formatNumber(Number(m[1]) / 100)}, then ${formatNumber(Number(m[1]) / 100)} × ${m[2]} = ${formatNumber(value)}.`, links: [], suggestions: [] };
    }
    if (/^[\d\s+\-*/^().%]+$/.test(text) && /\d/.test(text) && /[+\-*/^%]/.test(text)) {
      const value = evalArithmetic(text);
      const pretty = text.replace(/\*/g, '×').replace(/\//g, '÷');
      return {
        text: `${pretty} = ${formatNumber(value)}`,
        links: [],
        suggestions: ['What is 15% of 200?', 'What is the order of operations (BODMAS)?'],
      };
    }
  } catch {
    return null;
  }
  return null;
}

// ---------------------------------------------------------------- LLM (optional)

export function aiMode() {
  return process.env.AI_API_KEY || process.env.OPENAI_API_KEY ? 'ai' : 'library';
}

export function elamInfo() {
  return {
    name: 'ELAM',
    tagline: 'SE-INTELLECT study assistant',
    mode: aiMode(),
    model: aiMode() === 'ai' ? (process.env.AI_MODEL || 'gpt-4o-mini') : null,
  };
}

async function askLLM(message, history, library) {
  const key = process.env.AI_API_KEY || process.env.OPENAI_API_KEY;
  if (!key) return null;
  const base = (process.env.AI_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, '');
  const model = process.env.AI_MODEL || 'gpt-4o-mini';
  const subjectNames = library.subjects.map((s) => s.name).join(', ');
  const system = [
    'You are ELAM, the friendly AI study assistant built into SE-INTELLECT, a revision platform for Cambridge International (IGCSE, O Level, AS, A Level) and Uganda UNEB (UCE, UACE) students.',
    'You answer any school or study question: explain concepts step by step, define terms, give formulas, show worked examples, suggest revision and exam technique, and encourage the student.',
    'Be accurate, clear and age-appropriate. Use short paragraphs or bullet points. Write mathematics in LaTeX between single dollar signs, for example $x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$.',
    'If a question is completely unrelated to school or study, answer it very briefly and gently steer the student back to learning.',
    `Subjects on SE-INTELLECT: ${subjectNames}.`,
  ].join(' ');
  const messages = [{ role: 'system', content: system }];
  for (const item of Array.isArray(history) ? history.slice(-6) : []) {
    const role = item?.role === 'assistant' ? 'assistant' : 'user';
    const content = String(item?.content || '').slice(0, 1500);
    if (content) messages.push({ role, content });
  }
  messages.push({ role: 'user', content: message });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const res = await fetch(`${base}/chat/completions`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, messages, temperature: 0.4, max_tokens: 700 }),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content;
    return typeof text === 'string' && text.trim() ? text.trim() : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// ---------------------------------------------------------------- main entry

export async function elamAnswer({ message, history }) {
  const question = String(message || '').trim();
  const library = loadLibrary();

  // 1. Fast local intents (work in both modes, even if a model is configured).
  const greeting = greetingAnswer(question);
  if (greeting) return { ...greeting, mode: 'library' };

  const smallTalk = thanksAnswer(question);
  if (smallTalk) return { ...smallTalk, mode: 'library' };

  const identity = identityAnswer(question);
  if (identity) return { ...identity, mode: 'library' };

  const listAnswer = subjectsListAnswer(library, question);
  if (listAnswer) return { ...listAnswer, mode: 'library' };

  const calc = arithmeticAnswer(question);
  if (calc) return { ...calc, mode: 'library' };

  const tips = examTipsAnswer(library, question);
  if (tips) return { ...tips, mode: 'library' };

  const practice = practiceAnswer(library, question);
  if (practice) return { ...practice, mode: 'library' };

  const glossary = glossaryAnswer(library, question);
  if (glossary) return { ...glossary, mode: 'library' };

  const { qTokens, qNorm, scored } = rankTopics(library, question);
  const best = scored[0] || null;

  // 2. If a language model is configured, let it answer the open-ended question.
  const llmText = await askLLM(question, history, library);
  if (llmText) {
    const links = [];
    if (best && best.score >= 4) {
      links.push({ label: `${best.topic.title} — revision note`, to: best.topic.path });
    }
    links.push({ label: 'Search the resource library', to: `/search?q=${encodeURIComponent(question.slice(0, 80))}` });
    return {
      text: llmText,
      links,
      suggestions: best && best.score >= 4
        ? [`Give me a worked example on ${best.topic.title}`, `Practise ${best.topic.subject.name}`, `Exam tips for ${best.topic.subject.name}`]
        : ['Give me practice questions', 'Exam tips', 'What subjects do you teach?'],
      mode: 'ai',
    };
  }

  // 3. Library mode: match a practice question from the bank first.
  if (qTokens.length >= 3) {
    let bestQ = null;
    for (const row of library.questionRows) {
      const promptStems = stemSet(row.prompt);
      const shared = overlapCount(qTokens, promptStems);
      if (shared >= 3 && shared >= Math.ceil(qTokens.length * 0.6)) {
        if (!bestQ || shared > bestQ.shared) bestQ = { row, shared };
      }
    }
    if (bestQ) return { ...buildQuestionAnswer(library, bestQ.row, question), mode: 'library' };
  }

  // 4. Topic answer when the match is confident.
  if (best && best.score >= 3) {
    return { ...buildTopicAnswer(best.topic, qTokens, qNorm, question), mode: 'library' };
  }

  // 5. Subject overview when a subject name is mentioned.
  const subjectSlug = subjectSlugInMessage(question);
  if (subjectSlug) {
    const subject = library.subjects.find((s) => s.slug === subjectSlug);
    if (subject) return { ...buildSubjectOverview(library, subject, question), mode: 'library' };
  }

  // 6. Soft match: closest topics, framed honestly.
  if (best && best.score >= 2) {
    const picks = scored.slice(0, 3).map((r) => r.topic);
    const lines = ["I couldn't find an exact note for that yet, but these topics in the SE-INTELLECT library look closest:"];
    for (const t of picks) lines.push(`• ${t.title} (${t.subject.name})`);
    lines.push('');
    lines.push('Tap one below to open the note, or rephrase your question with a topic name.');
    return {
      text: lines.join('\n'),
      links: picks.map((t) => ({ label: `${t.title} — ${t.subject.name}`, to: t.path })),
      suggestions: [`Explain ${picks[0].title}`, 'What subjects do you teach?', 'Exam tips'],
      mode: 'library',
    };
  }

  // 7. Fallback.
  return {
    text: [
      "I'm not sure about that one yet — my offline notes cover the 79 topics in the SE-INTELLECT library (Cambridge International and UNEB).",
      '',
      'Try asking me things like:',
      '• "Explain photosynthesis"',
      '• "What is the quadratic formula?"',
      '• "Define osmosis" or "What is Ohm\'s law?"',
      '• "Exam tips for mathematics"',
      '• "What subjects do you teach?"',
      '',
      'You can also search the full resource library for notes, past papers and worksheets.',
    ].join('\n'),
    links: [{ label: 'Search the resource library', to: `/search?q=${encodeURIComponent(question.slice(0, 80))}` }, { label: 'Browse all subjects', to: '/subjects' }],
    suggestions: ['What subjects do you teach?', 'Explain photosynthesis', 'Exam tips', 'What can you do?'],
    mode: 'library',
  };
}
