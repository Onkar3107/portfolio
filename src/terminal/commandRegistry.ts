import { PROFILE } from '../data/profile';
import { PROJECTS, PROJECTS_BY_SLUG } from '../data/projects';
import type { ProjectSlug, SectionId } from '../types/portfolio';
import { parseCommandInput } from './parser';
import type { CommandContext, CommandDefinition, CommandResult } from './types';
import {
  cwdToDisplay,
  cwdToPwd,
  getAllVirtualFiles,
  getVirtualNode,
  resolveVirtualPath,
} from './virtualFs';

const PROJECT_SLUGS: ProjectSlug[] = ['videotube', 'openpulse', 'voice-agent'];
const SECTION_NAMES: SectionId[] = [
  'home',
  'about',
  'skills',
  'projects',
  'experience',
  'achievements',
  'contact',
];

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

function buildTreeLines(dirPath: string, prefix = ''): string[] {
  const node = getVirtualNode(dirPath);
  if (!node || node.kind !== 'dir') return [];

  const lines: string[] = [];
  node.children.forEach((child, index) => {
    const isLast = index === node.children.length - 1;
    const connector = isLast ? '└── ' : '├── ';
    const full = dirPath === '/' ? `/${child}` : `${dirPath}/${child}`;
    const childNode = getVirtualNode(full);
    const label = childNode?.kind === 'dir' ? `${child}/` : child;
    lines.push(`${prefix}${connector}${label}`);
    if (childNode?.kind === 'dir') {
      lines.push(...buildTreeLines(full, `${prefix}${isLast ? '    ' : '│   '}`));
    }
  });
  return lines;
}

