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
  permissions: string;
  sizeBytes: number;
  section?: SectionId;
  projectSlug?: ProjectSlug;
  read: () => string[];
}

export interface VirtualDirNode {
  kind: 'dir';
  name: string;
  path: string;
  permissions: string;
  children: string[];
  section?: SectionId;
  projectSlug?: ProjectSlug;
}

export type VirtualNode = VirtualFileNode | VirtualDirNode;

const buildProjectFileLines = (slug: ProjectSlug): string[] => {
  const project = PROJECTS_BY_SLUG[slug];
  return [
    `# ${project.name} — ${project.tagline}`,
    `Stack   : ${project.stack.join(', ')}`,
    `Metrics : ${project.metrics.map((m) => `${m.label}: ${m.value}`).join(' | ')}`,
    '',
    ...project.highlights.slice(0, 4).map((h) => `* ${h}`),
    '',
    `Case Study UI: run "xdg-open projects/${project.slug}"`,
  ];
};

const VIRTUAL_NODES: Record<string, VirtualNode> = {
  '/': {
    kind: 'dir',
    name: '/',
    path: '/',
    permissions: 'drwxr-xr-x',
    section: 'home',
    children: [
      'README.md',
      'about.txt',
      'about.md',
      'help.txt',
      'skills.json',
      'education.md',
      'experience',
      'projects',
      'achievements.md',
      'contact.md',
    ],
  },
  '/README.md': {
    kind: 'file',
    name: 'README.md',
    path: '/README.md',
    permissions: '-rw-r--r--',
    sizeBytes: 312,
    section: 'home',
    read: () => [
      `# ${PROFILE.name} (${PROFILE.terminalHost})`,
      `${PROFILE.role} — ${PROFILE.education.institution}`,
      '',
      'Try: ls -la | tree | cat projects/videotube.md | grep -i redis | xdg-open projects/openpulse',
    ],
  },
  '/about.txt': {
    kind: 'file',
    name: 'about.txt',
    path: '/about.txt',
    permissions: '-rw-r--r--',
    sizeBytes: 142,
    section: 'about',
    read: () => [
      'CS undergrad @ WCE Sangli (2027, 8.6 CGPA).',
      'Building fast Node/Python APIs, Redis async pipelines, and multi-agent AI systems.',
    ],
  },
  '/help.txt': {
    kind: 'file',
    name: 'help.txt',
    path: '/help.txt',
    permissions: '-rw-r--r--',
    sizeBytes: 118,
    section: 'home',
    read: () => [
      '[notice] Run "help" to list all available Linux commands in this workspace.',
    ],
  },
  '/about.md': {
    kind: 'file',
    name: 'about.md',
    path: '/about.md',
    permissions: '-rw-r--r--',
    sizeBytes: 428,
    section: 'about',
    read: () => [
      `# ${PROFILE.name}`,
      PROFILE.aboutIntro[0],
      '',
      ...PROFILE.engineeringFocus.map((item) => `* ${item}`),
    ],
  },
  '/skills.json': {
    kind: 'file',
    name: 'skills.json',
    path: '/skills.json',
    permissions: '-rw-r--r--',
    sizeBytes: 512,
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
    permissions: '-rw-r--r--',
    sizeBytes: 196,
    section: 'about',
    read: () => [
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
    permissions: 'drwxr-xr-x',
    section: 'experience',
    children: ['vardaan.md'],
  },
  '/experience/vardaan.md': {
    kind: 'file',
    name: 'vardaan.md',
    path: '/experience/vardaan.md',
    permissions: '-rw-r--r--',
    sizeBytes: 364,
    section: 'experience',
    read: () => {
      const exp = EXPERIENCE_ITEMS[0];
      return [
        `# ${exp.role} — ${exp.projectName}`,
        `Org: ${exp.organization}`,
        exp.summary,
        '',
        ...exp.responsibilities.map((r) => `* ${r}`),
      ];
    },
  },
  '/projects': {
    kind: 'dir',
    name: 'projects',
    path: '/projects',
    permissions: 'drwxr-xr-x',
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
    permissions: 'drwxr-xr-x',
    section: 'projects',
    projectSlug: 'videotube',
    children: ['README.md', 'architecture.md', 'decisions.md'],
  },
  '/projects/videotube/README.md': {
    kind: 'file',
    name: 'README.md',
    path: '/projects/videotube/README.md',
    permissions: '-rw-r--r--',
    sizeBytes: 640,
    section: 'projects',
    projectSlug: 'videotube',
    read: () => buildProjectFileLines('videotube'),
  },
  '/projects/videotube/architecture.md': {
    kind: 'file',
    name: 'architecture.md',
    path: '/projects/videotube/architecture.md',
    permissions: '-rw-r--r--',
    sizeBytes: 310,
    section: 'projects',
    projectSlug: 'videotube',
    read: () => [
      '# VideoTube Architecture',
      'Sync : Client -> Express (Controller) -> Service -> Repository -> PostgreSQL',
      'Async: Express -> BullMQ (Redis) -> Worker -> Redis Pub/Sub -> WebSockets',
    ],
  },
  '/projects/videotube/decisions.md': {
    kind: 'file',
    name: 'decisions.md',
    path: '/projects/videotube/decisions.md',
    permissions: '-rw-r--r--',
    sizeBytes: 490,
    section: 'projects',
    projectSlug: 'videotube',
    read: () =>
      PROJECTS_BY_SLUG.videotube.decisions.map((d) => `* ${d.title}: ${d.chosen}`),
  },
  '/projects/openpulse': {
    kind: 'dir',
    name: 'openpulse',
    path: '/projects/openpulse',
    permissions: 'drwxr-xr-x',
    section: 'projects',
    projectSlug: 'openpulse',
    children: ['README.md', 'architecture.md', 'decisions.md'],
  },
  '/projects/openpulse/README.md': {
    kind: 'file',
    name: 'README.md',
    path: '/projects/openpulse/README.md',
    permissions: '-rw-r--r--',
    sizeBytes: 620,
    section: 'projects',
    projectSlug: 'openpulse',
    read: () => buildProjectFileLines('openpulse'),
  },
  '/projects/openpulse/architecture.md': {
    kind: 'file',
    name: 'architecture.md',
    path: '/projects/openpulse/architecture.md',
    permissions: '-rw-r--r--',
    sizeBytes: 330,
    section: 'projects',
    projectSlug: 'openpulse',
    read: () => [
      '# OpenPulse Architecture',
      'Gateway: React -> Node.js/Express (OAuth + RBAC, 30+ APIs) -> PostgreSQL',
      'RAG    : FastAPI -> SHA-Hash Cache (-90% cost) -> LangChain + ChromaDB -> LLM',
    ],
  },
  '/projects/openpulse/decisions.md': {
    kind: 'file',
    name: 'decisions.md',
    path: '/projects/openpulse/decisions.md',
    permissions: '-rw-r--r--',
    sizeBytes: 420,
    section: 'projects',
    projectSlug: 'openpulse',
    read: () =>
      PROJECTS_BY_SLUG.openpulse.decisions.map((d) => `* ${d.title}: ${d.chosen}`),
  },
  '/projects/voice-agent': {
    kind: 'dir',
    name: 'voice-agent',
    path: '/projects/voice-agent',
    permissions: 'drwxr-xr-x',
    section: 'projects',
    projectSlug: 'voice-agent',
    children: ['README.md', 'architecture.md', 'decisions.md'],
  },
  '/projects/voice-agent/README.md': {
    kind: 'file',
    name: 'README.md',
    path: '/projects/voice-agent/README.md',
    permissions: '-rw-r--r--',
    sizeBytes: 680,
    section: 'projects',
    projectSlug: 'voice-agent',
    read: () => buildProjectFileLines('voice-agent'),
  },
  '/projects/voice-agent/architecture.md': {
    kind: 'file',
    name: 'architecture.md',
    path: '/projects/voice-agent/architecture.md',
    permissions: '-rw-r--r--',
    sizeBytes: 350,
    section: 'projects',
    projectSlug: 'voice-agent',
    read: () => [
      '# Intelligent Voice Agent Architecture',
      'Voice   : Twilio Webhook -> FastAPI (instant filler) -> Google ADK Background Task',
      'Routing : Root Dispatcher -> Billing / Tech Support / Escalation Agents',
      'Feedback: 5 Call States -> +10/-50 Reward -> LLM Self-Reflection -> Runtime Rules',
    ],
  },
  '/projects/voice-agent/decisions.md': {
    kind: 'file',
    name: 'decisions.md',
    path: '/projects/voice-agent/decisions.md',
    permissions: '-rw-r--r--',
    sizeBytes: 480,
    section: 'projects',
    projectSlug: 'voice-agent',
    read: () =>
      PROJECTS_BY_SLUG['voice-agent'].decisions.map((d) => `* ${d.title}: ${d.chosen}`),
  },
  '/projects/videotube.md': {
    kind: 'file',
    name: 'videotube.md',
    path: '/projects/videotube.md',
    permissions: '-rw-r--r--',
    sizeBytes: 640,
    section: 'projects',
    projectSlug: 'videotube',
    read: () => buildProjectFileLines('videotube'),
  },
  '/projects/openpulse.md': {
    kind: 'file',
    name: 'openpulse.md',
    path: '/projects/openpulse.md',
    permissions: '-rw-r--r--',
    sizeBytes: 620,
    section: 'projects',
    projectSlug: 'openpulse',
    read: () => buildProjectFileLines('openpulse'),
  },
  '/projects/voice-agent.md': {
    kind: 'file',
    name: 'voice-agent.md',
    path: '/projects/voice-agent.md',
    permissions: '-rw-r--r--',
    sizeBytes: 680,
    section: 'projects',
    projectSlug: 'voice-agent',
    read: () => buildProjectFileLines('voice-agent'),
  },
  '/projects/architecture.md': {
    kind: 'file',
    name: 'architecture.md',
    path: '/projects/architecture.md',
    permissions: '-rw-r--r--',
    sizeBytes: 510,
    section: 'projects',
    read: () =>
      PROJECTS.flatMap((p) => [
        `# ${p.name}: ${p.diagram.nodes.map((n) => n.label).join(' -> ')}`,
      ]),
  },
  '/projects/decisions.md': {
    kind: 'file',
    name: 'decisions.md',
    path: '/projects/decisions.md',
    permissions: '-rw-r--r--',
    sizeBytes: 720,
    section: 'projects',
    read: () =>
      PROJECTS.flatMap((p) => [
        `# ${p.name}`,
        ...p.decisions.map((d) => `* ${d.title}: ${d.chosen}`),
      ]),
  },
  '/achievements.md': {
    kind: 'file',
    name: 'achievements.md',
    path: '/achievements.md',
    permissions: '-rw-r--r--',
    sizeBytes: 240,
    section: 'achievements',
    read: () => ACHIEVEMENTS.map((a) => `* ${a.title} — ${a.event}`),
  },
  '/contact.md': {
    kind: 'file',
    name: 'contact.md',
    path: '/contact.md',
    permissions: '-rw-r--r--',
    sizeBytes: 180,
    section: 'contact',
    read: () => [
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

export function getAllVirtualFiles(): VirtualFileNode[] {
  return Object.values(VIRTUAL_NODES).filter(
    (node): node is VirtualFileNode => node.kind === 'file',
  );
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
          if (dirPath === '/projects' && ['videotube', 'openpulse', 'voice-agent'].includes(node.name)) {
            return null;
          }
          return {
            name: `${node.name}/`,
            path: node.path,
            kind: 'dir',
            depth,
            section: node.section,
            projectSlug: node.projectSlug,
            children: buildChildren(node.path, depth + 1),
          };
        }
        return {
          name: node.name,
          path: node.path,
          kind: 'file',
          depth,
          section: node.section,
          projectSlug: node.projectSlug,
        };
      })
      .filter((item): item is ExplorerTreeItem => item !== null);
  };

  return buildChildren('/', 0);
}
