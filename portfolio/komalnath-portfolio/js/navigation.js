/**
 * Navigation: Active section tracking, mobile drawer, and back-to-top link
 */
export function initNavigation() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const footerTopBtn = document.getElementById('footer-top-btn');

  if (footerTopBtn) {
    footerTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    });
  }

  // Mobile Drawer (<dialog>)
  const mobileDrawer = document.getElementById('mobile-drawer');
  const menuToggle = document.getElementById('menu-toggle');
  const menuClose = document.getElementById('menu-close');
  const drawerPanel = mobileDrawer ? mobileDrawer.querySelector('.mobile-drawer-panel') : null;

  function openDrawer() {
    if (!mobileDrawer || mobileDrawer.open) return;
    mobileDrawer.showModal();
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'true');
  }

  function closeDrawer() {
    if (!mobileDrawer || !mobileDrawer.open) return;
    mobileDrawer.close();
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
  }

  if (menuToggle) menuToggle.addEventListener('click', openDrawer);
  if (menuClose) menuClose.addEventListener('click', closeDrawer);

  if (mobileDrawer) {
    mobileDrawer.addEventListener('click', (event) => {
      if (drawerPanel && !drawerPanel.contains(event.target)) {
        closeDrawer();
      }
    });

    mobileDrawer.addEventListener('close', () => {
      if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
    });

    mobileDrawer.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', () => closeDrawer());
    });
  }

  // Active Section Tracking
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.nav-link[data-section], .mobile-nav-link[data-section]');

  function setActive(sectionId) {
    navLinks.forEach((link) => {
      const match = link.dataset.section === sectionId;
      link.classList.toggle('is-active', match);
      if (match) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  if ('IntersectionObserver' in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: 0 }
    );
    sections.forEach((sec) => observer.observe(sec));
  }

  return { closeDrawer };
}
