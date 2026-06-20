import { AuthenticationFailedError } from '../authentication-failed.error.js';
import type { RefreshSession, SessionResult } from '../ports/in/session.port.js';
import type {
  Clock,
  RefreshTokenCodec,
  RefreshTokenRepository
} from '../ports/out/refresh-token-repository.port.js';
import type { TokenSigner } from '../ports/out/token-signer.port.js';
import type { UserRepository } from '../ports/out/user-repository.port.js';

type Dependencies = {
  users: UserRepository;
  refreshTokens: RefreshTokenRepository;
  codec: RefreshTokenCodec;
  clock: Clock;
  tokenSigner: TokenSigner;
  refreshTtlMs: number;
};

export class RefreshSessionUseCase implements RefreshSession {
  constructor(private readonly dependencies: Dependencies) {}

  async execute(command: { refreshToken: string }): Promise<SessionResult> {
    const now = this.dependencies.clock.now();
    const replacement = this.dependencies.codec.generate();
    const rotated = await this.dependencies.refreshTokens.rotate({
      presentedHash: this.dependencies.codec.digest(command.refreshToken),
      replacementHash: replacement.tokenHash,
      now,
      replacementExpiresAt: new Date(now.getTime() + this.dependencies.refreshTtlMs)
    });
    if (rotated === null) {
      throw new AuthenticationFailedError();
    }

    const user = await this.dependencies.users.findById(rotated.userId);
    if (user === null || user.status !== 'active') {
      throw new AuthenticationFailedError();
    }

    const accessToken = await this.dependencies.tokenSigner.signAccessToken({
      userId: user.id,
      role: user.role
    });
    return {
      userId: user.id,
      role: user.role,
      accessToken,
      refreshToken: replacement.plainText
    };
  }
}
