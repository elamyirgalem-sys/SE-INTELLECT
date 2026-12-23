import {
  createDoc, drawCoverBand, h2, h3, para, bullet, rule, softBox, ensureSpace, labelValue,
  latexToText, GREEN, INK, MUTED, BORDER,
} from './pdf-utils.js';
import { findSubject, findTopic, pickQuestions } from './content/queries.js';

const ordinal = (n) => `${n}`;

function metaFor(paper, extra = []) {
  const qual = paper.qualification ? paper.qualification.replace('-', ' ').toUpperCase() : '';
  return [
    `${paper.board || 'SE-INTELLECT'} · ${qual}${paper.paperNumber ? ' · ' + paper.paperNumber : ''} · ${paper.year || ''}`,
    ...extra,
  ];
}

export function addWritingLines(doc, count = 4) {
  ensureSpace(doc, count * 22 + 10);
  const x1 = doc.page.margins.left;
  const x2 = doc.page.width - doc.page.margins.right;
  for (let i = 0; i < count; i += 1) {
    const y = doc.y + 14;
    doc.save().strokeColor(BORDER).lineWidth(0.7).moveTo(x1, y).lineTo(x2, y).stroke().restore();
    doc.y = y + 8;
  }
  doc.moveDown(0.4);
}

export function writeQuestion(doc, q, index, { showMarks = true, lines = 0 } = {}) {
  ensureSpace(doc, 70);
  const marksLabel = showMarks ? `  [${q.marks} ${q.marks === 1 ? 'mark' : 'marks'}]` : '';
  h3(doc, `Question ${ordinal(index + 1)}${marksLabel}`);
  para(doc, latexToText(q.prompt));
  if (q.type === 'mcq' && q.options) {
    q.options.forEach((opt, i) => bullet(doc, `${'ABCD'[i]}.  ${latexToText(opt)}`));
  }
  if (lines > 0) addWritingLines(doc, lines);
  doc.moveDown(0.35);
}

export function buildPaperDoc({ paper, questions }) {
  const doc = createDoc({ title: paper.title, subject: paper.subject, footerNote: 'SE-INTELLECT · Original practice paper · Not an official examination paper' });
  const total = questions.reduce((sum, q) => sum + q.marks, 0);
  drawCoverBand(doc, 'SE-INTELLECT · Original Practice Paper', paper.title, metaFor(paper, [
    `Time allowed: ${paper.pdfSpec?.duration || '1 hour 30 minutes'}   ·   Total marks: ${total}`,
  ]));
  softBox(doc, 'Before you begin', [
    'This is an original SE-INTELLECT practice paper. It is not an official Cambridge or UNEB examination paper.',
    'Answer all questions in the spaces provided. Show all working: method marks are available even when a final answer is incorrect.',
    'Write clearly and use correct units. The marks for each question are shown in square brackets.',
  ]);
  rule(doc);
  h2(doc, 'Questions');
  questions.forEach((q, i) => {
    const lines = q.type === 'mcq' ? 0 : Math.min(8, Math.max(3, q.marks + 1));
    writeQuestion(doc, q, i, { lines });
  });
  rule(doc);
  para(doc, 'END OF PRACTICE PAPER', { bold: true, align: 'center', color: GREEN });
  doc._footerNote = 'SE-INTELLECT · Original practice paper · Not an official examination paper';
  return doc;
}

export function buildMarkSchemeDoc({ paper, questions }) {
  const doc = createDoc({ title: `${paper.title} — Mark Scheme`, subject: paper.subject, footerNote: 'SE-INTELLECT · Mark scheme for an original practice paper' });
  const total = questions.reduce((sum, q) => sum + q.marks, 0);
  drawCoverBand(doc, 'SE-INTELLECT · Mark Scheme', paper.title.replace('Practice Paper', 'Mark Scheme'), metaFor(paper, [
    `Total marks: ${total}   ·   For teacher, tutor and self-assessment use`,
  ]));
  softBox(doc, 'How to use this mark scheme', [
    'Award one mark for each valid marking point shown, unless a question states otherwise.',
    'For written answers, accept any response that conveys the same meaning as the marking point. This scheme accompanies an original SE-INTELLECT practice paper.',
  ]);
  rule(doc);
  questions.forEach((q, i) => {
    ensureSpace(doc, 90);
    h3(doc, `Question ${i + 1}  [${q.marks} ${q.marks === 1 ? 'mark' : 'marks'}]`);
    para(doc, `Question: ${latexToText(q.prompt)}`, { color: MUTED, size: 9.2 });
    if (q.type === 'mcq') {
      labelValue(doc, 'Answer', q.modelAnswer || `Option ${'ABCD'[q.correctIndex]}`);
    } else {
      labelValue(doc, 'Model answer', q.modelAnswer);
      if (q.markScheme?.length) {
        para(doc, 'Marking points:', { bold: true, size: 9.4, color: GREEN });
        q.markScheme.forEach((point, idx) => bullet(doc, `${idx + 1}. ${point.text}`));
      }
    }
    if (q.explanation) labelValue(doc, 'Examiner note', q.explanation);
    rule(doc);
  });
  return doc;
}

