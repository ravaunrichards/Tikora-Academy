/* Persistent learner records and server-authoritative Academy assessments. */
(function (global) {
  'use strict';
  var bridge = global.TikoraAcademyBridge;
  var certificateCache = [];
  var originalStartTVETQuiz = global.startTVETQuiz;
  var originalCompleteTVETLesson = global.completeTVETLesson;
  var originalEnrollTVETCourse = global.enrollTVETCourse;

  function toast(message, error) {
    if (typeof global.showToast === 'function') global.showToast(message, Boolean(error));
  }
  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char];
    });
  }
  function courses() { return global.NEW_COURSES || {}; }
  function courseTitle(id, titles) { return courses()[id]?.name || titles?.[id] || id; }
  function setProgressCache(value) { if (typeof global.setProgress === 'function') global.setProgress(value); }
  function setEnrolledCache(value) { if (typeof global.setEnrolled === 'function') global.setEnrolled(value); }
  function setCertificateCache(value) { if (typeof global.setCertificates === 'function') global.setCertificates(value); }

  function clearLearnerCache() {
    setEnrolledCache([]);
    setProgressCache({});
    setCertificateCache([]);
    certificateCache = [];
    global.academyVerifiedCertificates = [];
    if (typeof global.loadEnrolledList === 'function') global.loadEnrolledList();
    if (typeof global.loadProgressList === 'function') global.loadProgressList();
    if (typeof global.loadCertificates === 'function') global.loadCertificates();
  }

  function buildProgress(rows, enrollments, titles) {
    var result = {};
    (enrollments || []).forEach(function (enrollment) {
      var course = courses()[enrollment.course_id];
      var total = 0;
      (course?.modules || []).forEach(function (module) {
        (module.lessons || []).forEach(function (lesson) { if (lesson.type !== 'gate') total++; });
      });
      result[courseTitle(enrollment.course_id, titles)] = {
        completed: 0, total: total, lessons: [], courseId: enrollment.course_id
      };
    });
    (rows || []).forEach(function (row) {
      if (row.status !== 'completed') return;
      var course = courses()[row.course_id];
      if (!course) return;
      var parts = String(row.lesson_key).split(':').map(Number);
      var lesson = course.modules?.[parts[0]]?.lessons?.[parts[1]];
      if (!lesson) return;
      var name = courseTitle(row.course_id, titles);
      if (!result[name]) {
        var total = 0;
        (course.modules || []).forEach(function (module) {
          (module.lessons || []).forEach(function (item) { if (item.type !== 'gate') total++; });
        });
        result[name] = { completed: 0, total: total, lessons: [], courseId: row.course_id };
      }
      if (!result[name].lessons.includes(lesson.title)) {
        result[name].lessons.push(lesson.title);
        result[name].completed++;
      }
    });
    return result;
  }

  function mapCertificates(rows, titles) {
    return (rows || []).map(function (row) {
      return {
        id: row.id, courseId: row.course_id, courseName: courseTitle(row.course_id, titles),
        certType: 'Tikora Academy Completion', certFull: row.credential_title, date: row.issued_at,
        certificateNumber: row.certificate_number, verificationCode: row.verification_code,
        completedLessons: row.completed_lessons, totalLessons: row.total_lessons, verified: true
      };
    });
  }

  async function refreshOverview() {
    if (!bridge || !bridge.isAuthenticated()) return null;
    var data = await bridge.learning('overview');
    var titles = {};
    (data.courses || []).forEach(function (item) { titles[item.course_id] = item.title; });
    var enrolled = (data.enrollments || []).filter(function (item) { return item.status === 'active'; })
      .map(function (item) { return courseTitle(item.course_id, titles); });
    setEnrolledCache(enrolled);
    setProgressCache(buildProgress(data.progress || [], data.enrollments || [], titles));
    certificateCache = mapCertificates(data.certificates || [], titles);
    global.academyVerifiedCertificates = certificateCache.slice();
    setCertificateCache(certificateCache);
    if (typeof global.loadEnrolledList === 'function') global.loadEnrolledList();
    if (typeof global.loadProgressList === 'function') global.loadProgressList();
    if (typeof global.loadCertificates === 'function') global.loadCertificates();
    return data;
  }

  global.academyVerifiedCertificates = [];
  global.academyLearningRefresh = function () {
    return refreshOverview().catch(function (error) {
      toast(error?.message || 'Could not refresh Academy learning records.', true);
      throw error;
    });
  };

  global.loadCertificates = function () {
    var list = document.getElementById('certificateList');
    var empty = document.getElementById('noCerts');
    if (!list) return;
    if (!certificateCache.length) {
      list.innerHTML = '';
      if (empty) empty.style.display = 'block';
      return;
    }
    if (empty) empty.style.display = 'none';
    list.innerHTML = certificateCache.map(function (cert) {
      return '<div class="course-list-item"><span class="cl-name">🎓 ' + escapeHtml(cert.courseName) +
        '<small style="display:block;color:var(--muted,#667085);">Certificate ' + escapeHtml(cert.certificateNumber) +
        '</small></span><button class="btn btn-sm" type="button" onclick="generateCertificate(\'' +
        escapeHtml(cert.courseId) + '\')">View Certificate</button></div>';
    }).join('');
  };

  global.tvetCertHtml = function (course, slug) {
    var cert = certificateCache.find(function (item) { return item.courseId === slug; });
    var progress = (typeof global.getProgress === 'function' ? global.getProgress() : {})[course.name] || { completed: 0, total: 0 };
    var html = '<div class="tab-content" id="tvet-certificate">';
    if (!cert) {
      var pct = progress.total ? Math.min(100, Math.round(progress.completed / progress.total * 100)) : 0;
      html += '<p><strong>Certificate not yet issued.</strong> Complete the learning units and pass every module quiz and the final assessment. Results are checked by the shared TIKORA Academy service.</p>';
      html += '<div style="background:#eee;border-radius:8px;height:12px;overflow:hidden;margin:10px 0;"><div style="height:100%;width:' + pct + '%;background:#b99a51;"></div></div>';
      html += '<p style="font-size:13px;color:#667085;">Recorded progress: ' + progress.completed + ' / ' + progress.total + ' units.</p></div>';
      return html;
    }
    html += '<div class="chcn-cert" style="border:3px solid #C9A227;border-radius:12px;padding:20px;text-align:center;background:#FFFDF5;">';
    html += '<div style="font-size:13px;letter-spacing:2px;color:#C9A227;">CERTIFICATE OF COMPLETION</div>';
    html += '<h2 style="margin:10px 0;">Tikora Academy</h2><p>This verifies that</p>';
    html += '<h3>' + escapeHtml((global.getUser?.() || {}).name || 'Tikora learner') + '</h3>';
    html += '<p>has completed</p><h4>' + escapeHtml(course.name) + '</h4>';
    html += '<p>' + escapeHtml(cert.certFull) + '</p>';
    html += '<p style="font-size:12px;color:#888;">Issued ' + escapeHtml(new Date(cert.date).toLocaleDateString()) + '</p>';
    html += '<p style="font-size:12px;color:#888;">Certificate ID: ' + escapeHtml(cert.certificateNumber) + '</p>';
    html += '<p style="font-size:12px;color:#888;">Verification code: ' + escapeHtml(cert.verificationCode) + '</p>';
    html += '<p style="font-size:11px;color:#999;">Tikora Academy course-completion record. This is not an external accreditation or government qualification.</p>';
    html += '<button type="button" class="btn btn-primary btn-sm" onclick="generateCertificate(\'' + escapeHtml(slug) + '\')">Download / Print Certificate</button></div></div>';
    return html;
  };

  global.generateCertificate = function (courseId) {
    var cert = certificateCache.find(function (item) { return item.courseId === courseId; });
    var course = courses()[courseId];
    if (!cert || !course) return toast('A server-verified Academy certificate has not been issued for this course.', true);
    var recipient = (global.getUser?.() || {}).name || 'Tikora learner';
    var markup = '<!doctype html><html><head><meta charset="utf-8"><title>Tikora Academy Certificate</title><style>body{font-family:Georgia,serif;background:#f7f5ef;padding:24px}.certificate{max-width:900px;margin:5vh auto;background:white;border:8px double #b99a51;padding:56px;text-align:center}.eyebrow{letter-spacing:4px;color:#997b34}.title{font-size:36px;color:#1b1b29}.name{font-size:30px;border-bottom:1px solid #b99a51;display:inline-block;padding:12px 30px}.meta{font-size:12px;color:#666;line-height:1.8}@media print{body{background:white;padding:0}.certificate{margin:0}}</style></head><body><main class="certificate"><p class="eyebrow">TIKORA ACADEMY</p><h1 class="title">Certificate of Completion</h1><p>This verifies that</p><div class="name">' +
      escapeHtml(recipient) + '</div><p>has completed</p><h2>' + escapeHtml(course.name) + '</h2><p>' + escapeHtml(cert.certFull) +
      '</p><p class="meta">Issued: ' + escapeHtml(new Date(cert.date).toLocaleDateString()) + '<br>Certificate ID: ' +
      escapeHtml(cert.certificateNumber) + '<br>Verification code: ' + escapeHtml(cert.verificationCode) +
      '</p><p class="meta">Tikora Academy course-completion record. It does not represent external accreditation or a government qualification.</p><button onclick="window.print()">Print / Save PDF</button></main></body></html>';
    var blob = new Blob([markup], { type: 'text/html' });
    var url = URL.createObjectURL(blob);
    var anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'Tikora-Academy-' + courseId + '-Certificate.html';
    anchor.click();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  };

  if (typeof originalCompleteTVETLesson === 'function') {
    global.completeTVETLesson = async function (slug, moduleIndex, lessonIndex) {
      if (!bridge || !bridge.isAuthenticated()) return toast('Sign in to your TIKORA account before recording course progress.', true);
      var course = courses()[slug];
      var lesson = course?.modules?.[moduleIndex]?.lessons?.[lessonIndex];
      if (!lesson || lesson.type === 'quiz' || lesson.type === 'gate') return;
      try {
        await bridge.learning('progress-save', { courseId: slug, lessonKey: moduleIndex + ':' + lessonIndex,
          status: 'completed', lastPositionSeconds: 0 });
        originalCompleteTVETLesson(slug, moduleIndex, lessonIndex);
        await refreshOverview();
      } catch (error) { toast(error?.message || 'Lesson progress could not be saved to TIKORA.', true); }
    };
  }

  if (typeof originalEnrollTVETCourse === 'function') {
    global.enrollTVETCourse = async function (slug) {
      if (!bridge || !bridge.isAuthenticated()) return toast('Sign in with your TIKORA account before enrolling.', true);
      await originalEnrollTVETCourse(slug);
      await refreshOverview().catch(function (error) { toast(error?.message || 'Could not refresh your enrolment.', true); });
    };
  }

  if (typeof originalStartTVETQuiz === 'function') {
    global.startTVETQuiz = async function (slug, moduleIndex, lessonIndex) {
      if (!bridge || !bridge.isAuthenticated()) return toast('Sign in with your TIKORA account before starting an assessment.', true);
      var course = courses()[slug];
      var lesson = course?.modules?.[moduleIndex]?.lessons?.[lessonIndex];
      if (!lesson || lesson.type !== 'quiz') return toast('This assessment is not available.', true);
      try {
        var challenge = await bridge.learning('assessment-start', {
          courseId: slug, assessmentKey: moduleIndex + ':' + lessonIndex,
          questionCount: Number(lesson.questions || 10)
        });
        global.NEW_QUIZZES = global.NEW_QUIZZES || {};
        global.NEW_QUIZZES[slug] = challenge.questions.map(function (item) {
          return { q: item.q, opts: item.opts, ans: -1, exp: '' };
        });
        originalStartTVETQuiz(slug, moduleIndex, lessonIndex);
        quizState.questions = challenge.questions.map(function (item) { return { q: item.q, opts: item.opts, ans: -1 }; });
        quizState.answers = new Array(challenge.questions.length).fill(-1);
        quizState.academyChallengeId = challenge.challengeId;
        quizState.academyAssessmentKey = moduleIndex + ':' + lessonIndex;
        quizState.isFinal = challenge.isFinal === true;
        quizState.timeLeft = Math.max(challenge.questions.length * 60, 300);
        if (typeof global.renderQuizQuestion === 'function') global.renderQuizQuestion();
        if (typeof global.updateTimerDisplay === 'function') global.updateTimerDisplay();
      } catch (error) { toast(error?.message || 'Could not start this server-verified assessment.', true); }
    };
  }

  global.submitQuiz = async function () {
    if (!quizState || !quizState.academyChallengeId) return toast('Start this assessment through your signed-in TIKORA account.', true);
    if (quizState.timer) clearInterval(quizState.timer);
    if (!quizState.answers.every(function (value) { return Number.isInteger(value) && value >= 0 && value <= 3; })) {
      return toast('Answer every question before submitting.', true);
    }
    try {
      var result = await bridge.learning('assessment-submit', {
        challengeId: quizState.academyChallengeId, answers: quizState.answers.slice()
      });
      var attempt = result.attempt || {};
      var passed = attempt.passed === true;
      var markup = '<div class="quiz-results"><div class="quiz-result-circle ' + (passed ? 'pass' : 'fail') + '">' +
        escapeHtml(attempt.score_percent) + '%</div><h2>' + (passed ? 'Assessment passed' : 'Assessment not passed') + '</h2>';
      markup += '<p>' + escapeHtml(attempt.correct_count) + ' of ' + escapeHtml(attempt.question_count) +
        ' answers correct. The passing score is 80%.</p><p>Attempt ' + escapeHtml(attempt.attempt_number) +
        ' · Graded by TIKORA Academy.</p>';
      if (result.certificate) {
        markup += '<p><strong>Your course-completion certificate has been issued.</strong></p><p>Certificate ID: ' +
          escapeHtml(result.certificate.certificate_number) + '</p>';
      } else if (passed && quizState.isFinal) {
        markup += '<p>You passed the final assessment. Complete all course learning units and module quizzes to qualify for a certificate.</p>';
      }
      markup += '<button type="button" class="btn btn-primary" onclick="openTVETCourse(\'' +
        escapeHtml(quizState.courseId) + '\')">Return to Course</button></div>';
      var viewer = document.getElementById('quiz-viewer-content');
      if (viewer) viewer.innerHTML = markup;
      quizState.academyChallengeId = null;
      toast(passed ? 'Assessment result saved to your TIKORA account.' : 'Assessment attempt saved. Review the course and try again.');
      await refreshOverview();
    } catch (error) { toast(error?.message || 'Assessment could not be submitted. Start a new attempt and try again.', true); }
  };

  if (bridge) {
    bridge.on(function (event) {
      if (event.type === 'session') refreshOverview().catch(function (error) { toast(error?.message || 'Could not load your learning records.', true); });
      if (event.type === 'logout') clearLearnerCache();
    });
    if (bridge.isAuthenticated()) refreshOverview().catch(function (error) { toast(error?.message || 'Could not load your learning records.', true); });
  }
})(window);
