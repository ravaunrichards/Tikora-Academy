/* Keep Academy account navigation in the page flow; never render a sidebar. */
(function (global) {
  'use strict';
  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn, { once: true });
    else fn();
  }
  function convertAccountNavigation() {
    var shell = document.querySelector('#page-account .account-navigation-shell');
    if (!shell || shell.dataset.taToolbarReady === 'true') return;
    var header = shell.querySelector('.account-sidebar-header');
    var links = Array.prototype.slice.call(shell.querySelectorAll('.account-sidebar-link'));
    var profile = document.createElement('div');
    profile.className = 'ta-account-profile-summary';
    if (header) profile.appendChild(header);
    var toolbar = document.createElement('nav');
    toolbar.className = 'ta-account-tab-strip';
    toolbar.setAttribute('aria-label', 'Account sections');
    toolbar.setAttribute('role', 'tablist');
    links.forEach(function (link) {
      link.classList.add('ta-account-tab');
      link.setAttribute('role', 'tab');
      link.setAttribute('tabindex', '0');
      toolbar.appendChild(link);
    });
    shell.replaceChildren(profile, toolbar);
    shell.dataset.taToolbarReady = 'true';
  }
  ready(convertAccountNavigation);
})(window);
