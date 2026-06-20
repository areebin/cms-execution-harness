import type { Logout } from '../ports/in/session.port.js';
import type {
  RefreshTokenCodec,
  RefreshTokenRepository
} from '../ports/out/refresh-token-repository.port.js';

type Dependencies = {
  refreshTokens: RefreshTokenRepository;
  codec: RefreshTokenCodec;
};

export class LogoutUseCase implements Logout {
  constructor(private readonly dependencies: Dependencies) {}

  execute(command: { refreshToken: string }): Promise<void> {
    return this.dependencies.refreshTokens.revokeByHash(
      this.dependencies.codec.digest(command.refreshToken)
    );
  }
}
