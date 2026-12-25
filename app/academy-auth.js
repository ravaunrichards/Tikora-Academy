/* Shared TIKORA Auth for standalone Academy. Embedded Academy inherits the host session. */
(async function bootTikoraAcademyAuth() {
  const config = window.TIKORA_ACADEMY_CONFIG || {};
  const bridge = window.TikoraAcademyBridge;

  function notify(message, isError) {
    if (typeof window.showToast === 'function') window.showToast(message, Boolean(isError));
    else console[isError ? 'error' : 'info'](message);
  }

  if (!bridge) {
    notify('The TIKORA identity bridge could not load. Refresh Academy.', true);
    return;
  }
  if (!bridge.isEmbedded()) {
    document.documentElement.classList.add('ta-platform-required');
    document.body.innerHTML = '<main style="max-width:680px;margin:12vh auto;padding:32px 24px;font:16px/1.6 system-ui;text-align:center"><h1>Tikora Academy is part of TIKORA</h1><p>Academy is available inside your TIKORA account. Open TIKORA and choose Academy from the main menu. Separate Academy sign-in and standalone access are disabled.</p><a href="https://tikora-main.onrender.com/" style="display:inline-block;padding:12px 20px;border-radius:12px;background:#635bff;color:white;text-decoration:none;font-weight:700">Open TIKORA</a></main>';
    return;
  }
  if (bridge.isEmbedded()) {
  window.getUser = function () {
    if (!bridge.isAuthenticated()) return null;
    const user = bridge.getUser() || {};
    return { id: user.id || '', name: user.name || user.email || 'Tikora learner', email: user.email || '', source: 'tikora' };
  };
  document.documentElement.classList.add('ta-embedded');
  const originalOpenModal = window.openModal;
  window.openModal = function (id) {
    if (id === 'loginModal' || id === 'signupModal' || id === 'forgotModal') {
      notify('Sign-in is managed by your TIKORA account. Academy uses your existing session.', false);
      return;
    }
    if (typeof originalOpenModal === 'function') return originalOpenModal.apply(this, arguments);
  };
  const hostSignInOnly = function (event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    notify('Sign in to your TIKORA account first. Academy uses that same account.', true);
  };
  window.handleSignIn = hostSignInOnly;
  window.handleSignUp = hostSignInOnly;
  window.handleForgotPassword = hostSignInOnly;
  window.handleChangePassword = function () {
    notify('Manage your password in TIKORA Settings & Privacy.', true);
    window.open(config.platformOrigin, '_blank', 'noopener');
  };
  window.handleSignOut = function () {
    notify('Sign out from your TIKORA account to end this Academy session.', true);
  };
  bridge.on(function (event) {
    if (typeof window.updateAuthUI === 'function') window.updateAuthUI();
    window.dispatchEvent(new CustomEvent(event.type === 'logout' ? 'academy:logout' : 'academy:session'));
  });
  return;
}
  if (!config.supabaseUrl || !config.supabasePublishableKey) {
    notify('Shared TIKORA sign-in is not configured for this Academy deployment.', true);
    return;
  }

  try {
    const module = await import('https://esm.sh/@supabase/supabase-js@2.120.1');
    const client = module.createClient(config.supabaseUrl, config.supabasePublishableKey, {
      auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true }
    });
    window.TIKORA_ACADEMY_AUTH = client;

    client.auth.onAuthStateChange((_event, session) => {
      bridge.setStandaloneSession(session);
      if (typeof window.updateAuthUI === 'function') window.updateAuthUI();
      window.dispatchEvent(new CustomEvent(session ? 'academy:session' : 'academy:logout'));
    });

    const restored = await client.auth.getSession();
    if (restored.error) notify('Could not restore your TIKORA sign-in: ' + restored.error.message, true);
    bridge.setStandaloneSession(restored.data?.session || null);
    if (typeof window.updateAuthUI === 'function') window.updateAuthUI();

    window.getUser = function () {
      if (!bridge.isAuthenticated()) return null;
      const identity = bridge.getUser() || {};
      return {
        id: identity.id || '',
        name: identity.name || identity.email || 'Tikora learner',
        email: identity.email || '',
        source: 'tikora'
      };
    };

    window.setUser = function (profile) {
      const identity = bridge.getUser();
      if (identity?.id && profile) {
        const safe = Object.assign({}, profile, {
          id: identity.id, name: identity.name, email: identity.email, source: 'tikora'
        });
        delete safe.password;
        delete safe.createdAt;
        try { localStorage.setItem('chcn_tikora_profile_' + identity.id, JSON.stringify(safe)); } catch (_) {}
      }
      if (typeof window.updateAuthUI === 'function') window.updateAuthUI();
    };

    window.handleSignIn = async function (event) {
      event.preventDefault();
      const fields = event.currentTarget.querySelectorAll('input');
      const email = String(fields[0]?.value || '').trim().toLowerCase();
      const password = String(fields[1]?.value || '');
      if (!email || !password) return notify('Enter your email and password.', true);
      const { error } = await client.auth.signInWithPassword({ email, password });
      if (error) return notify(error.message, true);
      if (typeof window.closeModal === 'function') window.closeModal('loginModal');
      notify('You are signed in to Tikora Academy.');
    };

    window.handleSignUp = async function (event) {
      event.preventDefault();
      const fields = event.currentTarget.querySelectorAll('input');
      const name = String(fields[0]?.value || '').trim();
      const email = String(fields[1]?.value || '').trim().toLowerCase();
      const password = String(fields[2]?.value || '');
      if (!name || !email || password.length < 8) {
        return notify('Enter your name, email and a password of at least 8 characters.', true);
      }
      const { data, error } = await client.auth.signUp({
        email,
        password,
        options: { data: { display_name: name, full_name: name } }
      });
      if (error) return notify(error.message, true);
      const success = event.currentTarget.querySelector('.success-msg');
      if (success) {
        success.textContent = data.session
          ? 'Your shared TIKORA account is ready.'
          : 'Check your email to confirm your shared TIKORA account before signing in.';
        success.classList.add('show');
      }
      if (data.session) {
        if (typeof window.closeModal === 'function') window.closeModal('signupModal');
        notify('Your TIKORA account is ready. Welcome to Academy.');
      } else {
        notify('Confirmation email sent. Confirm your account, then sign in.');
      }
    };

    window.handleSignOut = async function () {
      const { error } = await client.auth.signOut();
      if (error) return notify(error.message, true);
      localStorage.removeItem('chcn_user');
      if (typeof window.navigate === 'function') window.navigate('index');
      notify('You have signed out of Tikora Academy.');
    };

    window.handleForgotPassword = async function (event) {
      event.preventDefault();
      const email = String(event.currentTarget.querySelector('input[type="email"]')?.value || '').trim().toLowerCase();
      if (!email) return notify('Enter your account email address.', true);
      const { error } = await client.auth.resetPasswordForEmail(email);
      if (error) return notify(error.message, true);
      const message = event.currentTarget.querySelector('.success-msg');
      if (message) {
        message.textContent = 'If an account exists for that address, a password reset email has been sent.';
        message.classList.add('show');
      }
      notify('Password reset instructions have been sent.');
    };

    window.handleChangePassword = async function () {
      const password = String(document.getElementById('newPass')?.value || '');
      const confirm = String(document.getElementById('confirmPass')?.value || '');
      if (password.length < 8 || password !== confirm) {
        return notify('Enter matching passwords with at least 8 characters.', true);
      }
      const { error } = await client.auth.updateUser({ password });
      if (error) return notify(error.message, true);
      const currentField = document.getElementById('currentPass'); if (currentField) currentField.value = '';
      const newField = document.getElementById('newPass'); if (newField) newField.value = '';
      const confirmField = document.getElementById('confirmPass'); if (confirmField) confirmField.value = '';
      notify('Your TIKORA password has been updated.');
    };

    window.handleDeleteAccount = function () {
      notify('Academy uses your shared TIKORA account. Manage account deletion from TIKORA Settings & Privacy.', true);
      window.open(config.platformOrigin, '_blank', 'noopener');
    };
  } catch (error) {
    notify(error?.message || 'Shared TIKORA sign-in could not be loaded.', true);
  }
})();
