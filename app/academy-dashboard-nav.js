/* Organize the existing Tikora Academy account sidebar in place.
 * No second sidebar, no duplicate navigation, and no changes to TIKORA host navigation.
 */
(function (global) {
  'use strict';
  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn, { once: true });
    else fn();
  }
  function makeGroup(title, icon, open, links) {
    var section = document.createElement('details');
    section.className = 'ta-account-nav-group';
    section.open = !!open;
    var summary = document.createElement('summary');
    summary.innerHTML = '<span class="ta-account-nav-icon" aria-hidden="true">' + icon + '</span><span>' + title + '</span><span class="ta-account-nav-chevron" aria-hidden="true">▾</span>';
    section.appendChild(summary);
    var content = document.createElement('div');
    content.className = 'ta-account-nav-items';
    links.filter(Boolean).forEach(function (link) {
      link.classList.add('ta-account-nav-item');
      content.appendChild(link);
    });
    section.appendChild(content);
    return section;
  }
  function makeSettingsLink() {
    var link = document.createElement('button');
    link.type = 'button';
    link.className = 'account-sidebar-link ta-account-nav-item';
    link.innerHTML = '<span class="link-icon" aria-hidden="true">🔒</span><span>Account Settings</span>';
    link.addEventListener('click', function () {
      if (typeof global.switchAccountTab === 'function') global.switchAccountTab('panel-settings', link);
    });
    return link;
  }
  function organizeExistingAccountSidebar() {
    var sidebar = document.querySelector('#page-account .account-sidebar');
    if (!sidebar || sidebar.dataset.taOrganized === 'true') return;

    var header = sidebar.querySelector('.account-sidebar-header');
    var findLink = function (panel) {
      return Array.prototype.find.call(sidebar.querySelectorAll('.account-sidebar-link[onclick]'), function (node) {
        return (node.getAttribute('onclick') || '').indexOf(panel) !== -1;
      }) || null;
    };
    var profile = findLink('panel-profile');
    var messages = findLink('panel-chat');
    var enrolled = findLink('panel-enrolled');
    var progress = findLink('panel-progress');
    var certificates = findLink('panel-certificates');
    var career = findLink('panel-career');
    var wishlist = findLink('panel-wishlist');

    // Keep the existing sidebar element and its existing navigation link nodes.
    // Only move those nodes into collapsible groups; do not inject another sidebar.
    Array.prototype.slice.call(sidebar.children).forEach(function (child) {
      if (child !== header) child.remove();
    });

    if (header) sidebar.appendChild(header);
    sidebar.appendChild(makeGroup('My Account', '👤', true, [profile, messages]));
    sidebar.appendChild(makeGroup('Learning Centre', '📚', true, [enrolled, progress, certificates]));
    sidebar.appendChild(makeGroup('Career & Saved Items', '🗂️', false, [career, wishlist]));
    sidebar.appendChild(makeGroup('Security & Preferences', '⚙️', false, [makeSettingsLink()]));
    sidebar.dataset.taOrganized = 'true';
    sidebar.setAttribute('aria-label', 'Tikora Academy account navigation');
  }
  ready(organizeExistingAccountSidebar);
})(window);
