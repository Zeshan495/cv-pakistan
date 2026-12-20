import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as PK from '../src/data/pakistan.js';
import { templates } from '../src/templates/index.js';
import { normalize, blankCV, toJsonResume, fromJsonResume } from '../src/state.js';
import { checkCV, matchJob } from '../src/ats.js';

const samples = Object.values(PK.sampleCVs).map(normalize);

test('data module has Pakistan datasets', () => {
  assert.ok(Object.values(PK.cities).flat().length >= 60);
  assert.ok(PK.universities.length >= 60);
  assert.ok(PK.roles.length >= 30);
  for (const r of PK.roles) assert.ok(r.title && r.summary && r.skills.length && r.bullets.length);
});

test('every template renders samples and an empty CV without throwing', () => {
  assert.ok(templates.length >= 8);
  for (const t of templates) {
    for (const cv of [...samples, blankCV()]) {
      const html = t.render(cv, { accent: '#0F766E', font: 'Inter' });
      assert.match(html, new RegExp(`t-${t.id}`));
    }
  }
});

test('templates escape user input', () => {
  const cv = normalize({ personal: { fullName: '<script>alert(1)</script>' } });
  for (const t of templates) assert.ok(!t.render(cv, { accent: '#000', font: 'Inter' }).includes('<script>alert'));
});

test('ATS checker scores samples higher than a blank CV', () => {
  const blank = checkCV(blankCV(), PK.actionVerbs).score;
  for (const cv of samples) assert.ok(checkCV(cv, PK.actionVerbs).score > blank);
});

test('job matcher finds keywords', () => {
  const r = matchJob(samples[0], 'We need a JavaScript React developer with SQL and Git experience');
  assert.ok(r.keywords.length > 0);
});

test('JSON Resume round trip keeps core data', () => {
  const back = fromJsonResume(toJsonResume(samples[0]));
  assert.equal(back.personal.fullName, samples[0].personal.fullName);
  assert.equal(back.experience.length, samples[0].experience.length);
});
