import { initNavigation } from './navigation.js';
import { initPortfolioContent } from './projects.js';
import { initAnimations } from './animations.js';
import { initResumeViewer } from './resume-viewer.js';
import { initContact } from './contact.js';

document.addEventListener('DOMContentLoaded', () => {
  const { closeDrawer } = initNavigation();
  initPortfolioContent();
  initAnimations();
  initResumeViewer({ onBeforeOpen: closeDrawer });
  initContact();
});
