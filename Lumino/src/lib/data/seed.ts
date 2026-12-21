import type {
  BadgeDefinition,
  CodingChallenge,
  CommunityPost,
  CourseCategory,
  CourseRecord,
  QuizRecord,
} from '@/lib/data/types';

export const SEED_CATEGORIES: CourseCategory[] = [
  {
    id: 'cat-web',
    slug: 'web-development',
    name: 'Web Development',
    description: 'Semantic HTML, modern CSS layouts, and accessible JavaScript.',
  },
  {
    id: 'cat-python',
    slug: 'python',
    name: 'Python Programming',
    description: 'Problem solving, data structures, and clean scripting foundations.',
  },
  {
    id: 'cat-java',
    slug: 'java',
    name: 'Java Foundations',
    description: 'Object-oriented design, collections, and core Java essentials.',
  },
];

export const SEED_COURSES: CourseRecord[] = [
  {
    id: 'course-html-css',
    slug: 'html-css-starter-journey',
    categorySlug: 'web-development',
    ownerId: 'system-instructor',
    instructorName: 'Meera Nair',
    title: 'HTML & CSS Starter Journey',
    shortDescription:
      'Build responsive, accessible layouts using semantic HTML, Flexbox, and CSS Grid with live previews.',
    fullDescription:
      'A hands-on beginner course guiding you from document structure to responsive multi-column grids, custom properties, and accessible interactive states.',
    difficulty: 'beginner',
    priceMinor: 0,
    currency: 'INR',
    status: 'published',
    outcomes: [
      'Write semantic HTML5 landmarks and accessible forms',
      'Compose responsive layouts using CSS Grid and Flexbox',
      'Apply color contrast and reduced-motion best practices',
      'Build and preview layouts live inside LUMIO',
    ],
    prerequisites: ['Basic computer literacy — no prior coding required.'],
    estimatedMinutes: 360,
    updatedAt: '2026-12-20T00:00:00.000Z',
    sections: [
      {
        id: 'sec-html-1',
        title: 'Module 1 · Semantic Foundations',
        position: 1,
        lessons: [
          {
            id: 'les-html-1',
            sectionId: 'sec-html-1',
            title: 'Semantic Landmarks & Document Structure',
            type: 'article',
            durationMinutes: 15,
            isPreview: true,
            isPublished: true,
            position: 1,
            contentMd:
              'Semantic tags like `<header>`, `<nav>`, `<main>`, `<section>`, and `<footer>` give browsers and screen readers a clear map of your page.\n\nUse exactly one `<main>` element per page, maintain a logical heading hierarchy (`h1` → `h2` → `h3`), and provide descriptive labels for interactive controls.',
          },
          {
            id: 'les-html-2',
            sectionId: 'sec-html-1',
            title: 'Practice Lab: Build a Profile Card',
            type: 'coding',
            durationMinutes: 25,
            isPreview: true,
            isPublished: true,
            position: 2,
            contentMd:
              'Open the embedded HTML & CSS sandbox to style a high-contrast learner card with a badge, heading, and accessible spacing.',
            challengeId: 'ch-html-card',
          },
        ],
      },
      {
        id: 'sec-html-2',
        title: 'Module 2 · Responsive Layouts & Check',
        position: 2,
        lessons: [
          {
            id: 'les-html-3',
            sectionId: 'sec-html-2',
            title: 'CSS Grid Columns & Gaps',
            type: 'article',
            durationMinutes: 20,
            isPreview: false,
            isPublished: true,
            position: 1,
            contentMd:
              'Use `grid-template-columns: repeat(3, minmax(0, 1fr))` with `gap` to build clean card grids that collapse gracefully to a single column on small mobile viewports.',
          },
          {
            id: 'les-html-4',
            sectionId: 'sec-html-2',
            title: 'Checkpoint Quiz: HTML & CSS Basics',
            type: 'quiz',
            durationMinutes: 10,
            isPreview: false,
            isPublished: true,
            position: 2,
            contentMd: 'Pass this quick server-graded quiz (67%+) to earn +30 verified XP.',
            quizId: 'quiz-html-basics',
          },
        ],
      },
    ],
  },
  {
    id: 'course-python-dsa',
    slug: 'python-problem-solving',
    categorySlug: 'python',
    ownerId: 'system-instructor',
    instructorName: 'Vikram Rao',
    title: 'Python Problem Solving & Data Structures',
    shortDescription:
      'Master lists, dictionaries, complexity trade-offs, and algorithmic thinking through structured exercises.',
    fullDescription:
      'Learn how to decompose real problems into clean Python functions, pick the right data structure, and verify edge cases systematically.',
    difficulty: 'intermediate',
    priceMinor: 149900, // ₹1,499.00
    currency: 'INR',
    status: 'published',
    outcomes: [
      'Choose between lists, sets, and dictionaries based on lookup cost',
      'Write clean, testable Python functions for common coding patterns',
      'Reason about Big-O time and memory trade-offs',
    ],
    prerequisites: ['Comfort with basic Python variables, loops, and functions.'],
    estimatedMinutes: 540,
    updatedAt: '2026-12-20T00:00:00.000Z',
    sections: [
      {
        id: 'sec-py-1',
        title: 'Module 1 · Hash Maps & Frequency Counting',
        position: 1,
        lessons: [
          {
            id: 'les-py-1',
            sectionId: 'sec-py-1',
            title: 'Why Dictionaries Turn O(n²) into O(n)',
            type: 'article',
            durationMinutes: 18,
            isPreview: true,
            isPublished: true,
            position: 1,
            contentMd:
              'Scanning a list inside a loop takes quadratic time `O(n²)`. Storing seen values in a Python `dict` or `set` enables average `O(1)` lookup and dramatically faster code.',
          },
          {
            id: 'les-py-2',
            sectionId: 'sec-py-1',
            title: 'Coding Challenge: Two Sum',
            type: 'coding',
            durationMinutes: 30,
            isPreview: false,
            isPublished: true,
            position: 2,
            contentMd:
              'Draft your Two Sum solution in Python. Note: authoritative server-side grading requires an isolated execution runner.',
            challengeId: 'ch-py-two-sum',
          },
          {
            id: 'les-py-3',
            sectionId: 'sec-py-1',
            title: 'Checkpoint Quiz: Data Structures',
            type: 'quiz',
            durationMinutes: 10,
            isPreview: false,
            isPublished: true,
            position: 3,
            contentMd: 'Test your intuition on lookup complexity and hash maps.',
            quizId: 'quiz-py-ds',
          },
        ],
      },
    ],
  },
  {
    id: 'course-java-core',
    slug: 'java-oop-essentials',
    categorySlug: 'java',
    ownerId: 'system-instructor',
    instructorName: 'Priya Menon',
    title: 'Java OOP Essentials',
    shortDescription:
      'Build strongly typed, maintainable Java programs using classes, interfaces, and clean encapsulation.',
    fullDescription:
      'A practical foundation in Java object-oriented programming focusing on readable APIs, safe immutability patterns, and collections.',
    difficulty: 'beginner',
    priceMinor: 99900, // ₹999.00
    currency: 'INR',
    status: 'published',
    outcomes: [
      'Design cohesive Java classes and interfaces',
      'Apply encapsulation and immutable value objects',
      'Work confidently with List, Set, and Map collections',
    ],
    prerequisites: ['Basic programming concepts in any language.'],
    estimatedMinutes: 420,
    updatedAt: '2026-12-20T00:00:00.000Z',
    sections: [
      {
        id: 'sec-java-1',
        title: 'Module 1 · Classes & Encapsulation',
        position: 1,
        lessons: [
          {
            id: 'les-java-1',
            sectionId: 'sec-java-1',
            title: 'Designing Clean Value Classes in Java',
            type: 'article',
            durationMinutes: 20,
            isPreview: true,
            isPublished: true,
            position: 1,
            contentMd:
              'Keep fields `private final` whenever state does not need to change. Prefer constructors and factory methods that validate invariants upfront.',
          },
        ],
      },
    ],
  },
];

