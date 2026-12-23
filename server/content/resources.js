// Seed resource library. Every seeded file is an original SE-INTELLECT resource.
// No official Cambridge or UNEB past papers are included or implied.

const papers = [
  { slug: 'cam-igcse-math-2', curriculum: 'cambridge', qualification: 'igcse', subject: 'mathematics', year: 2025, session: 'May/June', paperNumber: 'Paper 2', title: 'IGCSE Mathematics Paper 2 — Practice Paper A', count: 8, seed: 1 },
  { slug: 'cam-igcse-bio-4', curriculum: 'cambridge', qualification: 'igcse', subject: 'biology', year: 2025, session: 'May/June', paperNumber: 'Paper 4', title: 'IGCSE Biology Paper 4 — Practice Paper A', count: 8, seed: 2 },
  { slug: 'cam-o-chem-1', curriculum: 'cambridge', qualification: 'o-level', subject: 'chemistry', year: 2024, session: 'Oct/Nov', paperNumber: 'Paper 1', title: 'O Level Chemistry Paper 1 — Practice Paper A', count: 8, seed: 3 },
  { slug: 'cam-as-phys-1', curriculum: 'cambridge', qualification: 'as-level', subject: 'physics', year: 2025, session: 'May/June', paperNumber: 'Paper 1', title: 'AS Level Physics Paper 1 — Practice Paper A', count: 8, seed: 4 },
  { slug: 'cam-a-math-3', curriculum: 'cambridge', qualification: 'a-level', subject: 'additional-mathematics', year: 2025, session: 'May/June', paperNumber: 'Paper 3', title: 'A Level Mathematics Paper 3 — Practice Paper A', count: 8, seed: 5 },
  { slug: 'cam-a-econ-1', curriculum: 'cambridge', qualification: 'a-level', subject: 'economics', year: 2024, session: 'Oct/Nov', paperNumber: 'Paper 1', title: 'A Level Economics Paper 1 — Practice Paper A', count: 8, seed: 6 },
  { slug: 'cam-igcse-cs-1', curriculum: 'cambridge', qualification: 'igcse', subject: 'computer-science', year: 2025, session: 'May/June', paperNumber: 'Paper 1', title: 'IGCSE Computer Science Paper 1 — Practice Paper A', count: 8, seed: 7 },
  { slug: 'cam-igcse-bus-1', curriculum: 'cambridge', qualification: 'igcse', subject: 'business-studies', year: 2024, session: 'Oct/Nov', paperNumber: 'Paper 1', title: 'IGCSE Business Studies Paper 1 — Practice Paper A', count: 8, seed: 8 },
  { slug: 'uneb-uce-math-1', curriculum: 'uganda', qualification: 'uce', subject: 'mathematics', year: 2024, session: 'Nov/Dec', paperNumber: 'Paper 1', title: 'UCE Mathematics Paper 1 — Practice Paper A', count: 8, seed: 9 },
  { slug: 'uneb-uce-bio-1', curriculum: 'uganda', qualification: 'uce', subject: 'biology', year: 2025, session: 'Nov/Dec', paperNumber: 'Paper 1', title: 'UCE Biology Paper 1 — Practice Paper A', count: 8, seed: 10 },
  { slug: 'uneb-uce-chem-1', curriculum: 'uganda', qualification: 'uce', subject: 'chemistry', year: 2024, session: 'Nov/Dec', paperNumber: 'Paper 1', title: 'UCE Chemistry Paper 1 — Practice Paper A', count: 8, seed: 11 },
  { slug: 'uneb-uace-phys-1', curriculum: 'uganda', qualification: 'uace', subject: 'physics', year: 2025, session: 'Nov/Dec', paperNumber: 'Paper 1', title: 'UACE Physics Paper 1 — Practice Paper A', count: 8, seed: 12 },
  { slug: 'uneb-uace-econ-1', curriculum: 'uganda', qualification: 'uace', subject: 'economics', year: 2024, session: 'Nov/Dec', paperNumber: 'Paper 1', title: 'UACE Economics Paper 1 — Practice Paper A', count: 8, seed: 13 },
  { slug: 'uneb-uce-geo-1', curriculum: 'uganda', qualification: 'uce', subject: 'geography', year: 2025, session: 'Nov/Dec', paperNumber: 'Paper 1', title: 'UCE Geography Paper 1 — Practice Paper A', count: 8, seed: 14 },
];

