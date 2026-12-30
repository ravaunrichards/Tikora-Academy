#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const appDir = path.join(root, 'app');
const coursesSource = fs.readFileSync(path.join(appDir, 'courses-data.js'), 'utf8');
const integritySource = fs.readFileSync(path.join(appDir, 'course-integrity.js'), 'utf8');
const documentStub = {
  readyState: 'loading',
  addEventListener: function () {},
  getElementById: function () { return null; },
  createElement: function () { return { style: {}, setAttribute: function () {}, appendChild: function () {}, innerHTML: '' }; },
  body: { appendChild: function () {} }
};
const context = {
  COURSE_DATA: {},
  document: documentStub,
  console: console,
  setTimeout: setTimeout,
  clearTimeout: clearTimeout
};
context.window = context;
vm.createContext(context);
vm.runInContext(coursesSource, context, { timeout: 10000, filename: 'app/courses-data.js' });
vm.runInContext(integritySource, context, { timeout: 20000, filename: 'app/course-integrity.js' });

const catalogue = context.NEW_COURSES || {};
const ids = Object.keys(catalogue);
if (ids.length !== 35) throw new Error('Expected 35 TVET courses; found ' + ids.length);
const manifest = {
  schema: 'tikora-academy.course-content-manifest/v1',
  generatedAt: new Date().toISOString(),
  courseCount: ids.length,
  lessonUnitCount: 0,
  assessmentCount: 0,
  generatedQuestionCount: 0,
  courses: []
};
const failures = [];

for (const id of ids) {
  const course = catalogue[id];
  const legacy = context.COURSE_DATA[id];
  if (!legacy || !legacy.meta) {
    failures.push(id + ': missing shared course registry metadata');
    continue;
  }
  const courseLessons = [];
  const assessments = [];
  let lessonIndex = 0;

  (course.modules || []).forEach((module, moduleIndex) => {
    (module.lessons || []).forEach((item, itemIndex) => {
      if (item.type === 'lesson') {
        const page = context.getLessonContent(id, moduleIndex, itemIndex);
        const html = page && typeof page.content === 'string' ? page.content : '';
        const required = [
          'Lesson purpose', 'Learning outcomes', 'Core knowledge and concepts',
          'Instructor lesson plan and learning sequence', 'Worked workplace scenario',
          'Practical learning activity', 'Safety, ethics and professional practice',
          'Knowledge check', 'Knowledge check — answer guide', 'Evidence checklist',
          'Study notes and key takeaways', 'Applied workplace case study',
          'Practical assignment and submission brief', 'Assessment rubric',
          'Further study and reference sources'
        ];
        const missing = required.filter(section => !html.includes('<h3>' + section + '</h3>'));
        if (html.length < 1800 || missing.length) {
          failures.push(id + ' / ' + item.title + ': incomplete lesson (' + html.length + ' chars; missing ' + missing.join(', ') + ')');
        }
        if (/lorem ipsum|sample lesson|test question|placeholder|being prepared/i.test(html)) {
          failures.push(id + ' / ' + item.title + ': placeholder text detected');
        }
        courseLessons.push({
          unitId: id + ':m' + (moduleIndex + 1) + ':l' + (itemIndex + 1),
          moduleIndex, itemIndex, moduleTitle: module.title,
          title: item.title, type: 'lesson', duration: item.duration || null,
          courseId: id, courseTitle: course.name, category: course.cat,
          level: course.level, levelLabel: course.lvlLabel,
          contentStatus: 'DRAFT_REQUIRES_INSTRUCTOR_AND_SME_REVIEW',
          lesson: html
        });
        lessonIndex++;
      } else if (item.type === 'quiz') {
        const questions = context.generateCourseKnowledgeQuestions(id, moduleIndex, item.questions || 10, !!item.isFinal);
        const invalid = questions.filter(q => !q || typeof q.q !== 'string' || !q.q.trim() ||
          !Array.isArray(q.opts) || q.opts.length !== 4 ||
          q.opts.some(option => typeof option !== 'string' || !option.trim()) ||
          !Number.isInteger(q.ans) || q.ans < 0 || q.ans > 3 ||
          typeof q.exp !== 'string' || q.exp.length < 20);
        if (questions.length !== Number(item.questions || 10) || invalid.length) {
          failures.push(id + ' / ' + item.title + ': quiz bank invalid (expected ' + (item.questions || 10) + ', got ' + questions.length + ', invalid ' + invalid.length + ')');
        }
        assessments.push({
          assessmentId: id + ':m' + (moduleIndex + 1) + ':a' + (itemIndex + 1),
          courseId: id, courseTitle: course.name, category: course.cat,
          level: course.level, moduleIndex, itemIndex, moduleTitle: module.title,
          title: item.title, isFinal: !!item.isFinal,
          duration: item.duration || null,
          questionCount: questions.length,
          passMark: 80,
          configuration: Object.assign({
            shuffleQuestions: true, shuffleAnswers: true,
            showExplanations: true, allowReview: true,
            maxAttempts: 0
          }, course.assessmentConfig || {}, item.config || {}),
          questions
        });
        manifest.generatedQuestionCount += questions.length;
        manifest.assessmentCount++;
      }
    });
  });

  const audit = context.validateCourse(id);
  const courseDir = path.join(root, 'courses', id);
  fs.mkdirSync(courseDir, { recursive: true });
  fs.writeFileSync(path.join(courseDir, 'lesson-units.json'), JSON.stringify({
    schema: 'tikora-academy.lesson-units/v1',
    courseId: id, courseTitle: course.name, category: course.cat,
    level: course.level, levelLabel: course.lvlLabel,
    unitCount: courseLessons.length, contentStatus: 'DRAFT_REQUIRES_INSTRUCTOR_AND_SME_REVIEW',
    units: courseLessons
  }, null, 2) + '\n');
  fs.writeFileSync(path.join(courseDir, 'assessments.json'), JSON.stringify({
    schema: 'tikora-academy.assessments/v1',
    courseId: id, courseTitle: course.name, category: course.cat,
    level: course.level, assessmentCount: assessments.length,
    assessments
  }, null, 2) + '\n');

  manifest.lessonUnitCount += courseLessons.length;
  manifest.courses.push({
    courseId: id, title: course.name, category: course.cat,
    level: course.level, lessonUnitCount: courseLessons.length,
    assessmentCount: assessments.length,
    generatedQuestionCount: assessments.reduce((n, a) => n + a.questionCount, 0),
    validatorStatus: audit.finalStatus,
    validatorIssues: audit.issues || [],
    contentStatus: 'DRAFT_REQUIRES_INSTRUCTOR_AND_SME_REVIEW'
  });
}

if (manifest.lessonUnitCount !== 1506) failures.push('Expected 1,506 lesson units; generated ' + manifest.lessonUnitCount);
if (manifest.assessmentCount < 35) failures.push('Not every course has at least one assessment');
fs.writeFileSync(path.join(root, 'courses', 'course-content-manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
if (failures.length) {
  console.error('LESSON PLAN BUILD FAILED (' + failures.length + ' issues)');
  failures.slice(0, 100).forEach(issue => console.error(' - ' + issue));
  process.exitCode = 1;
} else {
  console.log('Generated individual lesson plans for ' + manifest.courseCount + ' courses and ' +
    manifest.lessonUnitCount + ' competency units, plus ' + manifest.assessmentCount +
    ' assessments containing ' + manifest.generatedQuestionCount + ' questions.');
}
