/**
 * Annamithra — Responsive Landing Page Interactions
 */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js-ready');

  /* ------------------------------------------------------------------------
     1. Sticky Header State & Back-to-Top Visibility
     ------------------------------------------------------------------------ */
  const siteHeader = document.getElementById('site-header');
  const backToTopBtn = document.getElementById('back-to-top');

  function updateScrollUI() {
    const scrollY = window.scrollY;
    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', scrollY > 16);
    }
    if (backToTopBtn) {
      backToTopBtn.classList.toggle('is-visible', scrollY > 420);
    }
  }

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Drawer (Native Modal <dialog>)
     ------------------------------------------------------------------------ */
  const mobileDrawer = document.getElementById('mobile-drawer');
  const menuToggle = document.getElementById('menu-toggle');
  const menuClose = document.getElementById('menu-close');
  const drawerPanel = mobileDrawer ? mobileDrawer.querySelector('.mobile-drawer-panel') : null;

  function openMobileDrawer() {
    if (!mobileDrawer || mobileDrawer.open) return;
    mobileDrawer.showModal();
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'true');
  }

  function closeMobileDrawer() {
    if (!mobileDrawer || !mobileDrawer.open) return;
    mobileDrawer.close();
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', openMobileDrawer);
  }

  if (menuClose) {
    menuClose.addEventListener('click', closeMobileDrawer);
  }

  if (mobileDrawer) {
    mobileDrawer.addEventListener('click', (event) => {
      if (drawerPanel && !drawerPanel.contains(event.target)) {
        closeMobileDrawer();
      }
    });

    mobileDrawer.addEventListener('close', () => {
      if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
    });

    mobileDrawer.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', () => {
        closeMobileDrawer();
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. Active Navigation Link Indication
     ------------------------------------------------------------------------ */
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.nav-link[data-section], .mobile-nav-link[data-section]');

  function setActiveNav(sectionId) {
    navLinks.forEach((link) => {
      const isMatch = link.dataset.section === sectionId;
      link.classList.toggle('is-active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  if ('IntersectionObserver' in window && sections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-35% 0px -55% 0px',
        threshold: 0,
      }
    );

    sections.forEach((section) => navObserver.observe(section));
  }

  /* ------------------------------------------------------------------------
     4. Scroll-Triggered Reveal Animations
     ------------------------------------------------------------------------ */
  const revealElements = document.querySelectorAll('.reveal');

  if (!prefersReducedMotion && 'IntersectionObserver' in window && revealElements.length > 0) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  }

  /* ------------------------------------------------------------------------
     5. Community Impact Counter Animation
     ------------------------------------------------------------------------ */
  const counters = document.querySelectorAll('.counter[data-target]');

  function formatCounter(value, suffix) {
    return `${value.toLocaleString('en-IN')}${suffix || ''}`;
  }

  function animateCounter(el) {
    const target = Number(el.dataset.target) || 0;
    const suffix = el.dataset.suffix || '';

    if (prefersReducedMotion) {
      el.textContent = formatCounter(target, suffix);
      return;
    }

    const duration = 1200;
    const startTime = performance.now();

    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(target * eased);
      el.textContent = formatCounter(current, suffix);

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = formatCounter(target, suffix);
      }
    }

    requestAnimationFrame(step);
  }

  if ('IntersectionObserver' in window && counters.length > 0) {
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.35 }
    );

    counters.forEach((counter) => counterObserver.observe(counter));
  }

  /* ------------------------------------------------------------------------
     6. Interactive Modal Dialogs
     ------------------------------------------------------------------------ */
  const actionDialog = document.getElementById('demo-dialog');
  const actionDialogClose = document.getElementById('demo-dialog-close');
  const actionDialogBadge = document.getElementById('demo-dialog-badge');
  const actionDialogBody = document.getElementById('demo-dialog-body');
  const liveStatus = document.getElementById('live-status');

  const foodListings = [
    {
      title: 'Fresh Vegetable Meals',
      quantity: '10 Meal Boxes',
      location: 'Hyderabad, Telangana',
      status: 'Available',
      notes: 'Freshly prepared vegetarian rice, dal, and seasonal vegetable curry packed in clean takeaway meal boxes.',
    },
    {
      title: 'Freshly Prepared Chapati & Curry',
      quantity: '8 Meal Portions',
      location: 'Secunderabad, Telangana',
      status: 'Available',
      notes: 'Warm homemade whole-wheat chapatis paired with hygienic mixed vegetable curry portions for community pickup.',
    },
    {
      title: 'Fresh Fruit Packages',
      quantity: '12 Packages',
      location: 'Kukatpally, Hyderabad',
      status: 'Available',
      notes: 'Assorted fresh bananas, apples, oranges, and seasonal fruits arranged in clean eco-friendly packages.',
    },
  ];

  const modalContentMap = {
    'share-food': {
      badge: 'Share Surplus Food',
      title: 'Share Food With Your Community',
      description:
        'Have extra meals ready to share? List the food items, portion count, and pickup availability to connect directly with people nearby.',
      points: [
        '1. Enter food details and available quantity.',
        '2. Choose a convenient neighbourhood pickup window.',
        '3. Coordinate directly for a safe and dignified handoff.',
      ],
    },
    'join-community': {
      badge: 'Get Started',
      title: 'Join Annamithra',
      description: 'Signup is done here.',
      points: [],
    },
    login: {
      badge: 'Member Login',
      title: 'Welcome Back',
      description: 'Login is done here.',
      points: [],
    },
    'get-started': {
      badge: 'Sign Up',
      title: 'Create Your Account',
      description: 'Signup is done here.',
      points: [],
    },
  };

  function createParagraph(text, className) {
    const p = document.createElement('p');
    if (className) p.className = className;
    p.textContent = text;
    return p;
  }

  function openActionModal({ badge, title, description, points }) {
    if (!actionDialog || !actionDialogBody || !actionDialogBadge) return;

    if (mobileDrawer && mobileDrawer.open) {
      closeMobileDrawer();
    }

    actionDialogBadge.textContent = badge;
    actionDialogBody.replaceChildren();

    const heading = document.createElement('h1');
    heading.id = 'demo-dialog-title';
    heading.className = 'demo-dialog-title';
    heading.textContent = title;
    actionDialogBody.appendChild(heading);

    actionDialogBody.appendChild(createParagraph(description));

    if (points && points.length > 0) {
      const list = document.createElement('ul');
      list.className = 'demo-dialog-list';
      points.forEach((itemText) => {
        const li = document.createElement('li');
        li.textContent = itemText;
        list.appendChild(li);
      });
      actionDialogBody.appendChild(list);
    }

    actionDialog.showModal();
    if (liveStatus) {
      liveStatus.textContent = `${title} dialog opened.`;
    }
  }

  // Fallback light dismiss for browsers without <dialog closedby="any">
  if (actionDialog && !('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (e, dialogEl) => {
      const rect = dialogEl.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };
    let pressedOutside = false;
    actionDialog.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e, actionDialog);
    });
    actionDialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e, actionDialog)) {
        actionDialog.close();
      }
    });
  }

  if (actionDialogClose && actionDialog) {
    actionDialogClose.addEventListener('click', () => actionDialog.close());
  }

  document.querySelectorAll('[data-open-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.openModal;
      const content = modalContentMap[key];
      if (content) openActionModal(content);
    });
  });

  document.querySelectorAll('[data-listing-index]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const listing = foodListings[Number(btn.dataset.listingIndex)];
      if (!listing) return;

      openActionModal({
        badge: 'Food Details',
        title: listing.title,
        description: listing.notes,
        points: [
          `Quantity: ${listing.quantity}`,
          `Location: ${listing.location}`,
          `Status: ${listing.status}`,
        ],
      });
    });
  });

  const exploreAllBtn = document.getElementById('explore-all-btn');
  if (exploreAllBtn) {
    exploreAllBtn.addEventListener('click', () => {
      openActionModal({
        badge: 'Available Food',
        title: 'Community Food Nearby',
        description: 'Currently featured food-sharing listings across Hyderabad and Secunderabad:',
        points: [
          'Fresh Vegetable Meals — 10 Meal Boxes (Hyderabad, Telangana)',
          'Freshly Prepared Chapati & Curry — 8 Meal Portions (Secunderabad, Telangana)',
          'Fresh Fruit Packages — 12 Packages (Kukatpally, Hyderabad)',
        ],
      });
    });
  }

  document.querySelectorAll('[data-social]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const network = link.dataset.social;
      openActionModal({
        badge: 'Social Media',
        title: network,
        description: `${network} goes to new tab from here.`,
        points: [],
      });
    });
  });
})();