const paperResources = papers.flatMap((p) => [
  {
    key: `paper-${p.slug}`,
    title: p.title,
    description: `Original SE-INTELLECT practice paper for ${p.qualification.replace('-', ' ')} ${p.paperNumber}. Written for revision and timed practice. This is not an official examination paper.`,
    curriculum: p.curriculum,
    qualification: p.qualification,
    subject: p.subject,
    category: 'past-paper',
    year: p.year,
    session: p.session,
    paperNumber: p.paperNumber,
    board: 'SE-INTELLECT',
    visibility: 'public',
    status: 'published',
    isOfficial: 0,
    sourceType: 'original',
    pdfSpec: { kind: 'paper', subject: p.subject, count: p.count, seed: p.seed, duration: '45 minutes' },
  },
  {
    key: `ms-${p.slug}`,
    title: `${p.title.replace('Practice Paper A', 'Mark Scheme A')}`,
    description: `Mark scheme for ${p.title}. Shows model answers and marking points for every question. Sign in to access.`,
    curriculum: p.curriculum,
    qualification: p.qualification,
    subject: p.subject,
    category: 'mark-scheme',
    year: p.year,
    session: p.session,
    paperNumber: p.paperNumber,
    board: 'SE-INTELLECT',
    visibility: 'registered',
    status: 'published',
    isOfficial: 0,
    sourceType: 'original',
    linkedKey: `paper-${p.slug}`,
    pdfSpec: { kind: 'mark-scheme', paperKey: `paper-${p.slug}` },
  },
]);

const worksheets = [
  { key: 'ws-math-algebra', subject: 'mathematics', title: 'Algebra & Quadratics Practice Worksheet', curriculum: 'cambridge', qualification: 'igcse', seed: 1 },
  { key: 'ws-bio-cells', subject: 'biology', title: 'Cells, Enzymes & Transport Worksheet', curriculum: 'cambridge', qualification: 'igcse', seed: 2 },
  { key: 'ws-chem-moles', subject: 'chemistry', title: 'Moles & Quantitative Chemistry Worksheet', curriculum: 'cambridge', qualification: 'igcse', seed: 3 },
  { key: 'ws-phys-forces', subject: 'physics', title: 'Forces, Motion & Energy Worksheet', curriculum: 'uganda', qualification: 'uce', seed: 4 },
  { key: 'ws-eng-analysis', subject: 'english', title: 'Language Analysis Practice Worksheet', curriculum: 'cambridge', qualification: 'igcse', seed: 5 },
  { key: 'ws-bus-finance', subject: 'business-studies', title: 'Finance, Break-even & Cash Flow Worksheet', curriculum: 'cambridge', qualification: 'igcse', seed: 6 },
  { key: 'ws-econ-markets', subject: 'economics', title: 'Demand, Supply & Elasticity Worksheet', curriculum: 'uganda', qualification: 'uce', seed: 7 },
  { key: 'ws-cs-logic', subject: 'computer-science', title: 'Binary, Logic & Algorithms Worksheet', curriculum: 'cambridge', qualification: 'igcse', seed: 8 },
  { key: 'ws-ict-spreadsheets', subject: 'ict', title: 'Spreadsheets & Databases Worksheet', curriculum: 'uganda', qualification: 'uce', seed: 9 },
  { key: 'ws-geo-map', subject: 'geography', title: 'Map Skills & Tectonics Worksheet', curriculum: 'uganda', qualification: 'uce', seed: 10 },
  { key: 'ws-hist-sources', subject: 'history', title: 'Source Analysis & Modern History Worksheet', curriculum: 'uganda', qualification: 'uce', seed: 11 },
  { key: 'ws-addmath-calculus', subject: 'additional-mathematics', title: 'Calculus & Coordinate Geometry Worksheet', curriculum: 'cambridge', qualification: 'a-level', seed: 12 },
].map((w) => ({
  ...w,
  description: `A printable worksheet of original exam-style questions for targeted practice. Includes working space and full answer guidance.`,
  category: 'worksheet',
  year: 2026,
  session: null,
  paperNumber: null,
  board: 'SE-INTELLECT',
  visibility: 'registered',
  status: 'published',
  isOfficial: 0,
  sourceType: 'original',
  pdfSpec: { kind: 'worksheet', subject: w.subject, count: 6, seed: w.seed },
}));

