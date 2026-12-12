export interface ParsedCommand {
  raw: string;
  command: string;
  args: string[];
}

/**
 * Tokenizes a terminal command string without invoking eval or shell interpolation.
 * Supports single and double quotes for arguments containing spaces.
 */
export function parseCommandInput(rawInput: string): ParsedCommand {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { raw: rawInput, command: '', args: [] };
  }

  const tokens: string[] = [];
  let current = '';
  let quote: '"' | "'" | null = null;

  for (let i = 0; i < trimmed.length; i += 1) {
    const ch = trimmed[i];
    if (quote) {
      if (ch === quote) {
        quote = null;
      } else {
        current += ch;
      }
      continue;
    }

    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }

    if (/\s/.test(ch)) {
      if (current.length > 0) {
        tokens.push(current);
        current = '';
      }
      continue;
    }

    current += ch;
  }

  if (current.length > 0) {
    tokens.push(current);
  }

  const [command = '', ...args] = tokens;
  return {
    raw: rawInput,
    command: command.toLowerCase(),
    args,
  };
}
