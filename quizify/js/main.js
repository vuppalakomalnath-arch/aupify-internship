import { CATEGORIES, buildQuizSession, getCategoryCounts } from './questions.js';
import {
  clearUserHistory,
  getLeaderboardRows,
  getQuizPrefs,
  getUserHistory,
  getUserProfile,
  recordQuizRun,
  saveQuizPrefs,
  saveUserProfile,
} from './storage.js';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

const appState = {
  currentView: 'home',
  returnView: 'home',
  leaderboardFilter: 'All',
  profile: getUserProfile(),
  prefs: getQuizPrefs(),
  session: {
    category: 'All',
    difficulty: 'All',
    title: 'Mixed Challenge',
    questions: [],
    currentIndex: 0,
    answers: [],
    isSubmitted: false,
    durationSec: 360,
    remainingSec: 360,
    startedAtMs: 0,
    timeTakenSec: 0,
    timerId: null,
  },
};

const dom = {
  navLinks: document.querySelectorAll('.nav-link[data-nav]'),
  brandHomeLink: document.getElementById('brand-home-link'),
  profileTriggerBtn: document.getElementById('profile-trigger-btn'),
  headerAvatarInitials: document.getElementById('header-avatar-initials'),
  headerProfileName: document.getElementById('header-profile-name'),
  headerProfileStats: document.getElementById('header-profile-stats'),

  views: {
    home: document.getElementById('home-view'),
    quizzes: document.getElementById('quizzes-view'),
    leaderboard: document.getElementById('leaderboard-view'),
    quiz: document.getElementById('quiz-view'),
    results: document.getElementById('results-view'),
  },

  heroStartBtn: document.getElementById('hero-start-btn'),
  heroBrowseBtn: document.getElementById('hero-browse-btn'),
  viewAllQuizzesLink: document.getElementById('view-all-quizzes-link'),
  categoryGrid: document.getElementById('category-grid'),

  prefQuestionCount: document.getElementById('pref-question-count'),
  prefDifficulty: document.getElementById('pref-difficulty'),
  startMixedQuizBtn: document.getElementById('start-mixed-quiz-btn'),
  quizzesCatalogGrid: document.getElementById('quizzes-catalog-grid'),

  leaderboardFilters: document.getElementById('leaderboard-filters'),
  leaderboardTbody: document.getElementById('leaderboard-tbody'),
  clearHistoryBtn: document.getElementById('clear-history-btn'),

  quizBackBtn: document.getElementById('quiz-back-btn'),
  quizCategoryBadge: document.getElementById('quiz-category-badge'),
  quizTitle: document.getElementById('quiz-title'),
  timerPill: document.getElementById('timer-pill'),
  quizTimerText: document.getElementById('quiz-timer-text'),
  quizQuestionCounter: document.getElementById('quiz-question-counter'),
  quizProgressPct: document.getElementById('quiz-progress-pct'),
  quizProgress: document.getElementById('quiz-progress'),
  questionDifficultyBadge: document.getElementById('question-difficulty-badge'),
  questionAnsweredHint: document.getElementById('question-answered-hint'),
  questionText: document.getElementById('question-text'),
  answersContainer: document.getElementById('answers-container'),
  prevQuestionBtn: document.getElementById('prev-question-btn'),
  questionDots: document.getElementById('question-dots'),
  nextQuestionBtn: document.getElementById('next-question-btn'),
  nextBtnLabel: document.getElementById('next-btn-label'),

  resultQuizSubtitle: document.getElementById('result-quiz-subtitle'),
  resultScoreFraction: document.getElementById('result-score-fraction'),
  resultRemark: document.getElementById('result-remark'),
  resultAccuracy: document.getElementById('result-accuracy'),
  resultCorrect: document.getElementById('result-correct'),
  resultIncorrect: document.getElementById('result-incorrect'),
  resultTimeTaken: document.getElementById('result-time-taken'),
  reviewAnswersBtn: document.getElementById('review-answers-btn'),
  playAgainBtn: document.getElementById('play-again-btn'),
  resultsHomeBtn: document.getElementById('results-home-btn'),
  answerReviewSection: document.getElementById('answer-review-section'),
  reviewList: document.getElementById('review-list'),

  profileDialog: document.getElementById('profile-dialog'),
  profileForm: document.getElementById('profile-form'),
  profileNameInput: document.getElementById('profile-name-input'),
  closeProfileBtn: document.getElementById('close-profile-btn'),
  cancelProfileBtn: document.getElementById('cancel-profile-btn'),
  dialogTotalQuizzes: document.getElementById('dialog-total-quizzes'),
  dialogBestAccuracy: document.getElementById('dialog-best-accuracy'),
};