const formulaSheets = [
  { key: 'fs-cam-igcse-math', subject: 'mathematics', title: 'Cambridge IGCSE Mathematics Formula Sheet', curriculum: 'cambridge', qualification: 'igcse', topicSlugs: ['algebra', 'quadratic-equations', 'sequences', 'geometry', 'trigonometry', 'statistics', 'probability', 'vectors', 'differentiation'] },
  { key: 'fs-cam-a-addmath', subject: 'additional-mathematics', title: 'Cambridge A Level Mathematics Formula Sheet', curriculum: 'cambridge', qualification: 'a-level', topicSlugs: ['quadratic-theory', 'binomial-theorem', 'logarithms-and-exponentials', 'coordinate-geometry', 'circular-measure-and-trigonometry', 'vectors-and-matrices', 'differentiation-and-integration'] },
  { key: 'fs-uneb-uce-math', subject: 'mathematics', title: 'UNEB UCE Mathematics Formula Sheet', curriculum: 'uganda', qualification: 'uce', topicSlugs: ['algebra', 'quadratic-equations', 'geometry', 'trigonometry', 'statistics', 'probability', 'vectors'] },
  { key: 'fs-uneb-uace-physics', subject: 'physics', title: 'UNEB UACE Physics Formula Sheet', curriculum: 'uganda', qualification: 'uace', topicSlugs: ['motion-and-forces', 'energy-work-and-thermal-physics', 'waves-and-sound', 'light-and-optics', 'electricity-and-circuits', 'magnetism-and-electromagnetism'] },
].map((f) => ({
  ...f,
  description: 'A concise, syllabus-mapped formula sheet with every key relationship, definition reminder and unit note in one place.',
  category: 'formula-sheet',
  year: 2026,
  session: null,
  paperNumber: null,
  board: 'SE-INTELLECT',
  visibility: 'public',
  status: 'published',
  isOfficial: 0,
  sourceType: 'original',
  pdfSpec: { kind: 'formula', subject: f.subject, topicSlugs: f.topicSlugs },
}));

const studyGuides = [
  { key: 'guide-exam-technique', title: 'The Exam Technique Playbook', curriculum: 'cambridge', qualification: 'igcse', guideKey: 'exam-technique', description: 'A practical guide to command words, timing, showing method and checking your work in the final ten minutes.' },
  { key: 'guide-command-words', title: 'Command Words Glossary', curriculum: 'uganda', qualification: 'uce', guideKey: 'command-words', description: 'What “describe”, “explain”, “evaluate” and “justify” actually require, with model sentence starters for each command word.' },
  { key: 'guide-revision-planner', title: 'The 6-Week Revision Planner', curriculum: 'cambridge', qualification: 'a-level', guideKey: 'revision-planner', description: 'A week-by-week planning method that combines active recall, past-paper practice and spaced review.' },
  { key: 'guide-wellbeing', title: 'Staying Calm & Confident in Exams', curriculum: 'uganda', qualification: 'uace', guideKey: 'wellbeing', description: 'Evidence-informed routines for sleep, stress management and exam-day nerves.' },
].map((g) => ({
  ...g,
  subject: null,
  category: 'study-guide',
  year: 2026,
  session: null,
  paperNumber: null,
  board: 'SE-INTELLECT',
  visibility: 'public',
  status: 'published',
  isOfficial: 0,
  sourceType: 'original',
  pdfSpec: { kind: 'guide', guideKey: g.guideKey },
}));

const revisionNotes = [
  { key: 'notes-math-algebra', subject: 'mathematics', topicSlug: 'algebra', title: 'Algebra Quick Revision Notes', curriculum: 'cambridge', qualification: 'igcse', description: 'A compact revision sheet covering factorising, indices, simultaneous equations and inequalities, with worked examples.' },
  { key: 'notes-bio-genetics', subject: 'biology', topicSlug: 'genetics-and-inheritance', title: 'Genetics & Inheritance Summary Notes', curriculum: 'uganda', qualification: 'uce', description: 'Key definitions, Punnett square method and common exam mistakes for monohybrid inheritance.' },
  { key: 'notes-chem-organic', subject: 'chemistry', topicSlug: 'organic-chemistry', title: 'Organic Chemistry Reaction Map Notes', curriculum: 'cambridge', qualification: 'igcse', description: 'The homologous series, key reactions and tests summarised for quick revision.' },
].map((n) => ({
  ...n,
  category: 'revision-notes',
  year: 2026,
  session: null,
  paperNumber: null,
  board: 'SE-INTELLECT',
  visibility: 'registered',
  status: 'published',
  isOfficial: 0,
  sourceType: 'original',
  pdfSpec: { kind: 'notes', subject: n.subject, topicSlug: n.topicSlug },
}));

export const seedResources = [...paperResources, ...worksheets, ...formulaSheets, ...studyGuides, ...revisionNotes];

export const seedPapers = papers;
