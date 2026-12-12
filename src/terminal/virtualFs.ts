import { ACHIEVEMENTS } from '../data/achievements';
import { EXPERIENCE_ITEMS } from '../data/experience';
import { PROFILE } from '../data/profile';
import { PROJECTS, PROJECTS_BY_SLUG } from '../data/projects';
import { SKILL_GROUPS } from '../data/skills';
import type { ProjectSlug, SectionId } from '../types/portfolio';

export interface VirtualFileNode {
  kind: 'file';
  name: string;
  path: string;
  section?: SectionId;
  projectSlug?: ProjectSlug;
  read: () => string[];
}

export interface VirtualDirNode {
  kind: 'dir';
  name: string;
  path: string;
  children: string[];
  section?: SectionId;
  projectSlug?: ProjectSlug;
}

export type VirtualNode = VirtualFileNode | VirtualDirNode;

const buildProjectFileLines = (slug: ProjectSlug): string[] => {
  const project = PROJECTS_BY_SLUG[slug];
  return [
    `# ${project.name}`,
    project.tagline,
    '',
    `Stack: ${project.stack.join(' · ')}`,
    '',
    '## Problem',
    project.problemStatement,
    '',
    '## Architecture',
    project.architectureSummary,
    '',
    '## Key Highlights',
    ...project.highlights.map((h) => `- ${h}`),
    '',
    '## Verified Metrics',
    ...project.metrics.map((m) => `- ${m.label}: ${m.value} — ${m.explanation}`),
    '',
    `GitHub: ${project.repoUrl}`,
  ];
};

