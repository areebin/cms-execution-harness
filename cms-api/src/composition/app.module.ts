import { Module } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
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
import { CryptoApiKeyCodec } from '../modules/auth/adapters/out/security/crypto-api-key-codec.js';
import { PrismaApiKeyVerifier } from '../modules/auth/adapters/out/persistence/prisma-api-key.verifier.js';
import { PrismaApiKeyPersistence } from '../modules/auth/adapters/out/persistence/prisma-api-key.persistence.js';
import {
  API_KEY_ACCESS_TOKEN_VERIFIER,
  ApiKeyController,
  ISSUE_API_KEY_PORT,
  LIST_API_KEYS_PORT,
  REVOKE_API_KEY_PORT
} from '../modules/auth/adapters/in/http/api-key.controller.js';
import { IssueApiKeyUseCase } from '../modules/auth/application/use-cases/issue-api-key.use-case.js';
import {
  ListApiKeysUseCase,
  RevokeApiKeyUseCase
} from '../modules/auth/application/use-cases/manage-api-keys.use-case.js';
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
import {
  BROWSE_CONTENT_PORT,
  BROWSE_CONTENT_TOKEN_VERIFIER,
  BrowseContentController
} from '../modules/content/adapters/in/http/browse-content.controller.js';
import { PrismaBrowseContentRepository } from '../modules/content/adapters/out/persistence/prisma-browse-content.repository.js';
import { BrowseContentUseCase } from '../modules/content/application/use-cases/browse-content.use-case.js';
import {
  CONTENT_LIFECYCLE_TOKEN_VERIFIER,
  ContentLifecycleController,
  MANAGE_CONTENT_LIFECYCLE_PORT
} from '../modules/content/adapters/in/http/content-lifecycle.controller.js';
import { PrismaContentLifecycleRepository } from '../modules/content/adapters/out/persistence/prisma-content-lifecycle.repository.js';
import { ManageContentLifecycleUseCase } from '../modules/content/application/use-cases/manage-content-lifecycle.use-case.js';
import { ContentAccessPolicy } from '../modules/users/application/policies/content-access.policy.js';
import { UserRole } from '../modules/users/domain/user-role.js';
import { UserAdministrationPolicy } from '../modules/users/application/policies/user-administration.policy.js';
import {
  GET_PUBLIC_CONTENT_PORT,
  LIST_PUBLIC_CONTENT_PORT,
  PUBLIC_API_KEY_VERIFIER,
  PublicContentController
} from '../modules/public-api/adapters/in/http/public-content.controller.js';
import { PrismaPublicContentRepository } from '../modules/public-api/adapters/out/persistence/prisma-public-content.repository.js';
import { ListPublishedContentUseCase } from '../modules/public-api/application/use-cases/list-published-content.use-case.js';
import { GetPublishedContentBySlugUseCase } from '../modules/public-api/application/use-cases/get-published-content-by-slug.use-case.js';
import {
  FINALIZE_MEDIA_PORT,
  MEDIA_ACCESS_TOKEN_VERIFIER,
  MediaController,
  PRESIGN_MEDIA_PORT
} from '../modules/media/adapters/in/http/media.controller.js';
import { PrismaMediaRepository } from '../modules/media/adapters/out/persistence/prisma-media.repository.js';
import { S3ObjectStorage } from '../modules/media/adapters/out/storage/s3-object-storage.js';
import { PresignUploadUseCase } from '../modules/media/application/use-cases/presign-upload.use-case.js';
import { FinalizeMediaUseCase } from '../modules/media/application/use-cases/finalize-media.use-case.js';
import {
  DELETE_MEDIA_PORT,
  LIST_MEDIA_PORT,
  MEDIA_MANAGEMENT_TOKEN_VERIFIER,
  MediaManagementController,
  UPDATE_MEDIA_METADATA_PORT
} from '../modules/media/adapters/in/http/media-management.controller.js';
import {
  DeleteMediaUseCase,
  ListMediaUseCase,
  UpdateMediaMetadataUseCase
} from '../modules/media/application/use-cases/manage-media.use-cases.js';
import {
  GET_PUBLIC_MEDIA_PORT,
  PUBLIC_MEDIA_API_KEY_VERIFIER,
  PublicMediaController
} from '../modules/media/adapters/in/http/public-media.controller.js';
import { GetPublicMediaUseCase } from '../modules/media/application/use-cases/get-public-media.use-case.js';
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
const s3Client = new S3Client({
  endpoint: runtimeConfig.objectStorage.endpoint,
  region: runtimeConfig.objectStorage.region,
  forcePathStyle: runtimeConfig.objectStorage.forcePathStyle,
  credentials: {
    accessKeyId: runtimeConfig.objectStorage.accessKey,
    secretAccessKey: runtimeConfig.objectStorage.secretKey
  }
});
const objectStorage = new S3ObjectStorage(
  s3Client,
  runtimeConfig.objectStorage.bucket,
  (client, command, options) => getSignedUrl(client as S3Client, command, options),
  () => new Date()
);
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
const contentLifecycleRepository = new PrismaContentLifecycleRepository(updateDraftRepository, {
  $transaction: (work) => prisma.$transaction(async (transaction) => work({
    content: { updateMany: (query) => transaction.content.updateMany(query) },
    contentVersion: { create: (query) => transaction.contentVersion.create(query) },
    auditEvent: { create: (query) => transaction.auditEvent.create(query) }
  }))
});
const manageContentLifecycle = new ManageContentLifecycleUseCase({
  repository: contentLifecycleRepository,
  actors: {
    async findById(id: string) {
      const user = await users.findById(id);
      return user === null ? null : { id: user.id, role: user.role, status: user.status };
    }
  },
  authorizer: {
    canManageLifecycle(role: string) {
      const userRole = userRoleByValue[role];
      return userRole === UserRole.Admin || userRole === UserRole.Editor;
    }
  },
  ids: { nextId: randomUUID },
  clock
});
const apiKeyPersistence = new PrismaApiKeyPersistence({
  apiKey: {
    findMany: (query) => prisma.apiKey.findMany(query)
  },
  $transaction: (work) =>
    prisma.$transaction(async (transaction) => {
      return work({
        apiKey: {
          create: (query) => transaction.apiKey.create(query),
          updateMany: (query) => transaction.apiKey.updateMany(query)
        },
        auditEvent: { create: (query) => transaction.auditEvent.create(query) }
      });
    })
});
const apiKeyCodec = new CryptoApiKeyCodec();
const userAdministrationPolicy = new UserAdministrationPolicy();
const issueApiKey = new IssueApiKeyUseCase({
  actors: {
    async findById(id) {
      const user = await users.findById(id);
      return user === null ? null : { id: user.id, role: user.role, status: user.status };
    }
  },
  authorizer: {
    canManageApiKeys(role) {
      const userRole = userRoleByValue[role];
      return userRole !== undefined && userAdministrationPolicy.canManageUsers(userRole);
    }
  },
  clock,
  codec: apiKeyCodec,
  ids: { next: randomUUID },
  repository: apiKeyPersistence
});
const apiKeyManagementDependencies = {
  actors: {
    async findById(id: string) {
      const user = await users.findById(id);
      return user === null ? null : { id: user.id, role: user.role, status: user.status };
    }
  },
  authorizer: {
    canManageApiKeys(role: string) {
      const userRole = userRoleByValue[role];
      return userRole !== undefined && userAdministrationPolicy.canManageUsers(userRole);
    }
  },
  clock,
  ids: { next: randomUUID },
  repository: apiKeyPersistence
};
const listApiKeys = new ListApiKeysUseCase(apiKeyManagementDependencies);
const revokeApiKey = new RevokeApiKeyUseCase(apiKeyManagementDependencies);
const apiKeyVerifier = new PrismaApiKeyVerifier(
  {
    apiKey: {
      findUnique: (query) => prisma.apiKey.findUnique(query),
      updateMany: (query) => prisma.apiKey.updateMany(query)
    }
  },
  apiKeyCodec,
  clock
);
const publicContentRepository = new PrismaPublicContentRepository({
  content: {
    findMany: (query) => prisma.content.findMany(query),
    count: (query) => prisma.content.count(query),
    findFirst: (query) => prisma.content.findFirst(query)
  }
});
const browseContentRepository = new PrismaBrowseContentRepository({
  content: {
    findMany: (query) => prisma.content.findMany({ ...query, select: {
      id: true, type: true, title: true, slug: true, status: true, authorId: true,
      revision: true, scheduledAt: true, publishedAt: true, createdAt: true, updatedAt: true
    } }),
    count: (query) => prisma.content.count(query),
    findFirst: (query) => prisma.content.findFirst({ where: query.where })
  },
  contentVersion: { findMany: (query) => prisma.contentVersion.findMany(query) }
});
const browseContent = new BrowseContentUseCase({
  repository: browseContentRepository,
  actors: {
    async findById(id: string) {
      const user = await users.findById(id);
      return user === null ? null : { id: user.id, role: user.role, status: user.status };
    }
  },
  authorizer: {
    canReadAny(role: string) {
      const userRole = userRoleByValue[role];
      return userRole === UserRole.Admin || userRole === UserRole.Editor;
    }
  }
});
const listPublishedContent = new ListPublishedContentUseCase({
  repository: publicContentRepository,
  clock
});
const getPublishedContent = new GetPublishedContentBySlugUseCase({
  repository: publicContentRepository,
  clock
});
const mediaRepository = new PrismaMediaRepository({
  pendingMediaUpload: {
    create: (query) => prisma.pendingMediaUpload.create({ data: query.data }),
    findUnique: (query) => prisma.pendingMediaUpload.findUnique(query)
  },
  media: {
    findMany: (query) => prisma.media.findMany(query),
    count: (query) => prisma.media.count(query),
    findFirst: (query) => prisma.media.findFirst(query),
    update: (query) => prisma.media.update(query)
  },
  content: { count: (query) => prisma.content.count(query) },
  contentMediaRef: { count: (query) => prisma.contentMediaRef.count(query) },
  $transaction: (work) =>
    prisma.$transaction(async (transaction) => work({
      pendingMediaUpload: {
        deleteMany: (query) => transaction.pendingMediaUpload.deleteMany(query)
      },
      media: {
        create: (query) => transaction.media.create(query),
        updateMany: (query) => transaction.media.updateMany(query)
      },
      auditEvent: { create: (query) => transaction.auditEvent.create(query) },
      mediaVariantJob: { create: (query) => transaction.mediaVariantJob.create(query) }
    }))
});
const mediaActors = {
  async findById(id: string) {
    const user = await users.findById(id);
    return user === null ? null : { id: user.id, role: user.role, status: user.status };
  }
};
const presignMedia = new PresignUploadUseCase({
  storage: objectStorage,
  repository: mediaRepository,
  ids: { nextId: randomUUID },
  clock,
  actors: mediaActors,
  authorizer: {
    canUploadMedia(role) {
      const userRole = userRoleByValue[role];
      return userRole !== undefined && contentAccessPolicy.canCreateContent(userRole);
    }
  }
});
const finalizeMedia = new FinalizeMediaUseCase({
  storage: objectStorage,
  repository: mediaRepository,
  ids: { nextId: randomUUID },
  clock,
  actors: mediaActors,
  authorizer: {
    canFinalizeMedia({ role, actorId, uploadedBy }) {
      const userRole = userRoleByValue[role];
      return userRole !== undefined && contentAccessPolicy.canDeleteMedia({
        role: userRole,
        actorId,
        ownerId: uploadedBy
      });
    }
  }
});
const mediaManagementAuthorizer = {
  canManageMedia({ role, actorId, uploadedBy }: { role: string; actorId: string; uploadedBy: string }) {
    const userRole = userRoleByValue[role];
    return userRole !== undefined && contentAccessPolicy.canDeleteMedia({
      role: userRole,
      actorId,
      ownerId: uploadedBy
    });
  },
  canForceDeleteMedia(role: string) {
    return userRoleByValue[role] === UserRole.Admin;
  }
};
const listMedia = new ListMediaUseCase({ repository: mediaRepository, actors: mediaActors });
const updateMediaMetadata = new UpdateMediaMetadataUseCase({
  repository: mediaRepository,
  actors: mediaActors,
  authorizer: mediaManagementAuthorizer
});
const deleteMedia = new DeleteMediaUseCase({
  repository: mediaRepository,
  actors: mediaActors,
  authorizer: mediaManagementAuthorizer,
  ids: { nextId: randomUUID },
  clock
});
const getPublicMedia = new GetPublicMediaUseCase({
  repository: mediaRepository,
  signer: objectStorage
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
    BrowseContentController,
    ContentLifecycleController,
    SubmitContentController,
    PublishContentController,
    ApiKeyController,
    PublicContentController,
    MediaController,
    MediaManagementController,
    PublicMediaController,
    HealthController
  ],
  providers: [
    { provide: LOGIN_PORT, useValue: createSession },
    { provide: REFRESH_SESSION_PORT, useValue: refreshSession },
    { provide: LOGOUT_PORT, useValue: logout },
    { provide: CREATE_DRAFT_PORT, useValue: createDraft },
    { provide: UPDATE_DRAFT_PORT, useValue: updateDraft },
    { provide: BROWSE_CONTENT_PORT, useValue: browseContent },
    { provide: BROWSE_CONTENT_TOKEN_VERIFIER, useValue: tokenVerifier },
    { provide: MANAGE_CONTENT_LIFECYCLE_PORT, useValue: manageContentLifecycle },
    { provide: CONTENT_LIFECYCLE_TOKEN_VERIFIER, useValue: tokenVerifier },
    { provide: SUBMIT_CONTENT_PORT, useValue: submitContent },
    { provide: SUBMIT_ACCESS_TOKEN_VERIFIER, useValue: tokenVerifier },
    { provide: PUBLISH_CONTENT_PORT, useValue: publishContent },
    { provide: PUBLISH_ACCESS_TOKEN_VERIFIER, useValue: tokenVerifier },
    { provide: ISSUE_API_KEY_PORT, useValue: issueApiKey },
    { provide: LIST_API_KEYS_PORT, useValue: listApiKeys },
    { provide: REVOKE_API_KEY_PORT, useValue: revokeApiKey },
    { provide: API_KEY_ACCESS_TOKEN_VERIFIER, useValue: tokenVerifier },
    { provide: LIST_PUBLIC_CONTENT_PORT, useValue: listPublishedContent },
    { provide: GET_PUBLIC_CONTENT_PORT, useValue: getPublishedContent },
    { provide: PUBLIC_API_KEY_VERIFIER, useValue: apiKeyVerifier },
    { provide: PRESIGN_MEDIA_PORT, useValue: presignMedia },
    { provide: FINALIZE_MEDIA_PORT, useValue: finalizeMedia },
    { provide: MEDIA_ACCESS_TOKEN_VERIFIER, useValue: tokenVerifier },
    { provide: LIST_MEDIA_PORT, useValue: listMedia },
    { provide: UPDATE_MEDIA_METADATA_PORT, useValue: updateMediaMetadata },
    { provide: DELETE_MEDIA_PORT, useValue: deleteMedia },
    { provide: MEDIA_MANAGEMENT_TOKEN_VERIFIER, useValue: tokenVerifier },
    { provide: GET_PUBLIC_MEDIA_PORT, useValue: getPublicMedia },
    { provide: PUBLIC_MEDIA_API_KEY_VERIFIER, useValue: apiKeyVerifier },
    { provide: ACCESS_TOKEN_VERIFIER, useValue: tokenVerifier },
    { provide: DATABASE_READINESS, useValue: readiness },
    { provide: 'DATABASE_LIFECYCLE', useValue: databaseLifecycle }
  ]
})
export class AppModule {}
