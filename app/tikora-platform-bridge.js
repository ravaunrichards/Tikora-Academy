/* TIKORA Academy host bridge. Public provider keys only; access tokens stay in memory. */
(function (global) {
  'use strict';
  var config = global.TIKORA_ACADEMY_CONFIG || {};
  var session = null;
  var listeners = new Set();
  var origin = config.platformOrigin || '';
  var apiBase = String(config.apiBaseUrl || '').replace(/\/$/, '');

  function notify(type, detail) {
    listeners.forEach(function (fn) {
      try { fn({ type: type, detail: detail || null }); } catch (_) {}
    });
  }
  function clearSession() {
    session = null;
    notify('logout');
  }
  function userFrom(authUser) {
    if (!authUser) return null;
    var metadata = authUser.user_metadata || {};
    return {
      id: authUser.id || '',
      email: authUser.email || '',
      name: String(metadata.display_name || metadata.full_name || metadata.name || authUser.email || 'Tikora learner').slice(0, 100)
    };
  }
  function onMessage(event) {
    if (!origin || event.origin !== origin || event.source !== global.parent) return;
    var data = event.data || {};
    if (data.type === 'TIKORA_ACADEMY_SESSION' && data.protocolVersion === 1 &&
        typeof data.accessToken === 'string' && data.accessToken &&
        Number.isFinite(Number(data.expiresAt)) && Number(data.expiresAt) > Date.now()) {
      session = {
        accessToken: data.accessToken,
        expiresAt: Number(data.expiresAt),
        user: data.user && typeof data.user === 'object' ? {
          id: String(data.user.id || '').slice(0, 80),
          email: String(data.user.email || '').slice(0, 254),
          name: String(data.user.name || data.user.displayName || 'Tikora learner').slice(0, 100),
          username: String(data.user.username || '').slice(0, 40),
          avatarUrl: String(data.user.avatarUrl || '').slice(0, 2048),
          coverUrl: String(data.user.coverUrl || '').slice(0, 2048),
          bio: String(data.user.bio || '').slice(0, 500),
          profileRevision: String(data.user.profileRevision || '').slice(0, 512)
        } : null,
        supabaseUrl: data.supabaseUrl || config.supabaseUrl || '',
        supabaseAnonKey: data.supabaseAnonKey || config.supabasePublishableKey || ''
      };
      notify('session', { user: session.user, expiresAt: session.expiresAt, source: 'host' });
      global.parent.postMessage({ type: 'TIKORA_ACADEMY_PROFILE_SYNC_ACK', protocolVersion: 1, userId: session.user && session.user.id, profileRevision: session.user && session.user.profileRevision }, origin);
    } else if (data.type === 'TIKORA_ACADEMY_LOGOUT') {
      clearSession();
    }
  }
  global.addEventListener('message', onMessage);

  async function invokeFunction(functionName, action, payload) {
    if (!api.isAuthenticated()) throw new Error('A current TIKORA account is required for Academy services.');
    if (!session.supabaseUrl || !session.supabaseAnonKey) {
      throw new Error('The shared TIKORA Supabase provider is not configured in this session.');
    }
    var response = await fetch(session.supabaseUrl.replace(/\/$/, '') + '/functions/v1/' + functionName, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + session.accessToken,
        apikey: session.supabaseAnonKey
      },
      body: JSON.stringify(Object.assign({ action: action }, payload || {})),
      cache: 'no-store'
    });
    var result = await response.json().catch(function () { return {}; });
    if (!response.ok) throw new Error(result.error || 'Academy request failed (' + response.status + ').');
    return result;
  }

  var api = {
    ready: function () {
      if (!origin || global.parent === global) return false;
      try {
        var parsed = new URL(origin);
        if (parsed.protocol !== 'https:' && parsed.hostname !== 'localhost') return false;
      } catch (_) { return false; }
      global.parent.postMessage({
        type: 'TIKORA_ACADEMY_READY',
        protocolVersion: 1,
        featureKey: 'academy'
      }, origin);
      return true;
    },
    on: function (fn) {
      if (typeof fn !== 'function') return function () {};
      listeners.add(fn);
      return function () { listeners.delete(fn); };
    },
    isAuthenticated: function () { return !!session && session.expiresAt > Date.now(); },
    isEmbedded: function () { return global.parent !== global; },
    getUser: function () { return api.isAuthenticated() ? session.user : null; },
    clearSession: clearSession,
    setStandaloneSession: function (authSession) {
      if (api.isEmbedded()) return;
      if (!authSession || !authSession.access_token) {
        clearSession();
        return;
      }
      var expiresAt = Number(authSession.expires_at || 0) * 1000;
      if (!expiresAt) expiresAt = Date.now() + Number(authSession.expires_in || 3600) * 1000;
      session = {
        accessToken: authSession.access_token,
        expiresAt: expiresAt,
        user: userFrom(authSession.user),
        supabaseUrl: config.supabaseUrl || '',
        supabaseAnonKey: config.supabasePublishableKey || ''
      };
      notify('session', { user: session.user, expiresAt: expiresAt, source: 'standalone-auth' });
    },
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
    classroom: function (action, payload) { return invokeFunction('academy-classroom', action, payload); },
    learning: function (action, payload) { return invokeFunction('academy-learning', action, payload); }
  };

  global.TikoraAcademyBridge = api;
  if (global.parent !== global) api.ready();
})(window);
