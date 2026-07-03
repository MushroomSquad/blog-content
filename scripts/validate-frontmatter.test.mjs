import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { validateFile } from './validate-frontmatter.mjs';

test('validateFile rejects a draft:false note missing translationKey', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'vault-'));
  const file = path.join(dir, 'broken.md');
  await writeFile(file, `---\ntitle: Broken\ndate: 2026-01-01\nlang: ru\ndraft: false\n---\nbody`);
  const result = validateFile(file);
  assert.equal(result.ok, false);
  await rm(dir, { recursive: true, force: true });
});

test('validateFile ignores a draft:true note even if otherwise invalid', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'vault-'));
  const file = path.join(dir, 'personal.md');
  await writeFile(file, `---\ntitle: Personal note\ndraft: true\n---\njust for me`);
  const result = validateFile(file);
  assert.equal(result.ok, true);
  await rm(dir, { recursive: true, force: true });
});

test('validateFile rejects a note with draft entirely absent and otherwise invalid', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'vault-'));
  const file = path.join(dir, 'no-draft-field.md');
  await writeFile(file, `---\ntitle: No draft field\ndate: 2026-01-01\nlang: ru\n---\nbody`);
  const result = validateFile(file);
  assert.equal(result.ok, false);
  await rm(dir, { recursive: true, force: true });
});

test('validateFile accepts a well-formed publishable note', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'vault-'));
  const file = path.join(dir, 'good.md');
  await writeFile(
    file,
    `---\ntitle: Good\ndate: 2026-01-01\ntags: [infra]\nlang: en\ntranslationKey: good\ndraft: false\n---\nbody`
  );
  const result = validateFile(file);
  assert.equal(result.ok, true);
  await rm(dir, { recursive: true, force: true });
});

test('validateFile rejects a publishable note with a quoted (string) date', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'vault-'));
  const file = path.join(dir, 'quoted-date.md');
  await writeFile(
    file,
    `---\ntitle: Quoted Date\ndate: "2026-01-01"\ntags: [infra]\nlang: en\ntranslationKey: quoted-date\ndraft: false\n---\nbody`
  );
  const result = validateFile(file);
  assert.equal(result.ok, false);
  await rm(dir, { recursive: true, force: true });
});