export const COMMANDS: CommandDefinition[] = [
  {
    name: 'help',
    aliases: ['?'],
    usage: 'help',
    summary: 'List Linux shell commands available in this workspace',
    category: 'identity',
    handler: () => ({
      blocks: [
        {
          type: 'pre',
          text: [
            'onkar-zsh 1.0 (x86_64-pc-linux-gnu)',
            'Usage: <command> [options] [args]',
            '',
            'File & Directory Builtins:',
            '  ls [-la] [path]          list directory contents',
            '  tree [path]              display directory hierarchy',
            '  cd [dir]                 change working directory',
            '  pwd                      print working directory',
            '  cat <file>               print file contents inline',
            '  head [-n N] <file>       print first N lines of a file',
            '  grep [-i] <pat> [file]   search workspace files',
            '  find [pattern]           find files by path',
            '',
            'System & Inspection:',
            '  whoami                   print current user',
            '  id                       print user and group IDs',
            '  uname [-a]               print system info',
            '  env                      print environment variables',
            '  htop                     show projects & verified metrics',
            '  which <cmd>              locate shell command',
            '  man <cmd>                show manual entry for command',
            '  history                  print session command history',
            '  date / echo <text>       system date or stdout echo',
            '  clear                    clear terminal screen',
            '',
            'UI & External Actions:',
            '  xdg-open <target>        open case study, section, or link',
            '  sudo hire onkar          jump to contact channels',
            '',
            'Run "man <command>" for details on any command.',
          ].join('\n'),
        },
      ],
    }),
  },
  {
    name: 'ls',
    usage: 'ls [-la] [path]',
    summary: 'List files and directories',
    category: 'navigation',
    autocompleteArgs: (partial, cwd) => completePath(partial, cwd),
    handler: (args, _raw, ctx) => {
      let longFormat = false;
      let showHidden = false;
      let pathArg: string | undefined;

      for (const arg of args) {
        if (arg.startsWith('-')) {
          if (arg.includes('l')) longFormat = true;
          if (arg.includes('a')) showHidden = true;
        } else if (!pathArg) {
          pathArg = arg;
        }
      }

      const targetPath = pathArg ? resolveVirtualPath(ctx.cwd, pathArg) : ctx.cwd;
      const node = getVirtualNode(targetPath);
      if (!node) {
        return {
          blocks: [
            {
              type: 'error',
              message: `ls: cannot access '${pathArg}': No such file or directory`,
            },
          ],
        };
      }

      if (node.kind === 'file') {
        return {
          blocks: [
            {
              type: 'text',
              text: longFormat
                ? `${node.permissions}  onkar  ${String(node.sizeBytes).padStart(4, ' ')}  ${node.name}`
                : node.name,
            },
          ],
        };
      }

      const entries = showHidden ? ['.', '..', ...node.children] : node.children;

      if (longFormat) {
        const lines = entries.map((child) => {
          if (child === '.' || child === '..') {
            return `drwxr-xr-x  onkar  4096  ${child}/`;
          }
          const childFull = targetPath === '/' ? `/${child}` : `${targetPath}/${child}`;
          const childNode = getVirtualNode(childFull);
          if (!childNode) return child;
          const perms = childNode.permissions;
          const size = childNode.kind === 'dir' ? 4096 : childNode.sizeBytes;
          const label = childNode.kind === 'dir' ? `${child}/` : child;
          return `${perms}  onkar  ${String(size).padStart(4, ' ')}  ${label}`;
        });
        return {
          blocks: lines.map((line) => ({
            type: 'text' as const,
            text: line,
            tone: line.endsWith('/') ? ('accent' as const) : ('default' as const),
          })),
        };
      }

      const formatted = entries.map((child) => {
        if (child === '.' || child === '..') return `${child}/`;
        const childFull = targetPath === '/' ? `/${child}` : `${targetPath}/${child}`;
        return getVirtualNode(childFull)?.kind === 'dir' ? `${child}/` : child;
      });
      return { blocks: [{ type: 'list', items: formatted }] };
    },
  },
  {
    name: 'tree',
    usage: 'tree [path]',
    summary: 'Display directory hierarchy as a tree',
    category: 'navigation',
    autocompleteArgs: (partial, cwd) => completePath(partial, cwd, 'dirs'),
    handler: (args, _raw, ctx) => {
      const targetPath = args[0] ? resolveVirtualPath(ctx.cwd, args[0]) : ctx.cwd;
      const node = getVirtualNode(targetPath);
      if (!node || node.kind !== 'dir') {
        return {
          blocks: [{ type: 'error', message: `tree: '${args[0] ?? ''}' is not a directory` }],
        };
      }
      const header = cwdToDisplay(targetPath);
      const lines = [header, ...buildTreeLines(targetPath)];
      return {
        blocks: [{ type: 'pre', text: lines.join('\n') }],
      };
    },
  },
  {
    name: 'cd',
    usage: 'cd [dir]',
    summary: 'Change current working directory',
    category: 'navigation',
    autocompleteArgs: (partial, cwd) => completePath(partial, cwd, 'dirs'),
    handler: (args, _raw, ctx) => {
      const target = args[0];
      const nextPath = !target || target === '~' || target === '/' ? '/' : resolveVirtualPath(ctx.cwd, target);
      const node = getVirtualNode(nextPath);

      if (!node) {
        return {
          blocks: [
            {
              type: 'error',
              message: `cd: ${target}: No such file or directory`,
              suggestion: 'Run "ls" or "tree" to see directories.',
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
              suggestion: `Use "cat ${target}" to read it.`,
            },
          ],
        };
      }

      const display = cwdToDisplay(nextPath);
      const blocks: CommandResult['blocks'] = [
        { type: 'text', tone: 'muted', text: `cwd -> ${display}` },
      ];
      if (node.projectSlug) {
        blocks.push({
          type: 'text',
          tone: 'accent',
          text: `Inside ${node.projectSlug}. Run "cat README.md" to read or "xdg-open ." to open Case Study UI.`,
        });
      }

      return {
        blocks,
        sideEffect: { setCwd: nextPath },
      };
    },
  },
  {
    name: 'pwd',
    usage: 'pwd',
    summary: 'Print working directory path',
    category: 'navigation',
    handler: (_args, _raw, ctx) => ({
      blocks: [{ type: 'text', text: cwdToPwd(ctx.cwd) }],
    }),
  },
  {
    name: 'cat',
    usage: 'cat <file>',
    summary: 'Print file contents inside the terminal (stays on page)',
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
              suggestion: 'Try "ls" or "find" to locate files.',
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
          tone: line.startsWith('#')
            ? ('accent' as const)
            : line.startsWith('[notice]')
              ? ('warning' as const)
              : ('default' as const),
        })),
      };
    },
  },
  {
    name: 'head',
    usage: 'head [-n N] <file>',
    summary: 'Print the first N lines of a file (default 5)',
    category: 'projects',
    autocompleteArgs: (partial, cwd) => completePath(partial, cwd, 'files-first'),
    handler: (args, _raw, ctx) => {
      let count = 5;
      let fileArg: string | undefined;

      for (let i = 0; i < args.length; i += 1) {
        if (args[i] === '-n' && args[i + 1]) {
          const parsed = Number.parseInt(args[i + 1], 10);
          if (!Number.isNaN(parsed) && parsed > 0) count = parsed;
          i += 1;
        } else if (!args[i].startsWith('-')) {
          fileArg = args[i];
        }
      }

      if (!fileArg) {
        return {
          blocks: [{ type: 'error', message: 'head: missing file operand', suggestion: 'Usage: head [-n 5] <file>' }],
        };
      }
      const resolved = resolveVirtualPath(ctx.cwd, fileArg);
      const node = getVirtualNode(resolved);
      if (!node || node.kind !== 'file') {
        return {
          blocks: [{ type: 'error', message: `head: cannot open '${fileArg}' for reading` }],
        };
      }

      return {
        blocks: node.read().slice(0, count).map((line) => ({
          type: 'text' as const,
          text: line || ' ',
          tone: line.startsWith('#') ? ('accent' as const) : ('default' as const),
        })),
      };
    },
  },
  {
    name: 'grep',
    usage: 'grep [-i] <pattern> [file]',
    summary: 'Search portfolio files for a matching keyword',
    category: 'projects',
    autocompleteArgs: (partial, cwd) => completePath(partial, cwd, 'files-first'),
    handler: (args, _raw, ctx) => {
      const filteredArgs = args.filter((a) => a !== '-i' && a !== '-n');
      const pattern = filteredArgs[0];
      const fileArg = filteredArgs[1];

      if (!pattern) {
        return {
          blocks: [
            {
              type: 'error',
              message: 'grep: missing search pattern',
              suggestion: 'Usage: grep [-i] <pattern> [file] (e.g. grep -i redis)',
            },
          ],
        };
      }

      const needle = pattern.toLowerCase();
      const targetFiles = fileArg
        ? (() => {
            const node = getVirtualNode(resolveVirtualPath(ctx.cwd, fileArg));
            return node && node.kind === 'file' ? [node] : [];
          })()
        : getAllVirtualFiles();

      if (fileArg && targetFiles.length === 0) {
        return {
          blocks: [{ type: 'error', message: `grep: ${fileArg}: No such file` }],
        };
      }

      const matches: string[] = [];
      for (const file of targetFiles) {
        for (const line of file.read()) {
          if (line.toLowerCase().includes(needle)) {
            matches.push(`${cwdToDisplay(file.path)}: ${line.trim()}`);
          }
        }
      }

      if (matches.length === 0) {
        return {
          blocks: [{ type: 'text', tone: 'muted', text: `(no matches for "${pattern}")` }],
        };
      }

      return {
        blocks: matches.slice(0, 14).map((m) => ({ type: 'text' as const, text: m })),
      };
    },
  },
  {
    name: 'find',
    usage: 'find [pattern]',
    summary: 'Find files and directories in the virtual workspace',
    category: 'navigation',
    handler: (args) => {
      const needle = (args[0] ?? '').toLowerCase();
      const allPaths = [
        '~/',
        '~/README.md',
        '~/about.txt',
        '~/about.md',
        '~/help.txt',
        '~/skills.json',
        '~/education.md',
        '~/achievements.md',
        '~/contact.md',
        '~/experience/vardaan.md',
        '~/projects/videotube.md',
        '~/projects/openpulse.md',
        '~/projects/voice-agent.md',
        '~/projects/architecture.md',
        '~/projects/decisions.md',
      ];
      const results = needle ? allPaths.filter((p) => p.toLowerCase().includes(needle)) : allPaths;
      return {
        blocks: results.length
          ? results.map((p) => ({ type: 'text' as const, text: p }))
          : [{ type: 'text', tone: 'muted', text: `(no files matching "${args[0]}")` }],
      };
    },
  },
  {
    name: 'whoami',
    usage: 'whoami',
    summary: 'Print current developer user',
    category: 'identity',
    handler: () => ({
      blocks: [
        { type: 'text', tone: 'accent', text: `${PROFILE.handle} (${PROFILE.name})` },
        { type: 'text', tone: 'muted', text: `${PROFILE.role} · ${PROFILE.education.institution}` },
      ],
    }),
  },
  {
    name: 'id',
    usage: 'id',
    summary: 'Print user identity, role, and groups',
    category: 'identity',
    handler: () => ({
      blocks: [
        {
          type: 'text',
          text: 'uid=1000(onkar) gid=1000(backend) groups=1000(backend),27(docker),999(ai-agents),443(postgres)',
        },
      ],
    }),
  },
  {
    name: 'uname',
    usage: 'uname [-a]',
    summary: 'Print workspace system information',
    category: 'identity',
    handler: (args) => ({
      blocks: [
        {
          type: 'text',
          text: args.includes('-a')
            ? 'Linux wce-sangli 6.12-arch-portfolio #1 SMP x86_64 NodeJS/TypeScript/Python GNU/Linux'
            : 'Linux',
        },
      ],
    }),
  },
  {
    name: 'env',
    usage: 'env',
    summary: 'Print workspace environment variables',
    category: 'identity',
    handler: () => ({
      blocks: [
        { type: 'text', text: `USER=${PROFILE.handle}` },
        { type: 'text', text: `ROLE=${PROFILE.role}` },
        { type: 'text', text: `SCHOOL=${PROFILE.education.institution}` },
        { type: 'text', text: `CGPA=${PROFILE.education.cgpa}` },
        { type: 'text', text: `EMAIL=${PROFILE.contact.email}` },
        { type: 'text', text: 'SHELL=/bin/zsh' },
      ],
    }),
  },
  {
    name: 'htop',
    usage: 'htop',
    summary: 'Inspect portfolio highlights & project metrics in terminal',
    category: 'identity',
    handler: () => ({
      blocks: [
        {
          type: 'table',
          title: 'Active Projects & Verified Metrics',
          headers: ['Service', 'Key Metrics'],
          rows: PROJECTS.map((p) => [
            p.slug,
            p.metrics
              .slice(0, 2)
              .map((m) => `${m.label}: ${m.value}`)
              .join(' | '),
          ]),
        },
      ],
    }),
  },
  {
    name: 'xdg-open',
    aliases: ['open', 'inspect'],
    usage: 'xdg-open <target>',
    summary: 'Open a project Case Study, section, or external link in the UI',
    category: 'actions',
    autocompleteArgs: (partial) =>
      [
        'projects/videotube',
        'projects/openpulse',
        'projects/voice-agent',
        'about',
        'skills',
        'projects',
        'experience',
        'achievements',
        'contact',
        'recruiter',
        'github',
        'linkedin',
        'resume',
        'email',
      ].filter((item) => item.startsWith(partial)),
    handler: (args, _raw, ctx) => {
      const rawTarget = args[0]?.toLowerCase();
      if (!rawTarget) {
        return {
          blocks: [
            {
              type: 'error',
              message: 'xdg-open: missing target',
              suggestion:
                'Usage: xdg-open <projects/videotube|about|projects|recruiter|github|linkedin|resume|email>',
            },
          ],
        };
      }

      if (rawTarget === '.' && ctx.cwd.startsWith('/projects/')) {
        const slug = ctx.cwd.replace('/projects/', '') as ProjectSlug;
        if (PROJECTS_BY_SLUG[slug]) {
          return {
            blocks: [{ type: 'text', tone: 'success', text: `Opening ${PROJECTS_BY_SLUG[slug].name} inspector...` }],
            sideEffect: { selectProject: slug, navigateRoute: `/projects/${slug}` },
          };
        }
      }

      const normalizedProject = rawTarget.replace(/^~?\/?projects\//, '').replace(/\.md$/, '') as ProjectSlug;
      if (PROJECT_SLUGS.includes(normalizedProject)) {
        return {
          blocks: [
            {
              type: 'text',
              tone: 'success',
              text: `Opening ${PROJECTS_BY_SLUG[normalizedProject].name} Case Study...`,
            },
          ],
          sideEffect: {
            selectProject: normalizedProject,
            navigateRoute: `/projects/${normalizedProject}`,
          },
        };
      }

      if (SECTION_NAMES.includes(rawTarget as SectionId)) {
        return {
          blocks: [{ type: 'text', tone: 'success', text: `Navigating to ./${rawTarget} ...` }],
          sideEffect: { navigateSection: rawTarget as SectionId },
        };
      }

      switch (rawTarget) {
        case 'recruiter':
          return {
            blocks: [{ type: 'text', tone: 'success', text: 'Opening Recruiter View...' }],
            sideEffect: { setMode: 'recruiter' },
          };
        case 'website':
          return {
            blocks: [{ type: 'text', tone: 'success', text: 'Returning to full website view...' }],
            sideEffect: { setMode: 'hybrid' },
          };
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
            blocks: [{ type: 'text', tone: 'success', text: `Opening mailto:${PROFILE.contact.email} ...` }],
            sideEffect: { openExternal: `mailto:${PROFILE.contact.email}` },
          };
        case 'resume':
          return {
            blocks: [{ type: 'text', tone: 'accent', text: 'Downloading resume PDF...' }],
            sideEffect: { openResume: true },
          };
        default:
          return {
            blocks: [
              {
                type: 'error',
                message: `xdg-open: unknown target '${args[0]}'`,
                suggestion: 'Try: xdg-open projects/videotube, xdg-open github, xdg-open resume, or xdg-open contact',
              },
            ],
          };
      }
    },
  },
  {
    name: 'which',
    usage: 'which <command>',
    summary: 'Locate a shell builtin command',
    category: 'utility',
    autocompleteArgs: (partial) => COMMANDS.map((c) => c.name).filter((n) => n.startsWith(partial)),
    handler: (args) => {
      const target = args[0]?.toLowerCase();
      if (!target) {
        return { blocks: [{ type: 'error', message: 'which: missing command name' }] };
      }
      const cmd = findCommand(target);
      if (!cmd) {
        return { blocks: [{ type: 'error', message: `${target} not found` }] };
      }
      return { blocks: [{ type: 'text', text: `/usr/local/bin/${cmd.name}` }] };
    },
  },
  {
    name: 'man',
    usage: 'man <command>',
    summary: 'Show manual page for a command',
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
              suggestion: 'Usage: man <command> (e.g. man grep)',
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
              suggestion: 'Run "help" to list commands.',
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
    name: 'date',
    usage: 'date',
    summary: 'Print current system date and time',
    category: 'utility',
    handler: () => ({
      blocks: [{ type: 'text', text: new Date().toString() }],
    }),
  },
  {
    name: 'echo',
    usage: 'echo <text>',
    summary: 'Print text to standard output',
    category: 'utility',
    handler: (args) => ({
      blocks: [{ type: 'text', text: args.join(' ') }],
    }),
  },
  {
    name: 'history',
    usage: 'history',
    summary: 'Print session command history',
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
    summary: 'Clear terminal screen',
    category: 'utility',
    handler: () => ({
      blocks: [],
      sideEffect: { clearTerminal: true },
    }),
  },
  {
    name: 'sudo',
    usage: 'sudo hire onkar',
    summary: 'Jump straight to contact channels',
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
              subtitle: 'Jumping to ./contact — email, GitHub, LinkedIn, and resume.',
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
            message: 'sudo: portfolio shell has no root escalation.',
            suggestion: 'Try "sudo hire onkar" or "cat contact.md".',
          },
        ],
      };
    },
  },
];

