import type { ProfileData } from '../types/portfolio';

export const PROFILE: ProfileData = {
  name: 'Onkar Rane',
  handle: 'onkar',
  terminalHost: 'onkar@wce',
  role: 'Backend Developer / Software Engineer',
  statusText: 'OPEN TO SOFTWARE ENGINEERING OPPORTUNITIES',
  heroSummary:
    'Backend developer building reliable APIs, scalable services, and AI-powered applications.',
  heroHighlights: ['Node.js', 'TypeScript', 'PostgreSQL', 'Redis', 'Python', 'FastAPI'],
  aboutIntro: [
    'I am a Computer Science and Engineering undergraduate at Walchand College of Engineering, Sangli (graduating 2027, CGPA 8.6/10) focused on backend systems, API design, and applied AI orchestration.',
    'My work centers on taking real bottlenecks—slow synchronous uploads, uncached LLM inference pipelines, and blocking voice webhooks—and re-architecting them with typed boundaries, background queues, and clear failure handling.',
  ],
  engineeringFocus: [
    'Strict API contracts and layered backend architectures (Controller-Service-Repository)',
    'Asynchronous task processing with Redis, BullMQ, and WebSocket Pub/Sub',
    'Production RAG pipelines, multi-agent routing, and cost-reducing caching layers',
    'Containerization, automated testing, and reproducible CI/CD workflows',
  ],
  education: {
    institution: 'Walchand College of Engineering, Sangli',
    location: 'Sangli, Maharashtra',
    degree: 'B.Tech in Computer Science and Engineering',
    cgpa: '8.6/10',
    graduationYear: '2027',
    period: '2023 – 2027',
  },
  contact: {
    email: 'onkarrane60@gmail.com',
    github: 'https://github.com/Onkar3107',
    githubHandle: 'github.com/Onkar3107',
    linkedin: 'https://linkedin.com/in/onkar-rane',
    linkedinHandle: 'linkedin.com/in/onkar-rane',
  },
  resume: {
    assetPath: '/Onkar_Rane_Resume.pdf',
    suggestedFilename: 'Onkar_Rane_Resume.pdf',
  },
};
