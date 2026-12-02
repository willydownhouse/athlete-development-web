let stack: string[] = [];

export function nextInAppStack(stack: readonly string[], pathname: string): string[] {
  if (stack.at(-1) === pathname) {
    return [...stack];
  }

  if (stack.at(-2) === pathname) {
    return stack.slice(0, -1);
  }

  return [...stack, pathname];
}

export function recordInAppPath(pathname: string): void {
  stack = nextInAppStack(stack, pathname);
}

export function canGoBackInApp(): boolean {
  return stack.length > 1;
}