export function buildWorksheetDoc({ resource }) {
  const questions = pickQuestions(resource.pdfSpec.subject, resource.pdfSpec.count, resource.pdfSpec.seed);
  const doc = createDoc({ title: resource.title, subject: resource.subject, footerNote: 'SE-INTELLECT · Original worksheet' });
  drawCoverBand(doc, 'SE-INTELLECT · Practice Worksheet', resource.title, metaFor(resource, ['Name: ______________________________     Date: ______________']));
  softBox(doc, 'How to use this worksheet', [
    'Work through each question without notes first, then check your answers using the guidance at the back.',
    'Show all working. If you get stuck, revisit the matching topic in the SE-INTELLECT revision notes.',
  ]);
  rule(doc);
  h2(doc, 'Questions');
  questions.forEach((q, i) => writeQuestion(doc, q, i, { lines: q.type === 'mcq' ? 1 : Math.min(7, Math.max(3, q.marks + 1)) }));
  doc.addPage();
  drawCoverBand(doc, 'SE-INTELLECT · Answer Guidance', `${resource.title} — Answers`, metaFor(resource));
  questions.forEach((q, i) => {
    ensureSpace(doc, 60);
    h3(doc, `Question ${i + 1}  [${q.marks} ${q.marks === 1 ? 'mark' : 'marks'}]`);
    if (q.type === 'mcq') {
      para(doc, `${q.modelAnswer}. ${q.explanation || ''}`);
    } else {
      para(doc, q.modelAnswer);
      if (q.markScheme?.length) para(doc, `Key points: ${q.markScheme.map((p) => p.text).join('; ')}.`, { color: MUTED, size: 9.2 });
    }
    rule(doc);
  });
  doc._footerNote = 'SE-INTELLECT · Original worksheet';
  return doc;
}

export function buildFormulaDoc({ resource, topicSlugs }) {
  const subject = findSubject(resource.pdfSpec.subject);
  const slugs = topicSlugs || resource.pdfSpec.topicSlugs || subject?.topics.map((t) => t.slug) || [];
  const topics = slugs.map((slug) => findTopic(resource.pdfSpec.subject, slug)).filter(Boolean);
  const doc = createDoc({ title: resource.title, subject: resource.subject, footerNote: 'SE-INTELLECT · Original formula sheet' });
  drawCoverBand(doc, 'SE-INTELLECT · Formula Sheet', resource.title, metaFor(resource, ['Key formulas, relationships and definitions for revision']));
  softBox(doc, 'Revision tip', [
    'Use this sheet as a recall test: cover the formula, say it from memory, then check. Formulas are only useful when you can select the right one without prompting.',
  ]);
  rule(doc);
  for (const t of topics) {
    h2(doc, t.title);
    if (t.summary) para(doc, latexToText(t.summary), { color: MUTED, size: 9.6 });
    (t.content?.formulas || []).forEach((f) => {
      ensureSpace(doc, 50);
      para(doc, f.name, { bold: true, color: GREEN, size: 10 });
      para(doc, latexToText(f.latex), { size: 11, bold: false });
      if (f.note) para(doc, latexToText(f.note), { color: MUTED, size: 9.2 });
      doc.moveDown(0.2);
    });
    const defs = t.content?.definitions || [];
    if (defs.length) {
      para(doc, 'Key definitions', { bold: true, size: 9.2, color: GREEN });
      defs.forEach((d) => bullet(doc, `${d.term}: ${latexToText(d.meaning)}`, { size: 9.4 }));
    }
    rule(doc);
  }
  return doc;
}

