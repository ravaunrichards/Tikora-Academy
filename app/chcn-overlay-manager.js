/* =============================================================================
 * Tikora Academy — Non-Blocking Overlay Manager  (chcn-overlay-manager.js)
 * -----------------------------------------------------------------------------
 * FINAL MASTER BUILD module. Purely ADDITIVE — never removes/disables features.
 * Loaded LAST so its layer rules win the cascade.
 *
 * SAFETY-HARDENED build:
 *   • All DOM reads/writes are DEBOUNCED and run OUTSIDE the MutationObserver
 *     via requestAnimationFrame, with a re-entrancy guard + observer
 *     disconnect-during-write, so there is NO feedback loop / main-thread hang.
 *   • It never disables pointer-events on real content; the only elements it
 *     ever hides are a short, explicit allow-list of optional floating buttons.
 * ========================================================================== */
(function (global) {
  'use strict';
  if (global.__chcnOverlayMgr) return;
  global.__chcnOverlayMgr = true;

  var doc = global.document;
  var LS = { floating: 'chcn_floating_enabled', focus: 'chcn_focus_mode' };
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  /* ---- 1. Central layer scale (single source of truth) ------------------- */
  function injectLayerCSS() {
    if (doc.getElementById('chcnLayerCSS')) return;
    var s = doc.createElement('style');
    s.id = 'chcnLayerCSS';
    s.textContent = [
      ':root{',
      '  --chcn-z-optfloat:4000; --chcn-z-modal:9000; --chcn-z-toast:9800; --chcn-z-system:10000;}',
      '.modal-overlay{z-index:var(--chcn-z-modal)!important;}',
      '.voice-hub{z-index:var(--chcn-z-modal)!important;}',
      '.chcn-settings-overlay{z-index:var(--chcn-z-modal)!important;}',
      '.gc-modal{z-index:var(--chcn-z-modal)!important;}',
      '.ch-ed-modal{z-index:var(--chcn-z-modal)!important;}',
      '.toast{z-index:var(--chcn-z-toast)!important;}',
      '.chcn-optfloat{z-index:var(--chcn-z-optfloat)!important;transition:opacity .18s ease;}',
      '.chcn-optfloat.chcn-hidden{opacity:0!important;pointer-events:none!important;visibility:hidden!important;}',
      'body.chcn-focus *{animation-duration:.001s!important;}'
    ].join('\n');
    (doc.head || doc.documentElement).appendChild(s);
  }

  /* ---- 2. Optional floating controls — INDIVIDUAL, per-tool toggles ------ */
  /* Each tool can be switched on/off on its own. The master switch below is
   * an overall on/off that applies to all of them at once. */
  var FLOAT_ITEMS = [
    { id: 'display', label: 'Display button (Aa)',     sel: ['#chcnVCBtn'] },
    { id: 'voice',   label: 'Voice & read-aloud dock', sel: ['.chcn-dock', '#chcnDockPanel', '#chcnMicBtn', '#chcnReadBtn'] },
    { id: 'orient',  label: 'Screen rotation button',  sel: ['#chcnOrientFab', '.chcn-orient-fab'] },
    { id: 'assist',  label: 'Assistant microphone',    sel: ['#assistantMicBtn'] }
  ];
  var LS_ITEM = 'chcn_float_item_';
  function itemEnabled(id) { return lsGet(LS_ITEM + id, '0') !== '0'; }
  function setItemEnabled(id, on) { lsSet(LS_ITEM + id, on ? '1' : '0'); scheduleApply(); }

  function optionalNodes() {
    var list = [];
    FLOAT_ITEMS.forEach(function (it) {
      it.sel.forEach(function (sel) {
        var n; try { n = doc.querySelectorAll(sel); } catch (e) { return; }
        for (var i = 0; i < n.length; i++) { n[i].classList.add('chcn-optfloat'); if (!n[i].__chcnDrag) makeDraggable(n[i], 'chcn_pos_' + it.id); list.push({ node: n[i], item: it.id }); }
      });
    });
    return list;
  }

  /* ---- 3. Lightweight context detection → body[data-chcn-mode] ----------- */
  function shown(el) { return !!(el && (el.offsetWidth || el.offsetHeight || el.getClientRects().length)); }
  function anyShown(sel) {
    var n; try { n = doc.querySelectorAll(sel); } catch (e) { return false; }
    for (var i = 0; i < n.length; i++) if (shown(n[i])) return true;
    return false;
  }
  function detectMode() {
    var vids = doc.getElementsByTagName('video'), i;
    for (i = 0; i < vids.length; i++) if (vids[i].srcObject && shown(vids[i])) return 'camera';
    if (anyShown('#gcpCanvas') || anyShown('.gcp-stage')) return 'game';
    if (anyShown('.quiz-viewer') || anyShown('.quiz-body')) return 'quiz';
    if (anyShown('.lesson-viewer')) return 'lesson';
    for (i = 0; i < vids.length; i++) if (shown(vids[i]) && !vids[i].paused) return 'video';
    var pay = doc.getElementById('page-payment');
    if (pay && shown(pay)) return 'payment';
    var ae = doc.activeElement;
    if (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) return 'form';
    return 'browse';
  }
  var RESTRICTIVE = { game: 1, quiz: 1, exam: 1, payment: 1, camera: 1, video: 1 };

  /* ---- 4. State ---------------------------------------------------------- */
  var floatingEnabled = lsGet(LS.floating, '1') !== '0';
  var focusMode = lsGet(LS.focus, '0') === '1';
  var tempShow = false;
  var currentMode = 'browse';

  function shouldHide() {
    if (!floatingEnabled) return true;
    if (focusMode && !tempShow) return true;
    if (RESTRICTIVE[currentMode] && !tempShow) return true;
    return false;
  }

  /* ---- 5. Apply (debounced, guarded, observer-safe) ---------------------- */
  var mo = null, writing = false, scheduled = false;
  function scheduleApply() {
    if (scheduled) return; scheduled = true;
    global.requestAnimationFrame(function () { scheduled = false; apply(); });
  }
  function apply() {
    if (writing) return;
    writing = true;
    try {
      if (mo) mo.disconnect();              // never observe our own writes
      var m = detectMode();
      if (m !== currentMode) { currentMode = m; if (doc.body) doc.body.setAttribute('data-chcn-mode', m); }
      var hide = shouldHide();
      var nodes = optionalNodes();
      for (var i = 0; i < nodes.length; i++) {
        var itemHide = hide || !itemEnabled(nodes[i].item);
        nodes[i].node.classList.toggle('chcn-hidden', itemHide);
      }
      if (doc.body) doc.body.classList.toggle('chcn-focus', focusMode);
    } catch (e) { /* never break the page */ }
    finally {
      if (mo && doc.body) mo.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class', 'hidden'] });
      writing = false;
    }
  }

  /* ---- 6. Auto-hide after inactivity ------------------------------------- */
  var idleTimer = null;
  function armIdle() {
    if (idleTimer) clearTimeout(idleTimer);
    idleTimer = setTimeout(function () { if (tempShow) { tempShow = false; scheduleApply(); } }, 7000);
  }

  /* ---- 7. Public API ----------------------------------------------------- */
  var API = {
    getMode: function () { return currentMode; },
    setFloatingEnabled: function (on) { floatingEnabled = !!on; lsSet(LS.floating, floatingEnabled ? '1' : '0'); if (API._renderFloatToggle) API._renderFloatToggle(); scheduleApply(); },
    isFloatingEnabled: function () { return floatingEnabled; },
    setFocus: function (on) { focusMode = !!on; lsSet(LS.focus, focusMode ? '1' : '0'); tempShow = false; scheduleApply(); },
    isFocus: function () { return focusMode; },
    showControlsTemporarily: function () { tempShow = true; scheduleApply(); armIdle(); },
    getFloatItems: function () { return FLOAT_ITEMS.map(function (it) { return { id: it.id, label: it.label, enabled: itemEnabled(it.id) }; }); },
    setFloatItemEnabled: function (id, on) { if (!FLOAT_ITEMS.some(function (it) { return it.id === id; })) return false; setItemEnabled(id, !!on); return true; },
    isFloatItemEnabled: function (id) { return FLOAT_ITEMS.some(function (it) { return it.id === id; }) && itemEnabled(id); },
    refresh: scheduleApply
  };
  global.CHCN = global.CHCN || {};
  global.CHCN.Overlay = API;

  /* ---- 8. Boot ----------------------------------------------------------- */
  function boot() {
    if (!doc.body) { setTimeout(boot, 50); return; }
    injectLayerCSS();
    mo = new MutationObserver(function () { if (!writing) scheduleApply(); });
    scheduleApply(); // first pass also connects the observer in apply()'s finally
    ['focusin', 'focusout', 'fullscreenchange', 'webkitfullscreenchange'].forEach(function (ev) {
      doc.addEventListener(ev, scheduleApply, true);
    });
    ['click', 'touchstart', 'keydown', 'pointerdown'].forEach(function (ev) {
      doc.addEventListener(ev, armIdle, { passive: true, capture: true });
    });
    // Floating tools are managed from the single Academy Settings centre.
    // No permanent floating hub is injected into the learning experience.
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot); else boot();

  /* ---- 9. Draggable helper for enabled optional controls only -------- */
  /* ---- 11. Generic press-and-drag helper (touch + mouse/pointer) --------- */
  /* Lets the user grab any floating element and move it in ANY direction,
   * anywhere, at any time. Position is saved and always clamped inside the
   * viewport so the element can never go off-screen or hide behind an edge.
   * A real tap (no meaningful movement) still fires the element's click. */
  function makeDraggable(el, key) {
    if (!el || el.__chcnDrag) return;
    el.__chcnDrag = true;
    el.style.touchAction = 'none';
    var sx = 0, sy = 0, ox = 0, oy = 0, moved = false, active = false;
    function clamp(x, y) {
      var r = el.getBoundingClientRect(), m = 4;
      var maxX = global.innerWidth - r.width - m, maxY = global.innerHeight - r.height - m;
      return [Math.max(m, Math.min(x, Math.max(m, maxX))), Math.max(m, Math.min(y, Math.max(m, maxY)))];
    }
    function place(x, y) {
      var c = clamp(x, y);
      el.style.left = c[0] + 'px'; el.style.top = c[1] + 'px';
      el.style.right = 'auto'; el.style.bottom = 'auto';
    }
    try { var p = JSON.parse(lsGet(key, '') || 'null'); if (p && typeof p.x === 'number') { requestAnimationFrame(function () { place(p.x, p.y); }); } } catch (e) {}
    function pt(e) { return e.touches && e.touches[0] ? e.touches[0] : e; }
    function move(e) {
      if (!active) return;
      var q = pt(e), dx = q.clientX - sx, dy = q.clientY - sy;
      if (!moved && Math.abs(dx) + Math.abs(dy) > 6) moved = true;
      if (moved) { if (e.cancelable) e.preventDefault(); place(ox + dx, oy + dy); }
    }
    function up() {
      if (!active) return;
      active = false; el.classList.remove('dragging');
      doc.removeEventListener('pointermove', move, true); doc.removeEventListener('pointerup', up, true);
      doc.removeEventListener('touchmove', move, true); doc.removeEventListener('touchend', up, true);
      doc.removeEventListener('mousemove', move, true); doc.removeEventListener('mouseup', up, true);
      if (moved) {
        var r = el.getBoundingClientRect();
        lsSet(key, JSON.stringify({ x: r.left, y: r.top }));
        el.__suppressClick = true;
        setTimeout(function () { el.__suppressClick = false; }, 350);
      }
    }
    function down(e) {
      active = true; moved = false;
      var q = pt(e); sx = q.clientX; sy = q.clientY;
      var r = el.getBoundingClientRect(); ox = r.left; oy = r.top;
      el.classList.add('dragging');
      doc.addEventListener('pointermove', move, true); doc.addEventListener('pointerup', up, true);
      doc.addEventListener('touchmove', move, { capture: true, passive: false }); doc.addEventListener('touchend', up, true);
      doc.addEventListener('mousemove', move, true); doc.addEventListener('mouseup', up, true);
    }
    if ('onpointerdown' in el) el.addEventListener('pointerdown', down, true);
    else { el.addEventListener('touchstart', down, { capture: true, passive: true }); el.addEventListener('mousedown', down, true); }
    // re-clamp on rotation / resize so it never ends up off-screen
    global.addEventListener('resize', function () {
      var r = el.getBoundingClientRect(); place(r.left, r.top);
    });
  }
})(window);
