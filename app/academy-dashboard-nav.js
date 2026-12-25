/* Tikora Academy navigation organization.
 * This module only reorganizes Academy-owned navigation and the Academy account dashboard.
 * It does not modify the host TIKORA navigation or any shared service configuration.
 */
(function (global) {
  'use strict';
  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn, { once: true });
    else fn();
  }
  function makeGroup(label, links) {
    var group = document.createElement('div');
    group.className = 'ta-nav-group';
    var trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'ta-nav-group-trigger';
    trigger.setAttribute('aria-expanded', 'false');
    trigger.innerHTML = '<span>' + label + '</span><span class="ta-nav-chevron" aria-hidden="true">▾</span>';
    var menu = document.createElement('div');
    menu.className = 'ta-nav-group-menu';
    menu.hidden = true;
    links.forEach(function (link) { if (link) menu.appendChild(link); });
    trigger.addEventListener('click', function () {
      var open = trigger.getAttribute('aria-expanded') === 'true';
      document.querySelectorAll('.ta-nav-group-trigger[aria-expanded="true"]').forEach(function (other) {
        other.setAttribute('aria-expanded', 'false');
        var sibling = other.nextElementSibling;
        if (sibling) sibling.hidden = true;
      });
      trigger.setAttribute('aria-expanded', String(!open));
      menu.hidden = open;
    });
    group.appendChild(trigger);
    group.appendChild(menu);
    return group;
  }
  function organizeTopNavigation() {
    var nav = document.querySelector('.navbar nav');
    if (!nav || nav.dataset.taOrganized === 'true') return;
    var byPage = {};
    nav.querySelectorAll('.nav-link[data-page]').forEach(function (link) {
      byPage[link.getAttribute('data-page')] = link;
    });
    var groups = [
      { label: 'Learning', pages: ['courses', 'classrooms'] },
      { label: 'Resources & Tools', pages: ['tiktok', 'map'] },
      { label: 'Academy Information', pages: ['about', 'contact'] }
    ];
    groups.forEach(function (definition) {
      var links = definition.pages.map(function (page) { return byPage[page]; }).filter(Boolean);
      if (links.length) nav.insertBefore(makeGroup(definition.label, links), nav.querySelector('.ta-settings-entry') || null);
    });
    nav.dataset.taOrganized = 'true';
    nav.querySelectorAll('.ta-nav-group-menu .nav-link').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.querySelectorAll('.ta-nav-group-menu').forEach(function (menu) { menu.hidden = true; });
        nav.querySelectorAll('.ta-nav-group-trigger').forEach(function (button) { button.setAttribute('aria-expanded', 'false'); });
        nav.classList.remove('open');
      });
    });
  }
  function accountLink(panel, label, icon) {
    var link = document.createElement('button');
    link.type = 'button';
    link.className = 'account-sidebar-link';
    link.innerHTML = '<span class="link-icon" aria-hidden="true">' + icon + '</span><span>' + label + '</span>';
    link.addEventListener('click', function () {
      if (typeof global.switchAccountTab === 'function') global.switchAccountTab(panel, link);
    });
    return link;
  }
  function organizeAccountDashboard() {
    var sidebar = document.querySelector('#page-account .account-sidebar');
    if (!sidebar || sidebar.dataset.taOrganized === 'true') return;
    var header = sidebar.querySelector('.account-sidebar-header');
    var panels = {
      profile: sidebar.querySelector('[onclick*="panel-profile"]'),
      chat: sidebar.querySelector('[onclick*="panel-chat"]'),
      enrolled: sidebar.querySelector('[onclick*="panel-enrolled"]'),
      progress: sidebar.querySelector('[onclick*="panel-progress"]'),
      certificates: sidebar.querySelector('[onclick*="panel-certificates"]'),
      career: sidebar.querySelector('[onclick*="panel-career"]'),
      wishlist: sidebar.querySelector('[onclick*="panel-wishlist"]')
    };
    sidebar.querySelectorAll('.account-sidebar-category, .account-sidebar-link').forEach(function (node) { node.remove(); });
    var groups = [
      { title: 'My Account', icon: '👤', open: true, links: [panels.profile, panels.chat] },
      { title: 'Learning Centre', icon: '📚', open: true, links: [panels.enrolled, panels.progress, panels.certificates] },
      { title: 'Career & Saved Items', icon: '🗂️', open: false, links: [panels.career, panels.wishlist] },
      { title: 'Security & Preferences', icon: '⚙️', open: false, links: [accountLink('panel-settings', 'Account Settings', '🔒')] }
    ];
    groups.forEach(function (definition) {
      var section = document.createElement('details');
      section.className = 'ta-account-nav-group';
      section.open = definition.open;
      var summary = document.createElement('summary');
      summary.innerHTML = '<span class="ta-account-nav-icon" aria-hidden="true">' + definition.icon + '</span><span>' + definition.title + '</span><span class="ta-account-nav-chevron" aria-hidden="true">▾</span>';
      section.appendChild(summary);
      var content = document.createElement('div');
      content.className = 'ta-account-nav-items';
      definition.links.filter(Boolean).forEach(function (link) {
        link.classList.add('ta-account-nav-item');
        content.appendChild(link);
      });
      section.appendChild(content);
      sidebar.appendChild(section);
    });
    sidebar.dataset.taOrganized = 'true';
  }
  ready(function () {
    organizeTopNavigation();
    organizeAccountDashboard();
  });
})(window);