export function findCommand(name: string): CommandDefinition | undefined {
  const lower = name.toLowerCase();
  return COMMANDS.find(
    (cmd) => cmd.name === lower || (cmd.aliases && cmd.aliases.includes(lower)),
  );
}

const SECTION_HINTS: Record<string, string> = {
  about: 'Try "cat about.md" to read here, or "xdg-open about" to jump in the UI.',
  skills: 'Try "cat skills.json" to read here, or "xdg-open skills" to jump in the UI.',
  education: 'Try "cat education.md" to read here.',
  experience: 'Try "cat experience/vardaan.md" or "xdg-open experience".',
  projects: 'Try "ls projects" or "xdg-open projects/videotube".',
  achievements: 'Try "cat achievements.md" or "xdg-open achievements".',
  contact: 'Try "cat contact.md", "xdg-open contact", or "sudo hire onkar".',
  recruiter: 'Try "xdg-open recruiter" to open the 10-second Recruiter View.',
  resume: 'Try "xdg-open resume" to download the PDF.',
};

export function executeTerminalCommand(rawInput: string, ctx: CommandContext): CommandResult | null {
  const parsed = parseCommandInput(rawInput);
  if (!parsed.command) {
    return null;
  }

  const def = findCommand(parsed.command);
  if (!def) {
    const sectionHint = SECTION_HINTS[parsed.command];
    if (sectionHint) {
      return {
        blocks: [
          {
            type: 'error',
            message: `zsh: command not found: ${parsed.command}`,
            suggestion: sectionHint,
          },
        ],
      };
    }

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
      bestScore <= 3
        ? `Did you mean "${bestMatch}"? Run "help" to list commands.`
        : 'Run "help" to list Linux commands.';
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
