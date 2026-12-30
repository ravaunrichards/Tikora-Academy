/* Tikora Academy live classrooms — backed by the shared TIKORA LiveKit project. */
(function (global) {
  'use strict';
  var currentRoom = null;
  var currentSessionId = null;
  var localTracks = [];
  var cameraEnabled = true;
  var microphoneEnabled = true;
  function el(id) { return document.getElementById(id); }
  function status(message, error) {
    var node = el('academyClassStatus');
    if (node) { node.textContent = message; node.style.color = error ? '#b42332' : ''; }
  }
  function safe(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c];
    });
  }
  function dateLabel(value) {
    var d = new Date(value);
    return Number.isNaN(d.getTime()) ? 'Time to be confirmed' : d.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
  }
  function bridge() { return global.TikoraAcademyBridge || null; }
  function renderSessions(sessions) {
    var list = el('academyClassList');
    if (!list) return;
    if (!Array.isArray(sessions) || !sessions.length) {
      list.innerHTML = '<div class="ta-classrooms-muted">' + (global.academyIsAdmin ? 'No Academy live classes are scheduled yet. Use the administrator panel above to schedule the first class.' : 'No live classes are scheduled for your enrolled courses yet. Your instructors will publish sessions here.') + '</div>';
      return;
    }
    list.innerHTML = sessions.map(function (item) {
      var joinable = item.can_join === true && (item.status === 'live' || item.status === 'scheduled');
      var action = item.live_classes_enabled === false
        ? '<button type="button" disabled>Classes paused</button>'
        : joinable
          ? '<button type="button" data-class-action="join" data-session="' + safe(item.id) + '">' + (item.status === 'live' ? 'Join live class' : 'Enter classroom') + '</button>'
          : item.can_enroll === true
            ? '<button type="button" data-class-action="enroll" data-course="' + safe(item.course_id) + '">Enrol to attend</button>'
            : item.is_enrolled
              ? '<button type="button" disabled>Waiting for instructor</button>'
              : item.enrollment_open === false
                ? '<button type="button" disabled>Enrolment closed</button>'
                : '<button type="button" disabled>Not available</button>';
      return '<article class="ta-class-card"><div><h3>' + safe(item.title) + '</h3><p>' + safe(item.course_title || item.course_id) + ' · Instructor: ' + safe(item.instructor_name || 'Academy instructor') + '</p><p>' + dateLabel(item.starts_at) + (item.ends_at ? ' · Ends ' + dateLabel(item.ends_at) : '') + '</p><span class="ta-class-status">' + safe(item.status) + '</span></div><div>' + action + '</div></article>';
    }).join('');
  }
  async function refreshCourseControls() {
    var api = bridge();
    if (!api || !api.isAuthenticated || !api.isAuthenticated()) return;
    try {
      var result = await api.classroom('catalog-controls');
      var controls = {};
      (result.courses || []).forEach(function (course) { controls[course.course_id] = course; });
      global.academyCourseControls = controls;
      global.academyEnrollmentOpen = result.enrollmentOpen !== false;
      document.querySelectorAll('[data-course-id]').forEach(function (card) {
        var course = controls[card.getAttribute('data-course-id')];
        if (!course || course.is_published === false) {
          card.remove();
          return;
        }
        card.dataset.enrollmentOpen = course.enrollment_open && result.enrollmentOpen ? 'true' : 'false';
      });
    } catch (error) {
      status(error.message || 'Could not verify course availability.', true);
    }
  }
  async function refresh() {
    var api = bridge();
    if (!api || !api.isAuthenticated || !api.isAuthenticated()) {
      status('Sign in to TIKORA to see your personal timetable and join instructor-led classes.');
      renderSessions([]);
      return;
    }
    status('Loading your timetable…');
    await refreshCourseControls();
    try {
      var result = await api.classroom('list');
      global.academyIsAdmin = result.isAdmin === true;
      renderAdminClassControls(result);
      renderSessions(result.sessions || []);
      status((result.sessions || []).length ? (global.academyIsAdmin ? 'Administrator access verified. All Academy classes are available to you.' : 'Your Academy timetable is up to date.') : (global.academyIsAdmin ? 'Administrator access verified. No classes have been scheduled yet.' : 'Your timetable is ready. New classes will appear here when scheduled.'));
    } catch (error) {
      status(error.message || 'The classroom service is temporarily unavailable.', true);
      renderSessions([]);
    }
  }
  function localDateTimeValue(date) {
    var offset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offset).toISOString().slice(0, 16);
  }
  function renderAdminClassControls(result) {
    var panel = el('academyAdminClassPanel');
    if (!panel) return;
    panel.hidden = result.isAdmin !== true;
    if (!result.isAdmin) return;
    var select = el('academyAdminCourse');
    if (select) {
      var courses = Array.isArray(result.adminCourses) ? result.adminCourses : [];
      select.innerHTML = '<option value="">Choose a published course</option>' + courses.map(function (course) {
        return '<option value="' + safe(course.course_id) + '">' + safe(course.title) + '</option>';
      }).join('');
      if (!courses.length) select.innerHTML = '<option value="">No published courses available</option>';
    }
    var starts = el('academyAdminStartsAt'), ends = el('academyAdminEndsAt');
    if (starts && !starts.value) starts.value = localDateTimeValue(new Date(Date.now() + 60000));
    if (ends && !ends.value) ends.value = localDateTimeValue(new Date(Date.now() + 3660000));
  }
  async function createAdminClass(event) {
    event.preventDefault();
    var button = el('academyAdminCreateClassButton');
    var feedback = el('academyAdminClassFeedback');
    var course = el('academyAdminCourse'), title = el('academyAdminClassTitle');
    var description = el('academyAdminClassDescription'), starts = el('academyAdminStartsAt'), ends = el('academyAdminEndsAt');
    if (!course || !course.value || !title || !starts || !ends || !starts.value || !ends.value) {
      if (feedback) feedback.textContent = 'Complete the course, title, start and end fields.';
      return;
    }
    if (button) button.disabled = true;
    if (feedback) feedback.textContent = 'Creating your live classroom…';
    try {
      var result = await bridge().classroom('admin-create-session', {
        courseId: course.value, title: title.value.trim(),
        description: description ? description.value.trim() : '',
        startsAt: new Date(starts.value).toISOString(),
        endsAt: new Date(ends.value).toISOString()
      });
      if (feedback) feedback.textContent = 'Class scheduled. It is now available in the administrator timetable.';
      if (title) title.value = '';
      if (description) description.value = '';
      await refresh();
    } catch (error) {
      if (feedback) feedback.textContent = error.message || 'Could not schedule the live class.';
      status(error.message || 'Could not schedule the live class.', true);
    } finally {
      if (button) button.disabled = false;
    }
  }
  var raisedHands = new Set();
  var screenShareEnabled = false;
  function renderParticipants() {
    var node = el('academyParticipants');
    if (!node || !currentRoom) return;
    var people = [currentRoom.localParticipant].concat(Array.from(currentRoom.remoteParticipants.values()));
    node.innerHTML = '';
    people.forEach(function (person) {
      var row = document.createElement('div');
      row.className = 'ta-class-participant';
      var dot = document.createElement('i'); dot.className = 'ta-class-participant-dot';
      var label = document.createElement('span');
      label.textContent = (person.identity === currentRoom.localParticipant.identity ? 'You' : (person.name || person.identity)) + (raisedHands.has(person.identity) ? ' · Hand raised' : '');
      row.appendChild(dot); row.appendChild(label); node.appendChild(row);
    });
  }
  function appendChat(name, message) {
    var list = el('academyClassChatMessages');
    if (!list) return;
    var row = document.createElement('div'); row.className = 'ta-class-chat-message';
    var strong = document.createElement('strong'); strong.textContent = name + ':';
    var span = document.createElement('span'); span.textContent = message;
    row.appendChild(strong); row.appendChild(span); list.appendChild(row); list.scrollTop = list.scrollHeight;
  }
  async function publishClassData(payload) {
    if (!currentRoom) throw new Error('Join a live class before using classroom tools.');
    var bytes = new TextEncoder().encode(JSON.stringify(payload));
    await currentRoom.localParticipant.publishData(bytes, { reliable: true, topic: 'academy-classroom' });
  }
  async function sendClassChat() {
    var input = el('academyClassChatInput');
    var message = input && input.value.trim();
    if (!message) return;
    try {
      await publishClassData({ type: 'chat', message: message.slice(0, 500) });
      appendChat('You', message);
      input.value = '';
    } catch (error) { status(error.message || 'Could not send classroom message.', true); }
  }
  async function toggleHandRaise() {
    if (!currentRoom) return;
    var identity = currentRoom.localParticipant.identity;
    var raised = !raisedHands.has(identity);
    if (raised) raisedHands.add(identity); else raisedHands.delete(identity);
    try {
      await publishClassData({ type: 'hand_raise', raised: raised });
      renderParticipants();
      var button = el('academyHandRaise'); if (button) button.textContent = raised ? 'Lower hand' : 'Raise hand';
    } catch (error) { if (raised) raisedHands.delete(identity); status(error.message, true); }
  }
  async function toggleScreenShare() {
    if (!currentRoom) return;
    try {
      screenShareEnabled = !screenShareEnabled;
      await currentRoom.localParticipant.setScreenShareEnabled(screenShareEnabled);
      var button = el('academyScreenShare'); if (button) button.textContent = screenShareEnabled ? 'Stop sharing' : 'Share screen';
    } catch (error) {
      screenShareEnabled = false;
      status(error.message || 'Screen sharing is unavailable on this device.', true);
    }
  }
  function attachTrack(track, participant, isLocal) {
    var grid = el('academyClassVideoGrid');
    if (!grid) return;
    var tile = document.createElement('div');
    tile.className = 'ta-class-video-tile';
    tile.dataset.identity = participant.identity;
    var media = track.attach();
    if (track.kind === 'video') {
      media.autoplay = true; media.playsInline = true;
      tile.appendChild(media);
    } else {
      media.autoplay = true; media.style.display = 'none';
      tile.appendChild(media);
    }
    var label = document.createElement('span');
    label.textContent = (isLocal ? 'You' : participant.name || participant.identity) + (track.kind === 'audio' ? ' · audio' : '');
    tile.appendChild(label);
    grid.appendChild(tile);
  }
  async function join(sessionId) {
    var api = bridge(), LK = global.LivekitClient || global.LiveKitClient;
    if (!api || !api.isAuthenticated()) { status('Sign in to TIKORA before joining a live class.', true); return; }
    if (!LK || !LK.Room || !LK.createLocalTracks) { status('The live classroom media library could not load. Refresh the page and try again.', true); return; }
    var stage = el('academyClassStagePanel');
    if (stage) stage.hidden = false;
    var stageStatus = el('academyClassStageStatus');
    if (stageStatus) stageStatus.textContent = 'Checking your enrolment and requesting a secure classroom token…';
    try {
      var credentials = await api.classroom('join', { sessionId: sessionId });
      currentSessionId = sessionId;
      currentRoom = new LK.Room({ adaptiveStream: true, dynacast: true });
      var grid = el('academyClassVideoGrid');
      if (grid) grid.innerHTML = '';
      currentRoom.on(LK.RoomEvent.TrackSubscribed, function (track, publication, participant) { attachTrack(track, participant, false); });
      currentRoom.on(LK.RoomEvent.ParticipantConnected, renderParticipants);
      currentRoom.on(LK.RoomEvent.ParticipantDisconnected, function (participant) {
        raisedHands.delete(participant.identity);
        renderParticipants();
      });
      currentRoom.on(LK.RoomEvent.DataReceived, function (payload, participant) {
        try {
          var message = JSON.parse(new TextDecoder().decode(payload));
          if (message.type === 'chat' && typeof message.message === 'string') appendChat(participant.name || participant.identity, message.message.slice(0, 500));
          if (message.type === 'hand_raise') {
            if (message.raised) raisedHands.add(participant.identity); else raisedHands.delete(participant.identity);
            renderParticipants();
          }
        } catch (_) {}
      });
      currentRoom.on(LK.RoomEvent.TrackUnsubscribed, function (track) { track.detach().forEach(function (node) { node.remove(); }); });
      currentRoom.on(LK.RoomEvent.ParticipantDisconnected, function (participant) {
        var tile = grid && grid.querySelector('[data-identity="' + CSS.escape(participant.identity) + '"]');
        if (tile) tile.remove();
      });
      await currentRoom.connect(credentials.url, credentials.token);
      renderParticipants();
      var chatList = el('academyClassChatMessages'); if (chatList) chatList.innerHTML = '';
      raisedHands.clear(); screenShareEnabled = false;
      localTracks = await LK.createLocalTracks({ audio: true, video: true });
      for (var i = 0; i < localTracks.length; i++) {
        await currentRoom.localParticipant.publishTrack(localTracks[i]);
        attachTrack(localTracks[i], currentRoom.localParticipant, true);
      }
      if (stageStatus) stageStatus.textContent = 'Connected securely. Your microphone and camera are on; use the controls to manage them.';
      if (el('academyClassStageTitle')) el('academyClassStageTitle').textContent = credentials.title || 'Live classroom';
      status('You are connected to your live class.');
    } catch (error) {
      if (currentRoom) { try { await currentRoom.disconnect(); } catch (_) {} }
      currentRoom = null; currentSessionId = null;
      if (stage) stage.hidden = true;
      status(error.message || 'Could not join this class.', true);
    }
  }
  async function leave() {
    var id = currentSessionId;
    localTracks.forEach(function (track) { try { track.stop(); track.detach().forEach(function (node) { node.remove(); }); } catch (_) {} });
    localTracks = [];
    if (currentRoom) { try { await currentRoom.disconnect(); } catch (_) {} }
    currentRoom = null; currentSessionId = null; raisedHands.clear(); screenShareEnabled = false;
    var participants = el('academyParticipants'); if (participants) participants.innerHTML = '';
    var stage = el('academyClassStagePanel'); if (stage) stage.hidden = true;
    if (id && bridge()) { try { await bridge().classroom('leave', { sessionId: id }); } catch (_) {} }
    status('You left the classroom.');
    await refresh();
  }
  function setMedia(kind, enabled) {
    if (!currentRoom) return;
    if (kind === 'microphone') {
      microphoneEnabled = enabled;
      currentRoom.localParticipant.setMicrophoneEnabled(enabled).catch(function () { microphoneEnabled = !enabled; });
      var button = el('academyMicToggle'); if (button) button.textContent = enabled ? 'Mute microphone' : 'Unmute microphone';
    } else {
      cameraEnabled = enabled;
      currentRoom.localParticipant.setCameraEnabled(enabled).catch(function () { cameraEnabled = !enabled; });
      var camera = el('academyCameraToggle'); if (camera) camera.textContent = enabled ? 'Turn camera off' : 'Turn camera on';
    }
  }
  document.addEventListener('click', function (event) {
    var button = event.target.closest('[data-class-action]');
    if (!button) return;
    var action = button.getAttribute('data-class-action');
    button.disabled = true;
    if (action === 'join') join(button.getAttribute('data-session')).finally(function () { button.disabled = false; });
    if (action === 'enroll') {
      bridge().classroom('enroll', { courseId: button.getAttribute('data-course') })
        .then(function () { status('You are enrolled. Refreshing your timetable…'); return refresh(); })
        .catch(function (error) { status(error.message, true); })
        .finally(function () { button.disabled = false; });
    }
  });
  document.addEventListener('DOMContentLoaded', function () {
    if (el('academyAdminCreateClassForm')) el('academyAdminCreateClassForm').addEventListener('submit', createAdminClass);
    if (el('academyMicToggle')) el('academyMicToggle').addEventListener('click', function () { setMedia('microphone', !microphoneEnabled); });
    if (el('academyCameraToggle')) el('academyCameraToggle').addEventListener('click', function () { setMedia('camera', !cameraEnabled); });
    if (el('academyLeaveClass')) el('academyLeaveClass').addEventListener('click', leave);
    if (el('academyScreenShare')) el('academyScreenShare').addEventListener('click', toggleScreenShare);
    if (el('academyHandRaise')) el('academyHandRaise').addEventListener('click', toggleHandRaise);
    if (el('academyClassChatSend')) el('academyClassChatSend').addEventListener('click', sendClassChat);
    if (el('academyClassChatInput')) el('academyClassChatInput').addEventListener('keydown', function (event) { if (event.key === 'Enter') sendClassChat(); });
    var api = bridge();
    if (api && api.on) api.on(function (event) { if (event.type === 'session') { if (typeof global.updateAuthUI === 'function') global.updateAuthUI(); refreshCourseControls(); refresh(); } if (event.type === 'logout') { if (typeof global.updateAuthUI === 'function') global.updateAuthUI(); if (currentRoom) leave(); refresh(); } });
    if (api && api.isAuthenticated && api.isAuthenticated()) refreshCourseControls();
  });
  global.refreshAcademyClasses = refresh;
  global.refreshAcademyCourseControls = refreshCourseControls;
  global.leaveAcademyClass = leave;
})(window);