const GUIDES = {
  'exam-technique': {
    title: 'The Exam Technique Playbook',
    intro: 'Exams reward prepared thinking as much as knowledge. This short playbook gives you a repeatable routine for the minutes before, during and after a paper.',
    sections: [
      { heading: 'The night before', points: ['Pack your equipment, calculator, ID and clear water bottle.', 'Do a short, light recall session — do not start a brand-new topic.', 'Aim for your normal sleep routine. Cramming late reduces recall and increases errors.'] },
      { heading: 'The first five minutes', points: ['Read the front page and check the number of questions and total marks.', 'Scan the whole paper and mark questions you can start confidently.', 'Plan your time: roughly one minute per mark, plus ten minutes to check.', 'Start with a question you know well to settle your nerves — just make sure you answer everything.'] },
      { heading: 'During the paper', points: ['Show every step. Method marks are awarded even if the final answer is wrong.', 'If you get stuck, write down what you know and move on; return later with fresh eyes.', 'Use the data or source given in the question. Refer to it explicitly in your answer.', 'For calculations, include units and round only at the end unless told otherwise.'] },
      { heading: 'The final ten minutes', points: ['Check that every question has an answer and that question numbers match.', 'Re-read the command words: did “explain” get a reason, and did “compare” get both sides?', 'Check units, significant figures, signs and calculator mode.', 'Only change an answer if you have a clear reason — your first confident answer is often right.'] },
    ],
  },
  'command-words': {
    title: 'Command Words Glossary',
    intro: 'Command words tell you exactly what kind of thinking the examiner wants. Use this glossary to check your understanding before you write.',
    sections: [
      { heading: 'State, name or give', points: ['Give a short, precise answer with no explanation. Example: “State the units of force.” → “Newtons (N).”'] },
      { heading: 'Describe', points: ['Say what happens or what something is like, using specific details from the data, diagram or source. No reasons are needed unless the question also says “explain”.'] },
      { heading: 'Explain', points: ['Give reasons using cause and effect. Link each point with “because”, “therefore” or “so that”. Aim for one clear reason per mark.'] },
      { heading: 'Compare', points: ['Give both similarities and differences, and make the comparison explicit with “whereas”, “both” or “unlike”.'] },
      { heading: 'Calculate', points: ['Show the formula, substitute the values, give the answer with units, and round to the stated degree of accuracy.'] },
      { heading: 'Suggest', points: ['Apply your knowledge to a new situation. There may be more than one valid answer; justify your suggestion using the context.'] },
      { heading: 'Evaluate or discuss', points: ['Present arguments for and against, support each with evidence, and finish with a reasoned judgement.'] },
      { heading: 'Justify', points: ['Give a clear decision and support it with evidence or reasoning. A justification is stronger when it also addresses the main counter-argument.'] },
    ],
  },
  'revision-planner': {
    title: 'The 6-Week Revision Planner',
    intro: 'A six-week plan gives you enough time to revisit every topic, practise exam questions and arrive at the exam calm and confident. Adapt the timings to your own timetable.',
    sections: [
      { heading: 'Week 1–2: Build the map', points: ['List every topic for each subject and rate your confidence from 1 to 5.', 'Spend most time on topics rated 1–2, using short notes and worked examples.', 'Finish each session with a five-question recall quiz from memory.'] },
      { heading: 'Week 3–4: Apply and practise', points: ['Move to timed topic questions and exam-style problems.', 'Mark your own work against the mark scheme and record the exact reason for each lost mark.', 'Create a one-page “error log” per subject: mistake, correction, rule to remember.'] },
      { heading: 'Week 5: Full papers', points: ['Complete at least two full papers per subject under timed conditions.', 'Review each paper the next day, not immediately after finishing.', 'Use the results to choose your top three weak topics for the final week.'] },
      { heading: 'Week 6: Sharpen and protect', points: ['Revise only your error logs, formula sheets and weak topics.', 'Do short mixed questions each day to keep recall sharp.', 'Reduce workload in the final two days and protect sleep.'] },
      { heading: 'A weekly rhythm that works', points: ['Use 35–45 minute focused blocks with 5-minute breaks; take a longer break after three blocks.', 'Interleave subjects rather than spending a whole day on one topic.', 'Review yesterday’s material for ten minutes before starting new work.'] },
    ],
  },
  wellbeing: {
    title: 'Staying Calm & Confident in Exams',
    intro: 'Feeling nervous before an exam is normal — it shows you care. These evidence-informed habits help you channel that energy into focus rather than panic.',
    sections: [
      { heading: 'Protect your sleep', points: ['Aim for 8–9 hours a night, especially in the week before exams.', 'Keep a consistent wake time, even at weekends.', 'Avoid screens for 30 minutes before bed and keep your revision notes out of the bedroom.'] },
      { heading: 'Revise in a way that builds confidence', points: ['Test yourself rather than rereading. Every successful recall is evidence that you are learning.', 'Break large subjects into small, specific tasks such as “ten quadratic questions”, not “revise maths”.', 'Celebrate completed tasks; progress is built from small wins.'] },
      { heading: 'When nerves rise', points: ['Try slow breathing: inhale for four counts, hold for four, exhale for six. Repeat five times.', 'Relax your shoulders and unclench your jaw. Place both feet on the floor and notice the support beneath you.', 'Replace “I cannot do this” with “I have prepared, and I will do the next question well.”'] },
      { heading: 'On exam day', points: ['Eat a normal breakfast and arrive early with everything you need.', 'Avoid comparing your preparation with others before the paper.', 'After the exam, avoid detailed post-mortems. Focus on the next paper.'] },
      { heading: 'When to ask for help', points: ['If stress is affecting your sleep, appetite or mood for more than two weeks, speak to a trusted adult, school counsellor or health professional. Asking for support is a strength.'] },
    ],
  },
};

