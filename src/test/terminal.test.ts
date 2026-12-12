import { describe, expect, it } from 'vitest';
import { autocompleteInput } from '../terminal/autocomplete';
import { executeTerminalCommand } from '../terminal/commandRegistry';
import {
  createHistoryState,
  navigateHistoryDown,
  navigateHistoryUp,
  pushHistory,
} from '../terminal/history';
import { parseCommandInput } from '../terminal/parser';

describe('Terminal parser', () => {
  it('parses command and arguments safely including quoted strings', () => {
    expect(parseCommandInput('  echo "hello world"  ')).toEqual({
      raw: '  echo "hello world"  ',
      command: 'echo',
      args: ['hello world'],
    });
  });

  it('handles empty input gracefully', () => {
    expect(parseCommandInput('   ')).toEqual({
      raw: '   ',
      command: '',
      args: [],
    });
  });
});

describe('Terminal command execution & virtual FS', () => {
  it('returns null for empty input', () => {
    expect(executeTerminalCommand('   ', { cwd: '/', history: [] })).toBeNull();
  });

  it('executes identity and navigation commands with side effects', () => {
    const aboutRes = executeTerminalCommand('about', { cwd: '/', history: [] });
    expect(aboutRes?.sideEffect?.navigateSection).toBe('about');

    const cdProjects = executeTerminalCommand('cd projects', { cwd: '/', history: [] });
    expect(cdProjects?.sideEffect?.setCwd).toBe('/projects');

    const cdVideoTube = executeTerminalCommand('cd projects/videotube', {
      cwd: '/',
      history: [],
    });
    expect(cdVideoTube?.sideEffect?.setCwd).toBe('/projects/videotube');
    expect(cdVideoTube?.sideEffect?.selectProject).toBe('videotube');

    const cdUp = executeTerminalCommand('cd ..', { cwd: '/projects/videotube', history: [] });
    expect(cdUp?.sideEffect?.setCwd).toBe('/projects');
  });

  it('reads markdown files with cat and handles missing or invalid paths', () => {
    const catOpenPulse = executeTerminalCommand('cat projects/openpulse.md', {
      cwd: '/',
      history: [],
    });
    expect(catOpenPulse?.blocks.some((b) => b.type === 'text' && b.text.includes('OpenPulse'))).toBe(
      true,
    );
    expect(catOpenPulse?.sideEffect?.selectProject).toBe('openpulse');

    const catArch = executeTerminalCommand('cat projects/architecture.md', {
      cwd: '/',
      history: [],
    });
    expect(catArch?.blocks.length).toBeGreaterThan(2);

    const catMissing = executeTerminalCommand('cat nonexistent.md', { cwd: '/', history: [] });
    expect(catMissing?.blocks[0]).toMatchObject({ type: 'error' });

    const catNoArg = executeTerminalCommand('cat', { cwd: '/', history: [] });
    expect(catNoArg?.blocks[0]).toMatchObject({ type: 'error' });
  });

  it('handles unknown commands with a suggestion', () => {
    const res = executeTerminalCommand('abotu', { cwd: '/', history: [] });
    expect(res?.blocks[0].type).toBe('error');
    if (res?.blocks[0].type === 'error') {
      expect(res.blocks[0].suggestion).toContain('about');
    }
  });

  it('supports sudo hire onkar safely without claiming privilege escalation', () => {
    const res = executeTerminalCommand('sudo hire onkar', { cwd: '/', history: [] });
    expect(res?.sideEffect?.navigateSection).toBe('contact');
    expect(res?.blocks[0].type).toBe('contact-action');
  });

  it('supports open actions for github, linkedin, resume, email', () => {
    expect(executeTerminalCommand('open resume', { cwd: '/', history: [] })?.sideEffect?.openResume).toBe(
      true,
    );
    expect(
      executeTerminalCommand('open github', { cwd: '/', history: [] })?.sideEffect?.openExternal,
    ).toBe('https://github.com/Onkar3107');
  });
});

describe('Terminal autocomplete & history', () => {
  it('autocompletes command names and virtual paths', () => {
    expect(autocompleteInput('achi', '/').completed).toBe('achievements ');
    expect(autocompleteInput('cat projects/vid', '/').completed).toBe('cat projects/videotube.md');
    expect(autocompleteInput('cd proj', '/').completed).toBe('cd projects');
  });

  it('navigates command history up and down preserving draft', () => {
    let state = createHistoryState();
    state = pushHistory(state, 'about');
    state = pushHistory(state, 'projects');

    const up1 = navigateHistoryUp(state, 'sk');
    expect(up1.value).toBe('projects');

    const up2 = navigateHistoryUp(up1.state, up1.value);
    expect(up2.value).toBe('about');

    const down1 = navigateHistoryDown(up2.state, up2.value);
    expect(down1.value).toBe('projects');

    const down2 = navigateHistoryDown(down1.state, down1.value);
    expect(down2.value).toBe('sk');
  });
});
