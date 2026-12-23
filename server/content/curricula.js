export const curricula = [
  {
    code: 'cambridge',
    name: 'Cambridge International',
    system: 'Cambridge International',
    shortName: 'Cambridge',
    description:
      'Structured revision, practice and original practice papers for Cambridge IGCSE, O Level, AS Level and A Level.',
    qualifications: [
      { code: 'igcse', name: 'IGCSE', sortOrder: 1 },
      { code: 'o-level', name: 'O Level', sortOrder: 2 },
      { code: 'as-level', name: 'AS Level', sortOrder: 3 },
      { code: 'a-level', name: 'A Level', sortOrder: 4 },
    ],
  },
  {
    code: 'uganda',
    name: 'Uganda National Curriculum',
    system: 'UNEB',
    shortName: 'UNEB',
    description:
      'Topic-by-topic notes, practice and original revision papers mapped to the Uganda National Curriculum and UNEB assessments.',
    qualifications: [
      { code: 'uce', name: 'UCE', sortOrder: 1 },
      { code: 'uace', name: 'UACE', sortOrder: 2 },
    ],
  },
];

export const securityQuestions = [
  'What was the name of your first school?',
  'What is the first name of your favourite teacher?',
  'What is your favourite subject?',
  'What was the name of your first pet?',
  'In which town or city were you born?',
];

export const resourceCategories = [
  { code: 'past-paper', name: 'Past Paper', description: 'Examination and practice papers for timed revision.', icon: 'FileText', sortOrder: 1 },
  { code: 'mark-scheme', name: 'Mark Scheme', description: 'Marking guidance linked to a paper or worksheet.', icon: 'ClipboardCheck', sortOrder: 2 },
  { code: 'revision-notes', name: 'Revision Notes', description: 'Concise, structured notes for revision.', icon: 'NotebookPen', sortOrder: 3 },
  { code: 'worksheet', name: 'Worksheet', description: 'Targeted practice worksheets with space to work.', icon: 'PencilLine', sortOrder: 4 },
  { code: 'study-guide', name: 'Study Guide', description: 'Exam technique, planning and subject guides.', icon: 'Compass', sortOrder: 5 },
  { code: 'practice-questions', name: 'Practice Questions', description: 'Extra questions for skills practice.', icon: 'ListChecks', sortOrder: 6 },
  { code: 'formula-sheet', name: 'Formula Sheet', description: 'Key formulas and relationships on one page.', icon: 'Sigma', sortOrder: 7 },
];