const VIRTUAL_NODES: Record<string, VirtualNode> = {
  '/': {
    kind: 'dir',
    name: '/',
    path: '/',
    section: 'home',
    children: [
      'about.md',
      'skills.json',
      'education.md',
      'experience',
      'projects',
      'achievements.md',
      'contact.md',
    ],
  },
  '/about.md': {
    kind: 'file',
    name: 'about.md',
    path: '/about.md',
    section: 'about',
    read: () => [
      `# ${PROFILE.name} — ${PROFILE.role}`,
      '',
      ...PROFILE.aboutIntro,
      '',
      '## Engineering Focus',
      ...PROFILE.engineeringFocus.map((item) => `- ${item}`),
    ],
  },
  '/skills.json': {
    kind: 'file',
    name: 'skills.json',
    path: '/skills.json',
    section: 'skills',
    read: () => {
      const obj = Object.fromEntries(SKILL_GROUPS.map((g) => [g.cliKey, g.items]));
      return JSON.stringify(obj, null, 2).split('\n');
    },
  },
  '/education.md': {
    kind: 'file',
    name: 'education.md',
    path: '/education.md',
    section: 'about',
    read: () => [
      '# Education',
      `Institution : ${PROFILE.education.institution}`,
      `Degree      : ${PROFILE.education.degree}`,
      `CGPA        : ${PROFILE.education.cgpa}`,
      `Graduation  : ${PROFILE.education.graduationYear} (${PROFILE.education.period})`,
    ],
  },
  '/experience': {
    kind: 'dir',
    name: 'experience',
    path: '/experience',
    section: 'experience',
    children: ['vardaan.md'],
  },
  '/experience/vardaan.md': {
    kind: 'file',
    name: 'vardaan.md',
    path: '/experience/vardaan.md',
    section: 'experience',
    read: () => {
      const exp = EXPERIENCE_ITEMS[0];
      return [
        `# ${exp.role}`,
        `Project      : ${exp.projectName}`,
        `Organization : ${exp.organization}`,
        '',
        exp.summary,
        '',
        '## Responsibilities',
        ...exp.responsibilities.map((r) => `- ${r}`),
      ];
    },
  },
  '/projects': {
    kind: 'dir',
    name: 'projects',
    path: '/projects',
    section: 'projects',
    children: [
      'videotube',
      'openpulse',
      'voice-agent',
      'videotube.md',
      'openpulse.md',
      'voice-agent.md',
      'architecture.md',
      'decisions.md',
    ],
  },
  '/projects/videotube': {
    kind: 'dir',
    name: 'videotube',
    path: '/projects/videotube',
    section: 'projects',
    projectSlug: 'videotube',
    children: ['README.md', 'architecture.md', 'decisions.md'],
  },
  '/projects/videotube/README.md': {
    kind: 'file',
    name: 'README.md',
    path: '/projects/videotube/README.md',
    section: 'projects',
    projectSlug: 'videotube',
    read: () => buildProjectFileLines('videotube'),
  },
  '/projects/videotube/architecture.md': {
    kind: 'file',
    name: 'architecture.md',
    path: '/projects/videotube/architecture.md',
    section: 'projects',
    projectSlug: 'videotube',
    read: () => [
      '# VideoTube Architecture',
      PROJECTS_BY_SLUG.videotube.diagram.summary,
      '',
      'Sync path : Client -> Express API (Controller) -> Service -> Repository -> PostgreSQL',
      'Async path: Express API -> BullMQ (Redis) -> Worker -> Processing -> Redis Pub/Sub -> WebSockets',
    ],
  },
  '/projects/videotube/decisions.md': {
    kind: 'file',
    name: 'decisions.md',
    path: '/projects/videotube/decisions.md',
    section: 'projects',
    projectSlug: 'videotube',
    read: () =>
      PROJECTS_BY_SLUG.videotube.decisions.flatMap((d) => [
        `## ${d.title}`,
        `Chosen      : ${d.chosen}`,
        `Alternatives: ${d.alternatives}`,
        `Trade-offs  : ${d.tradeOffs}`,
        '',
      ]),
  },
  '/projects/openpulse': {
    kind: 'dir',
    name: 'openpulse',
    path: '/projects/openpulse',
    section: 'projects',
    projectSlug: 'openpulse',
    children: ['README.md', 'architecture.md', 'decisions.md'],
  },
  '/projects/openpulse/README.md': {
    kind: 'file',
    name: 'README.md',
    path: '/projects/openpulse/README.md',
    section: 'projects',
    projectSlug: 'openpulse',
    read: () => buildProjectFileLines('openpulse'),
  },
  '/projects/openpulse/architecture.md': {
    kind: 'file',
    name: 'architecture.md',
    path: '/projects/openpulse/architecture.md',
    section: 'projects',
    projectSlug: 'openpulse',
    read: () => [
      '# OpenPulse Architecture',
      PROJECTS_BY_SLUG.openpulse.diagram.summary,
      '',
      'Web Gateway : React Client -> Node.js/Express (OAuth + RBAC, 30+ APIs) -> PostgreSQL',
      'RAG Service : FastAPI -> SHA-Hash Cache (-90% cost) -> LangChain + Sentence Transformers -> ChromaDB -> LLM',
    ],
  },
  '/projects/openpulse/decisions.md': {
    kind: 'file',
    name: 'decisions.md',
    path: '/projects/openpulse/decisions.md',
    section: 'projects',
    projectSlug: 'openpulse',
    read: () =>
      PROJECTS_BY_SLUG.openpulse.decisions.flatMap((d) => [
        `## ${d.title}`,
        `Chosen      : ${d.chosen}`,
        `Alternatives: ${d.alternatives}`,
        `Trade-offs  : ${d.tradeOffs}`,
        '',
      ]),
  },
  '/projects/voice-agent': {
    kind: 'dir',
    name: 'voice-agent',
    path: '/projects/voice-agent',
    section: 'projects',
    projectSlug: 'voice-agent',
    children: ['README.md', 'architecture.md', 'decisions.md'],
  },
  '/projects/voice-agent/README.md': {
    kind: 'file',
    name: 'README.md',
    path: '/projects/voice-agent/README.md',
    section: 'projects',
    projectSlug: 'voice-agent',
    read: () => buildProjectFileLines('voice-agent'),
  },
  '/projects/voice-agent/architecture.md': {
    kind: 'file',
    name: 'architecture.md',
    path: '/projects/voice-agent/architecture.md',
    section: 'projects',
    projectSlug: 'voice-agent',
    read: () => [
      '# Intelligent Voice Agent Architecture',
      PROJECTS_BY_SLUG['voice-agent'].diagram.summary,
      '',
      'Call Flow   : Twilio Webhook -> FastAPI (instant filler) -> Background Google ADK Task',
      'Routing     : Root Dispatcher -> Billing / Technical Support / Escalation Agents',
      'Learning    : 5 Call States -> +10/-50 Reward Scoring -> LLM Self-Reflection -> Runtime Rules',
    ],
  },
  '/projects/voice-agent/decisions.md': {
    kind: 'file',
    name: 'decisions.md',
    path: '/projects/voice-agent/decisions.md',
    section: 'projects',
    projectSlug: 'voice-agent',
    read: () =>
      PROJECTS_BY_SLUG['voice-agent'].decisions.flatMap((d) => [
        `## ${d.title}`,
        `Chosen      : ${d.chosen}`,
        `Alternatives: ${d.alternatives}`,
        `Trade-offs  : ${d.tradeOffs}`,
        '',
      ]),
  },
  '/projects/videotube.md': {
    kind: 'file',
    name: 'videotube.md',
    path: '/projects/videotube.md',
    section: 'projects',
    projectSlug: 'videotube',
    read: () => buildProjectFileLines('videotube'),
  },
  '/projects/openpulse.md': {
    kind: 'file',
    name: 'openpulse.md',
    path: '/projects/openpulse.md',
    section: 'projects',
    projectSlug: 'openpulse',
    read: () => buildProjectFileLines('openpulse'),
  },
  '/projects/voice-agent.md': {
    kind: 'file',
    name: 'voice-agent.md',
    path: '/projects/voice-agent.md',
    section: 'projects',
    projectSlug: 'voice-agent',
    read: () => buildProjectFileLines('voice-agent'),
  },
  '/projects/architecture.md': {
    kind: 'file',
    name: 'architecture.md',
    path: '/projects/architecture.md',
    section: 'projects',
    read: () =>
      PROJECTS.flatMap((p) => [
        `# ${p.name}`,
        p.architectureSummary,
        `Nodes: ${p.diagram.nodes.map((n) => n.label).join(' -> ')}`,
        '',
      ]),
  },
  '/projects/decisions.md': {
    kind: 'file',
    name: 'decisions.md',
    path: '/projects/decisions.md',
    section: 'projects',
    read: () =>
      PROJECTS.flatMap((p) => [
        `# ${p.name} — Engineering Decisions`,
        ...p.decisions.map((d) => `- ${d.title}: ${d.chosen} (Trade-off: ${d.tradeOffs})`),
        '',
      ]),
  },
  '/achievements.md': {
    kind: 'file',
    name: 'achievements.md',
    path: '/achievements.md',
    section: 'achievements',
    read: () => [
      '# Achievements',
      ...ACHIEVEMENTS.map((a) => `- ${a.title} — ${a.event}${a.year ? ` (${a.year})` : ''}`),
    ],
  },
  '/contact.md': {
    kind: 'file',
    name: 'contact.md',
    path: '/contact.md',
    section: 'contact',
    read: () => [
      '# Contact',
      `Email   : ${PROFILE.contact.email}`,
      `GitHub  : ${PROFILE.contact.github}`,
      `LinkedIn: ${PROFILE.contact.linkedin}`,
    ],
  },
};

