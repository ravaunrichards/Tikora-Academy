'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const courseId = 'nc-test-early-childhood-level-3';
const course = {
  name: 'Early Childhood Special Needs — Level 3',
  cat: 'Education & Childcare',
  level: 3,
  lvlLabel: 'Advanced',
  modules: [
    { title: 'Module 1: Competency Units', lessons: [
      { title: 'Support children with additional learning needs', type: 'lesson', duration: '40 hrs' },
      { title: 'Module 1 Quiz', type: 'quiz', questions: 4, duration: '4 min' }
    ] },
    { title: 'FINAL ASSESSMENT', lessons: [
      { title: 'Early Childhood Special Needs — Level 3 — Final Assessment', type: 'quiz', questions: 4, duration: '4 min', isFinal: true }
    ] }
  ]
};
const document = {
  readyState: 'loading',
  addEventListener: function () {},
  createElement: function () {
    let value = '';
    return {
      set textContent(v) { value = String(v); },
      get innerHTML() { return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
    };
  }
};
const tvetCourseId = 'nc-test-tractor-level-2';
const tvetCourse = {
  name: 'Tractor Operation and Maintenance — Level 2',
  cat: 'Agriculture',
  level: 2,
  lvlLabel: 'Intermediate',
  desc: 'A course in safe tractor operation, inspection and maintenance for farm work.',
  cert: 'Tikora Academy Level 2',
  certFull: 'Certificate of Completion — Tractor Operation and Maintenance — Level 2',
  modules: [
    { title: 'Module 1: Competency Units', lessons: [
      { title: 'Perform pre-start operation of tractor', type: 'lesson', duration: '75 hrs' },
      { title: 'Module 1 Quiz', type: 'quiz', questions: 5, duration: '5 min' }
    ] },
    { title: 'FINAL ASSESSMENT', lessons: [
      { title: 'Tractor Operation and Maintenance — Level 2 — Final Assessment', type: 'quiz', questions: 5, duration: '5 min', isFinal: true }
    ] }
  ]
};
const sandbox = {
  NEW_QUIZBANK: {},
  document,
  COURSE_DATA: { [courseId]: course },
  NEW_COURSES: { [tvetCourseId]: tvetCourse },
  console
};
sandbox.window = sandbox;
const window = sandbox;
vm.createContext(sandbox);
const source = fs.readFileSync(path.join(__dirname, '..', '..', 'app', 'course-integrity.js'), 'utf8');
vm.runInContext(source, sandbox, { timeout: 5000 });

assert.ok(window.COURSE_DATA[tvetCourseId], 'new TVET catalogue is bridged into the course engine registry');
assert.equal(window.COURSE_DATA[tvetCourseId].name, tvetCourse.name, 'bridged TVET course preserves its correct title');
const tvetQuestions = window.generateCourseKnowledgeQuestions(tvetCourseId, 0, 5, false);
assert.ok(tvetQuestions.length > 0, 'TVET module quiz generates questions from its course units');
assert.ok(tvetQuestions.every(q => q.q.includes(tvetCourse.name)), 'TVET quiz questions identify the correct course');
const tvetFinal = window.generateCourseKnowledgeQuestions(tvetCourseId, 0, 5, true);
assert.ok(tvetFinal.length > 0, 'TVET final assessment generates course-wide questions');

const questions = window.generateCourseKnowledgeQuestions(courseId, 0, 4, false);
assert.equal(questions.length, 4, 'module assessment returns requested question count');
assert.ok(questions.some(q => q.opts[q.ans].includes('objective observations')), 'assessment includes subject-specific early-childhood knowledge');
questions.forEach((q, i) => {
  assert.ok(q.q.includes('Support children with additional learning needs'), 'question is tied to the actual course unit');
  assert.equal(q.opts.length, 4, 'question has four options');
  assert.ok(q.ans >= 0 && q.ans < 4, 'answer index is valid');
  assert.ok(q.exp && q.exp.length > 20, 'answer includes explanatory feedback');
});
const finalQuestions = window.generateCourseKnowledgeQuestions(courseId, 0, 4, true);
assert.equal(finalQuestions.length, 4, 'final assessment can draw across all course units');
const lesson = window.getLessonContent(courseId, 0, 0);
assert.ok(lesson.content.includes('Early Childhood Special Needs'), 'lesson identifies the exact course');
assert.ok(lesson.content.includes('Level 3 performance expectations'), 'lesson is calibrated to the course level');
assert.ok(lesson.content.includes('Practical learning activity'), 'lesson includes applied practice');
assert.ok(lesson.content.includes('Study notes and key takeaways'), 'lesson includes revision notes');
assert.ok(lesson.content.includes('Applied workplace case study'), 'lesson includes an applied workplace case');
assert.ok(lesson.content.includes('Practical assignment and submission brief'), 'lesson includes an assignment brief');
assert.ok(lesson.content.includes('Assessment rubric'), 'lesson includes a marking rubric');
assert.ok(lesson.content.includes('Technical concepts and recommended task sequence'), 'lesson includes subject-specific technical teaching');
assert.ok(lesson.content.includes('Common errors to prevent'), 'lesson identifies course-relevant errors to avoid');
assert.ok(lesson.content.includes('Education &amp; Childcare'), 'early-childhood content is routed to the correct subject domain');
const report = window.validateCourse(courseId);
assert.equal(report.checks.quiz, 'PASS', 'module and final assessments are validated');
assert.equal(report.checks.lessonDepth, 'PASS', 'lesson meets the teaching-depth checklist');
assert.equal(report.checks.courseAlignment, 'PASS', 'lesson matches course and level');
console.log('COURSE CONTENT ENGINE: lesson routing, level alignment and assessment generation passed');
