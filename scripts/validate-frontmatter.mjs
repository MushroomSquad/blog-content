import { z } from 'zod';
import matter from 'gray-matter';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

const PublishableSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  date: z.date(),
  tags: z.array(z.string()).default([]),
  draft: z.literal(false),
  order: z.number().optional(),
  lang: z.enum(['ru', 'en']),
  translationKey: z.string(),
});

export function validateFile(filePath) {
  const raw = readFileSync(filePath, 'utf-8');
  const { data } = matter(raw);
  if (data.draft === true) {
    return { ok: true };
  }
  const parsed = PublishableSchema.safeParse(data);
  if (!parsed.success) {
    return { ok: false, reason: parsed.error.issues.map((i) => i.message).join('; ') };
  }
  return { ok: true };
}

function findMarkdownFiles(dir) {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === '.obsidian') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...findMarkdownFiles(full));
    else if (entry.name.endsWith('.md')) files.push(full);
  }
  return files;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const root = process.argv[2] ?? '.';
  const files = findMarkdownFiles(root);
  let failed = 0;
  for (const file of files) {
    const result = validateFile(file);
    if (!result.ok) {
      failed += 1;
      console.error(`FAIL ${file}: ${result.reason}`);
    }
  }
  if (failed > 0) {
    console.error(`${failed} publishable note(s) failed validation`);
    process.exit(1);
  }
  console.log(`all publishable notes valid (${files.length} files checked)`);
}