export const SEED_QUIZZES: QuizRecord[] = [
  {
    id: 'quiz-html-basics',
    courseId: 'course-html-css',
    lessonId: 'les-html-4',
    title: 'HTML & CSS Basics Checkpoint',
    passScorePct: 67,
    maxAttempts: 5,
    questions: [
      {
        id: 'q1',
        prompt: 'Which element should represent the dominant unique content of a page?',
        options: [
          { id: 'a', label: '<div class="main">' },
          { id: 'b', label: '<main>' },
          { id: 'c', label: '<aside>' },
        ],
        correctOptionId: 'b',
        explanation: 'The semantic <main> landmark identifies primary page content for screen readers.',
      },
      {
        id: 'q2',
        prompt: 'Which CSS property defines spacing between Grid rows and columns?',
        options: [
          { id: 'a', label: 'gap' },
          { id: 'b', label: 'padding' },
          { id: 'c', label: 'border-spacing' },
        ],
        correctOptionId: 'a',
        explanation: 'The gap property cleanly controls track spacing in both CSS Grid and Flexbox.',
      },
      {
        id: 'q3',
        prompt: 'What is the minimum WCAG 2.2 AA contrast ratio for normal body text?',
        options: [
          { id: 'a', label: '2.5:1' },
          { id: 'b', label: '3.0:1' },
          { id: 'c', label: '4.5:1' },
        ],
        correctOptionId: 'c',
        explanation: 'Normal text requires at least 4.5:1 contrast against its background.',
      },
    ],
  },
  {
    id: 'quiz-py-ds',
    courseId: 'course-python-dsa',
    lessonId: 'les-py-3',
    title: 'Data Structures Checkpoint',
    passScorePct: 67,
    maxAttempts: 5,
    questions: [
      {
        id: 'pq1',
        prompt: 'What is the average time complexity of key lookup in a Python dictionary?',
        options: [
          { id: 'a', label: 'O(1)' },
          { id: 'b', label: 'O(n)' },
          { id: 'c', label: 'O(n log n)' },
        ],
        correctOptionId: 'a',
        explanation: 'Hash tables give O(1) average-case lookup by key.',
      },
      {
        id: 'pq2',
        prompt: 'Which Python collection automatically deduplicates hashable values?',
        options: [
          { id: 'a', label: 'list' },
          { id: 'b', label: 'tuple' },
          { id: 'c', label: 'set' },
        ],
        correctOptionId: 'c',
        explanation: 'A set stores unique hashable elements.',
      },
    ],
  },
];

