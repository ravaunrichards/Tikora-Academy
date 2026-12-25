/* Tikora Academy — free creator learning resources.
 * No paid orders, checkout, receipt upload, banking details, donations or
 * payment processing are implemented in this module.
 */
(function (global) {
  'use strict';
  var CONTACT_EMAIL = 'CreatorHubCreatorNetwork@Gmail.Com';
  var RESOURCES = [
    { title: 'Account safety and privacy', detail: 'Protect your account, manage privacy settings, and recognize suspicious messages.', url: 'https://www.tiktok.com/safety/' },
    { title: 'Creator learning portal', detail: 'Explore official learning materials for creating, publishing, and managing content.', url: 'https://www.tiktok.com/creators/creator-portal/' },
    { title: 'Content planning', detail: 'Build a consistent publishing plan, define your audience, and strengthen your creative work.', url: 'https://www.tiktok.com/creators/creator-portal/en-us/' },
    { title: 'Community and responsible publishing', detail: 'Review platform rules and publish content that respects your audience and community.', url: 'https://www.tiktok.com/community-guidelines/' }
  ];
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
    });
  }
  function renderCreatorResources() {
    var host = document.getElementById('page-tiktok');
    if (!host || host.dataset.tikoraResources === '1') return;
    host.dataset.tikoraResources = '1';
    var cards = RESOURCES.map(function (item) {
      return '<article class="course-card"><div class="card-body"><h3>' + esc(item.title) +
        '</h3><p>' + esc(item.detail) + '</p><div class="course-footer"><a class="btn btn-primary btn-sm" href="' +
        esc(item.url) + '" target="_blank" rel="noopener noreferrer">Open resource</a></div></div></article>';
    }).join('');
    host.innerHTML = '<section class="page-header"><h1>Creator Learning Resources</h1><p>Free learning links for responsible content creation and account safety.</p></section>' +
      '<section class="courses"><div class="container"><div class="courses-grid">' + cards + '</div>' +
      '<p class="course-scope-note">These links open official TikTok resources. Tikora Academy does not sell followers, engagement, account access, or paid promotion through this page.</p>' +
      '<p>For Academy enquiries, contact <a href="mailto:' + CONTACT_EMAIL + '">' + CONTACT_EMAIL + '</a>.</p></div></section>';
  }
  global.renderCreatorResources = renderCreatorResources;
  function bindNavigation() {
    var original = global.navigate;
    if (typeof original !== 'function' || original.__tikoraCreatorResources) return;
    var wrapped = function (page) { original.apply(this, arguments); if (page === 'tiktok') renderCreatorResources(); };
    wrapped.__tikoraCreatorResources = true;
    global.navigate = wrapped;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { bindNavigation(); renderCreatorResources(); }, { once: true });
  else { bindNavigation(); renderCreatorResources(); }
})(window);
