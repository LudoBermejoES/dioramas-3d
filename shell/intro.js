// Dioramas intro shell (staged by UAT from Build/Wasm/Template, named by IntroShellScript).
// 1. Turns ?scene=<book>/<scene> (or #<book>/<scene>) into -DioramaScene=<book>/<scene>: window.ueExtraArgs
//    is added to the engine command line and, unlike ?args=, is not filtered in Shipping builds.
// 2. Shows the scene's title, logline and credits on the loading cover, from shell/catalogue.json
//    (written by tools/web/publish.py; missing is fine).
(function () {
  const params = new URLSearchParams(location.search);
  const scene = (params.get('scene') || decodeURIComponent(location.hash.replace(/^#/, ''))).trim();
  // book and scene slugs only: letters, digits, '-', '_' and one '/'
  if (/^[\w-]+(\/[\w-]+)?$/.test(scene)) {
    window.ueExtraArgs = ['-DioramaScene=' + scene];
  }

  let box = null;
  const fill = (info) => {
    if (!box || !info) return;
    box.innerHTML = '';
    const h = document.createElement('h1');
    h.textContent = info.title;
    const p = document.createElement('p');
    p.textContent = [info.chapter, info.logline].filter(Boolean).join(' · ');
    box.append(h, p);
    if (info.credit) {  // CC-BY credits travel with the scene (scene asset's Credit, docs/CREDITS.md)
      const c = document.createElement('p');
      c.style.cssText = 'font-size:12px;opacity:.7;margin-top:12px';
      c.textContent = info.credit;
      box.append(c);
    }
  };
  const lookup = fetch('shell/catalogue.json').then((r) => (r.ok ? r.json() : null)).catch(() => null).then((cat) => {
    if (!cat || !scene) return null;
    const [book, slug] = scene.includes('/') ? scene.split('/') : [null, scene];
    for (const b of cat.books || []) {
      if (book && b.slug !== book) continue;
      const s = (b.scenes || []).find((x) => x.slug === slug);
      if (s) return { ...s, book: b.title };
    }
    return null;
  });

  if (window.ue && window.ue.shell) {
    window.ue.shell.register({
      show(container) {
        box = document.createElement('div');
        box.style.cssText = 'position:absolute;inset:auto 0 18% 0;text-align:center;color:#eee;font:16px/1.4 system-ui,sans-serif;padding:0 16px';
        container.appendChild(box);
        lookup.then((info) => {
          fill(info);
          if (info) document.title = info.title + ' · Dioramas';
        });
      },
      handoff() { return Promise.resolve(); },
    });
  }
})();