export const SEED_CHALLENGES: CodingChallenge[] = [
  {
    id: 'ch-html-card',
    slug: 'lumio-profile-card',
    title: 'Build a High-Contrast Learner Card',
    language: 'html_css',
    difficulty: 'beginner',
    topic: 'CSS Layout',
    instructionsMd:
      'Create a clean learner card using HTML & CSS inside the sandboxed live preview. Ensure strong text contrast and comfortable padding.',
    starterCode: `<style>
  body { background:#fffbf5; font-family:system-ui,sans-serif; padding:24px; color:#1e1b2e; }
  .card { background:#ffffff; border:2px solid #1e1b2e; box-shadow:4px 4px 0 #1e1b2e; border-radius:16px; padding:20px; max-width:360px; }
  .badge { display:inline-block; background:#fde68a; border:2px solid #1e1b2e; border-radius:99px; padding:3px 10px; font-size:12px; font-weight:700; }
  h2 { margin:12px 0 6px; }
  p { margin:0; color:#56516d; font-size:14px; }
</style>
<div class="card">
  <span class="badge">LUMIO PRACTICE</span>
  <h2>Keep Building</h2>
  <p>Edit this HTML &amp; CSS and click Run Live Preview.</p>
</div>`,
    exampleInput: 'HTML + CSS markup',
    exampleOutput: 'Rendered sandboxed card preview',
    isPublished: true,
  },
  {
    id: 'ch-py-two-sum',
    slug: 'python-two-sum',
    title: 'Two Sum (Hash Map)',
    language: 'python',
    difficulty: 'beginner',
    topic: 'Hash Maps',
    instructionsMd:
      'Given a list of integers `nums` and a `target`, return the indices of two distinct numbers that add up to `target`. Aim for O(n) time.',
    starterCode: `def two_sum(nums: list[int], target: int) -> list[int]:
    seen: dict[int, int] = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i
    return []

print(two_sum([2, 7, 11, 15], 9))`,
    exampleInput: 'nums = [2, 7, 11, 15], target = 9',
    exampleOutput: '[0, 1]',
    isPublished: true,
  },
  {
    id: 'ch-js-debounce',
    slug: 'js-sum-unique',
    title: 'Sum of Unique Numbers',
    language: 'javascript',
    difficulty: 'beginner',
    topic: 'Arrays & Sets',
    instructionsMd:
      'Write a function `sumUnique(nums)` that returns the sum of all distinct numbers in an array.',
    starterCode: `function sumUnique(nums) {
  let total = 0;
  for (const n of new Set(nums)) {
    total += n;
  }
  return total;
}

console.log(sumUnique([1, 2, 2, 3, 4, 4]));`,
    exampleInput: '[1, 2, 2, 3, 4, 4]',
    exampleOutput: '10',
    isPublished: true,
  },
  {
    id: 'ch-java-palindrome',
    slug: 'java-palindrome-check',
    title: 'Palindrome Check',
    language: 'java',
    difficulty: 'intermediate',
    topic: 'Strings',
    instructionsMd:
      'Write a method `isPalindrome(String s)` that checks whether a string reads the same forward and backward ignoring case.',
    starterCode: `public class Main {
  static boolean isPalindrome(String s) {
    String clean = s.toLowerCase();
    int left = 0, right = clean.length() - 1;
    while (left < right) {
      if (clean.charAt(left++) != clean.charAt(right--)) return false;
    }
    return true;
  }
  public static void main(String[] args) {
    System.out.println(isPalindrome("Level"));
  }
}`,
    exampleInput: '"Level"',
    exampleOutput: 'true',
    isPublished: true,
  },
];

