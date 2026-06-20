// @ts-nocheck
import { Module } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { randomUUID } from 'node:crypto';

import {
  AuthController,
  LOGIN_PORT,
  LOGOUT_PORT,
  REFRESH_SESSION_PORT
} from '../modules/auth/adapters/in/http/auth.controller.js';
import { PrismaRefreshTokenRepository } from '../modules/auth/adapters/out/persistence/prisma-refresh-token.repository.js';
import { PrismaUserRepository } from '../modules/auth/adapters/out/persistence/prisma-user.repository.js';
import { Argon2PasswordHasher } from '../modules/auth/adapters/out/security/argon2-password-hasher.js';
import { CryptoRefreshTokenCodec } from '../modules/auth/adapters/out/security/crypto-refresh-token-codec.js';
import { JwtTokenSigner } from '../modules/auth/adapters/out/security/jwt-token-signer.js';
import { JwtTokenVerifier } from '../modules/auth/adapters/out/security/jwt-token-verifier.js';
import { CreateSessionUseCase } from '../modules/auth/application/use-cases/create-session.use-case.js';
import { LoginUseCase } from '../modules/auth/application/use-cases/login.use-case.js';
import { LogoutUseCase } from '../modules/auth/application/use-cases/logout.use-case.js';
import { RefreshSessionUseCase } from '../modules/auth/application/use-cases/refresh-session.use-case.js';
import {
  ACCESS_TOKEN_VERIFIER,
  ContentController,
  CREATE_DRAFT_PORT,
  UPDATE_DRAFT_PORT
} from '../modules/content/adapters/in/http/content.controller.js';
import { PrismaDraftPersistence } from '../modules/content/adapters/out/persistence/prisma-draft.persistence.js';
import { PrismaSubmitContentPersistence } from '../modules/content/adapters/out/persistence/prisma-submit-content.persistence.js';
import { PrismaPublishContentPersistence } from '../modules/content/adapters/out/persistence/prisma-publish-content.persistence.js';
import { PrismaUpdateDraftRepository } from '../modules/content/adapters/out/persistence/prisma-update-draft.repository.js';
import { SanitizeHtmlRichTextSanitizer } from '../modules/content/adapters/out/security/sanitize-html-rich-text.sanitizer.js';
import { CreateDraftUseCase } from '../modules/content/application/use-cases/create-draft.use-case.js';
import { UpdateDraftUseCase } from '../modules/content/application/use-cases/update-draft.use-case.js';
import {
  SUBMIT_ACCESS_TOKEN_VERIFIER,
  SUBMIT_CONTENT_PORT,
  SubmitContentController
} from '../modules/content/adapters/in/http/submit-content.controller.js';
import { SubmitContentUseCase } from '../modules/content/application/use-cases/submit-content.use-case.js';
import {
  PUBLISH_ACCESS_TOKEN_VERIFIER,
  PUBLISH_CONTENT_PORT,
  PublishContentController
} from '../modules/content/adapters/in/http/publish-content.controller.js';
import { PublishContentUseCase } from '../modules/content/application/use-cases/publish-content.use-case.js';
import { ContentAccessPolicy } from '../modules/users/application/policies/content-access.policy.js';
import { UserRole } from '../modules/users/domain/user-role.js';
import {
  DATABASE_READINESS,
  HealthController
} from '../shared/health/health.controller.js';
import { parseRuntimeConfig } from './runtime-config.js';

export const runtimeConfig = parseRuntimeConfig(process.env);

