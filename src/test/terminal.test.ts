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

describe('Linux-native command execution & virtual FS', () => {
  it('returns null for empty input', () => {
    expect(executeTerminalCommand('   ', { cwd: '/', history: [] })).toBeNull();
  });

  it('supports ls -la, tree, find, grep, and head', () => {
    const lsLong = executeTerminalCommand('ls -la', { cwd: '/', history: [] });
    expect(lsLong?.blocks.some((b) => b.type === 'text' && b.text.includes('drwxr-xr-x'))).toBe(
      true,
    );

    const helpRes = executeTerminalCommand('help', { cwd: '/', history: [] });
    expect(helpRes?.blocks[0]).toMatchObject({ type: 'pre' });
    if (helpRes?.blocks[0].type === 'pre') {
      expect(helpRes.blocks[0].text).toContain('Usage:');
      expect(helpRes.blocks[0].text).toContain('File & Directory Builtins:');
    }

    const treeRes = executeTerminalCommand('tree projects', { cwd: '/', history: [] });
    expect(treeRes?.blocks[0]).toMatchObject({ type: 'pre' });
    if (treeRes?.blocks[0].type === 'pre') {
      expect(treeRes.blocks[0].text).toContain('videotube.md');
    }

    const grepRes = executeTerminalCommand('grep -i redis', { cwd: '/', history: [] });
    expect(grepRes?.blocks.some((b) => b.type === 'text' && b.text.toLowerCase().includes('redis'))).toBe(
      true,
    );

    const headRes = executeTerminalCommand('head -n 2 about.md', { cwd: '/', history: [] });
    expect(headRes?.blocks.length).toBe(2);
  });

  it('keeps cat inline in the terminal without redirecting or scrolling away', () => {
    const catAboutTxt = executeTerminalCommand('cat about.txt', { cwd: '/', history: [] });
    expect(catAboutTxt?.blocks.some((b) => b.type === 'text' && b.text.includes('WCE Sangli'))).toBe(
      true,
    );
    expect(catAboutTxt?.sideEffect).toBeUndefined();

    const catHelpTxt = executeTerminalCommand('cat help.txt', { cwd: '/', history: [] });
    expect(
      catHelpTxt?.blocks.some(
        (b) => b.type === 'text' && b.tone === 'warning' && b.text.includes('help'),
      ),
    ).toBe(true);
    expect(catHelpTxt?.sideEffect).toBeUndefined();

    const catOpenPulse = executeTerminalCommand('cat projects/openpulse.md', {
      cwd: '/',
      history: [],
    });
    expect(catOpenPulse?.blocks.some((b) => b.type === 'text' && b.text.includes('OpenPulse'))).toBe(
      true,
    );
    expect(catOpenPulse?.sideEffect).toBeUndefined();

    const catMissing = executeTerminalCommand('cat nonexistent.md', { cwd: '/', history: [] });
    expect(catMissing?.blocks[0]).toMatchObject({ type: 'error' });

    const catNoArg = executeTerminalCommand('cat', { cwd: '/', history: [] });
    expect(catNoArg?.blocks[0]).toMatchObject({ type: 'error' });
  });

  it('updates cwd with cd without redirecting, and opens UI via xdg-open', () => {
    const cdVideoTube = executeTerminalCommand('cd projects/videotube', {
      cwd: '/',
      history: [],
    });
    expect(cdVideoTube?.sideEffect?.setCwd).toBe('/projects/videotube');
    expect(cdVideoTube?.sideEffect?.navigateRoute).toBeUndefined();

    const openFromCwd = executeTerminalCommand('xdg-open .', {
      cwd: '/projects/videotube',
      history: [],
    });
    expect(openFromCwd?.sideEffect?.selectProject).toBe('videotube');
    expect(openFromCwd?.sideEffect?.navigateRoute).toBe('/projects/videotube');
  });

  it('supports system commands uname, id, env, htop, and sudo hire onkar', () => {
    const unameRes = executeTerminalCommand('uname -a', { cwd: '/', history: [] });
    expect(unameRes?.blocks[0]).toMatchObject({ type: 'text' });
    if (unameRes?.blocks[0].type === 'text') {
      expect(unameRes.blocks[0].text).toContain('Linux');
    }

    const idRes = executeTerminalCommand('id', { cwd: '/', history: [] });
    expect(idRes?.blocks[0]).toMatchObject({ type: 'text' });

    const htopRes = executeTerminalCommand('htop', { cwd: '/', history: [] });
    expect(htopRes?.blocks[0]).toMatchObject({ type: 'table' });

    const sudoRes = executeTerminalCommand('sudo hire onkar', { cwd: '/', history: [] });
    expect(sudoRes?.sideEffect?.navigateSection).toBe('contact');
  });

  it('handles unknown commands with a suggestion or Linux hint', () => {
    const typoRes = executeTerminalCommand('gpre', { cwd: '/', history: [] });
    expect(typoRes?.blocks[0].type).toBe('error');
    if (typoRes?.blocks[0].type === 'error') {
      expect(typoRes.blocks[0].suggestion).toContain('grep');
    }

    const sectionHint = executeTerminalCommand('about', { cwd: '/', history: [] });
    expect(sectionHint?.blocks[0].type).toBe('error');
    if (sectionHint?.blocks[0].type === 'error') {
      expect(sectionHint.blocks[0].suggestion).toContain('cat about.md');
    }
  });
});

describe('Terminal autocomplete & history', () => {
  it('autocompletes command names and virtual paths', () => {
    expect(autocompleteInput('whi', '/').completed).toBe('which ');
    expect(autocompleteInput('cat projects/vid', '/').completed).toBe('cat projects/videotube.md');
    expect(autocompleteInput('cd proj', '/').completed).toBe('cd projects');
  });

  it('navigates command history up and down preserving draft', () => {
    let state = createHistoryState();
    state = pushHistory(state, 'ls -la');
    state = pushHistory(state, 'tree');

    const up1 = navigateHistoryUp(state, 'cat ');
    expect(up1.value).toBe('tree');

    const up2 = navigateHistoryUp(up1.state, up1.value);
    expect(up2.value).toBe('ls -la');

    const down1 = navigateHistoryDown(up2.state, up2.value);
    expect(down1.value).toBe('tree');

    const down2 = navigateHistoryDown(down1.state, down1.value);
    expect(down2.value).toBe('cat ');
  });
});
