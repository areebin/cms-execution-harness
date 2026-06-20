import type {
  AuthUser,
  UserRepository
} from '../../../application/ports/out/user-repository.port.js';

type PersistedAuthUser = {
  id: string;
  email: string;
  passwordHash: string;
  role: 'ADMIN' | 'EDITOR' | 'AUTHOR';
  status: 'ACTIVE' | 'DEACTIVATED';
};

export interface AuthUserDataSource {
  user: {
    findUnique(query: { where: { email: string } | { id: string } }): Promise<PersistedAuthUser | null>;
  };
}

export class PrismaUserRepository implements UserRepository {
  constructor(private readonly dataSource: AuthUserDataSource) {}

  async findByEmail(email: string): Promise<AuthUser | null> {
    const user = await this.dataSource.user.findUnique({ where: { email } });
    return this.map(user);
  }

  async findById(id: string): Promise<AuthUser | null> {
    const user = await this.dataSource.user.findUnique({ where: { id } });
    return this.map(user);
  }

  private map(user: PersistedAuthUser | null): AuthUser | null {
    if (user === null) {
      return null;
    }

    return {
      id: user.id,
      email: user.email,
      passwordHash: user.passwordHash,
      role: user.role.toLowerCase(),
      status: user.status.toLowerCase() as AuthUser['status']
    };
  }
}
