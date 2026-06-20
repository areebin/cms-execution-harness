// This file is generated from ../../../../cms-api/openapi/openapi.json.
// Do not edit by hand. Run pnpm run api:generate from cms-web.

export const openApiContract = {
  "components": {
    "parameters": {
      "ContentId": {
        "in": "path",
        "name": "id",
        "required": true,
        "schema": {
          "minLength": 1,
          "type": "string"
        }
      },
      "Page": {
        "in": "query",
        "name": "page",
        "schema": {
          "default": 1,
          "minimum": 1,
          "type": "integer"
        }
      },
      "PageSize": {
        "in": "query",
        "name": "page_size",
        "schema": {
          "default": 25,
          "maximum": 100,
          "minimum": 1,
          "type": "integer"
        }
      },
      "Slug": {
        "in": "path",
        "name": "slug",
        "required": true,
        "schema": {
          "pattern": "^[a-z0-9]+(?:-[a-z0-9]+)*$",
          "type": "string"
        }
      }
    },
    "responses": {
      "ConflictError": {
        "content": {
          "application/json": {
            "schema": {
              "$ref": "#/components/schemas/ErrorResponse"
            }
          }
        },
        "description": "Current resource state conflicts with the requested action."
      },
      "ForbiddenError": {
        "content": {
          "application/json": {
            "schema": {
              "$ref": "#/components/schemas/ErrorResponse"
            }
          }
        },
        "description": "Authenticated actor is not authorized."
      },
      "NotFoundError": {
        "content": {
          "application/json": {
            "schema": {
              "$ref": "#/components/schemas/ErrorResponse"
            }
          }
        },
        "description": "Resource was not found or is not visible."
      },
      "UnauthorizedError": {
        "content": {
          "application/json": {
            "schema": {
              "$ref": "#/components/schemas/ErrorResponse"
            }
          }
        },
        "description": "Authentication failed."
      },
      "ValidationError": {
        "content": {
          "application/json": {
            "schema": {
              "$ref": "#/components/schemas/ErrorResponse"
            }
          }
        },
        "description": "Request validation failed."
      }
    },
    "schemas": {
      "AdminContentResponse": {
        "additionalProperties": false,
        "properties": {
          "authorId": {
            "type": "string"
          },
          "body": {
            "type": "string"
          },
          "id": {
            "type": "string"
          },
          "publishedAt": {
            "format": "date-time",
            "type": [
              "string",
              "null"
            ]
          },
          "seo": {
            "$ref": "#/components/schemas/SeoMetadata"
          },
          "slug": {
            "type": "string"
          },
          "status": {
            "enum": [
              "draft",
              "in_review",
              "published",
              "archived"
            ],
            "type": "string"
          },
          "title": {
            "type": "string"
          },
          "type": {
            "enum": [
              "article",
              "page"
            ],
            "type": "string"
          },
          "updatedAt": {
            "format": "date-time",
            "type": "string"
          }
        },
        "required": [
          "id",
          "type",
          "title",
          "slug",
          "status",
          "body",
          "seo",
          "authorId",
          "updatedAt"
        ],
        "type": "object"
      },
      "ApiKeySummary": {
        "additionalProperties": false,
        "properties": {
          "createdAt": {
            "format": "date-time",
            "type": "string"
          },
          "id": {
            "format": "uuid",
            "type": "string"
          },
          "lastUsedAt": {
            "format": "date-time",
            "type": [
              "string",
              "null"
            ]
          },
          "name": {
            "type": "string"
          },
          "prefix": {
            "type": "string"
          },
          "revokedAt": {
            "format": "date-time",
            "type": [
              "string",
              "null"
            ]
          }
        },
        "required": [
          "id",
          "name",
          "prefix",
          "lastUsedAt",
          "revokedAt",
          "createdAt"
        ],
        "type": "object"
      },
      "AuditEvent": {
        "additionalProperties": false,
        "properties": {
          "action": {
            "type": "string"
          },
          "actorId": {
            "type": "string"
          },
          "id": {
            "type": "string"
          },
          "occurredAt": {
            "format": "date-time",
            "type": "string"
          },
          "summary": {
            "type": "string"
          },
          "targetId": {
            "type": "string"
          },
          "targetType": {
            "type": "string"
          }
        },
        "required": [
          "id",
          "occurredAt",
          "actorId",
          "action",
          "targetType",
          "targetId",
          "summary"
        ],
        "type": "object"
      },
      "AuditEventListResponse": {
        "additionalProperties": false,
        "properties": {
          "data": {
            "items": {
              "$ref": "#/components/schemas/AuditEvent"
            },
            "type": "array"
          },
          "pagination": {
            "$ref": "#/components/schemas/ListPagination"
          }
        },
        "required": [
          "data",
          "pagination"
        ],
        "type": "object"
      },
      "CreateDraftRequest": {
        "additionalProperties": false,
        "properties": {
          "slug": {
            "pattern": "^[a-z0-9]+(?:-[a-z0-9]+)*$",
            "type": "string"
          },
          "title": {
            "maxLength": 300,
            "minLength": 1,
            "type": "string"
          },
          "type": {
            "enum": [
              "article",
              "page"
            ],
            "type": "string"
          }
        },
        "required": [
          "type",
          "title"
        ],
        "type": "object"
      },
      "CreateDraftResponse": {
        "additionalProperties": false,
        "properties": {
          "authorId": {
            "format": "uuid",
            "type": "string"
          },
          "id": {
            "format": "uuid",
            "type": "string"
          },
          "revision": {
            "const": 1,
            "type": "integer"
          },
          "slug": {
            "type": "string"
          },
          "status": {
            "enum": [
              "draft"
            ],
            "type": "string"
          },
          "title": {
            "type": "string"
          },
          "type": {
            "enum": [
              "article",
              "page"
            ],
            "type": "string"
          }
        },
        "required": [
          "id",
          "type",
          "title",
          "slug",
          "status",
          "authorId",
          "revision"
        ],
        "type": "object"
      },
      "ErrorResponse": {
        "additionalProperties": false,
        "properties": {
          "error": {
            "additionalProperties": false,
            "properties": {
              "code": {
                "type": "string"
              },
              "details": {
                "additionalProperties": true,
                "type": "object"
              },
              "message": {
                "type": "string"
              }
            },
            "required": [
              "code",
              "message"
            ],
            "type": "object"
          }
        },
        "required": [
          "error"
        ],
        "type": "object"
      },
      "FinalizeMediaRequest": {
        "additionalProperties": false,
        "properties": {
          "altText": {
            "maxLength": 500,
            "type": "string"
          },
          "caption": {
            "maxLength": 2000,
            "type": "string"
          },
          "uploadId": {
            "minLength": 1,
            "type": "string"
          }
        },
        "required": [
          "uploadId"
        ],
        "type": "object"
      },
      "FinalizeMediaResponse": {
        "additionalProperties": false,
        "properties": {
          "filename": {
            "type": "string"
          },
          "mediaId": {
            "type": "string"
          },
          "mimeType": {
            "type": "string"
          },
          "sizeBytes": {
            "type": "integer"
          },
          "storageKey": {
            "type": "string"
          },
          "uploadedAt": {
            "format": "date-time",
            "type": "string"
          },
          "uploadedBy": {
            "type": "string"
          }
        },
        "required": [
          "mediaId",
          "storageKey",
          "filename",
          "mimeType",
          "sizeBytes",
          "uploadedBy",
          "uploadedAt"
        ],
        "type": "object"
      },
      "IssueApiKeyRequest": {
        "additionalProperties": false,
        "properties": {
          "name": {
            "maxLength": 100,
            "minLength": 1,
            "type": "string"
          }
        },
        "required": [
          "name"
        ],
        "type": "object"
      },
      "IssueApiKeyResponse": {
        "additionalProperties": false,
        "properties": {
          "createdAt": {
            "format": "date-time",
            "type": "string"
          },
          "id": {
            "format": "uuid",
            "type": "string"
          },
          "key": {
            "type": "string",
            "writeOnly": true
          },
          "name": {
            "type": "string"
          },
          "prefix": {
            "type": "string"
          }
        },
        "required": [
          "id",
          "name",
          "key",
          "prefix",
          "createdAt"
        ],
        "type": "object"
      },
      "ListPagination": {
        "additionalProperties": false,
        "properties": {
          "page": {
            "minimum": 1,
            "type": "integer"
          },
          "page_size": {
            "maximum": 100,
            "minimum": 1,
            "type": "integer"
          },
          "total": {
            "minimum": 0,
            "type": "integer"
          },
          "total_pages": {
            "minimum": 0,
            "type": "integer"
          }
        },
        "required": [
          "page",
          "page_size",
          "total",
          "total_pages"
        ],
        "type": "object"
      },
      "LoginRequest": {
        "additionalProperties": false,
        "properties": {
          "email": {
            "format": "email",
            "type": "string"
          },
          "password": {
            "minLength": 1,
            "type": "string"
          }
        },
        "required": [
          "email",
          "password"
        ],
        "type": "object"
      },
      "LoginResponse": {
        "additionalProperties": false,
        "properties": {
          "accessToken": {
            "type": "string"
          },
          "refreshToken": {
            "type": "string"
          },
          "role": {
            "enum": [
              "admin",
              "editor",
              "author"
            ],
            "type": "string"
          },
          "userId": {
            "format": "uuid",
            "type": "string"
          }
        },
        "required": [
          "userId",
          "role",
          "accessToken",
          "refreshToken"
        ],
        "type": "object"
      },
      "MediaItem": {
        "additionalProperties": false,
        "properties": {
          "altText": {
            "type": "string"
          },
          "caption": {
            "type": "string"
          },
          "filename": {
            "type": "string"
          },
          "height": {
            "type": "integer"
          },
          "id": {
            "type": "string"
          },
          "mimeType": {
            "type": "string"
          },
          "sizeBytes": {
            "type": "integer"
          },
          "storageKey": {
            "type": "string"
          },
          "uploadedAt": {
            "format": "date-time",
            "type": "string"
          },
          "uploadedBy": {
            "type": "string"
          },
          "variants": {
            "additionalProperties": {
              "$ref": "#/components/schemas/MediaVariant"
            },
            "type": "object"
          },
          "width": {
            "type": "integer"
          }
        },
        "required": [
          "id",
          "storageKey",
          "filename",
          "mimeType",
          "sizeBytes",
          "altText",
          "caption",
          "uploadedBy",
          "uploadedAt",
          "variants"
        ],
        "type": "object"
      },
      "MediaListResponse": {
        "additionalProperties": false,
        "properties": {
          "items": {
            "items": {
              "$ref": "#/components/schemas/MediaItem"
            },
            "type": "array"
          },
          "total": {
            "minimum": 0,
            "type": "integer"
          }
        },
        "required": [
          "items",
          "total"
        ],
        "type": "object"
      },
      "MediaVariant": {
        "additionalProperties": false,
        "properties": {
          "height": {
            "type": "integer"
          },
          "storageKey": {
            "type": "string"
          },
          "width": {
            "type": "integer"
          }
        },
        "required": [
          "storageKey",
          "width",
          "height"
        ],
        "type": "object"
      },
      "PresignUploadRequest": {
        "additionalProperties": false,
        "properties": {
          "filename": {
            "minLength": 1,
            "type": "string"
          },
          "mimeType": {
            "minLength": 1,
            "type": "string"
          },
          "sizeBytes": {
            "minimum": 1,
            "type": "integer"
          }
        },
        "required": [
          "filename",
          "mimeType",
          "sizeBytes"
        ],
        "type": "object"
      },
      "PresignUploadResponse": {
        "additionalProperties": false,
        "properties": {
          "expiresAt": {
            "format": "date-time",
            "type": "string"
          },
          "storageKey": {
            "type": "string"
          },
          "uploadId": {
            "type": "string"
          },
          "uploadUrl": {
            "format": "uri",
            "type": "string"
          }
        },
        "required": [
          "uploadId",
          "storageKey",
          "uploadUrl",
          "expiresAt"
        ],
        "type": "object"
      },
      "PublicContentListResponse": {
        "additionalProperties": false,
        "properties": {
          "data": {
            "items": {
              "$ref": "#/components/schemas/PublicContentResponse"
            },
            "type": "array"
          },
          "pagination": {
            "$ref": "#/components/schemas/ListPagination"
          }
        },
        "required": [
          "data",
          "pagination"
        ],
        "type": "object"
      },
      "PublicContentResponse": {
        "additionalProperties": false,
        "properties": {
          "body": {
            "type": "string"
          },
          "id": {
            "format": "uuid",
            "type": "string"
          },
          "publishedAt": {
            "format": "date-time",
            "type": "string"
          },
          "seo": {
            "$ref": "#/components/schemas/SeoMetadata"
          },
          "slug": {
            "type": "string"
          },
          "title": {
            "type": "string"
          },
          "type": {
            "enum": [
              "article",
              "page"
            ],
            "type": "string"
          }
        },
        "required": [
          "id",
          "type",
          "title",
          "slug",
          "body",
          "seo",
          "publishedAt"
        ],
        "type": "object"
      },
      "PublicMedia": {
        "additionalProperties": false,
        "properties": {
          "altText": {
            "type": "string"
          },
          "caption": {
            "type": "string"
          },
          "filename": {
            "type": "string"
          },
          "height": {
            "type": "integer"
          },
          "id": {
            "type": "string"
          },
          "mimeType": {
            "type": "string"
          },
          "sizeBytes": {
            "type": "integer"
          },
          "url": {
            "format": "uri",
            "type": "string"
          },
          "variants": {
            "additionalProperties": {
              "$ref": "#/components/schemas/PublicMediaVariant"
            },
            "type": "object"
          },
          "width": {
            "type": "integer"
          }
        },
        "required": [
          "id",
          "filename",
          "mimeType",
          "sizeBytes",
          "altText",
          "caption",
          "url",
          "variants"
        ],
        "type": "object"
      },
      "PublicMediaVariant": {
        "additionalProperties": false,
        "properties": {
          "height": {
            "type": "integer"
          },
          "url": {
            "format": "uri",
            "type": "string"
          },
          "width": {
            "type": "integer"
          }
        },
        "required": [
          "url",
          "width",
          "height"
        ],
        "type": "object"
      },
      "PublishContentResponse": {
        "additionalProperties": false,
        "properties": {
          "id": {
            "format": "uuid",
            "type": "string"
          },
          "publishedAt": {
            "format": "date-time",
            "type": "string"
          },
          "revision": {
            "minimum": 2,
            "type": "integer"
          },
          "status": {
            "const": "published",
            "type": "string"
          }
        },
        "required": [
          "id",
          "status",
          "revision",
          "publishedAt"
        ],
        "type": "object"
      },
      "RefreshTokenRequest": {
        "additionalProperties": false,
        "properties": {
          "refreshToken": {
            "minLength": 1,
            "type": "string"
          }
        },
        "required": [
          "refreshToken"
        ],
        "type": "object"
      },
      "RevokeApiKeyResponse": {
        "additionalProperties": false,
        "properties": {
          "id": {
            "format": "uuid",
            "type": "string"
          },
          "revokedAt": {
            "format": "date-time",
            "type": "string"
          }
        },
        "required": [
          "id",
          "revokedAt"
        ],
        "type": "object"
      },
      "SeoMetadata": {
        "additionalProperties": false,
        "properties": {
          "description": {
            "maxLength": 160,
            "type": "string"
          },
          "socialImageMediaId": {
            "type": [
              "string",
              "null"
            ]
          },
          "title": {
            "maxLength": 70,
            "type": "string"
          }
        },
        "required": [
          "title",
          "description"
        ],
        "type": "object"
      },
      "SubmitContentRequest": {
        "additionalProperties": false,
        "properties": {
          "revision": {
            "minimum": 1,
            "type": "integer"
          }
        },
        "required": [
          "revision"
        ],
        "type": "object"
      },
      "SubmitContentResponse": {
        "additionalProperties": false,
        "properties": {
          "id": {
            "format": "uuid",
            "type": "string"
          },
          "revision": {
            "minimum": 2,
            "type": "integer"
          },
          "status": {
            "const": "in_review",
            "type": "string"
          },
          "submittedAt": {
            "format": "date-time",
            "type": "string"
          }
        },
        "required": [
          "id",
          "status",
          "revision",
          "submittedAt"
        ],
        "type": "object"
      },
      "UpdateDraftRequest": {
        "additionalProperties": false,
        "properties": {
          "body": {
            "maxLength": 1000000,
            "type": "string"
          },
          "revision": {
            "minimum": 1,
            "type": "integer"
          },
          "seoDescription": {
            "maxLength": 160,
            "type": "string"
          },
          "seoTitle": {
            "maxLength": 70,
            "type": "string"
          },
          "slug": {
            "pattern": "^[a-z0-9]+(?:-[a-z0-9]+)*$",
            "type": "string"
          },
          "title": {
            "maxLength": 300,
            "minLength": 1,
            "type": "string"
          }
        },
        "required": [
          "revision",
          "title",
          "slug",
          "body"
        ],
        "type": "object"
      },
      "UpdateDraftResponse": {
        "additionalProperties": false,
        "properties": {
          "id": {
            "format": "uuid",
            "type": "string"
          },
          "revision": {
            "minimum": 2,
            "type": "integer"
          },
          "savedAt": {
            "format": "date-time",
            "type": "string"
          }
        },
        "required": [
          "id",
          "revision",
          "savedAt"
        ],
        "type": "object"
      },
      "UpdateMediaRequest": {
        "additionalProperties": false,
        "properties": {
          "altText": {
            "maxLength": 500,
            "type": "string"
          },
          "caption": {
            "maxLength": 2000,
            "type": "string"
          }
        },
        "required": [
          "altText",
          "caption"
        ],
        "type": "object"
      }
    },
    "securitySchemes": {
      "bearerAuth": {
        "bearerFormat": "JWT",
        "scheme": "bearer",
        "type": "http"
      },
      "publicApiKey": {
        "in": "header",
        "name": "X-API-Key",
        "type": "apiKey"
      }
    }
  },
  "info": {
    "description": "Checked OpenAPI contract for the current CMS MVP admin and public API slices.",
    "title": "CMS MVP API",
    "version": "0.1.0"
  },
  "openapi": "3.1.0",
  "paths": {
    "/api/admin/api-keys": {
      "get": {
        "operationId": "listAdminApiKeys",
        "responses": {
          "200": {
            "content": {
              "application/json": {
                "schema": {
                  "items": {
                    "$ref": "#/components/schemas/ApiKeySummary"
                  },
                  "type": "array"
                }
              }
            },
            "description": "API key metadata."
          },
          "401": {
            "$ref": "#/components/responses/UnauthorizedError"
          },
          "403": {
            "$ref": "#/components/responses/ForbiddenError"
          }
        },
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "summary": "List API key metadata without key hashes or raw values.",
        "tags": [
          "Admin API Keys"
        ]
      },
      "post": {
        "operationId": "issueAdminApiKey",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/IssueApiKeyRequest"
              }
            }
          },
          "required": true
        },
        "responses": {
          "201": {
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/IssueApiKeyResponse"
                }
              }
            },
            "description": "API key issued."
          },
          "400": {
            "$ref": "#/components/responses/ValidationError"
          },
          "401": {
            "$ref": "#/components/responses/UnauthorizedError"
          },
          "403": {
            "$ref": "#/components/responses/ForbiddenError"
          }
        },
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "summary": "Issue an API key. The raw key is returned only once.",
        "tags": [
          "Admin API Keys"
        ]
      }
    },
    "/api/admin/api-keys/{id}": {
      "delete": {
        "operationId": "revokeAdminApiKey",
        "parameters": [
          {
            "$ref": "#/components/parameters/ContentId"
          }
        ],
        "responses": {
          "200": {
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/RevokeApiKeyResponse"
                }
              }
            },
            "description": "API key revoked."
          },
          "401": {
            "$ref": "#/components/responses/UnauthorizedError"
          },
          "403": {
            "$ref": "#/components/responses/ForbiddenError"
          },
          "404": {
            "$ref": "#/components/responses/NotFoundError"
          }
        },
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "summary": "Revoke an active API key.",
        "tags": [
          "Admin API Keys"
        ]
      }
    },
    "/api/admin/audit": {
      "get": {
        "operationId": "listAuditEvents",
        "responses": {
          "200": {
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/AuditEventListResponse"
                }
              }
            },
            "description": "Page of audit events."
          },
          "403": {
            "$ref": "#/components/responses/ForbiddenError"
          }
        },
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "summary": "List append-only audit events.",
        "tags": [
          "Admin Audit"
        ]
      }
    },
    "/api/admin/auth/login": {
      "post": {
        "operationId": "adminLogin",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/LoginRequest"
              }
            }
          },
          "required": true
        },
        "responses": {
          "200": {
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/LoginResponse"
                }
              }
            },
            "description": "Login accepted."
          },
          "401": {
            "$ref": "#/components/responses/UnauthorizedError"
          }
        },
        "summary": "Log in to the admin API with email and password.",
        "tags": [
          "Admin Auth"
        ]
      }
    },
    "/api/admin/auth/logout": {
      "post": {
        "operationId": "logoutAdminSession",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/RefreshTokenRequest"
              }
            }
          },
          "required": true
        },
        "responses": {
          "204": {
            "description": "Session revoked."
          }
        },
        "summary": "Revoke the current refresh token.",
        "tags": [
          "Admin Auth"
        ]
      }
    },
    "/api/admin/auth/refresh": {
      "post": {
        "operationId": "refreshAdminSession",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/RefreshTokenRequest"
              }
            }
          },
          "required": true
        },
        "responses": {
          "200": {
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/LoginResponse"
                }
              }
            },
            "description": "Session rotated."
          },
          "401": {
            "$ref": "#/components/responses/UnauthorizedError"
          }
        },
        "summary": "Rotate a refresh token and issue a new admin session.",
        "tags": [
          "Admin Auth"
        ]
      }
    },
    "/api/admin/content": {
      "post": {
        "operationId": "createAdminContent",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/CreateDraftRequest"
              }
            }
          },
          "required": true
        },
        "responses": {
          "201": {
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/CreateDraftResponse"
                }
              }
            },
            "description": "Draft created with an initial version and audit event."
          },
          "400": {
            "$ref": "#/components/responses/ValidationError"
          },
          "401": {
            "$ref": "#/components/responses/UnauthorizedError"
          },
          "403": {
            "$ref": "#/components/responses/ForbiddenError"
          },
          "409": {
            "$ref": "#/components/responses/ConflictError"
          }
        },
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "summary": "Create a persisted content draft.",
        "tags": [
          "Admin Content"
        ]
      }
    },
    "/api/admin/content/{id}": {
      "patch": {
        "operationId": "updateAdminContent",
        "parameters": [
          {
            "$ref": "#/components/parameters/ContentId"
          }
        ],
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/UpdateDraftRequest"
              }
            }
          },
          "required": true
        },
        "responses": {
          "200": {
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/UpdateDraftResponse"
                }
              }
            },
            "description": "Draft saved as a new version with an audit event."
          },
          "400": {
            "$ref": "#/components/responses/ValidationError"
          },
          "401": {
            "$ref": "#/components/responses/UnauthorizedError"
          },
          "403": {
            "$ref": "#/components/responses/ForbiddenError"
          },
          "404": {
            "$ref": "#/components/responses/NotFoundError"
          },
          "409": {
            "$ref": "#/components/responses/ConflictError"
          }
        },
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "summary": "Update a draft with optimistic revision control.",
        "tags": [
          "Admin Content"
        ]
      }
    },
    "/api/admin/content/{id}/publish": {
      "post": {
        "operationId": "publishAdminContent",
        "parameters": [
          {
            "$ref": "#/components/parameters/ContentId"
          }
        ],
        "responses": {
          "200": {
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/PublishContentResponse"
                }
              }
            },
            "description": "Content item after publishing."
          },
          "401": {
            "$ref": "#/components/responses/UnauthorizedError"
          },
          "403": {
            "$ref": "#/components/responses/ForbiddenError"
          },
          "404": {
            "$ref": "#/components/responses/NotFoundError"
          },
          "409": {
            "$ref": "#/components/responses/ConflictError"
          }
        },
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "summary": "Publish a content item.",
        "tags": [
          "Admin Content"
        ]
      }
    },
    "/api/admin/content/{id}/submit": {
      "post": {
        "operationId": "submitAdminContent",
        "parameters": [
          {
            "$ref": "#/components/parameters/ContentId"
          }
        ],
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/SubmitContentRequest"
              }
            }
          },
          "required": true
        },
        "responses": {
          "200": {
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/SubmitContentResponse"
                }
              }
            },
            "description": "Content moved to review with a new version and audit event."
          },
          "400": {
            "$ref": "#/components/responses/ValidationError"
          },
          "401": {
            "$ref": "#/components/responses/UnauthorizedError"
          },
          "403": {
            "$ref": "#/components/responses/ForbiddenError"
          },
          "404": {
            "$ref": "#/components/responses/NotFoundError"
          },
          "409": {
            "$ref": "#/components/responses/ConflictError"
          }
        },
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "summary": "Submit a draft for editorial review.",
        "tags": [
          "Admin Content"
        ]
      }
    },
    "/api/admin/media": {
      "get": {
        "operationId": "listMedia",
        "parameters": [
          {
            "in": "query",
            "name": "search",
            "schema": {
              "type": "string"
            }
          },
          {
            "in": "query",
            "name": "uploadedBy",
            "schema": {
              "type": "string"
            }
          },
          {
            "in": "query",
            "name": "uploadedFrom",
            "schema": {
              "format": "date",
              "type": "string"
            }
          },
          {
            "in": "query",
            "name": "uploadedTo",
            "schema": {
              "format": "date",
              "type": "string"
            }
          },
          {
            "$ref": "#/components/parameters/Page"
          },
          {
            "$ref": "#/components/parameters/PageSize"
          }
        ],
        "responses": {
          "200": {
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/MediaListResponse"
                }
              }
            },
            "description": "Filtered media library page."
          },
          "400": {
            "$ref": "#/components/responses/ValidationError"
          },
          "401": {
            "$ref": "#/components/responses/UnauthorizedError"
          }
        },
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "summary": "Search and filter the media library.",
        "tags": [
          "Admin Media"
        ]
      },
      "post": {
        "operationId": "finalizeMediaUpload",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/FinalizeMediaRequest"
              }
            }
          },
          "required": true
        },
        "responses": {
          "201": {
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/FinalizeMediaResponse"
                }
              }
            },
            "description": "Finalized media item."
          },
          "400": {
            "$ref": "#/components/responses/ValidationError"
          },
          "401": {
            "$ref": "#/components/responses/UnauthorizedError"
          },
          "403": {
            "$ref": "#/components/responses/ForbiddenError"
          },
          "404": {
            "$ref": "#/components/responses/NotFoundError"
          },
          "409": {
            "$ref": "#/components/responses/ConflictError"
          }
        },
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "summary": "Finalize a media upload after object storage validation.",
        "tags": [
          "Admin Media"
        ]
      }
    },
    "/api/admin/media/{id}": {
      "delete": {
        "operationId": "deleteMedia",
        "parameters": [
          {
            "in": "path",
            "name": "id",
            "required": true,
            "schema": {
              "type": "string"
            }
          },
          {
            "in": "query",
            "name": "force",
            "schema": {
              "default": false,
              "type": "boolean"
            }
          }
        ],
        "responses": {
          "204": {
            "description": "Media deleted."
          },
          "400": {
            "$ref": "#/components/responses/ValidationError"
          },
          "401": {
            "$ref": "#/components/responses/UnauthorizedError"
          },
          "403": {
            "$ref": "#/components/responses/ForbiddenError"
          },
          "404": {
            "$ref": "#/components/responses/NotFoundError"
          },
          "409": {
            "$ref": "#/components/responses/ConflictError"
          }
        },
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "summary": "Soft-delete unreferenced media, or force-delete as an Admin.",
        "tags": [
          "Admin Media"
        ]
      },
      "patch": {
        "operationId": "updateMedia",
        "parameters": [
          {
            "in": "path",
            "name": "id",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/UpdateMediaRequest"
              }
            }
          },
          "required": true
        },
        "responses": {
          "200": {
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/MediaItem"
                }
              }
            },
            "description": "Updated media metadata."
          },
          "400": {
            "$ref": "#/components/responses/ValidationError"
          },
          "401": {
            "$ref": "#/components/responses/UnauthorizedError"
          },
          "403": {
            "$ref": "#/components/responses/ForbiddenError"
          },
          "404": {
            "$ref": "#/components/responses/NotFoundError"
          }
        },
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "summary": "Update media alt text and caption.",
        "tags": [
          "Admin Media"
        ]
      }
    },
    "/api/admin/media/presign": {
      "post": {
        "operationId": "presignMediaUpload",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/PresignUploadRequest"
              }
            }
          },
          "required": true
        },
        "responses": {
          "200": {
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/PresignUploadResponse"
                }
              }
            },
            "description": "Presigned upload instructions."
          },
          "400": {
            "$ref": "#/components/responses/ValidationError"
          },
          "401": {
            "$ref": "#/components/responses/UnauthorizedError"
          },
          "403": {
            "$ref": "#/components/responses/ForbiddenError"
          }
        },
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "summary": "Create a presigned media upload target.",
        "tags": [
          "Admin Media"
        ]
      }
    },
    "/api/v1/articles": {
      "get": {
        "operationId": "listPublishedArticles",
        "parameters": [
          {
            "$ref": "#/components/parameters/Page"
          },
          {
            "$ref": "#/components/parameters/PageSize"
          }
        ],
        "responses": {
          "200": {
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/PublicContentListResponse"
                }
              }
            },
            "description": "Published article list."
          },
          "400": {
            "$ref": "#/components/responses/ValidationError"
          },
          "401": {
            "$ref": "#/components/responses/UnauthorizedError"
          }
        },
        "security": [
          {
            "publicApiKey": []
          }
        ],
        "summary": "List published articles.",
        "tags": [
          "Public Content"
        ]
      }
    },
    "/api/v1/articles/{slug}": {
      "get": {
        "operationId": "getPublishedArticleBySlug",
        "parameters": [
          {
            "$ref": "#/components/parameters/Slug"
          }
        ],
        "responses": {
          "200": {
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/PublicContentResponse"
                }
              }
            },
            "description": "Published article."
          },
          "401": {
            "$ref": "#/components/responses/UnauthorizedError"
          },
          "404": {
            "$ref": "#/components/responses/NotFoundError"
          }
        },
        "security": [
          {
            "publicApiKey": []
          }
        ],
        "summary": "Get one published article by slug.",
        "tags": [
          "Public Content"
        ]
      }
    },
    "/api/v1/media/{id}": {
      "get": {
        "operationId": "getPublicMedia",
        "parameters": [
          {
            "in": "path",
            "name": "id",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/PublicMedia"
                }
              }
            },
            "description": "Media metadata with short-lived signed URLs."
          },
          "401": {
            "$ref": "#/components/responses/UnauthorizedError"
          },
          "404": {
            "$ref": "#/components/responses/NotFoundError"
          }
        },
        "security": [
          {
            "publicApiKey": []
          }
        ],
        "summary": "Get media metadata and signed original and variant URLs.",
        "tags": [
          "Public Content"
        ]
      }
    },
    "/api/v1/pages": {
      "get": {
        "operationId": "listPublishedPages",
        "parameters": [
          {
            "$ref": "#/components/parameters/Page"
          },
          {
            "$ref": "#/components/parameters/PageSize"
          }
        ],
        "responses": {
          "200": {
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/PublicContentListResponse"
                }
              }
            },
            "description": "Published page list."
          },
          "400": {
            "$ref": "#/components/responses/ValidationError"
          },
          "401": {
            "$ref": "#/components/responses/UnauthorizedError"
          }
        },
        "security": [
          {
            "publicApiKey": []
          }
        ],
        "summary": "List published pages.",
        "tags": [
          "Public Content"
        ]
      }
    },
    "/api/v1/pages/{slug}": {
      "get": {
        "operationId": "getPublishedPageBySlug",
        "parameters": [
          {
            "$ref": "#/components/parameters/Slug"
          }
        ],
        "responses": {
          "200": {
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/PublicContentResponse"
                }
              }
            },
            "description": "Published page."
          },
          "401": {
            "$ref": "#/components/responses/UnauthorizedError"
          },
          "404": {
            "$ref": "#/components/responses/NotFoundError"
          }
        },
        "security": [
          {
            "publicApiKey": []
          }
        ],
        "summary": "Get one published page by slug.",
        "tags": [
          "Public Content"
        ]
      }
    }
  },
  "servers": [
    {
      "description": "Local development API",
      "url": "http://localhost:3000"
    }
  ],
  "tags": [
    {
      "description": "Authenticated admin session operations.",
      "name": "Admin Auth"
    },
    {
      "description": "Authenticated content management operations.",
      "name": "Admin Content"
    },
    {
      "description": "Authenticated media upload operations.",
      "name": "Admin Media"
    },
    {
      "description": "Authenticated append-only audit reads.",
      "name": "Admin Audit"
    },
    {
      "description": "Read-only published content API.",
      "name": "Public Content"
    }
  ]
} as const;

export type OpenApiContract = typeof openApiContract;
export type ApiPath = keyof OpenApiContract['paths'];
export type ApiComponents = OpenApiContract['components'];
export type ApiSchemas = ApiComponents['schemas'];
export type ApiOperation<
  Path extends ApiPath,
  Method extends keyof OpenApiContract['paths'][Path]
> = OpenApiContract['paths'][Path][Method];
