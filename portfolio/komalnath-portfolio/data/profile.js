/**
 * Verified Personal & Academic Profile Data
 * Primary Sources: Komalnath_Vuppala_Resume.pdf & Public GitHub Profile
 */
export const PROFILE = {
  fullName: 'Komalnath Vuppala',
  wordmarkUpper: 'KOMALNATH',
  wordmarkLower: 'VUPPALA',
  role: 'AI Developer',
  eyebrow: 'AI DEVELOPER / COMPUTER SCIENCE ENGINEERING',
  headlinePrefix: 'Building ',
  headlineEmphasis: 'Intelligent Solutions.',
  headlineSuffix: ' Creating Meaningful Digital Experiences.',
  heroSummary:
    "I'm Komalnath Vuppala, an AI Developer passionate about Artificial Intelligence, intelligent automation and building practical software applications that solve real-world problems.",
  heroCaption: 'BASED IN HYDERABAD, INDIA / GRADUATING 2028',
  portrait: {
    src: 'assets/images/komalnath-portrait-cutout.png',
    alt: 'Portrait of Komalnath Vuppala, AI Developer',
    width: 1024,
    height: 1008,
  },
  aboutHeading: 'About the Developer',
  aboutStatement: 'Curiosity drives the questions. Engineering turns them into solutions.',
  aboutParagraphs: [
    "I'm currently pursuing my B.Tech in Computer Science Engineering at Holy Mary Institute of Technology and Science, with an expected graduation year of 2028.",
    'My interests span Artificial Intelligence, intelligent automation and full-stack development. I enjoy exploring emerging technologies and translating ideas into practical digital products.',
  ],
  aboutSpecs: [
    { label: 'IDENTITY', value: 'Komalnath Vuppala' },
    { label: 'DISCIPLINE', value: 'Artificial Intelligence & Software Development' },
    { label: 'EDUCATION', value: 'B.Tech – Computer Science Engineering' },
    { label: 'INSTITUTION', value: 'Holy Mary Institute of Technology and Science' },
    { label: 'GRADUATION', value: '2028 (CGPA 7.93 / 10.00)' },
    { label: 'LOCATION', value: 'Hyderabad, India' },
  ],
  location: 'Hyderabad, Telangana, India',
  email: 'vuppalakomalnath@gmail.com',
  links: {
    github: 'https://github.com/vuppalakomalnath-arch',
    linkedin: 'https://www.linkedin.com/in/komalnathv',
    resumeLocal: 'assets/documents/Komalnath_Vuppala_Resume.pdf',
    resumeDriveShare:
      'https://drive.google.com/file/d/1_7oPBEdqKNpANuzGAMXrVBiRsmarjccS/view?usp=drive_link',
    resumeDrivePreview:
      'https://drive.google.com/file/d/1_7oPBEdqKNpANuzGAMXrVBiRsmarjccS/preview',
  },
  skillRows: [
    {
      index: '01',
      category: 'ARTIFICIAL INTELLIGENCE',
      classification: 'GENAI / RAG / ML',
      description:
        'Google Gemini API, LangChain, ChromaDB, Sentence Transformers, Retrieval-Augmented Generation (RAG), Prompt Engineering, Vector Embeddings, Semantic & Hybrid Retrieval, Agentic AI, Human-in-the-Loop AI, Make.com, XGBoost, Scikit-learn.',
    },
    {
      index: '02',
      category: 'FRONTEND ENGINEERING',
      classification: 'WEB INTERFACES',
      description:
        'HTML5, CSS3, JavaScript (ES6+), TypeScript, React, Next.js, Vite, Tailwind CSS, Streamlit.',
    },
    {
      index: '03',
      category: 'MOBILE DEVELOPMENT',
      classification: 'CROSS-PLATFORM',
      description:
        'React Native, Expo, TypeScript.',
    },
    {
      index: '04',
      category: 'BACKEND & DATA',
      classification: 'SYSTEMS & STORAGE',
      description:
        'Node.js, Express.js, Python, C++, Supabase, PostgreSQL, Prisma, PostGIS, MongoDB, MySQL, Redis, Socket.IO, REST APIs, JWT, Razorpay.',
    },
    {
      index: '05',
      category: 'DEVELOPMENT TOOLS',
      classification: 'WORKFLOW & DEPLOY',
      description:
        'Git, GitHub, VS Code, Antigravity IDE, Jupyter Notebook, Vercel, Render.',
    },
  ],
  architectureStages: [
    {
      code: '01',
      title: 'DATA INGESTION',
      description: 'Input and information retrieval.',
    },
    {
      code: '02',
      title: 'REASONING LAYER',
      description: 'AI models, contextual processing and intelligent decision-making.',
    },
    {
      code: '03',
      title: 'APPLICATION LAYER',
      description: 'Software integration and user-facing interfaces.',
    },
    {
      code: '04',
      title: 'HUMAN INTERACTION',
      description: 'Useful product experiences and user feedback.',
    },
  ],
  /**
   * Contact form endpoint configuration.
   * Configure a real Formspree / Web3Forms / backend endpoint URL here before deployment.
   * Leave empty ('') to guide visitors via a prefilled mailto action without fake success messages.
   */
  contactEndpoint: '',
};
