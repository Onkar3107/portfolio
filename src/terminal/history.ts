export interface CommandHistoryState {
  items: string[];
  cursor: number;
  draft: string;
}

export function createHistoryState(initial: string[] = []): CommandHistoryState {
  return {
    items: initial,
    cursor: initial.length,
    draft: '',
  };
}

export function pushHistory(state: CommandHistoryState, command: string): CommandHistoryState {
  const trimmed = command.trim();
  if (!trimmed) return { ...state, cursor: state.items.length, draft: '' };
  const last = state.items[state.items.length - 1];
  const items = last === trimmed ? state.items : [...state.items, trimmed];
  return {
    items,
    cursor: items.length,
    draft: '',
  };
}

export function navigateHistoryUp(
  state: CommandHistoryState,
  currentInput: string,
): { state: CommandHistoryState; value: string } {
  if (state.items.length === 0) {
    return { state, value: currentInput };
  }
  const atBottom = state.cursor === state.items.length;
  const draft = atBottom ? currentInput : state.draft;
  const nextCursor = Math.max(0, state.cursor - 1);
  return {
    state: { ...state, cursor: nextCursor, draft },
    value: state.items[nextCursor] ?? currentInput,
  };
}

export function navigateHistoryDown(
  state: CommandHistoryState,
  currentInput: string,
): { state: CommandHistoryState; value: string } {
  if (state.cursor >= state.items.length) {
    return { state, value: currentInput };
  }
  const nextCursor = state.cursor + 1;
  const value = nextCursor >= state.items.length ? state.draft : state.items[nextCursor];
  return {
    state: { ...state, cursor: nextCursor },
    value,
  };
}
