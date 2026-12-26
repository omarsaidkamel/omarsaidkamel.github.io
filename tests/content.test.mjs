import test from 'node:test';
import assert from 'node:assert/strict';
import { copy, projects, filterProjects, correctLayout } from '../src/content.mjs';

test('Arabic and English cover the same interface, without empty translations', () => {
  assert.deepEqual(Object.keys(copy.en).sort(), Object.keys(copy.ar).sort());
  for (const locale of ['en', 'ar']) for (const value of Object.values(copy[locale])) assert.ok(typeof value === 'string' && value.trim());
});
test('filters preserve projects and match all relevant disciplines', () => {
  assert.equal(filterProjects('all').length, 7);
  assert.deepEqual(filterProjects('backend').map(p => p.id), ['employee']);
  assert.deepEqual(filterProjects('client').map(p => p.id), ['aldar', 'step-by-step', 'course']);
  assert.deepEqual(filterProjects('android').map(p => p.id), ['step-by-step', 'salayt', 'wamda']);
  assert.equal(filterProjects('flutter').length, 5);
  assert.deepEqual(filterProjects('unknown'), []);
});
test('client case studies keep private systems and installers unpublished', () => {
  const step = projects.find(p => p.id === 'step-by-step');
  const aldar = projects.find(p => p.id === 'aldar');
  assert.equal(step.url, null);
  assert.equal(aldar.url, null);
  assert.ok(step.tech.includes('Java'));
  assert.ok(!step.categories.includes('flutter'));
  assert.ok(aldar.media.every(item => !item.file.includes('aldar-dashboard.png')));
  assert.ok(aldar.en.mediaNote && aldar.ar.mediaNote);
});
test('CMS keeps its existing identity, includes real-screen media and omits institution branding', () => {
  const course=projects.find(p=>p.id==='course');
  assert.equal(projects.filter(p=>p.id==='course').length,1);
  assert.equal(course.url,'https://github.com/omarsaidkamel/Course_spaces');
  assert.equal(course.media.length,4);
  assert.ok(course.tech.includes('GetX'));
  assert.equal(copy.en.teachingOrg,'Higher Education');
  assert.equal(copy.ar.teachingOrg,'التعليم العالي');
  for(const locale of ['en','ar']){
    assert.ok(course[locale].mediaNote);
  }
});
test('project content and public destinations are complete in both languages', () => {
  assert.equal(new Set(projects.map(p => p.id)).size, projects.length);
  for (const p of projects) {
    assert.ok(p.tech.length > 0);
    if (p.url) assert.equal(new URL(p.url).protocol, 'https:');
    for (const locale of ['en', 'ar']) {
      assert.ok(p[locale].title && p[locale].description && p[locale].role);
      assert.equal(p[locale].highlights.length, 3);
    }
  }
});
test('Sahh illustration corrects the documented example and preserves unrelated input', () => {
  assert.equal(correctLayout('hgsghl ugd;l'), 'السلام عليكم');
  assert.equal(correctLayout('12345 😀'), '12345 😀');
  assert.equal(correctLayout(''), '');
});
