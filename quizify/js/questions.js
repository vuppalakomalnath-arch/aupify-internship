/**
 * Curated local question database for Quizify across 4 categories:
 * Technology, Science, General Knowledge, and Aptitude (12 questions each = 48 total).
 */

export const CATEGORIES = Object.freeze([
  {
    id: 'Technology',
    name: 'Technology',
    icon: 'cpu',
    description: 'Web architecture, computing fundamentals, networking, and modern software engineering.',
    defaultMinutes: 6,
  },
  {
    id: 'Science',
    name: 'Science',
    icon: 'flask-conical',
    description: 'Physics, chemistry, biology, astronomy, and earth systems.',
    defaultMinutes: 6,
  },
  {
    id: 'General Knowledge',
    name: 'General Knowledge',
    icon: 'globe',
    description: 'World geography, landmarks, history, literature, and cultural milestones.',
    defaultMinutes: 6,
  },
  {
    id: 'Aptitude',
    name: 'Aptitude',
    icon: 'brain',
    description: 'Logical reasoning, percentages, ratios, sequences, and quantitative puzzles.',
    defaultMinutes: 8,
  },
]);

export const QUESTIONS = Object.freeze([
  // ==================== TECHNOLOGY (12) ====================
  {
    id: 'tech-01',
    category: 'Technology',
    difficulty: 'Easy',
    question: 'Which HTTP status code indicates that a request succeeded and a new resource was created?',
    options: ['200 OK', '201 Created', '204 No Content', '304 Not Modified'],
    correctIndex: 1,
    explanation: 'HTTP 201 Created confirms that a request was fulfilled and resulted in one or more new resources being created on the server.',
  },
  {
    id: 'tech-02',
    category: 'Technology',
    difficulty: 'Easy',
    question: 'What does DNS primarily translate into IP addresses for web browsers?',
    options: ['MAC hardware addresses', 'Human-readable domain names', 'Encrypted TLS certificates', 'SQL database schemas'],
    correctIndex: 1,
    explanation: 'The Domain Name System (DNS) resolves human-readable domain names like example.com into numeric IPv4 or IPv6 addresses.',
  },
  {
    id: 'tech-03',
    category: 'Technology',
    difficulty: 'Easy',
    question: 'In HTML5, which semantic element represents self-contained content such as a blog post or news card?',
    options: ['<section>', '<article>', '<aside>', '<header>'],
    correctIndex: 1,
    explanation: 'The <article> element represents independent, self-contained content intended to be independently distributable or reusable.',
  },
  {
    id: 'tech-04',
    category: 'Technology',
    difficulty: 'Medium',
    question: 'What is the worst-case time complexity of binary search on a sorted array of n elements?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    correctIndex: 1,
    explanation: 'Binary search halves the remaining search interval on every comparison, yielding logarithmic O(log n) worst-case time.',
  },
  {
    id: 'tech-05',
    category: 'Technology',
    difficulty: 'Medium',
    question: 'Which CSS property defines how much space an element resists shrinking below inside a flex or grid track?',
    options: ['overflow-wrap', 'min-inline-size', 'flex-flow', 'box-decoration-break'],
    correctIndex: 1,
    explanation: 'Setting min-inline-size: 0 (or min-width: 0) overrides default content-based minimum sizing so flex and grid items can shrink cleanly without overflowing.',
  },
  {
    id: 'tech-06',
    category: 'Technology',
    difficulty: 'Medium',
    question: 'In relational databases, what does ACID stand for regarding transaction guarantees?',
    options: [
      'Atomicity, Consistency, Isolation, Durability',
      'Availability, Concurrency, Indexing, Distribution',
      'Authentication, Compression, Integrity, Delivery',
      'Asynchronous, Cached, Idempotent, Decoupled',
    ],
    correctIndex: 0,
    explanation: 'ACID summarizes four core transactional properties: Atomicity, Consistency, Isolation, and Durability.',
  },
  {
    id: 'tech-07',
    category: 'Technology',
    difficulty: 'Easy',
    question: 'Which data structure follows the Last-In, First-Out (LIFO) principle?',
    options: ['Queue', 'Stack', 'Hash Table', 'Binary Heap'],
    correctIndex: 1,
    explanation: 'A stack pushes and pops elements at the same end, making the most recently inserted element the first removed.',
  },
  {
    id: 'tech-08',
    category: 'Technology',
    difficulty: 'Medium',
    question: 'Why does HTTPS rely on asymmetric cryptography during the TLS handshake before switching to symmetric encryption?',
    options: [
      'Asymmetric keys compress HTML payloads better',
      'Browsers cannot store symmetric ciphers in RAM',
      'Asymmetric crypto safely exchanges session secrets without pre-shared keys',
      'Symmetric algorithms only work over UDP sockets',
    ],
    correctIndex: 2,
    explanation: 'Public-key cryptography authenticates the server and safely establishes a shared session key, which symmetric encryption then uses efficiently for bulk data.',
  },
  {
    id: 'tech-09',
    category: 'Technology',
    difficulty: 'Hard',
    question: 'Which browser performance metric specifically measures visual responsiveness to user interactions such as clicks or key presses?',
    options: ['Largest Contentful Paint (LCP)', 'Cumulative Layout Shift (CLS)', 'Interaction to Next Paint (INP)', 'Time to First Byte (TTFB)'],
    correctIndex: 2,
    explanation: 'Interaction to Next Paint (INP) observes the latency of all click, tap, and keyboard interactions across a page visit and reports the worst high-percentile delay.',
  },
  {
    id: 'tech-10',
    category: 'Technology',
    difficulty: 'Medium',
    question: 'What does Git command "git rebase" do compared to "git merge"?',
    options: [
      'Deletes remote branches automatically',
      'Replays commits sequentially onto a new base commit for a linear history',
      'Compresses binary blobs inside .git/objects',
      'Undoes staged changes without altering commit hashes',
    ],
    correctIndex: 1,
    explanation: 'Rebasing re-applies each commit from your current branch on top of another base commit, creating a clean linear history without a merge commit.',
  },
  {
    id: 'tech-11',
    category: 'Technology',
    difficulty: 'Hard',
    question: 'In distributed systems, what does the CAP theorem state cannot be simultaneously guaranteed during a network partition?',
    options: [
      'Consistency and Availability',
      'Compression and Authentication',
      'Caching and Atomicity',
      'Latency and Encryption',
    ],
    correctIndex: 0,
    explanation: 'During a network partition (P), a distributed data store must choose between returning consistent up-to-date data (C) or remaining available (A) with potentially stale reads.',
  },
  {
    id: 'tech-12',
    category: 'Technology',
    difficulty: 'Easy',
    question: 'Which JavaScript Web API persists key-value strings synchronously across browser sessions for an origin?',
    options: ['sessionStorage', 'localStorage', 'WeakMap', 'BroadcastChannel'],
    correctIndex: 1,
    explanation: 'localStorage stores string key-value pairs per origin without an expiration date, persisting even after the browser tab is closed.',
  },

  // ==================== SCIENCE (12) ====================
  {
    id: 'sci-01',
    category: 'Science',
    difficulty: 'Easy',
    question: 'Which organelle is primarily responsible for producing cellular ATP through aerobic respiration?',
    options: ['Golgi apparatus', 'Ribosome', 'Mitochondrion', 'Lysosome'],
    correctIndex: 2,
    explanation: 'Mitochondria generate most of a eukaryotic cell’s supply of adenosine triphosphate (ATP) via oxidative phosphorylation.',
  },
  {
    id: 'sci-02',
    category: 'Science',
    difficulty: 'Easy',
    question: 'What is the chemical symbol for the element Gold on the periodic table?',
    options: ['Gd', 'Go', 'Ag', 'Au'],
    correctIndex: 3,
    explanation: 'Gold’s chemical symbol is Au, derived from its Latin name "aurum."',
  },
  {
    id: 'sci-03',
    category: 'Science',
    difficulty: 'Easy',
    question: 'Approximately how long does light from the Sun take to reach Earth?',
    options: ['8 seconds', '8 minutes 20 seconds', '2 hours', '1.3 seconds'],
    correctIndex: 1,
    explanation: 'At roughly 150 million kilometers away and ~300,000 km/s, sunlight takes about 500 seconds (8 minutes 20 seconds) to reach Earth.',
  },
  {
    id: 'sci-04',
    category: 'Science',
    difficulty: 'Medium',
    question: 'Which gas makes up the largest percentage of Earth’s dry atmosphere by volume?',
    options: ['Oxygen', 'Argon', 'Carbon dioxide', 'Nitrogen'],
    correctIndex: 3,
    explanation: 'Earth’s dry atmosphere is roughly 78% nitrogen (N₂), 21% oxygen (O₂), and 1% argon plus trace gases.',
  },
  {
    id: 'sci-05',
    category: 'Science',
    difficulty: 'Medium',
    question: 'In Ohm’s Law (V = I × R), if voltage doubles across a constant resistor, what happens to electric current?',
    options: ['It halves', 'It doubles', 'It quadruples', 'It stays unchanged'],
    correctIndex: 1,
    explanation: 'Since current I = V / R and resistance R is constant, doubling voltage V directly doubles the current I.',
  },
  {
    id: 'sci-06',
    category: 'Science',
    difficulty: 'Medium',
    question: 'What is the pH value of pure neutral water at 25°C?',
    options: ['0', '5.5', '7', '14'],
    correctIndex: 2,
    explanation: 'At 25°C, pure water has equal hydronium and hydroxide ion concentrations of 10⁻⁷ M, giving an exact pH of 7.',
  },
  {
    id: 'sci-07',
    category: 'Science',
    difficulty: 'Hard',
    question: 'Which subatomic particle determines the atomic number and chemical identity of an element?',
    options: ['Neutron', 'Proton', 'Valence electron', 'Positron'],
    correctIndex: 1,
    explanation: 'The number of protons in an atom’s nucleus defines its atomic number (Z) and unambiguously determines which element it is.',
  },
  {
    id: 'sci-08',
    category: 'Science',
    difficulty: 'Easy',
    question: 'Which planet in our solar system rotates on an extreme axial tilt of nearly 98 degrees?',
    options: ['Mars', 'Saturn', 'Uranus', 'Neptune'],
    correctIndex: 2,
    explanation: 'Uranus has an axial tilt of about 97.8 degrees, causing it to appear to roll sideways around the Sun.',
  },
  {
    id: 'sci-09',
    category: 'Science',
    difficulty: 'Medium',
    question: 'What physical phenomenon explains why ambulances sound higher in pitch approaching you than moving away?',
    options: ['Rayleigh scattering', 'Doppler effect', 'Refraction', 'Photoelectric shift'],
    correctIndex: 1,
    explanation: 'The Doppler effect compresses sound waves ahead of a moving source (raising frequency) and stretches them behind it (lowering frequency).',
  },
  {
    id: 'sci-10',
    category: 'Science',
    difficulty: 'Hard',
    question: 'During photosynthesis, which molecule provides the electrons and oxygen released as O₂ gas?',
    options: ['Carbon dioxide (CO₂)', 'Glucose (C₆H₁₂O₆)', 'Water (H₂O)', 'Chlorophyll a'],
    correctIndex: 2,
    explanation: 'In the light-dependent reactions, photolysis splits water (H₂O) molecules, releasing O₂ and supplying electrons to Photosystem II.',
  },
  {
    id: 'sci-11',
    category: 'Science',
    difficulty: 'Medium',
    question: 'Which blood cells are primarily responsible for carrying oxygen via hemoglobin?',
    options: ['Platelets', 'Erythrocytes (Red blood cells)', 'Leukocytes (White blood cells)', 'Plasma lymphocytes'],
    correctIndex: 1,
    explanation: 'Red blood cells (erythrocytes) contain iron-rich hemoglobin proteins that bind oxygen in the lungs and deliver it to tissues.',
  },
  {
    id: 'sci-12',
    category: 'Science',
    difficulty: 'Hard',
    question: 'What law states that the total entropy of an isolated thermodynamic system never decreases over time?',
    options: ['First Law of Thermodynamics', 'Second Law of Thermodynamics', 'Boyle’s Law', 'Hooke’s Law'],
    correctIndex: 1,
    explanation: 'The Second Law of Thermodynamics establishes that spontaneous processes increase or conserve total entropy in an isolated system.',
  },

  // ==================== GENERAL KNOWLEDGE (12) ====================
  {
    id: 'gk-01',
    category: 'General Knowledge',
    difficulty: 'Easy',
    question: 'Which ocean is the deepest and largest on Earth by surface area?',
    options: ['Atlantic Ocean', 'Indian Ocean', 'Pacific Ocean', 'Southern Ocean'],
    correctIndex: 2,
    explanation: 'The Pacific Ocean covers roughly 165 million square kilometers and contains the Mariana Trench, Earth’s deepest oceanic point.',
  },
  {
    id: 'gk-02',
    category: 'General Knowledge',
    difficulty: 'Easy',
    question: 'Which city is the capital of Australia?',
    options: ['Sydney', 'Melbourne', 'Canberra', 'Brisbane'],
    correctIndex: 2,
    explanation: 'Canberra was chosen in 1908 as Australia’s federal capital as a planned compromise between Sydney and Melbourne.',
  },
  {
    id: 'gk-03',
    category: 'General Knowledge',
    difficulty: 'Easy',
    question: 'Who painted "The Starry Night" in 1889?',
    options: ['Claude Monet', 'Vincent van Gogh', 'Pablo Picasso', 'Paul Cézanne'],
    correctIndex: 1,
    explanation: 'Dutch post-impressionist painter Vincent van Gogh painted The Starry Night in June 1889 in Saint-Rémy-de-Provence.',
  },
  {
    id: 'gk-04',
    category: 'General Knowledge',
    difficulty: 'Medium',
    question: 'Which European river flows through more countries than any other river in the world?',
    options: ['Rhine', 'Danube', 'Volga', 'Seine'],
    correctIndex: 1,
    explanation: 'The Danube flows through or borders 10 countries from Germany’s Black Forest to the Black Sea.',
  },
  {
    id: 'gk-05',
    category: 'General Knowledge',
    difficulty: 'Medium',
    question: 'In which year was the Universal Declaration of Human Rights adopted by the United Nations General Assembly?',
    options: ['1919', '1945', '1948', '1962'],
    correctIndex: 2,
    explanation: 'The UN General Assembly adopted the Universal Declaration of Human Rights on December 10, 1948 in Paris.',
  },
  {
    id: 'gk-06',
    category: 'General Knowledge',
    difficulty: 'Easy',
    question: 'How many players are on the pitch for a standard football (soccer) team at the start of a match?',
    options: ['9', '10', '11', '12'],
    correctIndex: 2,
    explanation: 'Each football team fields 11 players at a time, consisting of one goalkeeper and ten outfield players.',
  },
  {
    id: 'gk-07',
    category: 'General Knowledge',
    difficulty: 'Medium',
    question: 'Which South American mountain range forms the longest continental mountain chain in the world?',
    options: ['Rocky Mountains', 'Alps', 'Andes', 'Himalayas'],
    correctIndex: 2,
    explanation: 'The Andes span roughly 7,000 km along the western coast of South America through seven countries.',
  },
  {
    id: 'gk-08',
    category: 'General Knowledge',
    difficulty: 'Medium',
    question: 'Who wrote the dystopian novel "1984"?',
    options: ['Aldous Huxley', 'George Orwell', 'Ray Bradbury', 'H. G. Wells'],
    correctIndex: 1,
    explanation: 'English novelist George Orwell published Nineteen Eighty-Four in 1949.',
  },
  {
    id: 'gk-09',
    category: 'General Knowledge',
    difficulty: 'Hard',
    question: 'Which African country has three official capital cities: Pretoria, Cape Town, and Bloemfontein?',
    options: ['Kenya', 'Nigeria', 'South Africa', 'Morocco'],
    correctIndex: 2,
    explanation: 'South Africa splits its governmental branches across Pretoria (executive), Cape Town (legislative), and Bloemfontein (judicial).',
  },
  {
    id: 'gk-10',
    category: 'General Knowledge',
    difficulty: 'Easy',
    question: 'What is the official currency of Japan?',
    options: ['Won', 'Yuan', 'Yen', 'Baht'],
    correctIndex: 2,
    explanation: 'The Japanese yen (¥ / JPY) has been Japan’s official currency since the New Currency Act of 1871.',
  },
  {
    id: 'gk-11',
    category: 'General Knowledge',
    difficulty: 'Medium',
    question: 'Which strait separates Europe (Spain) from Africa (Morocco)?',
    options: ['Bering Strait', 'Strait of Hormuz', 'Strait of Gibraltar', 'Bosphorus Strait'],
    correctIndex: 2,
    explanation: 'The Strait of Gibraltar connects the Atlantic Ocean to the Mediterranean Sea and narrows to ~14 km between Spain and Morocco.',
  },
  {
    id: 'gk-12',
    category: 'General Knowledge',
    difficulty: 'Hard',
    question: 'Which inventor pioneered the modern alternating-current (AC) induction motor in the late 1880s?',
    options: ['Thomas Edison', 'Nikola Tesla', 'James Watt', 'Michael Faraday'],
    correctIndex: 1,
    explanation: 'Nikola Tesla patented the polyphase AC induction motor and power distribution system in 1888.',
  },

  // ==================== APTITUDE (12) ====================
  {
    id: 'apt-01',
    category: 'Aptitude',
    difficulty: 'Easy',
    question: 'What is the next number in the sequence: 3, 7, 15, 31, 63, ___?',
    options: ['95', '126', '127', '131'],
    correctIndex: 2,
    explanation: 'Each term doubles the previous value and adds 1 (or adds consecutive powers of 2: +4, +8, +16, +32, +64), so 63 + 64 = 127.',
  },
  {
    id: 'apt-02',
    category: 'Aptitude',
    difficulty: 'Easy',
    question: 'A product priced at $200 receives a 25% discount. What is the final sale price?',
    options: ['$140', '$150', '$160', '$175'],
    correctIndex: 1,
    explanation: '25% of $200 is $50. Subtracting the discount leaves $200 − $50 = $150.',
  },
  {
    id: 'apt-03',
    category: 'Aptitude',
    difficulty: 'Medium',
    question: 'A train travels 180 km in 2 hours 30 minutes. What is its average speed in km/h?',
    options: ['65 km/h', '72 km/h', '75 km/h', '80 km/h'],
    correctIndex: 1,
    explanation: 'Average speed = Distance ÷ Time = 180 km ÷ 2.5 hours = 72 km/h.',
  },
  {
    id: 'apt-04',
    category: 'Aptitude',
    difficulty: 'Medium',
    question: 'If 6 engineers complete a project sprint in 10 days, how many days would 4 engineers take at the same steady rate?',
    options: ['12 days', '14 days', '15 days', '16 days'],
    correctIndex: 2,
    explanation: 'Total effort is 6 × 10 = 60 engineer-days. Divided among 4 engineers, 60 ÷ 4 = 15 days.',
  },
  {
    id: 'apt-05',
    category: 'Aptitude',
    difficulty: 'Easy',
    question: 'If the ratio of boys to girls in a class of 45 students is 4 : 5, how many girls are in the class?',
    options: ['20', '22', '25', '27'],
    correctIndex: 2,
    explanation: 'There are 4 + 5 = 9 total parts. Each part equals 45 ÷ 9 = 5 students, so girls = 5 × 5 = 25.',
  },
  {
    id: 'apt-06',
    category: 'Aptitude',
    difficulty: 'Medium',
    question: 'A fair six-sided die is rolled once. What is the probability of rolling an even number greater than 2?',
    options: ['1/6', '1/3', '1/2', '2/3'],
    correctIndex: 1,
    explanation: 'Out of 6 faces {1,2,3,4,5,6}, the even numbers strictly greater than 2 are {4, 6} — 2 outcomes out of 6, or 1/3.',
  },
  {
    id: 'apt-07',
    category: 'Aptitude',
    difficulty: 'Medium',
    question: 'What single percentage increase followed by the same percentage reduction always leaves a value lower than the original?',
    options: [
      'A 10% increase then 10% decrease gives 99% of original',
      'A 10% increase then 10% decrease gives 100% of original',
      'A 10% increase then 10% decrease gives 101% of original',
      'Only increases under 5% stay below original',
    ],
    correctIndex: 0,
    explanation: '100 × 1.10 = 110, then 110 × 0.90 = 99, which is 99% of the original (1% lower).',
  },
  {
    id: 'apt-08',
    category: 'Aptitude',
    difficulty: 'Hard',
    question: 'Pipe A fills a tank in 6 hours and Pipe B fills the same tank in 12 hours. Working together, how long do they take?',
    options: ['3 hours', '4 hours', '4.5 hours', '5 hours'],
    correctIndex: 1,
    explanation: 'Combined rate = 1/6 + 1/12 = 3/12 = 1/4 tank per hour, so together they fill it in 4 hours.',
  },
  {
    id: 'apt-09',
    category: 'Aptitude',
    difficulty: 'Medium',
    question: 'At what angle (smaller angle) are the hour and minute hands of a clock at 3:00?',
    options: ['60°', '75°', '90°', '120°'],
    correctIndex: 2,
    explanation: 'At 3:00, the minute hand points to 12 and the hour hand points exactly to 3, spanning 3 of 12 hours = (3/12) × 360° = 90°.',
  },
  {
    id: 'apt-10',
    category: 'Aptitude',
    difficulty: 'Hard',
    question: 'The average of five numbers is 24. If one number is removed, the average of the remaining four is 21. What number was removed?',
    options: ['30', '32', '36', '38'],
    correctIndex: 2,
    explanation: 'Sum of 5 numbers = 5 × 24 = 120. Sum of 4 remaining numbers = 4 × 21 = 84. Removed number = 120 − 84 = 36.',
  },
  {
    id: 'apt-11',
    category: 'Aptitude',
    difficulty: 'Easy',
    question: 'Which number is the odd one out in the pattern: 16, 25, 36, 48, 64?',
    options: ['16', '25', '48', '64'],
    correctIndex: 2,
    explanation: '16 (4²), 25 (5²), 36 (6²), and 64 (8²) are perfect squares; 48 is not a perfect square.',
  },
  {
    id: 'apt-12',
    category: 'Aptitude',
    difficulty: 'Hard',
    question: 'In a row of 30 students facing north, Maya is 11th from the left end. What is her position from the right end?',
    options: ['19th', '20th', '21st', '22nd'],
    correctIndex: 1,
    explanation: 'Position from right = Total − Position from left + 1 = 30 − 11 + 1 = 20th.',
  },
]);

/**
 * Counts questions per category dynamically from QUESTIONS.
 */
export function getCategoryCounts() {
  const counts = {};
  for (const cat of CATEGORIES) {
    counts[cat.id] = 0;
  }
  for (const q of QUESTIONS) {
    counts[q.category] = (counts[q.category] || 0) + 1;
  }
  return counts;
}

/**
 * Builds a randomized session subset matching optional category, difficulty, and count.
 */
export function buildQuizSession({ category = 'All', difficulty = 'All', count = 10 } = {}) {
  let pool = QUESTIONS.filter((q) => {
    const matchCat = category === 'All' || q.category === category;
    const matchDiff = difficulty === 'All' || q.difficulty === difficulty;
    return matchCat && matchDiff;
  });

  if (pool.length === 0) {
    pool = QUESTIONS.filter((q) => category === 'All' || q.category === category);
  }

  // Fisher-Yates shuffle copy for fresh sessions
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy.slice(0, Math.min(count, copy.length));
}
