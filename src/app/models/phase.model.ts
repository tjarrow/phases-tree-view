export interface Phase {
  id: number;
  parentId: number | null;
  name: string;
  releaseDate: number | null;
  active: boolean;
}

export interface PhaseCollection {
  phases: Phase[];
  releasedPhases: Phase[];
}

export interface PhaseGuide {
  /** True when the vertical guide continues past this row to a later sibling. */
  continues: boolean;
}

export interface FlatPhase {
  phase: Phase;
  level: number;
  guides: PhaseGuide[];
}

const RELEASED_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatReleasedLabel(timestamp: number): string {
  const date = new Date(timestamp);
  const month = RELEASED_MONTHS[date.getUTCMonth()];
  return `Released ${month} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
}
