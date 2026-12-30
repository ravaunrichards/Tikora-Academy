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
const dom = {};
const document = {
  readyState: 'loading',
  addEventListener: function () {},
  getElementById: function (id) { return dom[id] || (dom[id] = { textContent: '', innerHTML: '' }); },
  createElement: function () {
    let value = '';
    return {
      set textContent(v) { value = String(v); },
      get innerHTML() { return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
    };
  }
};
const sandbox = {
  NEW_QUIZBANK: {},
  document,
  COURSE_DATA: { [courseId]: course },
  NEW_COURSES: {},
  console,
  quizState: {},
  navigate: function () {},
  showToast: function () {},
  startQuizTimer: function () {},
  shuffle: function (items) { return items.slice(); },
  clearInterval: function () {},
  getProgress: function () { return sandbox.__progress || {}; },
  setProgress: function (value) { sandbox.__progress = value; },
  getCertificates: function () { return sandbox.__certificates || []; },
  setCertificates: function (value) { sandbox.__certificates = value; },
  getEnrolled: function () { return sandbox.__enrolled || []; },
  setEnrolled: function (value) { sandbox.__enrolled = value; },
  escapeHtml: function (value) { return String(value == null ? '' : value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); },
  formatTime: function (value) { return String(Math.floor(value / 60)).padStart(2, '0') + ':' + String(value % 60).padStart(2, '0'); }
};
sandbox.window = sandbox;
vm.createContext(sandbox);
const catalogueSource = fs.readFileSync(path.join(__dirname, '..', '..', 'app', 'courses-data.js'), 'utf8');
vm.runInContext(catalogueSource, sandbox, { timeout: 5000 });
const tvetIds = Object.keys(sandbox.NEW_COURSES || {});
assert.equal(tvetIds.length, 35, 'the complete 35-course TVET catalogue loads in the test runtime');
const window = sandbox;
const plansSource = fs.readFileSync(path.join(__dirname, '..', '..', 'app', 'course-lesson-plans.js'), 'utf8');
vm.runInContext(plansSource, sandbox, { timeout: 10000 });
assert.equal(window.COURSE_LESSON_PLANS.courseCount, 35, 'generated lesson-plan asset contains all courses');
assert.equal(window.COURSE_LESSON_PLANS.lessonUnitCount, 1474, 'generated lesson-plan asset contains all competency units');
function escapeExpected(value) {
  // Match DOM textContent -> innerHTML escaping; quotes remain literal in text nodes.
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
const source = fs.readFileSync(path.join(__dirname, '..', '..', 'app', 'course-integrity.js'), 'utf8');
vm.runInContext(source, sandbox, { timeout: 5000 });

let totalQuizEntries = 0;
let totalGeneratedQuestions = 0;
let totalLessonPages = 0;
tvetIds.forEach(id => {
  const data = sandbox.NEW_COURSES[id];
  assert.ok(window.COURSE_DATA[id], 'TVET course is bridged into the lesson and quiz registry: ' + id);
  assert.equal(window.COURSE_DATA[id].name, data.name, 'bridged course preserves its exact title: ' + id);
  const allUnitTitles = data.modules.flatMap(mod => (mod.lessons || []).filter(item => item.type === 'lesson').map(item => item.title));
  assert.equal(new Set(allUnitTitles).size, allUnitTitles.length,
    'course has no duplicated competency units: ' + data.name);
  assert.ok(data.cat && Number.isInteger(Number(data.level)), 'course category and level are assigned: ' + data.name);
  assert.ok(data.desc && data.desc.length > 80, 'course has its own programme description: ' + data.name);
  assert.ok(Array.isArray(data.outcomes) && data.outcomes.length >= 3, 'course has learning outcomes: ' + data.name);

  data.modules.forEach((mod, mi) => {
    (mod.lessons || []).forEach((item, li) => {
      if (item.type === 'lesson') {
        const page = window.getLessonContent(id, mi, li);
        const staticModule = window.COURSE_LESSON_PLANS.courses[id].modules[mi];
        const staticUnit = staticModule.units.find(unit => unit.itemIndex === li);
        assert.ok(staticUnit && typeof staticUnit.lessonHtml === 'string' && staticUnit.lessonHtml.length > 1800,
          'generated lesson asset contains a complete page for every unit: ' + data.name + ' / ' + item.title);
        assert.ok(page && typeof page.content === 'string' && page.content.length > 1800,
          'every course lesson opens with substantive content: ' + data.name + ' / ' + item.title);
        assert.ok(page.content.includes(escapeExpected(data.name)), 'lesson content is course-specific: ' + data.name + ' / ' + item.title);
        assert.ok(page.content.includes(escapeExpected(item.title.replace(/[—–]/g, '-'))), 'lesson content names the correct unit: ' + data.name + ' / ' + item.title);
        assert.ok(page.content.includes('Instructor lesson plan and learning sequence'), 'every competency unit has a real teaching sequence: ' + data.name + ' / ' + item.title);
        assert.ok(page.content.includes('Knowledge check — answer guide'), 'every competency unit has answer guidance: ' + data.name + ' / ' + item.title);
        totalLessonPages++;
      }
      if (item.type === 'quiz') {
        totalQuizEntries++;
        const requested = Math.max(1, Number(item.questions) || 10);
        const staticAssessment = window.COURSE_LESSON_PLANS.courses[id].modules[mi].assessments.find(
          assessment => assessment.itemIndex === li
        );
        assert.ok(staticAssessment && staticAssessment.questions.length === requested,
          'generated assessment asset contains the full question bank: ' + data.name + ' / ' + item.title);
        const bank = window.generateCourseKnowledgeQuestions(id, mi, requested, !!item.isFinal);
        assert.equal(bank.length, requested,
          'every quiz entry creates its advertised number of questions: ' + data.name + ' / ' + item.title);
        const requiredUnitCount = item.isFinal
          ? data.modules.reduce((count, current) => count + (current.lessons || []).filter(x => x.type === 'lesson').length, 0)
          : (mod.lessons || []).filter(x => x.type === 'lesson').length;
        assert.ok(new Set(bank.map(q => q.unitTitle).filter(Boolean)).size >= Math.min(requested, requiredUnitCount),
          'quiz samples distinct competency units before repeating a unit: ' + data.name + ' / ' + item.title);
        bank.forEach((q, qi) => {
          assert.ok(q.q.includes(data.name), 'question identifies its own course: ' + data.name + ' / ' + item.title + ' / ' + qi);
          assert.equal(q.opts.length, 4, 'question has four answer choices');
          assert.ok(q.opts.every(option => typeof option === 'string' && option.trim().length > 0), 'all answer choices are populated');
          assert.ok(q.ans >= 0 && q.ans < 4, 'answer key points to a displayed option');
          assert.ok(q.exp && q.exp.length > 20, 'question includes explanatory feedback');
        });
        totalGeneratedQuestions += bank.length;
      }
    });
  });

  const finalEntries = data.modules.flatMap((mod, mi) =>
    (mod.lessons || []).map((item, li) => ({ item, mi, li })).filter(x => x.item.type === 'quiz' && x.item.isFinal));
  assert.equal(finalEntries.length, 1, 'each course has exactly one final assessment: ' + data.name);
  const courseAudit = window.validateCourse(id);
  assert.equal(courseAudit.checks.quiz, 'PASS', 'course validator confirms module and final quiz banks: ' + data.name);
  assert.equal(courseAudit.checks.finalAssessment, 'PASS', 'course validator confirms exactly one final assessment: ' + data.name);
  assert.equal(courseAudit.checks.lessonDepth, 'PASS', 'course validator confirms full lesson depth: ' + data.name);
  assert.equal(courseAudit.checks.courseAlignment, 'PASS', 'course validator confirms course and level alignment: ' + data.name);
  assert.equal(courseAudit.checks.lessonPlans, 'PASS', 'course validator confirms structured lesson plans: ' + data.name);
  assert.equal(courseAudit.checks.lessonTracking, 'PASS', 'course validator confirms lesson tracking metadata: ' + data.name);
  assert.equal(courseAudit.checks.questionCoverage, 'PASS', 'course validator confirms unit-balanced question coverage: ' + data.name);
  assert.equal(courseAudit.checks.placeholderTracking, 'PASS', 'course validator confirms no placeholder lesson content: ' + data.name);
});
assert.ok(totalQuizEntries >= tvetIds.length, 'every course has at least one quiz entry');
assert.ok(totalGeneratedQuestions > totalQuizEntries, 'the catalogue generates a real question bank, not empty quiz placeholders');
assert.equal(totalLessonPages, tvetIds.reduce((n, id) =>
  n + sandbox.NEW_COURSES[id].modules.reduce((m, mod) =>
    m + (mod.lessons || []).filter(item => item.type === 'lesson').length, 0), 0),
  'every lesson page in all 35 courses was exercised');

// Exercise the actual learner-facing TVET launch and question renderer for every
// quiz entry, not just the lower-level question-bank generator.
const appSource = fs.readFileSync(path.join(__dirname, '..', '..', 'app', 'app.js'), 'utf8');
function extractFunction(name, nextFunctionName) {
  const begin = appSource.indexOf('function ' + name + '(');
  assert.ok(begin >= 0, 'app.js exposes ' + name);
  const end = nextFunctionName ? appSource.indexOf('function ' + nextFunctionName + '(', begin) : -1;
  assert.ok(end > begin, 'app.js function boundary exists for ' + name);
  return appSource.slice(begin, end);
}
vm.runInContext(
  extractFunction('startTVETLesson', 'maybeAwardTVETCertificate') +
  extractFunction('maybeAwardTVETCertificate', 'completeTVETLesson') +
  extractFunction('completeTVETLesson', 'startTVETQuiz') +
  extractFunction('startTVETQuiz', 'getLessonContent') +
  extractFunction('renderQuizQuestion', 'formatTime') +
  extractFunction('formatTime', 'selectQuizOption') +
  extractFunction('submitQuiz', 'generateCertificate'),
  sandbox,
  { timeout: 5000 }
);
let launchedQuizRoutes = 0;
tvetIds.forEach(id => {
  const data = sandbox.NEW_COURSES[id];
  data.modules.forEach((mod, mi) => {
    (mod.lessons || []).forEach((item, li) => {
      if (item.type === 'lesson') {
        sandbox.startTVETLesson(id, mi, li);
        assert.equal(dom['lesson-page-title'].textContent, item.title,
          'learner lesson route opens the correct competency unit: ' + data.name + ' / ' + item.title);
        assert.ok(dom['lesson-viewer-content'].innerHTML.includes(escapeExpected(data.name)),
          'learner lesson route renders course-specific content: ' + data.name + ' / ' + item.title);
        assert.ok(dom['lesson-viewer-content'].innerHTML.length > 1800,
          'learner lesson route is not blank: ' + data.name + ' / ' + item.title);
        return;
      }
      if (item.type !== 'quiz') return;
      sandbox.startTVETQuiz(id, mi, li);
      assert.equal(sandbox.quizState.courseId, id, 'quiz route keeps the selected course ID');
      assert.equal(sandbox.quizState.moduleIdx, mi, 'quiz route keeps the selected module');
      assert.equal(sandbox.quizState.lessonIdx, li, 'quiz route keeps the selected assessment');
      assert.equal(sandbox.quizState.questions.length, Math.max(1, Number(item.questions) || 10),
        'learner route loads the full requested quiz: ' + data.name + ' / ' + item.title);
      assert.ok(dom['quiz-viewer-content'].innerHTML.includes('Question 1 of'),
        'learner sees a rendered first question, not a blank page: ' + data.name + ' / ' + item.title);
      assert.ok(dom['quiz-viewer-content'].innerHTML.includes('quiz-option'),
        'learner sees selectable answer choices: ' + data.name + ' / ' + item.title);
      sandbox.quizState.answers = sandbox.quizState.questions.map(question => question.ans);
      window.submitQuiz();
      assert.ok(dom['quiz-viewer-content'].innerHTML.includes('You Passed!'),
        'learner can submit answers and receive a scored result: ' + data.name + ' / ' + item.title);
      launchedQuizRoutes++;
    });
  });
});
assert.equal(launchedQuizRoutes, totalQuizEntries, 'every catalogue quiz route was launched and rendered');
assert.equal(sandbox.getCertificates().length, 0, 'passing only the final assessment without enrolment and all course units must not issue a certificate');
const certificateCourseId = tvetIds[0];
const certificateCourse = sandbox.NEW_COURSES[certificateCourseId];
sandbox.__enrolled = [certificateCourse.name];
sandbox.__progress = { [certificateCourse.name]: { completed: 2, total: 3, finalAssessmentPassed: true, lessons: ['unit one', 'final assessment'] } };
assert.equal(sandbox.maybeAwardTVETCertificate(certificateCourseId), false, 'certificate remains locked while any required course item is incomplete');
assert.equal(sandbox.getCertificates().length, 0, 'an incomplete course cannot create a certificate record');
sandbox.__progress[certificateCourse.name].completed = 3;
assert.equal(sandbox.maybeAwardTVETCertificate(certificateCourseId), true, 'a fully enrolled and completed course with a passed final assessment becomes certificate-eligible');
assert.equal(sandbox.getCertificates().length, 1, 'eligible course creates exactly one certificate record');
assert.equal(sandbox.maybeAwardTVETCertificate(certificateCourseId), true, 'rechecking eligibility is idempotent');
assert.equal(sandbox.getCertificates().length, 1, 'rechecking does not create duplicate certificates');

const questions = window.generateCourseKnowledgeQuestions(courseId, 0, 4, false);
assert.equal(questions.length, 4, 'module assessment returns requested question count');
const subjectQuestions = window.generateCourseKnowledgeQuestions(courseId, 0, 6, false);
assert.ok(subjectQuestions.some(q => q.opts[q.ans].includes('objective observations')), 'assessment includes subject-specific early-childhood knowledge');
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
assert.ok(lesson.content.includes('Instructor lesson plan and learning sequence'), 'lesson includes a timed instructor-led lesson plan');
assert.ok(lesson.content.includes('Knowledge check — answer guide'), 'lesson includes unit-specific question answers');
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
assert.equal(report.checks.lessonPlans, 'PASS', 'lesson plan section is validated');
assert.equal(report.checks.questionCoverage, 'PASS', 'unit quiz coverage is validated');
console.log('COURSE CATALOGUE QA: ' + tvetIds.length + ' courses, ' + totalLessonPages + ' lesson pages, ' + totalQuizEntries + ' quiz routes, ' + totalGeneratedQuestions + ' generated questions; every quiz launched, rendered and submitted.');
console.log('COURSE CONTENT ENGINE: lesson routing, level alignment and assessment generation passed');