function refreshLucideIcons() {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}

function formatDuration(totalSeconds) {
  const safe = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function stopTimer() {
  if (appState.session.timerId !== null) {
    clearInterval(appState.session.timerId);
    appState.session.timerId = null;
  }
}

function switchView(viewName) {
  if (appState.currentView === 'quiz' && viewName !== 'quiz' && viewName !== 'results') {
    stopTimer();
  }

  appState.currentView = viewName;

  for (const [key, section] of Object.entries(dom.views)) {
    if (section) {
      section.hidden = key !== viewName;
    }
  }

  dom.navLinks.forEach((btn) => {
    const target = btn.getAttribute('data-nav');
    const active = target === viewName;
    btn.classList.toggle('is-active', active);
    if (active) {
      btn.setAttribute('aria-current', 'page');
    } else {
      btn.removeAttribute('aria-current');
    }
  });

  if (viewName === 'leaderboard') {
    renderLeaderboard();
  } else if (viewName === 'quizzes') {
    renderCategoryTiles(dom.quizzesCatalogGrid, true);
  }

  window.scrollTo({ top: 0, behavior: 'instant' });
}

function renderProfileHeader() {
  const { name, initials } = appState.profile;
  const history = getUserHistory();
  const countLabel = history.length === 1 ? '1 quiz taken' : `${history.length} quizzes taken`;

  if (dom.headerAvatarInitials) dom.headerAvatarInitials.textContent = initials;
  if (dom.headerProfileName) dom.headerProfileName.textContent = name;
  if (dom.headerProfileStats) dom.headerProfileStats.textContent = countLabel;
}

function renderCategoryTiles(container, includeMetaDescription = false) {
  if (!container) return;
  container.textContent = '';
  const counts = getCategoryCounts();

  CATEGORIES.forEach((cat) => {
    const count = counts[cat.id] || 0;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'category-tile';
    btn.setAttribute('aria-label', `Start ${cat.name} quiz (${count} questions available)`);

    const top = document.createElement('div');
    top.className = 'category-tile-top';

    const iconBox = document.createElement('span');
    iconBox.className = 'category-icon-box';
    iconBox.setAttribute('aria-hidden', 'true');
    const icon = document.createElement('i');
    icon.setAttribute('data-lucide', cat.icon);
    iconBox.appendChild(icon);

    const pill = document.createElement('span');
    pill.className = 'category-count-pill';
    pill.textContent = `${count} Questions`;

    top.append(iconBox, pill);

    const title = document.createElement('h3');
    title.className = 'category-name';
    title.textContent = cat.name;

    const desc = document.createElement('p');
    desc.className = 'category-desc';
    desc.textContent = includeMetaDescription
      ? cat.description
      : `${count} curated questions · Practice & timed challenge`;

    const cta = document.createElement('span');
    cta.className = 'category-cta';
    const ctaText = document.createElement('span');
    ctaText.textContent = 'Start Quiz';
    const ctaArrow = document.createElement('i');
    ctaArrow.setAttribute('data-lucide', 'arrow-right');
    ctaArrow.setAttribute('aria-hidden', 'true');
    cta.append(ctaText, ctaArrow);

    btn.append(top, title, desc, cta);
    btn.addEventListener('click', () => {
      appState.returnView = appState.currentView;
      startQuiz({
        category: cat.id,
        difficulty: appState.prefs.difficulty,
        count: appState.prefs.questionCount,
      });
    });

    container.appendChild(btn);
  });

  refreshLucideIcons();
}

function updateTimerDisplay() {
  const { remainingSec } = appState.session;
  if (dom.quizTimerText) {
    dom.quizTimerText.textContent = formatDuration(remainingSec);
  }
  if (dom.timerPill) {
    dom.timerPill.classList.toggle('is-warning', remainingSec <= 30);
  }
}

function startTimer(totalSeconds) {
  stopTimer();
  appState.session.durationSec = totalSeconds;
  appState.session.remainingSec = totalSeconds;
  appState.session.startedAtMs = Date.now();
  updateTimerDisplay();

  appState.session.timerId = window.setInterval(() => {
    if (appState.session.isSubmitted) {
      stopTimer();
      return;
    }

    appState.session.remainingSec = Math.max(0, appState.session.remainingSec - 1);
    updateTimerDisplay();

    if (appState.session.remainingSec <= 0) {
      stopTimer();
      finishQuiz();
    }
  }, 1000);
}

function startQuiz({ category = 'All', difficulty = 'All', count = 10 } = {}) {
  const questions = buildQuizSession({ category, difficulty, count });
  if (questions.length === 0) return;

  const title = category === 'All' ? 'Mixed Knowledge Challenge' : `${category} Quiz`;
  const durationSec = Math.max(120, questions.length * 36);

  appState.session = {
    category,
    difficulty,
    title,
    questions,
    currentIndex: 0,
    answers: new Array(questions.length).fill(null),
    isSubmitted: false,
    durationSec,
    remainingSec: durationSec,
    startedAtMs: Date.now(),
    timeTakenSec: 0,
    timerId: null,
  };

  if (dom.quizCategoryBadge) {
    dom.quizCategoryBadge.textContent = category === 'All' ? 'All Categories' : category;
  }
  if (dom.quizTitle) dom.quizTitle.textContent = title;
  if (dom.answerReviewSection) dom.answerReviewSection.hidden = true;

  switchView('quiz');
  renderActiveQuestion();
  startTimer(durationSec);
}

function renderQuestionDots() {
  if (!dom.questionDots) return;
  dom.questionDots.textContent = '';

  const { questions, answers, currentIndex } = appState.session;
  questions.forEach((_, idx) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'q-dot-btn';
    if (answers[idx] !== null) dot.classList.add('is-answered');
    if (idx === currentIndex) dot.classList.add('is-current');
    dot.textContent = String(idx + 1);
    dot.setAttribute('aria-label', `Go to question ${idx + 1}${answers[idx] !== null ? ' (answered)' : ''}`);
    dot.addEventListener('click', () => {
      appState.session.currentIndex = idx;
      renderActiveQuestion();
    });
    dom.questionDots.appendChild(dot);
  });
}

