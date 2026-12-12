import { ACHIEVEMENTS } from '../data/achievements';
import { EXPERIENCE_ITEMS } from '../data/experience';
import { PROFILE } from '../data/profile';
import { PROJECTS, PROJECTS_BY_SLUG } from '../data/projects';
import { SKILL_GROUPS } from '../data/skills';
import type { ProjectSlug } from '../types/portfolio';
import { parseCommandInput } from './parser';
import type { CommandContext, CommandDefinition, CommandResult } from './types';
import { cwdToPwd, getVirtualNode, resolveVirtualPath } from './virtualFs';

const PROJECT_SLUGS: ProjectSlug[] = ['videotube', 'openpulse', 'voice-agent'];

function completePath(
  partial: string,
  cwd: string,
  filter: 'all' | 'dirs' | 'files-first' = 'all',
): string[] {
  const hasSlash = partial.includes('/');
  const lastSlash = partial.lastIndexOf('/');
  const dirPart = hasSlash ? partial.slice(0, lastSlash + 1) : '';
  const prefix = hasSlash ? partial.slice(lastSlash + 1) : partial;

  const targetDirPath = dirPart ? resolveVirtualPath(cwd, dirPart) : cwd;
  const dirNode = getVirtualNode(targetDirPath);
  if (!dirNode || dirNode.kind !== 'dir') return [];

  const matching = dirNode.children.filter((child) => child.startsWith(prefix));
  const files = matching.filter((child) => {
    const full = targetDirPath === '/' ? `/${child}` : `${targetDirPath}/${child}`;
    return getVirtualNode(full)?.kind === 'file';
  });
  const dirs = matching.filter((child) => {
    const full = targetDirPath === '/' ? `/${child}` : `${targetDirPath}/${child}`;
    return getVirtualNode(full)?.kind === 'dir';
  });

  if (filter === 'dirs') {
    return dirs.map((child) => `${dirPart}${child}`);
  }
  if (filter === 'files-first') {
    if (files.length > 0) {
      return files.map((child) => `${dirPart}${child}`);
    }
    return dirs.map((child) => `${dirPart}${child}/`);
  }
  return matching.map((child) => `${dirPart}${child}`);
}

