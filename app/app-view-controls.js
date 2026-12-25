/* Tikora Academy — accessible display controls.
 * Uses the browser's native scrolling and device-native scrollbars.
 * Only font-family and page zoom controls are provided here.
 */
(function (global) {
  'use strict';
  if (global.__tikoraViewControls) return;
  global.__tikoraViewControls = true;

  function service() { return global.GlobalSettingsService || (global.CHCN && global.CHCN.Settings) || null; }
  function get(key, fallback) { var s = service(); return s && s.get ? s.get(key, fallback) : fallback; }
  function set(key, value) { var s = service(); if (s && s.set) s.set(key, value); }

  var FONTS = {
    system: { label: 'System default', stack: "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif" },
    sans: { label: 'Clean sans-serif', stack: "'Helvetica Neue',Helvetica,Arial,sans-serif" },
    serif: { label: 'Readable serif', stack: "Georgia,'Times New Roman',Times,serif" },
    rounded: { label: 'Rounded', stack: "'Segoe UI',Verdana,Geneva,sans-serif" },
    mono: { label: 'Monospace', stack: "'Courier New',Courier,monospace" },
    dyslexic: { label: 'Easy-read', stack: "'Comic Sans MS','Trebuchet MS',Verdana,sans-serif" }
  };

  function applyFont() {
    var key = get('fontFamily', 'system'), font = FONTS[key] || FONTS.system;
    document.documentElement.style.setProperty('--academy-font-family', font.stack);
    document.body.style.fontFamily = font.stack;
  }
  function applyZoom() {
    var zoom = Number(get('appZoom', 1));
    if (!Number.isFinite(zoom)) zoom = 1;
    zoom = Math.max(0.7, Math.min(1.6, zoom));
    document.body.style.zoom = String(zoom);
  }
  function injectStyles() {
    if (document.getElementById('tikoraViewControlsCss')) return;
    var style = document.createElement('style');
    style.id = 'tikoraViewControlsCss';
    style.textContent = '#tikoraViewButton{position:fixed;left:14px;bottom:14px;z-index:99990;width:48px;height:48px;border:0;border-radius:50%;background:#0ea5e9;color:#fff;font-size:20px;font-weight:800;box-shadow:0 4px 14px rgba(0,0,0,.3);cursor:pointer}#tikoraViewPanel{position:fixed;left:14px;bottom:72px;z-index:99991;width:290px;max-width:calc(100vw - 28px);background:#fff;color:#0f172a;border-radius:14px;box-shadow:0 10px 40px rgba(0,0,0,.35);padding:16px;display:none;font-family:system-ui,sans-serif}#tikoraViewPanel.open{display:block}#tikoraViewPanel h3{margin:0 0 12px;font-size:16px}#tikoraViewPanel label{display:block;font-size:13px;font-weight:600;margin:12px 0 6px}#tikoraViewPanel select,#tikoraViewPanel input{width:100%}#tikoraViewPanel .close{position:absolute;right:10px;top:8px;border:0;background:transparent;font-size:22px}#tikoraViewPanel .reset{margin-top:12px;width:100%;padding:9px;border:1px solid #cbd5e1;border-radius:9px;background:#f8fafc;font-weight:600}';
    document.head.appendChild(style);
  }
  function options(current) {
    return Object.keys(FONTS).map(function (key) {
      return '<option value="' + key + '"' + (key === current ? ' selected' : '') + '>' + FONTS[key].label + '</option>';
    }).join('');
  }
  function init() {
    injectStyles();
    var button = document.createElement('button');
    button.id = 'tikoraViewButton'; button.type = 'button'; button.textContent = 'Aa';
    button.title = 'Display settings'; button.setAttribute('aria-label', 'Display settings');
    var panel = document.createElement('section');
    panel.id = 'tikoraViewPanel'; panel.setAttribute('aria-label', 'Display settings');
    var zoom = Number(get('appZoom', 1)) || 1;
    panel.innerHTML = '<button class="close" type="button" aria-label="Close">×</button><h3>Display settings</h3>' +
      '<label for="tikoraFont">Font family</label><select id="tikoraFont">' + options(get('fontFamily', 'system')) + '</select>' +
      '<label for="tikoraZoom">Page zoom <span id="tikoraZoomValue">' + Math.round(zoom * 100) + '%</span></label>' +
      '<input id="tikoraZoom" type="range" min="0.7" max="1.6" step="0.05" value="' + zoom + '">' +
      '<button class="reset" id="tikoraDisplayReset" type="button">Reset display settings</button>';
    document.body.appendChild(button); document.body.appendChild(panel);
    button.addEventListener('click', function () { panel.classList.toggle('open'); });
    panel.querySelector('.close').addEventListener('click', function () { panel.classList.remove('open'); });
    panel.querySelector('#tikoraFont').addEventListener('change', function () { set('fontFamily', this.value); applyFont(); });
    panel.querySelector('#tikoraZoom').addEventListener('input', function () {
      set('appZoom', Number(this.value)); panel.querySelector('#tikoraZoomValue').textContent = Math.round(Number(this.value) * 100) + '%'; applyZoom();
    });
    panel.querySelector('#tikoraDisplayReset').addEventListener('click', function () {
      set('fontFamily', 'system'); set('appZoom', 1); panel.querySelector('#tikoraFont').value = 'system';
      panel.querySelector('#tikoraZoom').value = '1'; panel.querySelector('#tikoraZoomValue').textContent = '100%'; applyFont(); applyZoom();
    });
    applyFont(); applyZoom();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})(window);
