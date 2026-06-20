export type IssueApiKeyCommand = {
  actorId: string;
  actorIp: string;
  name: string;
};

export type IssueApiKeyResult = {
  id: string;
  name: string;
  key: string;
  prefix: string;
  createdAt: Date;
};

export interface IssueApiKey {
  execute(command: IssueApiKeyCommand): Promise<IssueApiKeyResult>;
}
