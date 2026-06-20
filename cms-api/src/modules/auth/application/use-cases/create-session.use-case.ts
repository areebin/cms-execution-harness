import type { Login, LoginCommand } from '../ports/in/login.port.js';
import type { CreateSession, SessionResult } from '../ports/in/session.port.js';
import type {
  Clock,
  RefreshTokenCodec,
  RefreshTokenRepository
} from '../ports/out/refresh-token-repository.port.js';

type Dependencies = {
  login: Login;
  refreshTokens: RefreshTokenRepository;
  codec: RefreshTokenCodec;
  clock: Clock;
  refreshTtlMs: number;
};

export class CreateSessionUseCase implements CreateSession {
  constructor(private readonly dependencies: Dependencies) {}

  async execute(command: LoginCommand): Promise<SessionResult> {
    const login = await this.dependencies.login.execute(command);
    const issued = this.dependencies.codec.generate();
    const expiresAt = new Date(this.dependencies.clock.now().getTime() + this.dependencies.refreshTtlMs);
    await this.dependencies.refreshTokens.create({
      userId: login.userId,
      tokenHash: issued.tokenHash,
      expiresAt
    });

    return { ...login, refreshToken: issued.plainText };
  }
}
