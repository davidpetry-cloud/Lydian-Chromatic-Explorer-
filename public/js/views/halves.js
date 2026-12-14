// Practice's two halves: Scales (horizontal) and Voicings (vertical).
// Side by side on wide screens; on narrow ones they become two tabs,
// Scales first, using the ARIA tab pattern only while the tabs are shown
// (WAI-ARIA Authoring Practices, "Tabs" pattern). The choice isn't remembered.

export function mountHalves(root, media = matchMedia('(max-width: 999px)')) {
  if (!root) return;
  const list = root.querySelector('#halves-tabs');
  const tabs = [root.querySelector('#tab-scales'), root.querySelector('#tab-voicings')];
  const panels = [root.querySelector('.ladder-section'), root.querySelector('.voicings-card')];
  const keys = ['scales', 'voicings'];
  let current = 0;

  function select(i, focus) {
    current = i;
    root.dataset.tab = keys[i];
    tabs.forEach((t, k) => {
      t.setAttribute('aria-selected', String(k === i));
      t.tabIndex = k === i ? 0 : -1;
    });
    if (focus) tabs[i].focus();
  }

  function apply() {
    if (media.matches) {
      // Turning narrow (a tablet rotated, say) keeps the half that holds the focus.
      const holder = panels.findIndex((p) => p.contains(document.activeElement));
      if (holder >= 0) current = holder;
      list.hidden = false;
      list.setAttribute('role', 'tablist');
      list.setAttribute('aria-label', 'Practice halves');
      tabs.forEach((t, k) => {
        t.setAttribute('role', 'tab');
        t.setAttribute('aria-controls', panels[k].id);
        panels[k].setAttribute('role', 'tabpanel');
        panels[k].setAttribute('aria-labelledby', t.id);
      });
      select(current, false);
    } else {
      list.hidden = true;
      list.removeAttribute('role');
      list.removeAttribute('aria-label');
      delete root.dataset.tab;
      tabs.forEach((t, k) => {
        for (const a of ['role', 'aria-selected', 'aria-controls', 'tabindex']) t.removeAttribute(a);
        panels[k].removeAttribute('role');
        // Each section is named by its own heading again.
        panels[k].setAttribute('aria-labelledby', panels[k].dataset.heading);
      });
    }
  }

  panels.forEach((p) => { p.dataset.heading = p.getAttribute('aria-labelledby'); });
  tabs.forEach((t, k) => t.addEventListener('click', () => select(k, false)));
  list.addEventListener('keydown', (e) => {
    const next = { ArrowLeft: (current + tabs.length - 1) % tabs.length, ArrowRight: (current + 1) % tabs.length, Home: 0, End: tabs.length - 1 }[e.key];
    if (next === undefined || !media.matches) return;
    e.preventDefault();
    select(next, true);
  });
  media.addEventListener('change', apply);
  apply();
}
