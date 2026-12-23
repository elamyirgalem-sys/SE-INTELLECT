import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { seedResources } from '../server/content/resources.js';
import { buildResourceDoc } from '../server/pdf-builders.js';
import { writeDocToFile } from '../server/pdf-utils.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const outDir = path.join(root, 'server', 'uploads', 'seed');

export async function generateSeedPdfs({ quiet = false } = {}) {
  fs.mkdirSync(outDir, { recursive: true });
  const byKey = new Map(seedResources.map((r) => [r.key, r]));
  let totalBytes = 0;
  for (const res of seedResources) {
    const resource = { ...res };
    if (res.linkedKey) {
      const linked = byKey.get(res.linkedKey);
      resource._linkedPaper = linked;
    }
    const doc = buildResourceDoc(resource);
    const filename = `${res.key}.pdf`;
    const filePath = path.join(outDir, filename);
    await writeDocToFile(doc, filePath);
    const size = fs.statSync(filePath).size;
    totalBytes += size;
    if (!quiet) console.log(`  ✓ ${filename.padEnd(38)} ${(size / 1024).toFixed(1)} KB`);
  }
  if (!quiet) console.log(`\nGenerated ${seedResources.length} PDFs (${(totalBytes / 1024).toFixed(1)} KB) in ${outDir}`);
  return { count: seedResources.length, totalBytes };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  generateSeedPdfs().catch((err) => {
    console.error('PDF generation failed:', err);
    process.exit(1);
  });
}
