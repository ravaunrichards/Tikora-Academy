/* TIKORA Academy host bridge. Public endpoints only; session tokens stay in memory. */
(function (global) {
  'use strict';
  var config = global.TIKORA_ACADEMY_CONFIG || {};
  var session = null;
  var listeners = new Set();
  var origin = config.platformOrigin || '';
  var apiBase = String(config.apiBaseUrl || '').replace(/\/$/, '');
  function notify(type, detail) { listeners.forEach(function (fn) { try { fn({ type: type, detail: detail || null }); } catch (_) {} }); }
  function onMessage(event) {
    if (!origin || event.origin !== origin || event.source !== global.parent) return;
    var data = event.data || {};
    if (data.type === 'TIKORA_ACADEMY_SESSION' && data.protocolVersion === 1 &&
        typeof data.accessToken === 'string' && data.accessToken &&
        Number.isFinite(Number(data.expiresAt)) && Number(data.expiresAt) > Date.now()) {
      session = { accessToken: data.accessToken, expiresAt: Number(data.expiresAt), user: data.user || null, supabaseUrl: data.supabaseUrl || '', supabaseAnonKey: data.supabaseAnonKey || '' };
      notify('session', { user: session.user, expiresAt: session.expiresAt });
    } else if (data.type === 'TIKORA_ACADEMY_LOGOUT') {
      session = null; notify('logout');
    }
  }
  global.addEventListener('message', onMessage);
  var api = {
    ready: function () {
      if (!origin || global.parent === global) return false;
      try { var u = new URL(origin); if (u.protocol !== 'https:' && u.hostname !== 'localhost') return false; } catch (_) { return false; }
      global.parent.postMessage({ type: 'TIKORA_ACADEMY_READY', protocolVersion: 1, featureKey: 'academy' }, origin);
      return true;
    },
    on: function (fn) { if (typeof fn !== 'function') return function () {}; listeners.add(fn); return function () { listeners.delete(fn); }; },
    isAuthenticated: function () { return !!session && session.expiresAt > Date.now(); },
    isEmbedded: function () { return global.parent !== global; },
    getUser: function () { return api.isAuthenticated() ? session.user : null; },
    clearSession: function () { session = null; notify('logout'); },
    request: async function (path, options) {
      if (!apiBase || !/^\/[a-zA-Z0-9/_-]*$/.test(path)) throw new Error('Invalid Academy API configuration or path');
      if (!api.isAuthenticated()) throw new Error('A current TIKORA Academy session is required');
      var response = await fetch(apiBase + '/api/academy/v1' + path, Object.assign({}, options || {}, {
        headers: Object.assign({ Accept: 'application/json', Authorization: 'Bearer ' + session.accessToken }, (options && options.headers) || {})
      }));
      if (!response.ok) throw new Error('Academy API request failed (' + response.status + ')');
      return response.status === 204 ? null : response.json();
    },
    catalog: function () { return api.request('/catalog'); },
    course: function (id) { return api.request('/courses/' + encodeURIComponent(id)); },
    classroom: async function (action, payload) {
      if (!api.isAuthenticated()) throw new Error('Sign in to TIKORA to use Academy classrooms.');
      if (!session.supabaseUrl || !session.supabaseAnonKey) throw new Error('The shared TIKORA classroom provider is not configured in this session.');
      var response = await fetch(session.supabaseUrl.replace(/\/$/, '') + '/functions/v1/academy-classroom', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + session.accessToken, apikey: session.supabaseAnonKey },
        body: JSON.stringify(Object.assign({ action: action }, payload || {}))
      });
      var result = await response.json().catch(function () { return {}; });
      if (!response.ok) throw new Error(result.error || 'Academy classroom request failed (' + response.status + ').');
      return result;
    }
  };
  global.TikoraAcademyBridge = api;
  if (global.parent !== global) api.ready();
})(window);
