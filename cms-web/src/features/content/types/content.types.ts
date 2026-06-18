export interface AutosaveFormSnapshot {
  contentId: string;
  title: string;
  slug: string;
  body: string;
  isDirty: boolean;
  isValid: boolean;
  revision: number;
}

export interface AutosaveSaveResult {
  savedAt: Date;
}

export type AutosaveStatus =
  | {
      kind: 'saving';
      contentId: string;
      revision: number;
    }
  | {
      kind: 'saved';
      contentId: string;
      revision: number;
      savedAt: Date;
    }
  | {
      kind: 'error';
      contentId: string;
      revision: number;
      error: unknown;
    };
