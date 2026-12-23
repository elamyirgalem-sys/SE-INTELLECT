import { subjects } from './index.js';

export const findSubject = (slug) => subjects.find((s) => s.slug === slug);

export const findTopic = (subjectSlug, topicSlug) =>
  findSubject(subjectSlug)?.topics.find((t) => t.slug === topicSlug);

export function getSubjectQuestions(subjectSlug) {
  const subject = findSubject(subjectSlug);
  if (!subject) return [];
  const out = [];
  for (const t of subject.topics) {
    for (const q of t.questions) {
      out.push({ ...q, subjectSlug: subject.slug, subjectName: subject.name, topicSlug: t.slug, topicTitle: t.title });
    }
  }
  return out;
}

export function pickQuestions(subjectSlug, count, seed = 1) {
  const all = getSubjectQuestions(subjectSlug);
  if (!all.length) return [];
  const n = Math.min(count, all.length);
  const rotate = (arr, offset) => (arr.length ? [...arr.slice(offset % arr.length), ...arr.slice(0, offset % arr.length)] : []);
  const mcqs = rotate(all.filter((q) => q.type === 'mcq'), (seed - 1) * 2);
  const written = rotate(all.filter((q) => q.type !== 'mcq'), (seed - 1) * 3);
  const targetMcq = Math.min(mcqs.length, Math.round(n * 0.35));
  const targetWritten = Math.min(written.length, n - targetMcq);
  const selectedM = mcqs.slice(0, Math.min(mcqs.length, n - targetWritten));
  const selectedW = written.slice(0, targetWritten);
  const picked = [];
  let mi = 0;
  let wi = 0;
  while (picked.length < n) {
    if (wi < selectedW.length) picked.push(selectedW[wi++]);
    if (picked.length < n && mi < selectedM.length) picked.push(selectedM[mi++]);
    if (wi >= selectedW.length && mi >= selectedM.length) break;
  }
  for (const q of [...selectedM, ...selectedW]) {
    if (picked.length >= n) break;
    if (!picked.includes(q)) picked.push(q);
  }
  return picked.slice(0, n);
}

export function seedKeyToPaperSpec(key) {
  return findSubject(key);
}
