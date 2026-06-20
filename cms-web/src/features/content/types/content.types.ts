export interface AutosaveFormSnapshot {
  contentId: string;
  title: string;
  slug: string;
  body: string;
  seoTitle: string;
  seoDescription: string;
  isDirty: boolean;
  isValid: boolean;
  revision: number;
}

export interface AutosaveSaveResult {
  savedAt: Date;
  revision: number;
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

export type ContentType = 'article' | 'page';

export type CreateDraftInput = {
  type: ContentType;
  title: string;
};

export type CreatedDraft = CreateDraftInput & {
  id: string;
  slug: string;
  status: 'draft';
  authorId: string;
  revision: number;
};