function levenshtein(a: string, b: string): number {
  const dp: number[][] = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (__, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[a.length][b.length];
}

export const COMMANDS: CommandDefinition[] = [
  {
    name: 'help',
    aliases: ['?'],
    usage: 'help',
    summary: 'List all available terminal commands',
    category: 'identity',
    handler: () => ({
      blocks: [
        {
          type: 'table',
          title: 'Available Commands',
          headers: ['Command', 'Description'],
          rows: COMMANDS.map((cmd) => [cmd.usage, cmd.summary]),
        },
        {
          type: 'text',
          tone: 'muted',
          text: 'Tip: Press Tab to autocomplete paths/commands, Up/Down for history, Ctrl+L to clear.',
        },
      ],
    }),
  },
  {
    name: 'whoami',
    usage: 'whoami',
    summary: 'Display developer identity and current focus',
    category: 'identity',
    handler: () => ({
      blocks: [
        { type: 'text', tone: 'accent', text: `${PROFILE.name} (${PROFILE.terminalHost})` },
        { type: 'text', text: `${PROFILE.role} — ${PROFILE.education.institution}` },
        { type: 'text', tone: 'muted', text: PROFILE.heroSummary },
      ],
    }),
  },
  {
    name: 'about',
    usage: 'about',
    summary: 'Jump to About section and print profile overview',
    category: 'identity',
    handler: () => ({
      blocks: [
        { type: 'text', tone: 'accent', text: '// about' },
        ...PROFILE.aboutIntro.map((p) => ({ type: 'text' as const, text: p })),
        {
          type: 'list',
          title: 'Engineering Focus',
          items: PROFILE.engineeringFocus,
        },
      ],
      sideEffect: { navigateSection: 'about', navigateRoute: '/#about' },
    }),
  },
  {
    name: 'skills',
    usage: 'skills',
    summary: 'Jump to Skills section and inspect categorized stack',
    category: 'identity',
    handler: () => ({
      blocks: [
        {
          type: 'table',
          title: 'Technical Skills',
          headers: ['Category', 'Technologies'],
          rows: SKILL_GROUPS.map((g) => [g.label, g.items.join(', ')]),
        },
      ],
      sideEffect: { navigateSection: 'skills', navigateRoute: '/#skills' },
    }),
  },
  {
    name: 'education',
    usage: 'education',
    summary: 'Print university, degree, CGPA, and graduation year',
    category: 'identity',
    handler: () => ({
      blocks: [
        {
          type: 'metrics',
          title: 'Education',
          items: [
            { label: 'Institution', value: PROFILE.education.institution },
            { label: 'Degree', value: PROFILE.education.degree },
            { label: 'CGPA', value: PROFILE.education.cgpa },
            { label: 'Graduation', value: PROFILE.education.graduationYear },
          ],
        },
      ],
      sideEffect: { navigateSection: 'about', navigateRoute: '/#about' },
    }),
  },
  {
    name: 'experience',
    usage: 'experience',
    summary: 'Jump to Experience section and show Vardaan details',
    category: 'identity',
    handler: () => {
      const exp = EXPERIENCE_ITEMS[0];
      return {
        blocks: [
          { type: 'text', tone: 'accent', text: `${exp.role} — ${exp.projectName}` },
          { type: 'text', text: exp.summary },
          { type: 'list', title: 'Key Work', items: exp.responsibilities },
        ],
        sideEffect: { navigateSection: 'experience', navigateRoute: '/#experience' },
      };
    },
  },
  {
    name: 'achievements',
    usage: 'achievements',
    summary: 'Jump to Achievements section and list recognitions',
    category: 'identity',
    handler: () => ({
      blocks: [
        {
          type: 'table',
          title: 'Achievements',
          headers: ['Recognition', 'Event'],
          rows: ACHIEVEMENTS.map((a) => [a.title, a.event]),
        },
      ],
      sideEffect: { navigateSection: 'achievements', navigateRoute: '/#achievements' },
    }),
  },
  {
    name: 'contact',
    usage: 'contact',
    summary: 'Jump to Contact section and list email/social links',
    category: 'identity',
    handler: () => ({
      blocks: [
        {
          type: 'links',
          title: 'Contact Channels',
          links: [
            { label: 'Email', value: PROFILE.contact.email, href: `mailto:${PROFILE.contact.email}` },
            { label: 'GitHub', value: PROFILE.contact.githubHandle, href: PROFILE.contact.github },
            { label: 'LinkedIn', value: PROFILE.contact.linkedinHandle, href: PROFILE.contact.linkedin },
          ],
        },
      ],
      sideEffect: { navigateSection: 'contact', navigateRoute: '/#contact' },
    }),
  },
  {
    name: 'projects',
    usage: 'projects',
    summary: 'List featured engineering projects and jump to Projects',
    category: 'projects',
    handler: () => ({
      blocks: PROJECTS.map((p) => ({
        type: 'project-summary' as const,
        slug: p.slug,
        name: p.name,
        tagline: p.tagline,
        stack: p.stack.slice(0, 6),
        metrics: p.metrics.slice(0, 3).map((m) => ({ label: m.label, value: m.value })),
      })),
      sideEffect: { navigateSection: 'projects', navigateRoute: '/#projects' },
    }),
  },
  {
    name: 'inspect',
    usage: 'inspect <videotube|openpulse|voice-agent>',
    summary: 'Open interactive Project Inspector for a project',
    category: 'projects',
    autocompleteArgs: (partial) => PROJECT_SLUGS.filter((slug) => slug.startsWith(partial)),
    handler: (args) => {
      const target = args[0]?.toLowerCase() as ProjectSlug | undefined;
      if (!target) {
        return {
          blocks: [
            {
              type: 'error',
              message: 'inspect: missing project slug',
              suggestion: 'Usage: inspect <videotube|openpulse|voice-agent>',
            },
          ],
        };
      }
      const project = PROJECTS_BY_SLUG[target];
      if (!project) {
        return {
          blocks: [
            {
              type: 'error',
              message: `inspect: unknown project '${args[0]}'`,
              suggestion: 'Available projects: videotube, openpulse, voice-agent',
            },
          ],
        };
      }
      return {
        blocks: [
          {
            type: 'project-summary',
            slug: project.slug,
            name: project.name,
            tagline: project.tagline,
            stack: project.stack,
            metrics: project.metrics.map((m) => ({ label: m.label, value: m.value })),
          },
          {
            type: 'diagram',
            title: `${project.name} Flow`,
            lines: [project.diagram.summary],
          },
        ],
        sideEffect: {
          selectProject: project.slug,
          navigateRoute: `/projects/${project.slug}`,
        },
      };
    },
  },
  {
    name: 'pwd',
    usage: 'pwd',
    summary: 'Print current virtual working directory',
    category: 'navigation',
    handler: (_args, _raw, ctx) => ({
      blocks: [{ type: 'text', text: cwdToPwd(ctx.cwd) }],
    }),
  },
  {
    name: 'ls',
    usage: 'ls [path]',
    summary: 'List files and directories in the virtual workspace',
    category: 'navigation',
    autocompleteArgs: (partial, cwd) => completePath(partial, cwd, 'files-first'),
    handler: (args, _raw, ctx) => {
      const targetPath = args[0] ? resolveVirtualPath(ctx.cwd, args[0]) : ctx.cwd;
      const node = getVirtualNode(targetPath);
      if (!node) {
        return {
          blocks: [
            {
              type: 'error',
              message: `ls: cannot access '${args[0]}': No such file or directory`,
            },
          ],
        };
      }
      if (node.kind === 'file') {
        return {
          blocks: [{ type: 'text', text: node.name }],
        };
      }
      const formatted = node.children.map((child) => {
        const childFull = targetPath === '/' ? `/${child}` : `${targetPath}/${child}`;
        const childNode = getVirtualNode(childFull);
        return childNode?.kind === 'dir' ? `${child}/` : child;
      });
      return {
        blocks: [{ type: 'list', items: formatted }],
      };
    },
  },
  {
    name: 'cd',
    usage: 'cd [directory]',
    summary: 'Change virtual directory and sync portfolio view',
    category: 'navigation',
    autocompleteArgs: (partial, cwd) => completePath(partial, cwd, 'dirs'),
    handler: (args) => {
      const arg = args[0];
      if (!arg || arg === '~' || arg === '/') {
        return {
          blocks: [{ type: 'text', tone: 'muted', text: 'Switched directory to ~' }],
          sideEffect: { setCwd: '/', selectProject: null, navigateSection: 'home', navigateRoute: '/' },
        };
      }
      // Always checked inside resolveVirtualPath with ctx in wrapper? Let's pass cwd from handler args!
      return {
        blocks: [{ type: 'text', text: `cd: ${arg}` }],
      };
    },
  },
  {
    name: 'cat',
    usage: 'cat <file>',
    summary: 'Read markdown or JSON portfolio files',
    category: 'projects',
    autocompleteArgs: (partial, cwd) => completePath(partial, cwd, 'files-first'),
    handler: (args, _raw, ctx) => {
      if (!args[0]) {
        return {
          blocks: [
            {
              type: 'error',
              message: 'cat: missing file operand',
              suggestion: 'Usage: cat <file> (e.g. cat projects/videotube.md)',
            },
          ],
        };
      }
      const resolved = resolveVirtualPath(ctx.cwd, args[0]);
      const node = getVirtualNode(resolved);
      if (!node) {
        return {
          blocks: [
            {
              type: 'error',
              message: `cat: ${args[0]}: No such file or directory`,
              suggestion: 'Try "ls" or "ls projects" to inspect available files.',
            },
          ],
        };
      }
      if (node.kind === 'dir') {
        return {
          blocks: [
            {
              type: 'error',
              message: `cat: ${args[0]}: Is a directory`,
              suggestion: `Try "ls ${args[0]}" instead.`,
            },
          ],
        };
      }
      return {
        blocks: node.read().map((line) => ({
          type: 'text' as const,
          text: line || ' ',
          tone: line.startsWith('#') ? ('accent' as const) : ('default' as const),
        })),
        sideEffect: {
          navigateSection: node.section,
          selectProject: node.projectSlug ?? undefined,
          navigateRoute: node.projectSlug
            ? `/projects/${node.projectSlug}`
            : node.section
              ? `/#${node.section}`
              : undefined,
        },
      };
    },
  },
  {
    name: 'open',
    usage: 'open <github|linkedin|resume|email>',
    summary: 'Open GitHub, LinkedIn, Resume download, or email action',
    category: 'actions',
    autocompleteArgs: (partial) =>
      ['github', 'linkedin', 'resume', 'email'].filter((item) => item.startsWith(partial)),
    handler: (args) => {
      const target = args[0]?.toLowerCase();
      if (!target) {
        return {
          blocks: [
            {
              type: 'error',
              message: 'open: missing target',
              suggestion: 'Usage: open <github|linkedin|resume|email>',
            },
          ],
        };
      }
      switch (target) {
        case 'github':
          return {
            blocks: [{ type: 'text', tone: 'success', text: `Opening ${PROFILE.contact.github} ...` }],
            sideEffect: { openExternal: PROFILE.contact.github },
          };
        case 'linkedin':
          return {
            blocks: [{ type: 'text', tone: 'success', text: `Opening ${PROFILE.contact.linkedin} ...` }],
            sideEffect: { openExternal: PROFILE.contact.linkedin },
          };
        case 'email':
          return {
            blocks: [{ type: 'text', tone: 'success', text: `Opening mail client for ${PROFILE.contact.email} ...` }],
            sideEffect: { openExternal: `mailto:${PROFILE.contact.email}` },
          };
        case 'resume':
          return {
            blocks: [{ type: 'text', tone: 'accent', text: 'Opening resume download...' }],
            sideEffect: { openResume: true },
          };
        default:
          return {
            blocks: [
              {
                type: 'error',
                message: `open: unknown target '${args[0]}'`,
                suggestion: 'Supported targets: github, linkedin, resume, email',
              },
            ],
          };
      }
    },
  },
  {
    name: 'resume',
    usage: 'resume',
    summary: 'Trigger resume download / asset dialog',
    category: 'actions',
    handler: () => ({
      blocks: [{ type: 'text', tone: 'accent', text: 'Launching resume download handler...' }],
      sideEffect: { openResume: true },
    }),
  },
  {
    name: 'recruiter',
    usage: 'recruiter',
    summary: 'Toggle concise Recruiter View presentation mode',
    category: 'actions',
    handler: () => ({
      blocks: [{ type: 'text', tone: 'success', text: 'Switching to Recruiter View...' }],
      sideEffect: { setMode: 'recruiter' },
    }),
  },
  {
    name: 'mode',
    usage: 'mode <website|terminal|recruiter>',
    summary: 'Switch workspace view mode',
    category: 'actions',
    autocompleteArgs: (partial) =>
      ['website', 'terminal', 'recruiter'].filter((m) => m.startsWith(partial)),
    handler: (args) => {
      const m = args[0]?.toLowerCase();
      if (m === 'website' || m === 'hybrid') {
        return {
          blocks: [{ type: 'text', tone: 'success', text: 'Switched to Hybrid Website + Terminal mode.' }],
          sideEffect: { setMode: 'hybrid' },
        };
      }
      if (m === 'terminal') {
        return {
          blocks: [{ type: 'text', tone: 'success', text: 'Expanded Terminal Workspace mode.' }],
          sideEffect: { setMode: 'terminal' },
        };
      }
      if (m === 'recruiter') {
        return {
          blocks: [{ type: 'text', tone: 'success', text: 'Switched to Recruiter View.' }],
          sideEffect: { setMode: 'recruiter' },
        };
      }
      return {
        blocks: [
          {
            type: 'error',
            message: `mode: invalid mode '${args[0] ?? ''}'`,
            suggestion: 'Usage: mode <website|terminal|recruiter>',
          },
        ],
      };
    },
  },
  {
    name: 'date',
    usage: 'date',
    summary: 'Print current local date and time',
    category: 'utility',
    handler: () => ({
      blocks: [{ type: 'text', text: new Date().toString() }],
    }),
  },
  {
    name: 'echo',
    usage: 'echo <text>',
    summary: 'Print safe plain text to terminal output',
    category: 'utility',
    handler: (args) => ({
      blocks: [{ type: 'text', text: args.join(' ') }],
    }),
  },
  {
    name: 'history',
    usage: 'history',
    summary: 'Display commands executed in this session',
    category: 'utility',
    handler: (_args, _raw, ctx) => {
      if (ctx.history.length === 0) {
        return { blocks: [{ type: 'text', tone: 'muted', text: '(history is empty)' }] };
      }
      return {
        blocks: ctx.history.map((item, idx) => ({
          type: 'text' as const,
          text: `${String(idx + 1).padStart(3, ' ')}  ${item}`,
        })),
      };
    },
  },
  {
    name: 'clear',
    aliases: ['cls'],
    usage: 'clear',
    summary: 'Clear terminal output history',
    category: 'utility',
    handler: () => ({
      blocks: [],
      sideEffect: { clearTerminal: true },
    }),
  },
  {
    name: 'man',
    usage: 'man <command>',
    summary: 'Show manual documentation for a command',
    category: 'utility',
    autocompleteArgs: (partial) => COMMANDS.map((c) => c.name).filter((n) => n.startsWith(partial)),
    handler: (args) => {
      const target = args[0]?.toLowerCase();
      if (!target) {
        return {
          blocks: [
            {
              type: 'error',
              message: 'What manual page do you want?',
              suggestion: 'Usage: man <command> (e.g. man cat)',
            },
          ],
        };
      }
      const cmd = findCommand(target);
      if (!cmd) {
        return {
          blocks: [
            {
              type: 'error',
              message: `No manual entry for ${target}`,
              suggestion: 'Run "help" to see all documented commands.',
            },
          ],
        };
      }
      return {
        blocks: [
          { type: 'text', tone: 'accent', text: `NAME: ${cmd.name}` },
          { type: 'text', text: `SYNOPSIS: ${cmd.usage}` },
          { type: 'text', text: `DESCRIPTION: ${cmd.summary}` },
          ...(cmd.aliases?.length
            ? [{ type: 'text' as const, tone: 'muted' as const, text: `ALIASES: ${cmd.aliases.join(', ')}` }]
            : []),
        ],
      };
    },
  },
  {
    name: 'sudo',
    usage: 'sudo hire onkar',
    summary: 'Shortcut alias to open the contact interface',
    category: 'actions',
    autocompleteArgs: (partial) => (partial.startsWith('h') || !partial ? ['hire onkar'] : []),
    handler: (args) => {
      const joined = args.join(' ').toLowerCase();
      if (joined === 'hire onkar') {
        return {
          blocks: [
            {
              type: 'contact-action',
              title: 'Contact interface unlocked',
              subtitle:
                'No privilege escalation needed—jumping straight to contact details and recruiter summary.',
            },
          ],
          sideEffect: {
            navigateSection: 'contact',
            navigateRoute: '/#contact',
          },
        };
      }
      return {
        blocks: [
          {
            type: 'error',
            message: 'sudo: this is a portfolio shell without system privileges.',
            suggestion: 'Try "sudo hire onkar" or "contact".',
          },
        ],
      };
    },
  },
];

// Patch `cd` handler so it properly uses `ctx.cwd`
const cdCommand = COMMANDS.find((c) => c.name === 'cd');
if (cdCommand) {
  cdCommand.handler = (args, _raw, ctx) => {
    const target = args[0];
    if (!target || target === '~' || target === '~/') {
      return {
        blocks: [{ type: 'text', tone: 'muted', text: 'cwd -> ~' }],
        sideEffect: {
          setCwd: '/',
          selectProject: null,
          navigateSection: 'home',
          navigateRoute: '/',
        },
      };
    }

    const nextPath = resolveVirtualPath(ctx.cwd, target);
    const node = getVirtualNode(nextPath);
    if (!node) {
      return {
        blocks: [
          {
            type: 'error',
            message: `cd: ${target}: No such file or directory`,
            suggestion: 'Try "ls" or "cd projects/videotube"',
          },
        ],
      };
    }
    if (node.kind !== 'dir') {
      return {
        blocks: [
          {
            type: 'error',
            message: `cd: ${target}: Not a directory`,
            suggestion: `Use "cat ${target}" to read this file.`,
          },
        ],
      };
    }

    return {
      blocks: [{ type: 'text', tone: 'muted', text: `cwd -> ${nextPath === '/' ? '~' : `~${nextPath}`}` }],
      sideEffect: {
        setCwd: nextPath,
        selectProject: node.projectSlug ?? null,
        navigateSection: node.section,
        navigateRoute: node.projectSlug
          ? `/projects/${node.projectSlug}`
          : node.section
            ? `/#${node.section}`
            : '/',
      },
    };
  };
}

export function findCommand(name: string): CommandDefinition | undefined {
  const lower = name.toLowerCase();
  return COMMANDS.find(
    (cmd) => cmd.name === lower || (cmd.aliases && cmd.aliases.includes(lower)),
  );
}

export function executeTerminalCommand(rawInput: string, ctx: CommandContext): CommandResult | null {
  const parsed = parseCommandInput(rawInput);
  if (!parsed.command) {
    return null;
  }

  const def = findCommand(parsed.command);
  if (!def) {
    const candidates = COMMANDS.map((c) => c.name);
    let bestMatch = '';
    let bestScore = Infinity;
    for (const candidate of candidates) {
      const dist = levenshtein(parsed.command, candidate);
      if (dist < bestScore) {
        bestScore = dist;
        bestMatch = candidate;
      }
    }
    const suggestion =
      bestScore <= 3 ? `Did you mean "${bestMatch}"? Type "help" for all commands.` : 'Type "help" to list available commands.';
    return {
      blocks: [
        {
          type: 'error',
          message: `zsh: command not found: ${parsed.command}`,
          suggestion,
        },
      ],
    };
  }

  return def.handler(parsed.args, rawInput, ctx);
}
