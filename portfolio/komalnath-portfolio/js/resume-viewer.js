import { RESUME_CONTENT } from '../data/resume-content.js';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/**
 * Renders the complete extracted HTML resume into #resume-document
 */
function renderHtmlResume(container) {
  if (!container || container.childElementCount > 0) return;

  // 1. Header
  const header = el('header', 'resume-doc-header');
  header.appendChild(el('h1', 'resume-doc-name', RESUME_CONTENT.header.name));
  header.appendChild(el('p', 'resume-doc-headline', RESUME_CONTENT.header.headline));

  const contactStrip = el('div', 'resume-doc-contact');
  const telLink = el('a', '', RESUME_CONTENT.header.phone);
  telLink.href = `tel:${RESUME_CONTENT.header.phone.replace(/[^+\d]/g, '')}`;
  contactStrip.appendChild(telLink);

  const mailLink = el('a', '', RESUME_CONTENT.header.email);
  mailLink.href = `mailto:${RESUME_CONTENT.header.email}`;
  contactStrip.appendChild(mailLink);

  contactStrip.appendChild(el('span', '', RESUME_CONTENT.header.location));

  RESUME_CONTENT.header.links.forEach(({ label, href }) => {
    const a = el('a', '', label);
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    contactStrip.appendChild(a);
  });

  header.appendChild(contactStrip);
  container.appendChild(header);

  // 2. Professional Summary
  const summarySec = el('section', 'resume-section');
  summarySec.appendChild(el('h2', 'resume-section-title', 'PROFESSIONAL SUMMARY'));
  summarySec.appendChild(el('p', 'resume-summary-text', RESUME_CONTENT.summary));
  container.appendChild(summarySec);

  // 3. Technical Skills
  const skillsSec = el('section', 'resume-section');
  skillsSec.appendChild(el('h2', 'resume-section-title', 'TECHNICAL SKILLS'));
  const table = el('table', 'resume-skills-table');
  const tbody = el('tbody');
  RESUME_CONTENT.skills.forEach((group) => {
    const tr = el('tr');
    const th = el('th', '', group.label);
    th.scope = 'row';
    tr.appendChild(th);
    tr.appendChild(el('td', '', group.items));
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
  skillsSec.appendChild(table);
  container.appendChild(skillsSec);

  // 4. Projects
  const projSec = el('section', 'resume-section');
  projSec.appendChild(el('h2', 'resume-section-title', 'PROJECTS'));
  const projList = el('div', 'resume-projects-list');

  RESUME_CONTENT.projects.forEach((proj) => {
    const item = el('article', 'resume-project-item');
    const head = el('div', 'resume-project-head');
    head.appendChild(el('h3', 'resume-project-title', proj.title));

    if (proj.liveDemoUrl) {
      const liveLink = el('a', 'resume-live-link', 'LIVE DEMO');
      liveLink.href = proj.liveDemoUrl;
      liveLink.target = '_blank';
      liveLink.rel = 'noopener noreferrer';
      liveLink.setAttribute('aria-label', `Live Demo for ${proj.title}`);
      head.appendChild(liveLink);
    }

    item.appendChild(head);
    item.appendChild(el('p', 'resume-project-stack', proj.stack));

    const ul = el('ul', 'resume-bullets');
    proj.bullets.forEach((b) => ul.appendChild(el('li', '', b)));
    item.appendChild(ul);

    projList.appendChild(item);
  });
  projSec.appendChild(projList);
  container.appendChild(projSec);

  // 5. Hackathons & Certifications
  const hackSec = el('section', 'resume-section');
  hackSec.appendChild(el('h2', 'resume-section-title', 'HACKATHONS & CERTIFICATIONS'));
  const hackUl = el('ul', 'resume-bullets');
  RESUME_CONTENT.hackathonsAndCertifications.forEach((line) => {
    hackUl.appendChild(el('li', '', line));
  });
  hackSec.appendChild(hackUl);
  container.appendChild(hackSec);

  // 6. Education
  const eduSec = el('section', 'resume-section');
  eduSec.appendChild(el('h2', 'resume-section-title', 'EDUCATION'));
  const eduList = el('div', 'resume-edu-list');
  RESUME_CONTENT.education.forEach((edu) => {
    const row = el('div', 'resume-edu-row');
    row.appendChild(el('div', 'resume-edu-qual', edu.qualification));
    row.appendChild(el('div', 'resume-edu-score', edu.periodAndScore));
    eduList.appendChild(row);
  });
  eduSec.appendChild(eduList);
  container.appendChild(eduSec);
}

/**
 * Full-Screen Editorial HTML Resume Viewer Controller
 */
export function initResumeViewer({ onBeforeOpen } = {}) {
  const viewer = document.getElementById('resume-viewer');
  const closeBtn = document.getElementById('resume-close-btn');
  const printBtn = document.getElementById('resume-print-btn');
  const docContainer = document.getElementById('resume-document');
  const scrollArea = document.getElementById('resume-scroll-area');
  const liveRegion = document.getElementById('sr-live');

  if (!viewer || !docContainer) return;

  let previousOverflow = '';

  function openViewer() {
    if (typeof onBeforeOpen === 'function') onBeforeOpen();
    renderHtmlResume(docContainer);

    if (!viewer.open) {
      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      viewer.showModal();
    }

    if (scrollArea) scrollArea.scrollTop = 0;

    if (liveRegion) {
      liveRegion.textContent = 'Resume viewer opened. Press Escape or activate Close to return to portfolio.';
    }
  }

  function closeViewer() {
    if (viewer.open) {
      viewer.close();
    }
  }

  document.querySelectorAll('[data-open-resume]').forEach((trigger) => {
    trigger.addEventListener('click', openViewer);
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', closeViewer);
  }

  if (printBtn) {
    printBtn.addEventListener('click', () => {
      renderHtmlResume(docContainer);
      window.print();
    });
  }

  viewer.addEventListener('close', () => {
    document.body.style.overflow = previousOverflow;
    if (liveRegion) {
      liveRegion.textContent = 'Resume viewer closed.';
    }
  });
}