const prisma = new PrismaClient({ datasourceUrl: runtimeConfig.databaseUrl });
const users = new PrismaUserRepository({
  user: {
    findUnique: ({ where }) =>
      prisma.user.findUnique({
        where,
        select: {
          id: true,
          email: true,
          passwordHash: true,
          role: true,
          status: true
        }
      })
  }
});
const passwordHasher = new Argon2PasswordHasher();
const signerKey = runtimeConfig.jwtSecret;
const jwtConfig = {
  secret: signerKey,
  accessTtlSeconds: runtimeConfig.jwtAccessTtlSeconds,
  issuer: 'cms-api',
  audience: 'cms-admin'
};
const tokenSigner = new JwtTokenSigner(jwtConfig);
const tokenVerifier = new JwtTokenVerifier(jwtConfig);
const login = new LoginUseCase({ users, passwordHasher, tokenSigner });
const refreshTokens = new PrismaRefreshTokenRepository(prisma);
const refreshCodec = new CryptoRefreshTokenCodec();
const clock = { now: () => new Date() };
const refreshTtlMs = 14 * 24 * 60 * 60 * 1000;
const createSession = new CreateSessionUseCase({
  login,
  refreshTokens,
  codec: refreshCodec,
  clock,
  refreshTtlMs
});
const refreshSession = new RefreshSessionUseCase({
  users,
  refreshTokens,
  codec: refreshCodec,
  clock,
  tokenSigner,
  refreshTtlMs
});
const logout = new LogoutUseCase({ refreshTokens, codec: refreshCodec });
const draftPersistence = new PrismaDraftPersistence({
  content: {
    findUnique: (query) => prisma.content.findUnique(query)
  },
  $transaction: (work) =>
    prisma.$transaction(async (transaction) => {
      await work({
        content: { create: (query) => transaction.content.create(query) },
        contentVersion: { create: (query) => transaction.contentVersion.create(query) },
        auditEvent: { create: (query) => transaction.auditEvent.create(query) }
      });
    })
});
const contentAccessPolicy = new ContentAccessPolicy();
const userRoleByValue: Readonly<Record<string, UserRole | undefined>> = {
  admin: UserRole.Admin,
  editor: UserRole.Editor,
  author: UserRole.Author
};
const createDraft = new CreateDraftUseCase({
  actors: {
    async findById(id) {
      const user = await users.findById(id);
      return user === null ? null : { id: user.id, role: user.role, status: user.status };
    }
  },
  authorizer: {
    canCreateContent(role) {
      const userRole = userRoleByValue[role];
      return userRole !== undefined && contentAccessPolicy.canCreateContent(userRole);
    }
  },
  clock,
  ids: { next: randomUUID },
  persistence: draftPersistence
});
const updateDraftRepository = new PrismaUpdateDraftRepository({
  content: {
    findUnique: ({ where }) =>
      prisma.content.findUnique({
        where,
        select: {
          id: true,
          type: true,
          title: true,
          slug: true,
          body: true,
          seoTitle: true,
          seoDescription: true,
          authorId: true,
          status: true,
          publishedAt: true,
          revision: true
        }
      }),
    findFirst: (query) => prisma.content.findFirst(query)
  },
  $transaction: (work) =>
    prisma.$transaction(async (transaction) => {
      await work({
        content: { updateMany: (query) => transaction.content.updateMany(query) },
        contentVersion: { create: (query) => transaction.contentVersion.create(query) },
        auditEvent: { create: (query) => transaction.auditEvent.create(query) }
      });
    })
});
const updateDraft = new UpdateDraftUseCase({
  actors: {
    async findById(id) {
      const user = await users.findById(id);
      return user === null ? null : { id: user.id, role: user.role, status: user.status };
    }
  },
  authorizer: {
    canEditContent({ role, actorId, authorId }) {
      const userRole = userRoleByValue[role];
      return (
        userRole !== undefined &&
        contentAccessPolicy.canEditContent({ role: userRole, actorId, authorId })
      );
    }
  },
  clock,
  ids: { next: randomUUID },
  repository: updateDraftRepository,
  sanitizer: new SanitizeHtmlRichTextSanitizer()
});
const submitPersistence = new PrismaSubmitContentPersistence(updateDraftRepository, {
  $transaction: (work) =>
    prisma.$transaction(async (transaction) => {
      await work({
        content: { updateMany: (query) => transaction.content.updateMany(query) },
        contentVersion: { create: (query) => transaction.contentVersion.create(query) },
        auditEvent: { create: (query) => transaction.auditEvent.create(query) }
      });
    })
});
const submitContent = new SubmitContentUseCase({
  actors: {
    async findById(id) {
      const user = await users.findById(id);
      return user === null ? null : { id: user.id, role: user.role, status: user.status };
    }
  },
  authorizer: {
    canSubmitForReview({ role, actorId, authorId }) {
      const userRole = userRoleByValue[role];
      return (
        userRole !== undefined &&
        contentAccessPolicy.canSubmitForReview({ role: userRole, actorId, authorId })
      );
    }
  },
  clock,
  ids: { next: randomUUID },
  repository: submitPersistence
});
const publishPersistence = new PrismaPublishContentPersistence(updateDraftRepository, {
  $transaction: (work) =>
    prisma.$transaction(async (transaction) => {
      await work({
        content: { updateMany: (query) => transaction.content.updateMany(query) },
        contentVersion: { create: (query) => transaction.contentVersion.create(query) },
        auditEvent: { create: (query) => transaction.auditEvent.create(query) }
      });
    })
});
const publishContent = new PublishContentUseCase({
  actors: {
    async findById(id) {
      const user = await users.findById(id);
      return user === null ? null : { id: user.id, role: user.role, status: user.status };
    }
  },
  authorizer: {
    canPublishContent(role) {
      const userRole = userRoleByValue[role];
      return userRole !== undefined && contentAccessPolicy.canPublishContent(userRole);
    }
  },
  clock,
  ids: { next: randomUUID },
  contents: publishPersistence,
  events: { publishAll: () => Promise.resolve() }
});
const readiness = {
  async check(): Promise<boolean> {
    try {
      await prisma.$queryRaw`SELECT 1`;
      return true;
    } catch {
      return false;
    }
  }
};
const databaseLifecycle = {
  onModuleDestroy: () => prisma.$disconnect()
};

@Module({
  controllers: [
    AuthController,
    ContentController,
    SubmitContentController,
    PublishContentController,
    HealthController
  ],
  providers: [
    { provide: LOGIN_PORT, useValue: createSession },
    { provide: REFRESH_SESSION_PORT, useValue: refreshSession },
    { provide: LOGOUT_PORT, useValue: logout },
    { provide: CREATE_DRAFT_PORT, useValue: createDraft },
    { provide: UPDATE_DRAFT_PORT, useValue: updateDraft },
    { provide: SUBMIT_CONTENT_PORT, useValue: submitContent },
    { provide: SUBMIT_ACCESS_TOKEN_VERIFIER, useValue: tokenVerifier },
    { provide: PUBLISH_CONTENT_PORT, useValue: publishContent },
    { provide: PUBLISH_ACCESS_TOKEN_VERIFIER, useValue: tokenVerifier },
    { provide: ACCESS_TOKEN_VERIFIER, useValue: tokenVerifier },
    { provide: DATABASE_READINESS, useValue: readiness },
    { provide: 'DATABASE_LIFECYCLE', useValue: databaseLifecycle }
  ]
})
export class AppModule {}
