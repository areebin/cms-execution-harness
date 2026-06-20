// @ts-nocheck
import type { LoginCommand, LoginResult } from './login.port.js';
export type SessionResult = LoginResult & {
  refreshToken: string;
};
export interface CreateSession {
  execute(command: LoginCommand): Promise<SessionResult>;
}
export interface RefreshSession {
  execute(command: {
    refreshToken: string;
  }): Promise<SessionResult>;
}
export interface Logout {
  execute(command: {
    refreshToken: string;
  }): Promise<void>;
}