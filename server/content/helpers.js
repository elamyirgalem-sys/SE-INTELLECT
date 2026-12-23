// Small authoring helpers keep the curriculum content files readable.
export const mcq = (difficulty, prompt, options, correctIndex, explanation) => ({
  type: 'mcq',
  difficulty,
  marks: 1,
  prompt,
  options,
  correctIndex,
  explanation,
  modelAnswer: `Option ${'ABCD'[correctIndex]} — ${options[correctIndex]}`,
});

/**
 * Written question helper.
 * points: [[marking point, [keywords...]], ...] — one mark per point.
 */
export const written = (type, difficulty, prompt, modelAnswer, points, explanation = '') => ({
  type,
  difficulty,
  marks: points.length,
  prompt,
  modelAnswer,
  markScheme: points.map(([text, keywords]) => ({ text, keywords })),
  explanation,
});

export const short = (difficulty, prompt, modelAnswer, points, explanation = '') =>
  written('short', difficulty, prompt, modelAnswer, points, explanation);

export const structured = (difficulty, prompt, modelAnswer, points, explanation = '') =>
  written('structured', difficulty, prompt, modelAnswer, points, explanation);

export const topic = (data) => ({
  estMinutes: 35,
  difficulty: 'Core',
  diagram: 'conceptMap',
  ...data,
});
