#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const appDir = path.join(root, 'app');
const courseSource = fs.readFileSync(path.join(appDir, 'courses-data.js'), 'utf8');
const integritySource = fs.readFileSync(path.join(appDir, 'course-integrity.js'), 'utf8');
const existingPlanSource = fs.readFileSync(path.join(appDir, 'course-lesson-plans.js'), 'utf8');
const previousContext = { window: {} };
vm.runInNewContext(existingPlanSource, previousContext, { timeout: 10000, filename: 'app/course-lesson-plans.js' });
const previousPlans = previousContext.window.COURSE_LESSON_PLANS || {};

const documentStub = {
  readyState: 'loading',
  addEventListener: function () {},
  getElementById: function () { return null; },
  createElement: function () {
    let textValue = '';
    return {
      style: {},
      setAttribute: function () {},
      appendChild: function () {},
      set textContent(value) { textValue = String(value == null ? '' : value); },
      get innerHTML() {
        return textValue.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      }
    };
  },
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
vm.runInContext(courseSource, context, { timeout: 10000, filename: 'app/courses-data.js' });
vm.runInContext(integritySource, context, { timeout: 30000, filename: 'app/course-integrity.js' });

const catalogue = context.NEW_COURSES || {};
const ids = Object.keys(catalogue);
if (ids.length !== 35) throw new Error('Expected 35 TVET courses; found ' + ids.length);
const output = {
  schema: 'tikora-academy.lesson-plans/v2',
  generatedFrom: 'app/courses-data.js + app/course-integrity.js',
  courseCount: ids.length,
  lessonUnitCount: 0,
  assessmentCount: 0,
  generatedQuestionCount: 0,
  courses: {}
};
const manifest = {
  schema: 'tikora-academy.course-content-manifest/v2',
  generatedAt: new Date().toISOString(),
  courseCount: ids.length,
  lessonUnitCount: 0,
  assessmentCount: 0,
  generatedQuestionCount: 0,
  courses: []
};
const failures = [];
const requiredSections = [
  'Lesson purpose', 'Learning outcomes', 'Core knowledge and concepts',
  'Instructor lesson plan and learning sequence', 'Level ',
  'Worked workplace scenario', 'Practical learning activity',
  'Safety, ethics and professional practice', 'Knowledge check',
  'Knowledge check — answer guide', 'Evidence checklist',
  'Study notes and key takeaways', 'Applied workplace case study',
  'Practical assignment and submission brief', 'Assessment rubric',
  'Further study and reference sources'
];

for (const id of ids) {
  const course = catalogue[id];
  const registryCourse = context.COURSE_DATA[id];
  if (!registryCourse || !registryCourse.meta) {
    failures.push(id + ': missing shared course registry metadata');
    continue;
  }
  const previous = previousPlans.courses && previousPlans.courses[id] || {};
  const modules = [];
  const flatLessons = [];
  const flatAssessments = [];

  (course.modules || []).forEach((module, moduleIndex) => {
    const previousModule = (previous.modules || [])[moduleIndex] || {};
    const previousUnits = previousModule.units || [];
    const units = [];
    const assessments = [];

    (module.lessons || []).forEach((item, itemIndex) => {
      if (item.type === 'lesson') {
        const page = context.getLessonContent(id, moduleIndex, itemIndex);
        const lessonHtml = page && typeof page.content === 'string' ? page.content : '';
        const required = requiredSections.map(section => section === 'Level '
          ? 'Level ' + Number(course.level || 2) + ' performance expectations'
          : section);
        const missing = required.filter(section => !lessonHtml.includes('<h3>' + section + '</h3>'));
        if (lessonHtml.length < 1800 || missing.length) {
          failures.push(id + ' / ' + item.title + ': incomplete lesson (' + lessonHtml.length + ' chars; missing ' + missing.join(', ') + ')');
        }
        if (/lorem ipsum|sample lesson|test question|placeholder|being prepared/i.test(lessonHtml)) {
          failures.push(id + ' / ' + item.title + ': placeholder text detected');
        }
        const priorUnit = previousUnits.find(unit => unit.title === item.title) || {};
        const unit = Object.assign({}, priorUnit, {
          unitId: id + ':m' + (moduleIndex + 1) + ':l' + (itemIndex + 1),
          moduleIndex, itemIndex, title: item.title,
          duration: item.duration || null,
          estimatedGuidedHours: Number((String(item.duration || '').match(/\d+/) || [])[0]) || null,
          lessonHtml,
          contentStatus: 'DRAFT_REQUIRES_INSTRUCTOR_AND_SME_REVIEW'
        });
        units.push(unit);
        flatLessons.push(unit);
      } else if (item.type === 'quiz') {
        const questions = context.generateCourseKnowledgeQuestions(id, moduleIndex, item.questions || 10, !!item.isFinal);
        const invalid = questions.filter(question => !question ||
          typeof question.q !== 'string' || !question.q.trim() ||
          !question.q.includes(course.name) ||
          !Array.isArray(question.opts) || question.opts.length !== 4 ||
          question.opts.some(option => typeof option !== 'string' || !option.trim()) ||
          !Number.isInteger(question.ans) || question.ans < 0 || question.ans > 3 ||
          typeof question.exp !== 'string' || question.exp.length < 20);
        if (questions.length !== Number(item.questions || 10) || invalid.length) {
          failures.push(id + ' / ' + item.title + ': invalid quiz bank (expected ' +
            (item.questions || 10) + ', got ' + questions.length + ', invalid ' + invalid.length + ')');
        }
        const assessment = {
          assessmentId: id + ':m' + (moduleIndex + 1) + ':a' + (itemIndex + 1),
          moduleIndex, itemIndex, moduleTitle: module.title,
          title: item.title, isFinal: !!item.isFinal,
          duration: item.duration || null,
          questionCount: questions.length,
          passMark: 80,
          configuration: Object.assign({
            shuffleQuestions: true, shuffleAnswers: true,
            showExplanations: true, allowReview: true, maxAttempts: 0
          }, course.assessmentConfig || {}, item.config || {}),
          questions
        };
        assessments.push(assessment);
        flatAssessments.push(assessment);
        output.assessmentCount++;
        output.generatedQuestionCount += questions.length;
      }
    });
    modules.push({
      moduleIndex, moduleTitle: module.title,
      units, assessments
    });
  });

  const audit = context.validateCourse(id);
  const courseRecord = Object.assign({}, previous, {
    courseId: id,
    title: course.name,
    category: course.cat,
    level: course.level,
    levelLabel: course.lvlLabel,
    description: course.desc,
    learningOutcomes: Array.isArray(course.outcomes) ? course.outcomes : [],
    prerequisites: course.prerequisites || previous.prerequisites || 'No formal prerequisite stated; confirm programme entry requirements.',
    modules,
    assessments: flatAssessments,
    lessonUnitCount: flatLessons.length,
    assessmentCount: flatAssessments.length,
    validatorStatus: audit.finalStatus,
    validatorIssues: audit.issues || [],
    contentStatus: 'DRAFT_REQUIRES_INSTRUCTOR_AND_SME_REVIEW'
  });
  output.courses[id] = courseRecord;

  const courseDir = path.join(root, 'courses', id);
  fs.mkdirSync(courseDir, { recursive: true });
  fs.writeFileSync(path.join(courseDir, 'lesson-units.json'), JSON.stringify({
    schema: 'tikora-academy.lesson-units/v2',
    courseId: id, courseTitle: course.name, category: course.cat,
    level: course.level, levelLabel: course.lvlLabel,
    unitCount: flatLessons.length, contentStatus: courseRecord.contentStatus,
    units: flatLessons
  }, null, 2) + '\n');
  fs.writeFileSync(path.join(courseDir, 'assessments.json'), JSON.stringify({
    schema: 'tikora-academy.assessments/v2',
    courseId: id, courseTitle: course.name, category: course.cat,
    level: course.level, assessmentCount: flatAssessments.length,
    assessments: flatAssessments
  }, null, 2) + '\n');

  output.lessonUnitCount += flatLessons.length;
  manifest.lessonUnitCount += flatLessons.length;
  manifest.assessmentCount += flatAssessments.length;
  manifest.generatedQuestionCount += flatAssessments.reduce((sum, assessment) => sum + assessment.questionCount, 0);
  manifest.courses.push({
    courseId: id, title: course.name, category: course.cat, level: course.level,
    lessonUnitCount: flatLessons.length, assessmentCount: flatAssessments.length,
    generatedQuestionCount: flatAssessments.reduce((sum, assessment) => sum + assessment.questionCount, 0),
    validatorStatus: audit.finalStatus, validatorIssues: audit.issues || [],
    contentStatus: courseRecord.contentStatus
  });
}

if (output.lessonUnitCount !== 1474) failures.push('Expected 1,474 unique lesson units; generated ' + output.lessonUnitCount);
if (output.assessmentCount < 35) failures.push('Not every course has at least one assessment');
if (failures.length) {
  console.error('LESSON PLAN BUILD FAILED (' + failures.length + ' issues)');
  failures.slice(0, 100).forEach(issue => console.error(' - ' + issue));
  process.exitCode = 1;
}
output.generatedQuestionCount = manifest.generatedQuestionCount;
fs.writeFileSync(path.join(appDir, 'course-lesson-plans.js'),
  '/* Generated by scripts/build-course-lesson-plans.js. Do not hand-edit. */\n' +
  'window.COURSE_LESSON_PLANS = ' + JSON.stringify(output) + ';\n');
fs.writeFileSync(path.join(root, 'courses', 'course-content-manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
if (!failures.length) {
  console.log('Generated ' + output.courseCount + ' courses, ' + output.lessonUnitCount +
    ' individual lesson units, ' + output.assessmentCount + ' assessments and ' +
    output.generatedQuestionCount + ' questions.');
}
