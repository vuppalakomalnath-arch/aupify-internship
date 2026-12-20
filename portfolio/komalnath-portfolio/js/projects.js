import { PROFILE } from '../data/profile.js';
import { PROJECTS } from '../data/projects.js';
import { EXPERIENCE } from '../data/experience.js';
import { CREDENTIALS } from '../data/certifications.js';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function createDetailModal() {
  const modal = document.getElementById('detail-modal');
  const closeBtn = document.getElementById('detail-modal-close');
  const badge = document.getElementById('detail-modal-badge');
  const body = document.getElementById('detail-modal-body');

  if (closeBtn && modal) {
    closeBtn.addEventListener('click', () => modal.close());
  }

  if (modal && !('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e) => {
      const r = modal.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let downOut = false;
    modal.addEventListener('pointerdown', (e) => {
      downOut = outside(e);
    });
    modal.addEventListener('pointerup', (e) => {
      if (downOut && outside(e)) modal.close();
    });
  }

  return function openDetail({ category, title, description, metaLines, links }) {
    if (!modal || !body || !badge) return;
    badge.textContent = category;
    body.replaceChildren();

    const heading = el('h1', 'detail-modal-title', title);
    heading.id = 'detail-modal-title';
    body.appendChild(heading);
    body.appendChild(el('p', '', description));

    if (metaLines && metaLines.length > 0) {
      const metaBox = el('div', 'detail-modal-meta');
      metaLines.forEach((line) => metaBox.appendChild(el('div', '', line)));
      body.appendChild(metaBox);
    }

    if (links && links.length > 0) {
      const actions = el('div', 'detail-modal-actions');
      links.forEach(({ label, href, primary }) => {
        const a = el('a', `btn-square ${primary ? 'btn-ink' : ''}`, label);
        a.href = href;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        actions.appendChild(a);
      });
      body.appendChild(actions);
    }

    modal.showModal();
  };
}

export function initPortfolioContent() {
  const openDetail = createDetailModal();

  // 1. About Ruled Specs
  const aboutSpecs = document.getElementById('about-specs-list');
  if (aboutSpecs) {
    PROFILE.aboutSpecs.forEach((row) => {
      const wrap = el('div', 'spec-row');
      wrap.appendChild(el('dt', '', row.label));
      wrap.appendChild(el('dd', '', row.value));
      aboutSpecs.appendChild(wrap);
    });
  }

  // 2. Skills Ruled Rows
  const skillsList = document.getElementById('skills-ruled-list');
  if (skillsList) {
    PROFILE.skillRows.forEach((item) => {
      const row = el('div', 'skill-row');
      const left = el('div');
      left.appendChild(el('span', 'skill-row-kicker', `${item.index} – ${item.category}`));
      row.appendChild(left);

      row.appendChild(el('p', 'skill-row-desc', item.description));
      row.appendChild(el('span', 'skill-row-class', item.classification));
      skillsList.appendChild(row);
    });
  }

  // 3. Experience Timeline
  const expList = document.getElementById('experience-list');
  if (expList) {
    const today = new Date();
    EXPERIENCE.forEach((item) => {
      const end = new Date(`${item.endDate}T23:59:59`);
      const isOngoing = today <= end;

      const row = el('article', 'exp-row reveal');
      const metaCol = el('div');
      metaCol.appendChild(el('p', 'exp-company', item.company));
      metaCol.appendChild(el('p', 'exp-dates', item.displayPeriod));
      metaCol.appendChild(
        el('span', 'exp-status', isOngoing ? 'ONGOING · UNTIL JAN 15, 2027' : 'COMPLETED')
      );

      const contentCol = el('div');
      contentCol.appendChild(el('h3', 'exp-role', item.role));
      contentCol.appendChild(el('p', 'exp-desc', item.description));
      if (item.verifiedContext) {
        contentCol.appendChild(el('p', 'exp-sub', item.verifiedContext));
      }

      row.appendChild(metaCol);
      row.appendChild(contentCol);
      expList.appendChild(row);
    });
  }

  // 4. Credentials & Recognition (Ruled Expandable Details)
  function renderCredentialsGroup(containerId, items) {
    const container = document.getElementById(containerId);
    if (!container) return;

    items.forEach((entry) => {
      const row = el('div', 'credential-row');
      const details = el('details', 'credential-details');
      const summary = el('summary', 'credential-summary');

      const left = el('div');
      left.appendChild(el('h4', 'credential-title', entry.title));
      const meta = el('div', 'credential-meta');
      meta.appendChild(el('span', '', entry.issuer));
      meta.appendChild(el('span', '', entry.date));
      if (entry.type) meta.appendChild(el('span', '', entry.type));
      left.appendChild(meta);

      const toggle = el('span', 'credential-toggle', 'DETAILS +');
      summary.appendChild(left);
      summary.appendChild(toggle);
      details.appendChild(summary);

      const body = el('div', 'credential-body');
      body.appendChild(el('p', '', entry.summary));
      if (entry.verificationUrl) {
        const link = el(
          'a',
          'credential-verify-link',
          entry.verificationLabel || 'VIEW CREDENTIAL'
        );
        link.href = entry.verificationUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        body.appendChild(link);
      }
      details.appendChild(body);

      details.addEventListener('toggle', () => {
        toggle.textContent = details.open ? 'CLOSE −' : 'DETAILS +';
      });

      row.appendChild(details);
      container.appendChild(row);
    });
  }

  renderCredentialsGroup('certifications-list', CREDENTIALS.certifications);
  renderCredentialsGroup('awards-list', CREDENTIALS.awards);
  renderCredentialsGroup('learning-list', CREDENTIALS.learning);

  // 5. Work Table (Project Portfolio)
  const tableBody = document.getElementById('work-table-body');
  if (tableBody) {
    PROJECTS.forEach((project) => {
      const tr = el('tr', 'work-row');

      tr.appendChild(el('td', 'work-index', project.index));

      const projectTd = el('td');
      const titleBtn = el('button', 'work-project-btn', project.name);
      titleBtn.type = 'button';
      titleBtn.addEventListener('click', () => {
        const links = [{ label: 'VIEW GITHUB REPO', href: project.githubUrl, primary: !project.liveUrl }];
        if (project.liveUrl) {
          links.unshift({ label: 'OPEN LIVE SITE', href: project.liveUrl, primary: true });
        }
        openDetail({
          category: `${project.index} / ${project.discipline}`,
          title: project.name,
          description: project.shortDescription,
          metaLines: [
            `YEAR / STATUS: ${project.yearStatus}`,
            `TECHNOLOGIES: ${project.technologies.join(', ')}`,
          ],
          links,
        });
      });
      projectTd.appendChild(titleBtn);
      tr.appendChild(projectTd);

      tr.appendChild(el('td', 'work-discipline', project.discipline));
      tr.appendChild(el('td', 'work-status', project.yearStatus));

      const linksTd = el('td');
      const linksWrap = el('div', 'work-links');

      const repoLink = el('a', 'work-link', 'GITHUB');
      repoLink.href = project.githubUrl;
      repoLink.target = '_blank';
      repoLink.rel = 'noopener noreferrer';
      repoLink.setAttribute('aria-label', `GitHub repository for ${project.name}`);
      linksWrap.appendChild(repoLink);

      if (project.liveUrl) {
        const liveLink = el('a', 'work-link is-live', 'LIVE');
        liveLink.href = project.liveUrl;
        liveLink.target = '_blank';
        liveLink.rel = 'noopener noreferrer';
        liveLink.setAttribute('aria-label', `Live website for ${project.name}`);
        linksWrap.appendChild(liveLink);
      }

      linksTd.appendChild(linksWrap);
      tr.appendChild(linksTd);
      tableBody.appendChild(tr);
    });
  }
}