function renderActiveQuestion() {
  const { questions, currentIndex, answers, isSubmitted } = appState.session;
  const q = questions[currentIndex];
  if (!q) return;

  const total = questions.length;
  const pct = Math.round(((currentIndex + 1) / total) * 100);
  const selectedIdx = answers[currentIndex];

  if (dom.quizQuestionCounter) {
    dom.quizQuestionCounter.textContent = `Question ${currentIndex + 1} of ${total}`;
  }
  if (dom.quizProgressPct) {
    dom.quizProgressPct.textContent = `${pct}%`;
  }
  if (dom.quizProgress) {
    dom.quizProgress.value = pct;
  }
  if (dom.questionDifficultyBadge) {
    dom.questionDifficultyBadge.textContent = `${q.category} · ${q.difficulty}`;
  }
  if (dom.questionAnsweredHint) {
    const answeredCount = answers.filter((a) => a !== null).length;
    dom.questionAnsweredHint.textContent = `${answeredCount} of ${total} answered`;
  }
  if (dom.questionText) {
    dom.questionText.textContent = q.question;
  }

  if (dom.answersContainer) {
    dom.answersContainer.textContent = '';
    q.options.forEach((optText, optIdx) => {
      const isSelected = selectedIdx === optIdx;
      const label = document.createElement('label');
      label.className = isSelected ? 'answer-option is-selected' : 'answer-option';

      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = `quiz-question-${currentIndex}`;
      radio.value = String(optIdx);
      radio.checked = isSelected;
      radio.disabled = isSubmitted;
      radio.className = 'answer-radio-native';

      radio.addEventListener('change', () => {
        if (appState.session.isSubmitted) return;
        appState.session.answers[currentIndex] = optIdx;
        renderActiveQuestion();
      });

      const keyBadge = document.createElement('span');
      keyBadge.className = 'answer-key';
      keyBadge.textContent = OPTION_LETTERS[optIdx];

      const textSpan = document.createElement('span');
      textSpan.className = 'answer-label-text';
      textSpan.textContent = optText;

      label.append(radio, keyBadge, textSpan);
      dom.answersContainer.appendChild(label);
    });
  }

  if (dom.prevQuestionBtn) {
    dom.prevQuestionBtn.disabled = currentIndex === 0;
  }

  const isLast = currentIndex === total - 1;
  if (dom.nextBtnLabel) {
    dom.nextBtnLabel.textContent = isLast ? 'Submit Quiz' : 'Next';
  }

  renderQuestionDots();
}

