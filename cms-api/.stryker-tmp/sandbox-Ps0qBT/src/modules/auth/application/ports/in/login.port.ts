// @ts-nocheck
export type LoginCommand = {
  email: string;
  password: string;
};
export type LoginResult = {
  userId: string;
  role: string;
  accessToken: string;
};
export interface Login {
  execute(command: LoginCommand): Promise<LoginResult>;
}