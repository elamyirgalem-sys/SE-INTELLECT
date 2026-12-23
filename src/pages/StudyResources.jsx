import ResourceLibrary from '../components/ResourceLibrary.jsx';

const CHIPS = [
  { code: '', label: 'All resources' },
  { code: 'revision-notes', label: 'Revision Notes' },
  { code: 'worksheet', label: 'Worksheets' },
  { code: 'formula-sheet', label: 'Formula Sheets' },
  { code: 'study-guide', label: 'Study Guides' },
  { code: 'practice-questions', label: 'Practice Questions' },
];

export default function StudyResources() {
  return (
    <ResourceLibrary
      eyebrow="Study resources"
      title="Study Resources"
      lead="Worksheets, formula sheets, revision notes, study guides and practice question packs — organised by curriculum, qualification, subject and category so you can find exactly what you need."
      note="Resources are added by SE-INTELLECT administrators and appear here the moment they are published."
      excludeCategory="past-paper,mark-scheme"
      categoryChips={CHIPS}
    />
  );
}
