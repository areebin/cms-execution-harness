import { Email } from '../../domain/email.js';
import { AuthenticationFailedError } from '../authentication-failed.error.js';
import type { Login, LoginCommand, LoginResult } from '../ports/in/login.port.js';
import type { PasswordHasher } from '../ports/out/password-hasher.port.js';
import type { TokenSigner } from '../ports/out/token-signer.port.js';
import type { UserRepository } from '../ports/out/user-repository.port.js';

export type LoginUseCaseDependencies = {
  users: UserRepository;
  passwordHasher: PasswordHasher;
  tokenSigner: TokenSigner;
};

export class LoginUseCase implements Login {
  constructor(private readonly dependencies: LoginUseCaseDependencies) {}

  async execute(command: LoginCommand): Promise<LoginResult> {
    const email = this.parseEmail(command.email);
    const user = await this.dependencies.users.findByEmail(email.value);
    if (!user || user.status !== 'active') {
      throw new AuthenticationFailedError();
    }

    const passwordMatches = await this.dependencies.passwordHasher.verify(
      command.password,
      user.passwordHash
    );
    if (!passwordMatches) {
      throw new AuthenticationFailedError();
    }

    const accessToken = await this.dependencies.tokenSigner.signAccessToken({
      userId: user.id,
      role: user.role
    });

    return {
      userId: user.id,
      role: user.role,
      accessToken
    };
  }

  private parseEmail(raw: string): Email {
    try {
      return Email.create(raw);
    } catch {
      throw new AuthenticationFailedError();
    }
  }
}
