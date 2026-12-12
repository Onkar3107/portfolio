import type { SkillGroup } from '../types/portfolio';

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'languages',
    label: 'Programming Languages',
    cliKey: 'languages',
    description: 'Core languages used across backend services, DSA, and tooling.',
    items: ['Python', 'JavaScript', 'TypeScript', 'C++', 'Java'],
  },
  {
    id: 'backend',
    label: 'Backend Engineering',
    cliKey: 'backend',
    description: 'REST API design, service layering, async webhooks, and real-time events.',
    items: ['Node.js', 'Express.js', 'FastAPI'],
  },
  {
    id: 'databases',
    label: 'Databases & Caching',
    cliKey: 'databases_caching',
    description: 'Normalized relational modeling, document stores, queues, and Pub/Sub.',
    items: ['PostgreSQL', 'MongoDB', 'Redis'],
  },
  {
    id: 'ai',
    label: 'AI & Retrieval Systems',
    cliKey: 'ai_retrieval',
    description: 'Multi-agent routing, vector retrieval, and LLM cost optimization.',
    items: ['Google ADK', 'LangChain', 'LangGraph', 'RAG pipelines', 'Gemini API'],
  },
  {
    id: 'infra',
    label: 'Infrastructure & DevOps',
    cliKey: 'infrastructure',
    description: 'Container optimization, version control, and automated CI/CD.',
    items: ['Docker', 'Git', 'GitHub Actions', 'Linux'],
  },
  {
    id: 'core-cs',
    label: 'Core Computer Science',
    cliKey: 'core_cs',
    description: 'Foundational systems and algorithmic problem solving.',
    items: ['Data Structures and Algorithms', 'DBMS', 'Operating Systems', 'OOP'],
  },
];
