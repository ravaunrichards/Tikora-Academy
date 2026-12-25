/* Tikora Academy premium 3D icon system — aligned with Tikora's black/gold dimensional icon language. */
(function (global) {
  'use strict';
  var paths = {
    academy: '<path d="m4 15 16-9 16 9-16 9z" fill="var(--ta-gold)"/><path d="m9 18 11 6 11-6v9l-11 6-11-6z" fill="var(--ta-front)"/><path d="M34 17v12" stroke="#f7d987" stroke-width="2.5" stroke-linecap="round"/><circle cx="34" cy="32" r="2.5" fill="var(--ta-gold)"/><path d="m9 15 11-6 11 6-11 6z" fill="#fff0b5" opacity=".55"/>',
    settings: '<path d="m17 4 6 0 1.2 4.2 3 1.7 4.1-1.2 3 5.2-3 3 .1 3.5 3 3-3 5.2-4.1-1.2-3 1.7L23 34h-6l-1.2-4.2-3-1.7-4.1 1.2-3-5.2 3-3-.1-3.5-3-3 3-5.2 4.1 1.2 3-1.7z" fill="var(--ta-front)"/><circle cx="20" cy="20" r="6" fill="#101010" stroke="var(--ta-gold)" stroke-width="2.5"/>',
    privacy: '<path d="m20 4 14 7v10c0 8-5.7 13-14 15C11.7 34 6 29 6 21V11z" fill="var(--ta-front)"/><path d="m20 9 9 4.5v7c0 5-3.4 8.2-9 10.2-5.6-2-9-5.2-9-10.2v-7z" fill="#111"/><path d="M14 20c3-4 9-4 12 0-3 4-9 4-12 0Z" fill="var(--ta-gold)"/><circle cx="20" cy="20" r="2.4" fill="#fff"/>',
    classroom: '<rect x="4" y="7" width="32" height="25" rx="5" fill="var(--ta-front)"/><path d="M7 10h26v4H7z" fill="var(--ta-gold)"/><rect x="9" y="17" width="22" height="11" rx="2" fill="#111"/><path d="M12 21h16M12 24h10" stroke="#f7d987" stroke-width="1.8" stroke-linecap="round"/><circle cx="31" cy="8" r="4" fill="var(--ta-gold)"/>',
    calendar: '<rect x="6" y="8" width="28" height="27" rx="4" fill="var(--ta-front)"/><path d="M6 14h28v5H6z" fill="var(--ta-gold)"/><path d="M13 5v7m14-7v7" stroke="#fff" stroke-width="3" stroke-linecap="round"/><g fill="#fff0c5"><rect x="11" y="22" width="4" height="4" rx="1"/><rect x="18" y="22" width="4" height="4" rx="1"/><rect x="25" y="22" width="4" height="4" rx="1"/><rect x="11" y="29" width="4" height="3" rx="1"/></g>',
    book: '<path d="M5 8c6-2 11-1 15 3v23c-4-4-9-5-15-3z" fill="var(--ta-front)"/><path d="M35 8c-6-2-11-1-15 3v23c4-4 9-5 15-3z" fill="var(--ta-gold)"/><path d="M9 13c3-.6 6 0 8 1.5M9 18c3-.6 6 0 8 1.5M31 13c-3-.6-6 0-8 1.5M31 18c-3-.6-6 0-8 1.5" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>',
    live: '<rect x="4" y="8" width="28" height="24" rx="6" fill="var(--ta-front)"/><path d="m32 15 6-4v18l-6-4z" fill="var(--ta-gold)"/><path d="m14 14 11 6-11 6z" fill="#fff"/><circle cx="31" cy="8" r="4" fill="#e34d59"/>',
    admin: '<path d="m20 4 14 7v10c0 8-5.7 13-14 15C11.7 34 6 29 6 21V11z" fill="var(--ta-front)"/><path d="m20 9 9 4.5v7c0 5-3.4 8.2-9 10.2-5.6-2-9-5.2-9-10.2v-7z" fill="#111"/><path d="m20 13 2 4 4.5.7-3.2 3.1.8 4.5-4.1-2.2-4.1 2.2.8-4.5-3.2-3.1 4.5-.7z" fill="var(--ta-gold)"/>',
    book: '<path d="M5 8c6-2 11-1 15 3v23c-4-4-9-5-15-3z" fill="var(--ta-front)"/><path d="M35 8c-6-2-11-1-15 3v23c4-4 9-5 15-3z" fill="var(--ta-gold)"/><path d="M9 14h7m-7 5h7m7-5h7m-7 5h7" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>',
    resources: '<path d="M6 9h28v22H6z" fill="var(--ta-front)"/><path d="M10 5h20v7H10z" fill="var(--ta-gold)"/><path d="M12 17h16M12 22h12M12 27h9" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
    map: '<path d="m5 10 10-5 10 5 10-5v25l-10 5-10-5-10 5z" fill="var(--ta-front)"/><path d="m15 5 10 5v25l-10-5z" fill="var(--ta-gold)"/><path d="M20 13c-4 0-6 3-6 6 0 4 6 11 6 11s6-7 6-11c0-3-2-6-6-6z" fill="#fff0b5"/><circle cx="20" cy="19" r="2" fill="#171717"/>',
    messages: '<path d="M5 8c0-3 2-5 5-5h20c3 0 5 2 5 5v16c0 3-2 5-5 5H17l-9 7v-8c-2-1-3-3-3-5z" fill="var(--ta-front)"/><circle cx="14" cy="17" r="2" fill="#fff"/><circle cx="20" cy="17" r="2" fill="var(--ta-gold)"/><circle cx="26" cy="17" r="2" fill="#fff"/>',
    progress: '<path d="M6 33V20h7v13zm11 0V12h7v21zm11 0V5h7v28z" fill="var(--ta-front)"/><path d="m7 16 9-7 8 3 10-8" fill="none" stroke="var(--ta-gold)" stroke-width="3" stroke-linecap="round"/>',
    certificate: '<path d="M9 5h22v25H9z" fill="var(--ta-front)"/><path d="M13 9h14v3H13zm0 6h14v2H13zm0 5h9v2h-9z" fill="#fff"/><circle cx="26" cy="29" r="7" fill="var(--ta-gold)"/><path d="m23 34-1 5 4-2 4 2-1-5" fill="#d18c2e"/>',
    career: '<path d="M5 13h30v22H5z" fill="var(--ta-front)"/><path d="M14 13V8h12v5" fill="none" stroke="var(--ta-gold)" stroke-width="3"/><path d="M5 20h30v5H5z" fill="var(--ta-gold)"/><path d="M18 21h4v7h-4z" fill="#fff"/>',
    wishlist: '<path d="M20 35S4 25 4 14C4 6 14 3 20 12 26 3 36 6 36 14c0 11-16 21-16 21z" fill="var(--ta-front)"/><path d="M12 13c2-3 5-3 7-1" fill="none" stroke="var(--ta-gold)" stroke-width="2.5" stroke-linecap="round"/>',
    profile: '<circle cx="20" cy="13" r="7" fill="var(--ta-gold)"/><path d="M6 35c1-9 5-13 14-13s13 4 14 13z" fill="var(--ta-front)"/>',
    institution: '<path d="m3 15 17-10 17 10-17 10z" fill="var(--ta-gold)"/><path d="M8 19v12l12 6 12-6V19l-12 7z" fill="var(--ta-front)"/><path d="M13 21v8m7-5v8m7-11v8" stroke="#fff" stroke-width="2"/>',
    close: '<path d="m11 11 18 18M29 11 11 29" stroke="var(--ta-gold)" stroke-width="4" stroke-linecap="round"/>'
  };
  function markup(name, size, label) {
    var id = 'ta3d-' + Math.random().toString(36).slice(2, 9);
    var title = label ? '<title>' + String(label).replace(/[<>]/g, '') + '</title>' : '';
    return '<svg class="ta-3d-icon" width="' + (size || 26) + '" height="' + (size || 26) + '" viewBox="0 0 40 40" role="' + (label ? 'img' : 'presentation') + '" aria-hidden="' + (label ? 'false' : 'true') + '" focusable="false">' + title +
      '<defs><linearGradient id="' + id + '-front" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#656565"/><stop offset=".25" stop-color="#222"/><stop offset=".7" stop-color="#080808"/><stop offset="1"/></linearGradient>' +
      '<linearGradient id="' + id + '-gold" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fffbe8"/><stop offset=".3" stop-color="#f4cf70"/><stop offset=".7" stop-color="#b77a1d"/><stop offset="1" stop-color="#fff0b4"/></linearGradient>' +
      '<filter id="' + id + '-shadow" x="-40%" y="-40%" width="180%" height="190%"><feGaussianBlur in="SourceAlpha" stdDeviation="1.5"/><feOffset dy="2"/><feComponentTransfer><feFuncA type="linear" slope=".4"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>' +
      '<ellipse cx="20" cy="37" rx="12" ry="2" fill="#030713" opacity=".35"/><g filter="url(#' + id + '-shadow)" style="--ta-front:url(#' + id + '-front);--ta-gold:url(#' + id + '-gold)">' + (paths[name] || paths.academy) + '</g></svg>';
  }
  function enhance(root) {
    (root || document).querySelectorAll('[data-ta-icon]').forEach(function (node) {
      if (node.__taIconReady) return;
      node.innerHTML = markup(node.getAttribute('data-ta-icon'), Number(node.getAttribute('data-ta-icon-size')) || 26);
      node.__taIconReady = true;
    });
  }
  global.TikoraAcademyIcons = Object.freeze({ markup: markup, names: Object.keys(paths), enhance: enhance });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { enhance(document); });
  else enhance(document);

})(window);
