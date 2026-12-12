import { COMMANDS, findCommand } from './commandRegistry';

export interface AutocompleteResult {
  completed: string;
  suggestions: string[];
}

function longestCommonPrefix(values: string[]): string {
  if (values.length === 0) return '';
  let prefix = values[0];
  for (let i = 1; i < values.length; i += 1) {
    while (!values[i].startsWith(prefix) && prefix.length > 0) {
      prefix = prefix.slice(0, -1);
    }
  }
  return prefix;
}

export function autocompleteInput(input: string, cwd: string): AutocompleteResult {
  const hasTrailingSpace = /\s$/.test(input);
  const trimmedStart = input.trimStart();
  if (!trimmedStart) {
    return {
      completed: input,
      suggestions: COMMANDS.slice(0, 8).map((c) => c.name),
    };
  }

  const parts = trimmedStart.split(/\s+/);

  // Completing command name
  if (parts.length === 1 && !hasTrailingSpace) {
    const partial = parts[0].toLowerCase();
    const matches = COMMANDS.map((c) => c.name).filter((name) => name.startsWith(partial));
    if (matches.length === 1) {
      return { completed: `${matches[0]} `, suggestions: matches };
    }
    if (matches.length > 1) {
      const lcp = longestCommonPrefix(matches);
      return { completed: lcp || input, suggestions: matches };
    }
    return { completed: input, suggestions: [] };
  }

  // Completing command arguments
  const cmdName = parts[0].toLowerCase();
  const def = findCommand(cmdName);
  if (!def?.autocompleteArgs) {
    return { completed: input, suggestions: [] };
  }

  const partialArg = hasTrailingSpace ? '' : parts[parts.length - 1];
  const matches = def.autocompleteArgs(partialArg, cwd);
  if (matches.length === 0) {
    return { completed: input, suggestions: [] };
  }

  const baseParts = hasTrailingSpace ? parts : parts.slice(0, -1);
  if (matches.length === 1) {
    return {
      completed: `${baseParts.join(' ')} ${matches[0]}`,
      suggestions: matches,
    };
  }

  const lcp = longestCommonPrefix(matches);
  return {
    completed: lcp ? `${baseParts.join(' ')} ${lcp}` : input,
    suggestions: matches,
  };
}
