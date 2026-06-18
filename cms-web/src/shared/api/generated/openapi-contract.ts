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
          }
        },
        "required": [
          "accessToken",
          "refreshToken"
        ],
        "type": "object"
      },
      "PresignUploadRequest": {
        "additionalProperties": false,
        "properties": {
          "contentType": {
            "minLength": 1,
            "type": "string"
          },
          "filename": {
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
          "contentType",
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
          "headers": {
            "additionalProperties": {
              "type": "string"
            },
            "type": "object"
          },
          "mediaId": {
            "type": "string"
          },
          "uploadUrl": {
            "format": "uri",
            "type": "string"
          }
        },
        "required": [
          "mediaId",
          "uploadUrl",
          "expiresAt",
          "headers"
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
          "type",
          "title",
          "slug",
          "body",
          "seo",
          "publishedAt"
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
                  "$ref": "#/components/schemas/AdminContentResponse"
                }
              }
            },
            "description": "Content item after publishing."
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
        "summary": "Publish a content item.",
        "tags": [
          "Admin Content"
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
