// @ts-nocheck
export type UpdateDraftCommand = {
  actorId: string;
  actorIp: string;
  contentId: string;
  revision: number;
  title: string;
  slug: string;
  body: string;
};
export type UpdateDraftResult = {
  id: string;
  revision: number;
  savedAt: Date;
};
export interface UpdateDraft {
  execute(command: UpdateDraftCommand): Promise<UpdateDraftResult>;
}