export function buildGuideDoc({ resource }) {
  const guide = GUIDES[resource.pdfSpec.guideKey] || GUIDES['exam-technique'];
  const doc = createDoc({ title: resource.title, subject: 'Study skills', footerNote: 'SE-INTELLECT · Original study guide' });
  drawCoverBand(doc, 'SE-INTELLECT · Study Guide', guide.title, metaFor(resource, ['Practical, evidence-informed advice for confident revision']));
  softBox(doc, 'In this guide', [guide.intro]);
  rule(doc);
  guide.sections.forEach((s) => {
    h2(doc, s.heading);
    s.points.forEach((p) => bullet(doc, p));
    doc.moveDown(0.3);
  });
  return doc;
}

export function writeTopicNotes(doc, subject, topic, { includeQuestions = true } = {}) {
  const c = topic.content || {};
  h2(doc, 'Overview');
  (c.overview || []).forEach((p) => para(doc, latexToText(p)));
  if (c.keyPoints?.length) {
    h2(doc, 'Key points');
    c.keyPoints.forEach((p) => bullet(doc, latexToText(p)));
    doc.moveDown(0.2);
  }
  if (c.definitions?.length) {
    h2(doc, 'Important definitions');
    c.definitions.forEach((d) => {
      ensureSpace(doc, 34);
      para(doc, d.term, { bold: true, color: GREEN, size: 10 });
      para(doc, latexToText(d.meaning), { size: 9.8 });
      doc.moveDown(0.15);
    });
  }
  if (c.formulas?.length) {
    h2(doc, 'Formulas & key relationships');
    c.formulas.forEach((f) => {
      ensureSpace(doc, 44);
      para(doc, f.name, { bold: true, color: GREEN, size: 10 });
      para(doc, latexToText(f.latex), { size: 10.8 });
      if (f.note) para(doc, latexToText(f.note), { color: MUTED, size: 9 });
      doc.moveDown(0.2);
    });
  }
  if (c.workedExamples?.length) {
    h2(doc, 'Worked examples');
    c.workedExamples.forEach((ex, i) => {
      ensureSpace(doc, 80);
      h3(doc, `${i + 1}. ${ex.title}`);
      para(doc, latexToText(ex.problem), { color: INK });
      (ex.steps || []).forEach((step, idx) => bullet(doc, `Step ${idx + 1}: ${latexToText(typeof step === 'string' ? step : step.text)}`));
      para(doc, `Answer: ${latexToText(ex.answer)}`, { bold: true, color: GREEN });
      doc.moveDown(0.25);
    });
  }
  if (c.commonMistakes?.length) {
    h2(doc, 'Common mistakes to avoid');
    c.commonMistakes.forEach((m) => bullet(doc, latexToText(m)));
    doc.moveDown(0.2);
  }
  if (c.examTips?.length) {
    h2(doc, 'Exam tips');
    c.examTips.forEach((m) => bullet(doc, latexToText(m)));
    doc.moveDown(0.2);
  }
  if (includeQuestions && topic.questions?.length) {
    h2(doc, 'Practice & exam-style questions');
    topic.questions.forEach((q, i) => {
      ensureSpace(doc, 70);
      h3(doc, `Question ${i + 1}  [${q.marks} ${q.marks === 1 ? 'mark' : 'marks'}]`);
      para(doc, latexToText(q.prompt));
      if (q.type === 'mcq') q.options.forEach((opt, j) => bullet(doc, `${'ABCD'[j]}. ${latexToText(opt)}`, { size: 9.6 }));
      para(doc, `Model answer: ${latexToText(q.modelAnswer)}`, { bold: true, color: GREEN, size: 9.8 });
      if (q.markScheme?.length) para(doc, `Marking points: ${q.markScheme.map((p) => p.text).join('; ')}.`, { color: MUTED, size: 9 });
      if (q.explanation) para(doc, `Examiner note: ${latexToText(q.explanation)}`, { color: MUTED, size: 9 });
      doc.moveDown(0.25);
    });
  }
}

