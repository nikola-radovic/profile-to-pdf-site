// What still blocks publishing. `npm run ready` prints this list and fails while
// it holds anything. Remove an entry only when it is really done.

export interface OpenCheck {
  id: string;
  /** What must be true before the entry goes. */
  needs: string;
}

export const openChecks: readonly OpenCheck[] = [];
