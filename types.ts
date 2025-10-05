
export enum SearchMode {
  Array = 'array',
  LinkedList = 'linked-list',
}

export enum AnimationSpeed {
  Slow = 1500,
  Medium = 800,
  Fast = 400,
}

export interface SearchStep {
  low: number;
  high: number;
  mid: number | null;
  log: string;
  codeLine: number;
  traversalPointer?: number; // For LL mid-finding visualization
  eliminated: { start: number; end: number } | null;
  found: boolean;
}