export function buildTopicNotesDoc({ subject, topic, title }) {
  const doc = createDoc({ title: title || `${topic.title} — Revision Notes`, subject: subject.name, footerNote: 'SE-INTELLECT · Revision notes' });
  drawCoverBand(doc, `${subject.name} · Revision Notes`, topic.title, [
    `SE-INTELLECT topic guide · Estimated study time: ${topic.estMinutes || 35} minutes · Level: ${topic.difficulty || 'Core'}`,
    topic.summary || '',
  ]);
  softBox(doc, 'How to use these notes', [
    'Read the overview and key points first, then study the worked examples with a pen and paper. Cover the model answers and attempt the questions at the end.',
  ]);
  rule(doc);
  writeTopicNotes(doc, subject, topic);
  return doc;
}

export function buildSubjectFormulaDoc({ subject, curriculumName }) {
  const doc = createDoc({ title: `${subject.name} — Formula Booklet`, subject: subject.name, footerNote: 'SE-INTELLECT · Formula booklet' });
  drawCoverBand(doc, 'SE-INTELLECT · Formula Booklet', `${subject.name} Formula Booklet`, [
    `${curriculumName || 'All curricula'} · Key formulas, definitions and exam reminders`,
    subject.description || '',
  ]);
  softBox(doc, 'How to use this booklet', ['Use the formulas as a recall test: cover the expression, say it from memory, then check. Pay attention to the conditions noted beside each formula.']);
  rule(doc);
  for (const t of subject.topics) {
    h2(doc, t.title);
    (t.content?.formulas || []).forEach((f) => {
      ensureSpace(doc, 46);
      para(doc, f.name, { bold: true, color: GREEN, size: 10 });
      para(doc, latexToText(f.latex), { size: 10.8 });
      if (f.note) para(doc, latexToText(f.note), { color: MUTED, size: 9 });
      doc.moveDown(0.2);
    });
    rule(doc);
  }
  return doc;
}

export function buildResourceDoc(resource) {
  const spec = resource.pdfSpec || {};
  switch (spec.kind) {
    case 'paper': {
      const questions = pickQuestions(spec.subject, spec.count || 8, spec.seed || 1);
      return buildPaperDoc({ paper: { ...resource, pdfSpec: spec }, questions });
    }
    case 'mark-scheme': {
      const paper = resource._linkedPaper;
      const questions = pickQuestions(paper.pdfSpec.subject, paper.pdfSpec.count || 8, paper.pdfSpec.seed || 1);
      return buildMarkSchemeDoc({ paper, questions });
    }
    case 'worksheet':
      return buildWorksheetDoc({ resource });
    case 'formula':
      return buildFormulaDoc({ resource });
    case 'guide':
      return buildGuideDoc({ resource });
    case 'notes': {
      const subject = findSubject(spec.subject);
      const topic = findTopic(spec.subject, spec.topicSlug);
      return buildTopicNotesDoc({ subject, topic, title: resource.title });
    }
    default:
      return buildGuideDoc({ resource });
  }
}