export function cwdToDisplay(cwd: string): string {
  if (cwd === '/') return '~';
  return `~${cwd}`;
}

export function cwdToPwd(cwd: string): string {
  if (cwd === '/') return '/home/onkar';
  return `/home/onkar${cwd}`;
}

export function resolveVirtualPath(cwd: string, target?: string): string {
  if (!target || target === '~' || target === '~/') {
    return '/';
  }

  let normalizedInput = target.trim();
  if (normalizedInput.startsWith('~/')) {
    normalizedInput = '/' + normalizedInput.slice(2);
  } else if (normalizedInput === '/home/onkar') {
    return '/';
  } else if (normalizedInput.startsWith('/home/onkar/')) {
    normalizedInput = normalizedInput.slice('/home/onkar'.length);
  }

  const baseSegments = normalizedInput.startsWith('/')
    ? []
    : cwd.split('/').filter(Boolean);

  const rawSegments = normalizedInput.split('/').filter(Boolean);
  const stack = [...baseSegments];

  for (const seg of rawSegments) {
    if (seg === '.') continue;
    if (seg === '..') {
      stack.pop();
      continue;
    }
    stack.push(seg);
  }

  return stack.length === 0 ? '/' : `/${stack.join('/')}`;
}

export function getVirtualNode(path: string): VirtualNode | undefined {
  return VIRTUAL_NODES[path];
}

export function listVirtualPaths(): string[] {
  return Object.keys(VIRTUAL_NODES);
}

export interface ExplorerTreeItem {
  name: string;
  path: string;
  kind: 'file' | 'dir';
  depth: number;
  section?: SectionId;
  projectSlug?: ProjectSlug;
  children?: ExplorerTreeItem[];
}

export function getExplorerTree(): ExplorerTreeItem[] {
  const buildChildren = (dirPath: string, depth: number): ExplorerTreeItem[] => {
    const dir = VIRTUAL_NODES[dirPath];
    if (!dir || dir.kind !== 'dir') return [];

    return dir.children
      .map((childName): ExplorerTreeItem | null => {
        const childPath = dirPath === '/' ? `/${childName}` : `${dirPath}/${childName}`;
        const node = VIRTUAL_NODES[childPath];
        if (!node) return null;
        if (node.kind === 'dir') {
          // Keep top-level project folders concise in sidebar (exclude nested duplicates if .md exists)
          if (dirPath === '/projects' && ['videotube', 'openpulse', 'voice-agent'].includes(node.name)) {
            return null;
          }
          return {
            name: `${node.name}/`,
            path: node.path,
            kind: 'dir' as const,
            depth,
            section: node.section,
            projectSlug: node.projectSlug,
            children: buildChildren(node.path, depth + 1),
          };
        }
        return {
          name: node.name,
          path: node.path,
          kind: 'file' as const,
          depth,
          section: node.section,
          projectSlug: node.projectSlug,
        };
      })
      .filter((item): item is ExplorerTreeItem => item !== null);
  };

  return buildChildren('/', 0);
}