export const SEED_BADGES: BadgeDefinition[] = [
  {
    id: 'badge-first-lesson',
    slug: 'first-spark',
    name: 'First Spark',
    description: 'Complete your first verified lesson.',
    thresholdType: 'lessons',
    thresholdValue: 1,
  },
  {
    id: 'badge-quiz-pass',
    slug: 'sharp-mind',
    name: 'Sharp Mind',
    description: 'Pass a server-graded checkpoint quiz.',
    thresholdType: 'quizzes',
    thresholdValue: 1,
  },
  {
    id: 'badge-xp-100',
    slug: 'rising-learner',
    name: 'Rising Learner',
    description: 'Earn 100 verified XP from real activities.',
    thresholdType: 'xp',
    thresholdValue: 100,
  },
  {
    id: 'badge-streak-7',
    slug: 'seven-day-rhythm',
    name: '7-Day Rhythm',
    description: 'Maintain a 7-day learning streak.',
    thresholdType: 'streak',
    thresholdValue: 7,
  },
  {
    id: 'badge-course-done',
    slug: 'track-finisher',
    name: 'Track Finisher',
    description: 'Complete every lesson in a course and earn a certificate.',
    thresholdType: 'courses',
    thresholdValue: 1,
  },
];

export const SEED_POSTS: CommunityPost[] = [
  {
    id: 'post-seed-1',
    authorId: 'seed-ananya',
    authorUsername: 'ananya_codes',
    authorDisplayName: 'Ananya R.',
    tag: 'HTML & CSS',
    body: 'Replacing nested layout divs with CSS Grid and gap made my responsive cards way cleaner on mobile.',
    status: 'visible',
    reactionUserIds: ['seed-rohan'],
    comments: [
      {
        id: 'cmt-seed-1',
        authorId: 'seed-rohan',
        authorUsername: 'rohan_py',
        authorDisplayName: 'Rohan K.',
        body: 'Totally agree! minmax(0, 1fr) also prevents awkward horizontal overflow.',
        createdAt: '2026-12-19T10:30:00.000Z',
      },
    ],
    createdAt: '2026-12-19T09:00:00.000Z',
  },
  {
    id: 'post-seed-2',
    authorId: 'seed-rohan',
    authorUsername: 'rohan_py',
    authorDisplayName: 'Rohan K.',
    tag: 'Python',
    body: 'Always test empty lists and duplicate values before submitting hash-map problems—saved me twice today.',
    status: 'visible',
    reactionUserIds: [],
    comments: [],
    createdAt: '2026-12-19T14:15:00.000Z',
  },
];