function finishQuiz() {
  if (appState.session.isSubmitted) return;
  appState.session.isSubmitted = true;
  stopTimer();

  const elapsed = appState.session.durationSec - appState.session.remainingSec;
  appState.session.timeTakenSec = Math.max(1, elapsed);

  const { questions, answers, title, category, timeTakenSec } = appState.session;
  const total = questions.length;
  let correctCount = 0;

  questions.forEach((q, idx) => {
    if (answers[idx] === q.correctIndex) {
      correctCount += 1;
    }
  });

  const incorrectCount = total - correctCount;
  const accuracy = total > 0 ? Math.round((correctCount / total) * 100) : 0;

  recordQuizRun({
    id: `run-${Date.now()}`,
    name: appState.profile.name,
    category: category === 'All' ? 'Mixed' : category,
    score: correctCount,
    total,
    accuracy,
    timeSec: timeTakenSec,
    dateIso: new Date().toISOString(),
    isUser: true,
  });

  renderProfileHeader();

  if (dom.resultQuizSubtitle) dom.resultQuizSubtitle.textContent = `${title} Completed`;
  if (dom.resultScoreFraction) dom.resultScoreFraction.textContent = `${correctCount} / ${total}`;
  if (dom.resultAccuracy) dom.resultAccuracy.textContent = `${accuracy}%`;
  if (dom.resultCorrect) dom.resultCorrect.textContent = String(correctCount);
  if (dom.resultIncorrect) dom.resultIncorrect.textContent = String(incorrectCount);
  if (dom.resultTimeTaken) dom.resultTimeTaken.textContent = formatDuration(timeTakenSec);

  if (dom.resultRemark) {
    if (accuracy >= 85) {
      dom.resultRemark.textContent = 'Excellent mastery! Outstanding accuracy across this set.';
    } else if (accuracy >= 60) {
      dom.resultRemark.textContent = 'Solid performance. Review any missed questions below to level up.';
    } else {
      dom.resultRemark.textContent = 'Good practice run. Check the answer explanations and try again.';
    }
  }

  renderAnswerReview();
  if (dom.answerReviewSection) dom.answerReviewSection.hidden = true;
  if (dom.reviewAnswersBtn) {
    const labelSpan = dom.reviewAnswersBtn.querySelector('span');
    if (labelSpan) labelSpan.textContent = 'Review Answers';
  }

  switchView('results');
  refreshLucideIcons();
}

function renderAnswerReview() {
  if (!dom.reviewList) return;
  dom.reviewList.textContent = '';

  const { questions, answers } = appState.session;
  questions.forEach((q, idx) => {
    const pickedIdx = answers[idx];
    const isCorrect = pickedIdx === q.correctIndex;

    const card = document.createElement('article');
    card.className = 'surface-card review-card';

    const topRow = document.createElement('div');
    topRow.className = 'review-card-top';

    const qNum = document.createElement('span');
    qNum.className = 'review-q-num';
    qNum.textContent = `Question ${idx + 1} · ${q.category} · ${q.difficulty}`;

    const badge = document.createElement('span');
    badge.className = `review-status-badge ${isCorrect ? 'is-correct' : 'is-incorrect'}`;
    if (pickedIdx === null) {
      badge.textContent = 'Not Answered';
    } else {
      badge.textContent = isCorrect ? 'Correct' : 'Incorrect';
    }

    topRow.append(qNum, badge);

    const qHeading = document.createElement('h3');
    qHeading.className = 'review-question-title';
    qHeading.textContent = q.question;

    const optsWrap = document.createElement('div');
    optsWrap.className = 'review-options';

    q.options.forEach((optText, optIdx) => {
      const row = document.createElement('div');
      row.className = 'review-option-row';

      const isAnswerKey = optIdx === q.correctIndex;
      const isUserPick = optIdx === pickedIdx;

      if (isAnswerKey) {
        row.classList.add('is-correct-answer');
      } else if (isUserPick && !isCorrect) {
        row.classList.add('is-wrong-picked');
      }

      const labelText = document.createElement('span');
      labelText.textContent = `${OPTION_LETTERS[optIdx]}. ${optText}`;
      row.appendChild(labelText);

      if (isAnswerKey && isUserPick) {
        const tag = document.createElement('span');
        tag.className = 'review-tag';
        tag.textContent = 'Your Answer · Correct';
        row.appendChild(tag);
      } else if (isAnswerKey) {
        const tag = document.createElement('span');
        tag.className = 'review-tag';
        tag.textContent = 'Correct Answer';
        row.appendChild(tag);
      } else if (isUserPick) {
        const tag = document.createElement('span');
        tag.className = 'review-tag';
        tag.textContent = 'Your Answer';
        row.appendChild(tag);
      }

      optsWrap.appendChild(row);
    });

    card.append(topRow, qHeading, optsWrap);

    if (q.explanation) {
      const exp = document.createElement('p');
      exp.className = 'review-explanation';
      exp.textContent = `Explanation: ${q.explanation}`;
      card.appendChild(exp);
    }

    dom.reviewList.appendChild(card);
  });
}

