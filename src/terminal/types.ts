import type { InterfaceMode, ProjectSlug, SectionId } from '../types/portfolio';

export type TerminalOutputBlock =
  | { type: 'text'; text: string; tone?: 'default' | 'muted' | 'accent' | 'success' | 'warning' }
  | { type: 'pre'; text: string }
  | { type: 'list'; title?: string; items: string[] }
  | {
      type: 'table';
      title?: string;
      headers: string[];
      rows: string[][];
    }
  | {
      type: 'links';
      title?: string;
      links: { label: string; value: string; href?: string; action?: 'resume' | 'contact' }[];
    }
  | {
      type: 'project-summary';
      slug: ProjectSlug;
      name: string;
      tagline: string;
      stack: string[];
      metrics: { label: string; value: string }[];
    }
  | {
      type: 'diagram';
      title: string;
      lines: string[];
    }
  | {
      type: 'metrics';
      title: string;
      items: { label: string; value: string; note?: string }[];
    }
  | {
      type: 'error';
      message: string;
      suggestion?: string;
    }
  | {
      type: 'contact-action';
      title: string;
      subtitle: string;
    };

export interface TerminalSideEffect {
  navigateSection?: SectionId;
  selectProject?: ProjectSlug | null;
  navigateRoute?: string;
  setCwd?: string;
  openResume?: boolean;
  openExternal?: string;
  openContactModal?: boolean;
  setMode?: InterfaceMode;
  clearTerminal?: boolean;
}

export interface CommandContext {
  cwd: string;
  history: string[];
}

export interface CommandResult {
  blocks: TerminalOutputBlock[];
  sideEffect?: TerminalSideEffect;
}

export interface CommandDefinition {
  name: string;
  aliases?: string[];
  usage: string;
  summary: string;
  category: 'identity' | 'navigation' | 'projects' | 'actions' | 'utility';
  autocompleteArgs?: (partial: string, cwd: string) => string[];
  handler: (args: string[], rawInput: string, ctx: CommandContext) => CommandResult;
}

export interface TerminalEntry {
  id: string;
  command: string;
  cwd: string;
  blocks: TerminalOutputBlock[];
  timestamp: string;
}
