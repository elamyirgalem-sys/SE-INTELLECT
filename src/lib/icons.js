import { createElement } from 'react';
import {
  Sigma, Dna, FlaskConical, Atom, BookOpenText, Briefcase, ChartNoAxesCombined, Code2, MonitorSmartphone, Globe2, Landmark,
  Compass, FileText, ClipboardCheck, NotebookPen, PencilLine, ListChecks, FolderOpen, BookOpen, Folder, GraduationCap,
  Library, Sparkles, Layers, PenLine, ClipboardList, Notebook, ScrollText, BookMarked,
} from 'lucide-react';

export const ICONS = {
  Sigma, Dna, FlaskConical, Atom, BookOpenText, Briefcase, ChartNoAxesCombined, Code2, MonitorSmartphone, Globe2, Landmark,
  Compass, FileText, ClipboardCheck, NotebookPen, PencilLine, ListChecks, FolderOpen, BookOpen, Folder, GraduationCap,
  Library, Sparkles, Layers, PenLine, ClipboardList, Notebook, ScrollText, BookMarked,
};

export function Icon({ name, size = 20, strokeWidth = 1.9, ...rest }) {
  const Cmp = ICONS[name] || BookOpen;
  return createElement(Cmp, { size, strokeWidth, 'aria-hidden': 'true', ...rest });
}

export const CATEGORY_ICON_FALLBACK = 'FolderOpen';
