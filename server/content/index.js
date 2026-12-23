import mathematics from './subjects/mathematics.js';
import biology from './subjects/biology.js';
import chemistry from './subjects/chemistry.js';
import physics from './subjects/physics.js';
import english from './subjects/english.js';
import businessStudies from './subjects/business-studies.js';
import economics from './subjects/economics.js';
import computerScience from './subjects/computer-science.js';
import ict from './subjects/ict.js';
import geography from './subjects/geography.js';
import history from './subjects/history.js';
import additionalMathematics from './subjects/additional-mathematics.js';

export const subjects = [
  mathematics,
  biology,
  chemistry,
  physics,
  english,
  businessStudies,
  economics,
  computerScience,
  ict,
  geography,
  history,
  additionalMathematics,
];

export const contentStats = () => ({
  subjects: subjects.length,
  topics: subjects.reduce((n, s) => n + s.topics.length, 0),
  questions: subjects.reduce((n, s) => n + s.topics.reduce((m, t) => m + t.questions.length, 0), 0),
});
