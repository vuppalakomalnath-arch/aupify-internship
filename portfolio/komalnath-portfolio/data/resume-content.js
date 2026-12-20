/**
 * Complete Verbatim Extraction of Komalnath_Vuppala_Resume.pdf
 * All sections, bullets, academic scores, and embedded hyperlinks preserved exactly.
 */
export const RESUME_CONTENT = {
  header: {
    name: 'KOMALNATH VUPPALA',
    headline: 'B.Tech Computer Science & Engineering · AI & Full-Stack Developer',
    phone: '+91-9704496190',
    email: 'vuppalakomalnath@gmail.com',
    location: 'Hyderabad, TG',
    links: [
      { label: 'linkedin.com/in/komalnathv', href: 'https://linkedin.com/in/komalnathv' },
      { label: 'github.com/vuppalakomalnath-arch', href: 'https://github.com/vuppalakomalnath-arch' },
    ],
  },
  summary:
    'CSE undergraduate with hands-on experience building production-ready GenAI, RAG, and full-stack platforms using Python, LangChain, ChromaDB, Google Gemini, Node.js, and MongoDB — including an AI-powered customer support agent with RAG, semantic search, and Human-in-the-Loop escalation, and institutional/SaaS platforms with authentication, payments, and real-time features. Additional experience in ML pipelines (XGBoost, Scikit-learn) and AI workflow automation (Make.com). Seeking to contribute to document intelligence and enterprise RAG product engineering.',
  skills: [
    {
      label: 'Languages',
      items: 'Python, JavaScript, C++',
    },
    {
      label: 'GenAI & RAG',
      items:
        'Google Gemini API, LangChain, ChromaDB, Sentence Transformers, Retrieval-Augmented Generation (RAG), Prompt Engineering, Vector Embeddings, Semantic Search, Hybrid Retrieval, Reranking, LLM APIs',
    },
    {
      label: 'AI / ML',
      items:
        'Machine Learning, XGBoost, Scikit-learn, Feature Engineering, Data Preprocessing, Model Evaluation, Probability Calibration',
    },
    {
      label: 'Frameworks',
      items: 'Streamlit, Make.com (Workflow Automation), Agentic AI, Human-in-the-Loop AI',
    },
    {
      label: 'Web & Backend',
      items:
        'React, Next.js, Vite, Node.js, Express.js, HTML, CSS, JavaScript, MongoDB, MySQL, Redis, Socket.IO, JWT, Razorpay, GitHub, VS Code, Jupyter Notebook',
    },
  ],
  projects: [
    {
      title: 'CampusIQ – RAG-Based Institutional College Information Platform',
      stack: 'Next.js, Node.js, Express.js, MongoDB, Gemini/OpenRouter, Vector Search, Redis',
      liveDemoUrl: 'https://campus-iq-nxtwave.vercel.app/dashboard',
      bullets: [
        'Built a Retrieval-Augmented Generation platform enabling students and faculty to query institutional documents and receive grounded answers with source citations.',
        'Implemented document ingestion, OCR, chunking, embeddings, hybrid retrieval, relevance reranking, and confidence-based response generation.',
        'Developed document management, version control, knowledge-base administration, analytics, voice interaction, and multi-turn conversational capabilities.',
      ],
    },
    {
      title: 'Unfazed – Therapist Practice Management SaaS',
      stack: 'React, Vite, Node.js, Express.js, MongoDB, Socket.IO, Razorpay, JWT',
      liveDemoUrl: 'https://unfazzed-unlox.vercel.app/dr-sharma',
      bullets: [
        'Developed an India-first SaaS platform managing therapist profiles, appointment booking, client workflows, payments, clinical documentation, and analytics.',
        'Implemented real-time availability, intake/consent workflows, Razorpay payments, atomic double-booking prevention, and client CRM functionality.',
        'Built privacy-aware clinical documentation, role-based access control, real-time messaging, GST invoicing, and automated API/security tests.',
      ],
    },
    {
      title: 'Persona-Adaptive Customer Support Agent',
      stack: 'Python, Gemini, LangChain, ChromaDB, Streamlit — Jun 2026',
      liveDemoUrl: null,
      bullets: [
        'Developed an AI-powered customer support platform using Google Gemini, LangChain, ChromaDB, and Streamlit, implementing RAG for context-aware, grounded response generation.',
        'Built a semantic search pipeline using Sentence Transformers and ChromaDB to retrieve relevant knowledge base documents via vector embeddings and similarity search.',
        'Engineered persona-aware response generation for Technical Experts, Frustrated Users, and Business Executives through adaptive prompting, improving communication quality.',
        'Designed a confidence-based escalation workflow with Human-in-the-Loop AI, generating structured handoff summaries and reducing unnecessary LLM API calls.',
      ],
    },
    {
      title: 'IPL Match Outcome Prediction – ML Pipeline (Kaggle: AIPL 2026)',
      stack: 'XGBoost, Scikit-learn — 2026',
      liveDemoUrl: null,
      bullets: [
        'Built an XGBoost pipeline predicting 4-class IPL match outcomes with 5-fold cross-validation; engineered 18+ features and applied probability calibration on a 60% win-threshold rule.',
        'Full preprocessing pipeline (encoding, scaling, missing-value handling); evaluated via log-loss, accuracy, and ROC-AUC; published a reproducible GitHub README.',
      ],
    },
  ],
  hackathonsAndCertifications: [
    'UIDAI Data Hackathon 2026 — AI modelling on Aadhaar-ecosystem datasets | Smart Bridge GenAI Hackathon 2026 — Deployed GenAI web app (NxtWave national-level)',
    'AIPL 2026 Kaggle Competition — IPL multi-class probability prediction',
    'Certifications: AI Fundamentals (IBM SkillBuild), Programming Foundations (NxtWave), Make.com Automation (Participation)',
  ],
  education: [
    {
      qualification: 'B.Tech – Computer Science & Engineering, Holy Mary Institute of Technology & Science',
      periodAndScore: 'Expected 2028 | CGPA: 7.93 / 10.00',
    },
    {
      qualification: 'Intermediate (MPC), Mahbub College Junior College',
      periodAndScore: '2022 – 2024 | CGPA: 7.93 / 10.00',
    },
    {
      qualification: 'Secondary Education, BRJC PHS',
      periodAndScore: '2022 | CGPA: 8.30 / 10.00',
    },
  ],
};