function renderLeaderboard() {
  if (!dom.leaderboardTbody) return;
  dom.leaderboardTbody.textContent = '';

  const rows = getLeaderboardRows(appState.leaderboardFilter);
  if (rows.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 6;
    td.textContent = 'No scores recorded in this category yet. Complete a quiz to claim top rank.';
    tr.appendChild(td);
    dom.leaderboardTbody.appendChild(tr);
    return;
  }

  rows.forEach((entry, idx) => {
    const tr = document.createElement('tr');
    if (entry.isUser) tr.className = 'is-user-row';

    const rankTd = document.createElement('td');
    rankTd.className = 'lb-rank';
    rankTd.textContent = `#${idx + 1}`;

    const nameTd = document.createElement('td');
    nameTd.textContent = entry.name;
    if (entry.isUser) {
      const youBadge = document.createElement('span');
      youBadge.className = 'lb-player-badge';
      youBadge.textContent = 'You';
      nameTd.appendChild(youBadge);
    }

    const catTd = document.createElement('td');
    catTd.textContent = entry.category;

    const scoreTd = document.createElement('td');
    scoreTd.textContent = `${entry.score} / ${entry.total}`;

    const accTd = document.createElement('td');
    accTd.textContent = `${entry.accuracy}%`;

    const timeTd = document.createElement('td');
    timeTd.textContent = formatDuration(entry.timeSec);

    tr.append(rankTd, nameTd, catTd, scoreTd, accTd, timeTd);
    dom.leaderboardTbody.appendChild(tr);
  });
}

function openProfileDialog() {
  if (!dom.profileDialog) return;
  const history = getUserHistory();
  const bestAcc = history.reduce((max, r) => Math.max(max, r.accuracy || 0), 0);

  if (dom.profileNameInput) dom.profileNameInput.value = appState.profile.name;
  if (dom.dialogTotalQuizzes) dom.dialogTotalQuizzes.textContent = String(history.length);
  if (dom.dialogBestAccuracy) dom.dialogBestAccuracy.textContent = `${bestAcc}%`;

  dom.profileDialog.showModal();
}

function syncPreferencesUi() {
  if (dom.prefQuestionCount) {
    dom.prefQuestionCount.value = String(appState.prefs.questionCount);
  }
  if (dom.prefDifficulty) {
    dom.prefDifficulty.value = appState.prefs.difficulty;
  }
}

