export type LoginCredentials = {
  email: string;
  password: string;
};

export type AuthSession = {
  userId: string;
  role: string;
  accessToken: string;
  refreshToken: string;
};

export interface AuthGateway {
  login(credentials: LoginCredentials): Promise<AuthSession>;
  refresh(refreshToken: string): Promise<AuthSession>;
  logout(refreshToken: string): Promise<void>;
}
