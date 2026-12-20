/**
 * LocalStorage persistence for Quizify user profile, quiz preferences, and live leaderboard history.
 */

const STORAGE_KEYS = Object.freeze({
  PROFILE: 'quizify_profile_v1',
  HISTORY: 'quizify_history_v1',
  PREFS: 'quizify_prefs_v1',
});

const DEFAULT_PROFILE = Object.freeze({
  name: 'Alex Morgan',
  initials: 'AM',
});

const DEFAULT_PREFS = Object.freeze({
  questionCount: 10,
  difficulty: 'All',
});

const BENCHMARK_LEADERS = Object.freeze([
  { id: 'bench-1', name: 'Priya Nair', category: 'Technology', score: 10, total: 10, accuracy: 100, timeSec: 112, dateIso: 'Benchmark', isUser: false },
  { id: 'bench-2', name: 'Daniel Kim', category: 'Science', score: 9, total: 10, accuracy: 90, timeSec: 128, dateIso: 'Benchmark', isUser: false },
  { id: 'bench-3', name: 'Elena Rostova', category: 'Aptitude', score: 9, total: 10, accuracy: 90, timeSec: 145, dateIso: 'Benchmark', isUser: false },
  { id: 'bench-4', name: 'Marcus Lee', category: 'General Knowledge', score: 8, total: 10, accuracy: 80, timeSec: 98, dateIso: 'Benchmark', isUser: false },
]);

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Graceful no-op when storage quota or private mode restricts writes
  }
}

export function computeInitials(name) {
  const parts = String(name || 'User')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'QZ';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getUserProfile() {
  const stored = readJson(STORAGE_KEYS.PROFILE, null);
  if (stored?.name) {
    return {
      name: stored.name,
      initials: computeInitials(stored.name),
    };
  }
  return { ...DEFAULT_PROFILE };
}

export function saveUserProfile(name) {
  const clean = String(name || '').trim().slice(0, 32) || DEFAULT_PROFILE.name;
  const profile = { name: clean, initials: computeInitials(clean) };
  writeJson(STORAGE_KEYS.PROFILE, profile);
  return profile;
}

export function getQuizPrefs() {
  const stored = readJson(STORAGE_KEYS.PREFS, null);
  return {
    questionCount: Number(stored?.questionCount) || DEFAULT_PREFS.questionCount,
    difficulty: stored?.difficulty || DEFAULT_PREFS.difficulty,
  };
}

export function saveQuizPrefs(prefs) {
  const next = {
    questionCount: Number(prefs.questionCount) || DEFAULT_PREFS.questionCount,
    difficulty: prefs.difficulty || DEFAULT_PREFS.difficulty,
  };
  writeJson(STORAGE_KEYS.PREFS, next);
  return next;
}

export function getUserHistory() {
  const list = readJson(STORAGE_KEYS.HISTORY, []);
  return Array.isArray(list) ? list : [];
}

export function recordQuizRun(entry) {
  const current = getUserHistory();
  const next = [entry, ...current].slice(0, 40);
  writeJson(STORAGE_KEYS.HISTORY, next);
  return next;
}

export function clearUserHistory() {
  writeJson(STORAGE_KEYS.HISTORY, []);
}

export function getLeaderboardRows(categoryFilter = 'All') {
  const userRuns = getUserHistory();
  const combined = [...userRuns, ...BENCHMARK_LEADERS].filter(
    (row) => categoryFilter === 'All' || row.category === categoryFilter
  );

  return combined.sort((a, b) => {
    if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
    if (b.score !== a.score) return b.score - a.score;
    return a.timeSec - b.timeSec;
  });
}
