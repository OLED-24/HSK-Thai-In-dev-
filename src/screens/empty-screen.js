/**
 * Empty screen factory for Phase 0 app shell.
 * Renders truthful structural metadata for each planned route without fake content.
 */

export function createEmptyScreen(spec) {
  const section = document.createElement('section');
  section.className = 'screen-shell is-entering';
  section.dataset.screen = spec.path;
  section.setAttribute('aria-labelledby', `heading-${spec.id}`);

  const card = document.createElement('div');
  card.className = 'shell-card';

  const phaseTag = document.createElement('span');
  phaseTag.className = 'shell-phase-tag';
  phaseTag.textContent = `เฟส ${spec.phase}`;

  const heading = document.createElement('h1');
  heading.className = 'shell-title';
  heading.id = `heading-${spec.id}`;
  heading.textContent = spec.title;

  if (spec.hanziLabel) {
    const hanzi = document.createElement('span');
    hanzi.className = 'shell-hanzi';
    hanzi.lang = 'zh-CN';
    hanzi.textContent = ` · ${spec.hanziLabel}`;
    heading.appendChild(hanzi);
  }

  const note = document.createElement('p');
  note.className = 'shell-note';
  note.textContent = spec.note;

  card.append(phaseTag, heading, note);
  section.appendChild(card);

  if (Array.isArray(spec.subRoutes) && spec.subRoutes.length > 0) {
    const subNav = document.createElement('nav');
    subNav.className = 'subroute-nav';
    subNav.setAttribute('aria-label', 'เส้นทางหน้าจอที่วางแผนไว้');

    for (const sub of spec.subRoutes) {
      const link = document.createElement('a');
      link.className = 'subroute-link';
      link.href = `#${sub.path}`;

      const label = document.createElement('span');
      label.textContent = sub.label;

      const arrow = document.createElement('span');
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '→';

      link.append(label, arrow);
      subNav.appendChild(link);
    }

    section.appendChild(subNav);
  }

  return section;
}
