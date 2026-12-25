/* TIKORA Academy UI preferences — shared by standalone and embedded deployments.
 * Preferences are device-local and namespaced by the active TIKORA identity.
 * This module never changes authentication or course permissions. */
(function (W, D) {
  'use strict';
  if (W.TikoraAcademyUI) return;

  function identityKey() {
    try {
      var bridge = W.TikoraAcademyBridge;
      var user = bridge && bridge.getUser ? bridge.getUser() : null;
      return user && user.id ? String(user.id) : 'device';
    } catch (_) { return 'device'; }
  }
  function key(name) { return 'ta_ui_' + identityKey() + '_' + name; }
  function read(name, fallback) {
    try { var v = localStorage.getItem(key(name)); return v == null ? fallback : JSON.parse(v); }
    catch (_) { return fallback; }
  }
  function write(name, value) { try { localStorage.setItem(key(name), JSON.stringify(value)); } catch (_) {} }

  var TOOLS = [
    { id: 'handbook', label: 'Handbook', selectors: ['#chcn-hb-launch'] },
    { id: 'display', label: 'Display Settings', selectors: ['#tikoraViewButton', '#chcnVCBtn'] },
    { id: 'commander', label: 'AI Commander', selectors: ['#cc-fab', '#cc-panel'] }
  ];
  var FLOATERS = [
    { id: 'handbook', label: 'Handbook', selectors: ['#chcn-hb-launch'] },
    { id: 'display', label: 'Display Settings', selectors: ['#tikoraViewButton', '#chcnVCBtn'] },
    { id: 'commander', label: 'AI Commander', selectors: ['#cc-fab'] },
    { id: 'voice', label: 'Voice dock', selectors: ['.chcn-dock', '#chcnDockPanel'] },
    { id: 'orientation', label: 'Screen rotation', selectors: ['#chcnOrientFab', '.chcn-orient-fab'] },
    { id: 'assistant-mic', label: 'Assistant microphone', selectors: ['#assistantMicBtn'] }
  ];

  function injectCss() {
    if (D.getElementById('ta-ui-preferences-css')) return;
    var s = D.createElement('style');
    s.id = 'ta-ui-preferences-css';
    s.textContent = [
      '#ta-ui-manager{position:fixed;right:14px;bottom:14px;z-index:120000;font:13px system-ui,sans-serif}',
      '#ta-ui-open{width:46px;height:46px;border:1px solid #b98a32;border-radius:50%;background:#171923;color:#fff;font-size:19px;box-shadow:0 5px 18px #0004;cursor:pointer}',
      '#ta-ui-panel{display:none;position:absolute;right:0;bottom:56px;width:min(340px,calc(100vw - 28px));max-height:min(72vh,620px);overflow:auto;padding:16px;border:1px solid #d5b56b;border-radius:16px;background:#fff;color:#171923;box-shadow:0 18px 55px #0005}',
      '#ta-ui-panel.open{display:block}#ta-ui-panel h2{font-size:17px;margin:0 0 12px}',
      '#ta-ui-panel h3{font-size:13px;margin:16px 0 8px}#ta-ui-panel .ta-ui-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:9px 0;border-bottom:1px solid #e8e8ec}',
      '#chcn-hb-launch[hidden],#tikoraViewButton[hidden],#chcnVCBtn[hidden],#cc-fab[hidden],#cc-panel[hidden]{display:none!important}',
      '#ta-ui-panel label{font-weight:650}#ta-ui-panel button{border:1px solid #d1d5db;border-radius:8px;padding:6px 9px;background:#f8fafc;color:#171923;cursor:pointer}',
      '#ta-ui-panel .ta-ui-lock[aria-pressed=true]{background:#171923;color:#fff;border-color:#171923}',
      '.ta-ui-locked{touch-action:auto!important}#ta-ui-manager button:focus-visible{outline:3px solid #e2bd69;outline-offset:2px}',
      '@media(prefers-reduced-motion:reduce){#ta-ui-panel,#ta-ui-open{transition:none!important;animation:none!important}}'
    ].join('');
    D.head.appendChild(s);
  }
  function allNodes(selectors) {
    var out = [];
    selectors.forEach(function (sel) {
      try { Array.prototype.forEach.call(D.querySelectorAll(sel), function (n) { if (out.indexOf(n) < 0) out.push(n); }); } catch (_) {}
    });
    return out;
  }
  function toolEnabled(id) { return read('tool_' + id, true) !== false; }
  function applyTools() {
    TOOLS.forEach(function (tool) {
      allNodes(tool.selectors).forEach(function (node) {
        node.hidden = !toolEnabled(tool.id);
        node.setAttribute('aria-hidden', node.hidden ? 'true' : 'false');
      });
    });
  }
  function floaterLocked(id) { return read('lock_' + id, false) === true; }
  function positionKey(id) { return 'position_' + id; }
  function clamp(node, x, y) {
    var r = node.getBoundingClientRect(), pad = 6;
    return {
      x: Math.max(pad, Math.min(x, W.innerWidth - r.width - pad)),
      y: Math.max(pad, Math.min(y, W.innerHeight - r.height - pad))
    };
  }
  function applyPosition(node, id) {
    var p = read(positionKey(id), null);
    if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) return;
    var c = clamp(node, p.x, p.y);
    node.style.position = 'fixed'; node.style.left = c.x + 'px'; node.style.top = c.y + 'px';
    node.style.right = 'auto'; node.style.bottom = 'auto';
  }
  function makeMovable(node, id) {
    if (node.__taUiMovable) return;
    node.__taUiMovable = true;
    applyPosition(node, id);
    if (node.__chcnDrag || node.__taExistingDrag) { node.classList.add('ta-ui-movable'); return; }
    node.addEventListener('pointerdown', function (event) {
      if (floaterLocked(id) || event.button !== 0 || event.target.closest('input,select,textarea,a,[data-no-drag]')) return;
      var startX = event.clientX, startY = event.clientY, rect = node.getBoundingClientRect();
      var originX = rect.left, originY = rect.top, moved = false;
      function move(e) {
        var dx = e.clientX - startX, dy = e.clientY - startY;
        if (!moved && Math.abs(dx) + Math.abs(dy) > 7) moved = true;
        if (!moved) return;
        var p = clamp(node, originX + dx, originY + dy);
        node.style.position = 'fixed'; node.style.left = p.x + 'px'; node.style.top = p.y + 'px';
        node.style.right = 'auto'; node.style.bottom = 'auto';
      }
      function up() {
        D.removeEventListener('pointermove', move, true);
        D.removeEventListener('pointerup', up, true);
        if (moved) {
          var r = node.getBoundingClientRect();
          write(positionKey(id), { x: r.left, y: r.top });
          node.dataset.taMoved = 'true';
        }
      }
      D.addEventListener('pointermove', move, true);
      D.addEventListener('pointerup', up, true);
    }, true);
    node.classList.add('ta-ui-movable');
  }
  function refreshFloaters() {
    FLOATERS.forEach(function (item) {
      allNodes(item.selectors).forEach(function (node) {
        makeMovable(node, item.id);
        node.classList.toggle('ta-ui-locked', floaterLocked(item.id));
        node.dataset.taFloatId = item.id;
        applyPosition(node, item.id);
      });
    });
  }
  function renderPanel(panel) {
    var html = '<h2>Academy display &amp; floating controls</h2><p>Choose which tools are visible. Drag floating controls to reposition them, then lock them in place.</p><h3>Show or hide tools</h3>';
    TOOLS.forEach(function (tool) {
      html += '<div class="ta-ui-row"><label for="ta-tool-' + tool.id + '">' + tool.label + '</label><input type="checkbox" id="ta-tool-' + tool.id + '" data-tool="' + tool.id + '"' + (toolEnabled(tool.id) ? ' checked' : '') + '></div>';
    });
    html += '<h3>Move and lock floating controls</h3>';
    FLOATERS.forEach(function (item) {
      html += '<div class="ta-ui-row"><label>' + item.label + '</label><button type="button" class="ta-ui-lock" data-lock="' + item.id + '" aria-pressed="' + (floaterLocked(item.id) ? 'true' : 'false') + '">' + (floaterLocked(item.id) ? 'Unlock' : 'Lock') + '</button><button type="button" data-reset="' + item.id + '">Reset position</button></div>';
    });
    html += '<div class="ta-ui-row"><span>Settings are saved on this device for your signed-in account.</span><button type="button" id="ta-ui-close">Close</button></div>';
    panel.innerHTML = html;
    panel.querySelectorAll('[data-tool]').forEach(function (input) {
      input.addEventListener('change', function () { write('tool_' + input.dataset.tool, input.checked); applyTools(); });
    });
    panel.querySelectorAll('[data-lock]').forEach(function (button) {
      button.addEventListener('click', function () {
        var id = button.dataset.lock, next = !floaterLocked(id);
        write('lock_' + id, next); button.setAttribute('aria-pressed', String(next)); button.textContent = next ? 'Unlock' : 'Lock';
        refreshFloaters();
      });
    });
    panel.querySelectorAll('[data-reset]').forEach(function (button) {
      button.addEventListener('click', function () {
        var id = button.dataset.reset; try { localStorage.removeItem(key(positionKey(id))); } catch (_) {}
        FLOATERS.filter(function (f) { return f.id === id; }).forEach(function (f) {
          allNodes(f.selectors).forEach(function (node) { node.style.left=''; node.style.top=''; node.style.right=''; node.style.bottom=''; });
        });
      });
    });
    panel.querySelector('#ta-ui-close').addEventListener('click', function () { panel.classList.remove('open'); });
  }
  function init() {
    injectCss();
    var root = D.createElement('div'); root.id = 'ta-ui-manager';
    var open = D.createElement('button'); open.id = 'ta-ui-open'; open.type = 'button'; open.textContent = '⚙';
    open.title = 'Academy display and floating controls'; open.setAttribute('aria-label', open.title);
    var panel = D.createElement('section'); panel.id = 'ta-ui-panel'; panel.setAttribute('aria-label', 'Academy display and floating controls');
    root.appendChild(panel); root.appendChild(open); D.body.appendChild(root);
    renderPanel(panel);
    open.addEventListener('click', function () { renderPanel(panel); panel.classList.toggle('open'); });
    applyTools(); refreshFloaters();
    ['pointerdown','mousedown','touchstart'].forEach(function (type) {
      D.addEventListener(type, function (event) {
        var target = event.target && event.target.closest ? event.target.closest('[data-ta-float-id]') : null;
        if (target && floaterLocked(target.dataset.taFloatId)) {
          event.preventDefault(); event.stopPropagation();
          if (event.stopImmediatePropagation) event.stopImmediatePropagation();
        }
      }, true);
    });
    var observer = new MutationObserver(function () { applyTools(); refreshFloaters(); });
    observer.observe(D.body, { childList: true, subtree: true });
    W.addEventListener('resize', function () { refreshFloaters(); });
    if (W.TikoraAcademyBridge && W.TikoraAcademyBridge.on) {
      W.TikoraAcademyBridge.on(function () { applyTools(); refreshFloaters(); });
    }
  }
  var API = {
    refresh: function () { applyTools(); refreshFloaters(); },
    setVisible: function (id, visible) {
      if (!TOOLS.some(function (tool) { return tool.id === id; })) return false;
      write('tool_' + id, !!visible); applyTools(); return true;
    },
    setLocked: function (id, locked) {
      if (!FLOATERS.some(function (item) { return item.id === id; })) return false;
      write('lock_' + id, !!locked); refreshFloaters(); return true;
    }
  };
  W.TikoraAcademyUI = API;
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init, { once: true }); else init();
})(window);