function bindEvents() {
  dom.navLinks.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-nav');
      if (target) switchView(target);
    });
  });

  if (dom.brandHomeLink) {
    dom.brandHomeLink.addEventListener('click', (evt) => {
      evt.preventDefault();
      switchView('home');
    });
  }

  if (dom.heroStartBtn) {
    dom.heroStartBtn.addEventListener('click', () => {
      appState.returnView = 'home';
      startQuiz({
        category: 'All',
        difficulty: appState.prefs.difficulty,
        count: appState.prefs.questionCount,
      });
    });
  }

  if (dom.heroBrowseBtn) {
    dom.heroBrowseBtn.addEventListener('click', () => {
      const grid = document.getElementById('categories-heading');
      if (grid) grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  if (dom.viewAllQuizzesLink) {
    dom.viewAllQuizzesLink.addEventListener('click', () => switchView('quizzes'));
  }

  if (dom.startMixedQuizBtn) {
    dom.startMixedQuizBtn.addEventListener('click', () => {
      appState.returnView = 'quizzes';
      startQuiz({
        category: 'All',
        difficulty: appState.prefs.difficulty,
        count: appState.prefs.questionCount,
      });
    });
  }

  if (dom.prefQuestionCount) {
    dom.prefQuestionCount.addEventListener('change', () => {
      appState.prefs = saveQuizPrefs({
        ...appState.prefs,
        questionCount: Number(dom.prefQuestionCount.value),
      });
    });
  }

  if (dom.prefDifficulty) {
    dom.prefDifficulty.addEventListener('change', () => {
      appState.prefs = saveQuizPrefs({
        ...appState.prefs,
        difficulty: dom.prefDifficulty.value,
      });
    });
  }

  if (dom.quizBackBtn) {
    dom.quizBackBtn.addEventListener('click', () => {
      stopTimer();
      switchView(appState.returnView === 'quizzes' ? 'quizzes' : 'home');
    });
  }

  if (dom.prevQuestionBtn) {
    dom.prevQuestionBtn.addEventListener('click', () => {
      if (appState.session.currentIndex > 0) {
        appState.session.currentIndex -= 1;
        renderActiveQuestion();
      }
    });
  }

  if (dom.nextQuestionBtn) {
    dom.nextQuestionBtn.addEventListener('click', () => {
      const lastIdx = appState.session.questions.length - 1;
      if (appState.session.currentIndex < lastIdx) {
        appState.session.currentIndex += 1;
        renderActiveQuestion();
      } else {
        finishQuiz();
      }
    });
  }

  if (dom.reviewAnswersBtn && dom.answerReviewSection) {
    dom.reviewAnswersBtn.addEventListener('click', () => {
      const opening = dom.answerReviewSection.hidden;
      dom.answerReviewSection.hidden = !opening;
      const labelSpan = dom.reviewAnswersBtn.querySelector('span');
      if (labelSpan) labelSpan.textContent = opening ? 'Hide Review' : 'Review Answers';
      if (opening) {
        dom.answerReviewSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  if (dom.playAgainBtn) {
    dom.playAgainBtn.addEventListener('click', () => {
      const { category, difficulty, questions } = appState.session;
      startQuiz({
        category,
        difficulty,
        count: questions.length || appState.prefs.questionCount,
      });
    });
  }

  if (dom.resultsHomeBtn) {
    dom.resultsHomeBtn.addEventListener('click', () => switchView('home'));
  }

  if (dom.leaderboardFilters) {
    dom.leaderboardFilters.addEventListener('click', (evt) => {
      const pill = evt.target.closest('.filter-pill[data-lb-cat]');
      if (!pill) return;
      appState.leaderboardFilter = pill.getAttribute('data-lb-cat') || 'All';
      dom.leaderboardFilters.querySelectorAll('.filter-pill').forEach((el) => {
        el.classList.toggle('is-active', el === pill);
      });
      renderLeaderboard();
    });
  }

  if (dom.clearHistoryBtn) {
    dom.clearHistoryBtn.addEventListener('click', () => {
      clearUserHistory();
      renderProfileHeader();
      renderLeaderboard();
    });
  }

  if (dom.profileTriggerBtn) {
    dom.profileTriggerBtn.addEventListener('click', openProfileDialog);
  }

  if (dom.closeProfileBtn) {
    dom.closeProfileBtn.addEventListener('click', () => dom.profileDialog?.close());
  }

  if (dom.cancelProfileBtn) {
    dom.cancelProfileBtn.addEventListener('click', () => dom.profileDialog?.close());
  }

  if (dom.profileForm) {
    dom.profileForm.addEventListener('submit', (evt) => {
      evt.preventDefault();
      appState.profile = saveUserProfile(dom.profileNameInput?.value || '');
      renderProfileHeader();
      renderLeaderboard();
      dom.profileDialog?.close();
    });
  }
}

function init() {
  renderProfileHeader();
  syncPreferencesUi();
  renderCategoryTiles(dom.categoryGrid, false);
  bindEvents();
  refreshLucideIcons();
}

init();
