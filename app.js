/* Karvon as an app: installing it, playing with no network, and updating itself. */
(() => {
  'use strict'; let inst = null, had = !!(navigator.serviceWorker && navigator.serviceWorker.controller), stale = false, st = null, saving = false, asked = '', bad = false, heard = 0;
  const sw = 'serviceWorker' in navigator && window.top === window ? navigator.serviceWorker : null, tell = m => sw && sw.ready.then(r => { const w = r.active; if (w) w.postMessage(m); }).catch(() => {}), alone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const onTitle = () => window.__k && window.__k.mode === 'title', word = () => {
    if (!sw || !st) return ''; if (st.kept >= st.of) return '<span class="tiny">The whole game is on this phone</span>';
    if (saving) return `<span class="tiny">Saving the game: ${Math.floor(st.done / st.all * 100)}%</span>`; return `<button class="link" data-a="app:save">${bad ? 'No network. Try again' : `Keep all chapters offline, ${Math.max(1, Math.round((st.all - st.done) / 1048576))} MB`}</button>`;
  }, draw = () => { const e = document.getElementById('appl'); if (e) e.innerHTML = inner(); };
  const inner = () => `${inst && !alone() ? '<button class="btn lap" data-a="app:install" style="margin-bottom:4px">Install on this phone</button>' : ''}${word()}`;
  window.APP = {
    links() { if (stale) { stale = false; setTimeout(() => location.reload(), 60); } return `<div id="appl" style="text-align:center;margin-top:9px">${inner()}</div>`; },
    act(k) { if (k === 'save') { saving = true; bad = false; heard = Date.now(); draw(); tell({ keep: 'all' }); } else if (k === 'install' && inst) { const e = inst; inst = null; e.prompt(); e.userChoice.finally(draw); } },
    chapter(id) { if (asked === id) return; asked = id; tell({ keep: id }); try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (_) { /* not offered here */ } }
  };
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); inst = e; draw(); }); addEventListener('appinstalled', () => { inst = null; draw(); });
  if (!sw) return;
  sw.addEventListener('message', e => { const d = e.data; if (!d || !d.of) return; st = d; heard = Date.now(); if (d.end) { bad = saving && d.what === 'all' && d.kept < d.of; if (d.what === 'all') saving = false; } draw(); });
  // the browser may stop a long download: go on from where it was
  setInterval(() => { if (saving && Date.now() - heard > 30000) { heard = Date.now(); tell({ keep: 'all' }); } }, 5000);
  // a newer game has arrived: change to it when nobody is in the middle of something
  sw.addEventListener('controllerchange', () => { if (!had) { had = true; return; } if (onTitle()) location.reload(); else stale = true; });
  addEventListener('load', () => { sw.register('sw.js', { updateViaCache: 'none' }).then(r => { setTimeout(() => tell({ keep: 'common' }), 2500); document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); }); }).catch(() => {}); });
})();
