#!/usr/bin/env node
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const registry = JSON.parse(fs.readFileSync(path.join(root, 'courses/course-registry.json'), 'utf8'));
const source = fs.readFileSync(path.join(root, 'app/courses-data.js'), 'utf8');
const context = { window: {} };
vm.runInNewContext(source, context, { timeout: 5000, filename: 'courses-data.js' });
const catalogue = context.window.NEW_COURSES || {};
for (const course of registry.courses) {
  const curriculum = catalogue[course.courseId];
  if (!curriculum) throw new Error('Missing curriculum for ' + course.courseId);
  const dir = path.join(root, 'courses', course.courseId);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'course.json'), JSON.stringify({ schema: 'tikora-academy.course/v1', ...course, curriculum }, null, 2) + '\n');
  const outcomes = (course.learningOutcomes || []).map(x => '- ' + x).join('\n');
  const sources = (course.sources || []).map(x => '- [' + x[0] + '](' + x[1] + ')').join('\n');
  const readme = '# ' + course.title + '\n\n' +
    '- **Course ID:** ' + course.courseId + '\n' +
    '- **Category:** ' + course.category + '\n' +
    '- **Level:** ' + course.levelLabel + ' (Level ' + course.level + ')\n' +
    '- **Units:** ' + course.unitCount + '\n' +
    '- **Estimated hours:** ' + course.totalHours + '\n' +
    '- **Modules:** ' + course.moduleCount + '\n' +
    '- **Quiz questions:** ' + course.quizBankQuestionCount + '\n' +
    '- **Content review:** ' + course.contentVerificationStatus + '\n' +
    '- **Accreditation:** ' + course.accreditationStatus + '\n\n' +
    '## Overview\n\n' + course.description + '\n\n' +
    '## Learning outcomes\n\n' + outcomes + '\n\n' +
    '## Prerequisites\n\n' + course.prerequisites + '\n\n' +
    '## Curriculum\n\nThe complete module and lesson structure is in course.json under curriculum.modules. Keep this course lesson plans, assessments, rubrics, instructor notes and resources in this directory. Store learner submissions and private media in Academy private storage, not Git.\n\n' +
    '## Sources\n\n' + sources + '\n\n' +
    '> Accreditation remains unverified until reviewed by a qualified subject-matter expert.\n';
  fs.writeFileSync(path.join(dir, 'README.md'), readme);
}
console.log('Generated ' + registry.courses.length + ' course directories.');
