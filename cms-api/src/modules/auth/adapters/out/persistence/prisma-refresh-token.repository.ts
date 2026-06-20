import type { PrismaClient } from '@prisma/client';

import type { RefreshTokenRepository } from '../../../application/ports/out/refresh-token-repository.port.js';

export class PrismaRefreshTokenRepository implements RefreshTokenRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(input: { userId: string; tokenHash: string; expiresAt: Date }): Promise<void> {
    await this.prisma.refreshToken.create({ data: input });
  }

  rotate(input: {
    presentedHash: string;
    replacementHash: string;
    now: Date;
    replacementExpiresAt: Date;
  }): Promise<{ userId: string } | null> {
    return this.prisma.$transaction(async (transaction) => {
      const current = await transaction.refreshToken.findUnique({
        where: { tokenHash: input.presentedHash },
        select: { id: true, userId: true, revokedAt: true, expiresAt: true }
      });
      if (
        current === null ||
        current.revokedAt !== null ||
        current.expiresAt.getTime() <= input.now.getTime()
      ) {
        return null;
      }

      const claimed = await transaction.refreshToken.updateMany({
        where: { id: current.id, revokedAt: null, expiresAt: { gt: input.now } },
        data: { revokedAt: input.now, replacedByHash: input.replacementHash }
      });
      if (claimed.count !== 1) {
        return null;
      }

      await transaction.refreshToken.create({
        data: {
          userId: current.userId,
          tokenHash: input.replacementHash,
          expiresAt: input.replacementExpiresAt
        }
      });
      return { userId: current.userId };
    });
  }

  async revokeByHash(tokenHash: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() }
    });
  }
}
