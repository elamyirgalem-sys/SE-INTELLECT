/** Normalise a student's free-text answer for keyword-based marking. */
export function normalizeForMarking(input) {
  let s = String(input ?? '').toLowerCase();
  s = s
    .replace(/≥/g, '>=')
    .replace(/≤/g, '<=')
    .replace(/[−–—]/g, '-')
    .replace(/[×·*]/g, 'x')
    .replace(/÷/g, '/')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/√/g, 'sqrt')
    .replace(/π/g, 'pi')
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"');
  // Convert simple LaTeX in keywords/answers to plain text
  for (let i = 0; i < 4; i += 1) s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '$1/$2');
  s = s.replace(/\\sqrt\{([^{}]*)\}/g, 'sqrt($1)');
  s = s.replace(/\\(?:text|mathrm|mathbf)\{([^{}]*)\}/g, '$1');
  s = s.replace(/\\times/g, 'x').replace(/\\div/g, '/').replace(/\\pm/g, '+-').replace(/\\leq|\\le/g, '<=').replace(/\\geq|\\ge/g, '>=');
  s = s.replace(/\\pi/g, 'pi').replace(/\\theta/g, 'theta').replace(/\\alpha/g, 'alpha').replace(/\\beta/g, 'beta');
  s = s.replace(/\^\{([^{}]*)\}/g, '^($1)').replace(/[{}]/g, '').replace(/\\/g, '');
  s = s.replace(/\s+/g, '');
  // Remove trailing punctuation that is not mathematically meaningful
  s = s.replace(/[.,;:!?'"]+/g, '');
  return s;
}

export function parseQuestionRow(row) {
  let options = [];
  let markScheme = [];
  try { options = row.options ? JSON.parse(row.options) : []; } catch { options = []; }
  try { markScheme = row.mark_scheme ? JSON.parse(row.mark_scheme) : []; } catch { markScheme = []; }
  return {
    id: row.id,
    subjectId: row.subject_id,
    topicId: row.topic_id,
    type: row.type,
    difficulty: row.difficulty,
    marks: row.marks,
    prompt: row.prompt,
    options,
    correctIndex: row.correct_index,
    modelAnswer: row.model_answer || '',
    markScheme,
    explanation: row.explanation || '',
    curriculumId: row.curriculum_id,
    qualificationId: row.qualification_id,
  };
}

/**
 * Grade one response.
 * MCQ: exact option index. Written: one mark per matched marking point (keyword based).
 */
export function gradeQuestion(question, rawAnswer) {
  const q = typeof question === 'object' && question.options !== undefined ? question : parseQuestionRow(question);
  if (q.type === 'mcq') {
    const answerIndex = rawAnswer === null || rawAnswer === undefined || rawAnswer === '' ? null : Number(rawAnswer);
    const correct = answerIndex !== null && Number.isInteger(answerIndex) && answerIndex === q.correctIndex;
    return {
      type: 'mcq',
      awarded: correct ? 1 : 0,
      max: 1,
      correct,
      partial: false,
      answered: answerIndex !== null,
      matchedPoints: [],
      markScheme: [],
      modelAnswer: q.modelAnswer,
      explanation: q.explanation || '',
      correctIndex: q.correctIndex,
    };
  }
  const max = q.markScheme?.length ? q.markScheme.length : Math.max(1, q.marks || 1);
  const normalized = normalizeForMarking(rawAnswer);
  const answered = String(rawAnswer ?? '').trim().length > 0;
  const matchedPoints = [];
  const markScheme = (q.markScheme || []).map((point, idx) => {
    const matched = answered && (point.keywords || []).some((kw) => {
      const nk = normalizeForMarking(kw);
      return nk.length > 0 && normalized.includes(nk);
    });
    if (matched) matchedPoints.push(idx);
    return { ...point, matched };
  });
  const awarded = Math.min(max, matchedPoints.length);
  return {
    type: q.type,
    awarded,
    max,
    correct: awarded === max,
    partial: awarded > 0 && awarded < max,
    answered,
    matchedPoints,
    markScheme,
    modelAnswer: q.modelAnswer || '',
    explanation: q.explanation || '',
  };
}

export function gradeAttempt(questionsWithResponses) {
  let totalMarks = 0;
  let awardedMarks = 0;
  const details = questionsWithResponses.map(({ question, answer }) => {
    const q = parseQuestionRow(question);
    const grade = gradeQuestion(q, answer);
    totalMarks += grade.max;
    awardedMarks += grade.awarded;
    return {
      questionId: q.id,
      subjectId: q.subjectId,
      topicId: q.topicId,
      topicTitle: question.topic_title || question.topicTitle || '',
      topicSlug: question.topic_slug || question.topicSlug || '',
      type: q.type,
      difficulty: q.difficulty,
      marks: q.marks,
      prompt: q.prompt,
      options: q.options,
      correctIndex: q.correctIndex,
      modelAnswer: q.modelAnswer,
      markScheme: q.markScheme,
      explanation: q.explanation,
      studentAnswer: answer === null || answer === undefined ? '' : String(answer),
      awarded: grade.awarded,
      max: grade.max,
      correct: grade.correct,
      partial: grade.partial,
      answered: grade.answered,
      matchedPoints: grade.matchedPoints,
      gradedMarkScheme: grade.markScheme,
    };
  });
  const percentage = totalMarks > 0 ? Math.round((awardedMarks / totalMarks) * 1000) / 10 : 0;
  return { totalMarks, awardedMarks, percentage, details };
}
