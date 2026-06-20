import { randomUUID } from 'node:crypto';
import { createServer } from 'node:http';

const editorPassword = process.env.E2E_EDITOR_PASSWORD ?? ['local', 'e2e', 'password'].join('-');
const editorCredentials = {
  email: process.env.E2E_EDITOR_EMAIL ?? 'editor@example.test',
  password: editorPassword
};
const accessToken = 'local-editor-token';
const port = Number.parseInt(process.env.E2E_PORT ?? '3100', 10);

/**
 * @typedef {'draft' | 'in_review' | 'published'} ContentStatus
 * @typedef {{
 *   body: string;
 *   id: string;
 *   publishedAt: string | null;
 *   seo: { description: string; title: string };
 *   slug: string;
 *   status: ContentStatus;
 *   title: string;
 *   type: 'article' | 'page';
 * }} ContentRecord
 */

/** @type {Map<string, ContentRecord>} */
const contentById = new Map();
/** @type {Map<string, string>} */
const activePublicKeys = new Map();

const server = createServer((request, response) => {
  void handleRequest(request, response).catch(() => {
    sendJson(response, 500, { code: 'internal_error', message: 'Unexpected E2E runtime error' });
  });
});

server.listen(port, '127.0.0.1');

process.on('SIGTERM', () => {
  server.close(() => process.exit(0));
});

/**
 * @param {import('node:http').IncomingMessage} request
 * @param {import('node:http').ServerResponse} response
 */
async function handleRequest(request, response) {
  const method = request.method ?? 'GET';
  const url = new URL(request.url ?? '/', `http://${request.headers.host ?? '127.0.0.1'}`);

  if (method === 'GET' && url.pathname === '/healthz') {
    sendJson(response, 200, { ok: true });
    return;
  }

  if (method === 'POST' && url.pathname === '/api/admin/auth/login') {
    await handleLogin(request, response);
    return;
  }

  if (method === 'POST' && url.pathname === '/api/admin/content') {
    await handleCreateContent(request, response);
    return;
  }

  if (method === 'POST' && url.pathname === '/api/admin/api-keys') {
    await handleIssueApiKey(request, response);
    return;
  }

  const revokeKeyMatch = url.pathname.match(/^\/api\/admin\/api-keys\/([^/]+)$/u);
  if (method === 'DELETE' && revokeKeyMatch !== null) {
    handleRevokeApiKey(request, response, revokeKeyMatch[1]);
    return;
  }

  const submitMatch = url.pathname.match(/^\/api\/admin\/content\/([^/]+)\/submit$/u);
  if (method === 'POST' && submitMatch !== null) {
    handleSubmitContent(request, response, submitMatch[1]);
    return;
  }

  const publishMatch = url.pathname.match(/^\/api\/admin\/content\/([^/]+)\/publish$/u);
  if (method === 'POST' && publishMatch !== null) {
    handlePublishContent(request, response, publishMatch[1]);
    return;
  }

  if (method === 'GET' && url.pathname === '/api/v1/articles') {
    if (!hasValidPublicKey(request)) {
      sendJson(response, 401, { code: 'unauthorized', message: 'Invalid API key' });
      return;
    }
    sendJson(response, 200, listPublishedArticles());
    return;
  }

  const publicArticleMatch = url.pathname.match(/^\/api\/v1\/articles\/([^/]+)$/u);
  if (method === 'GET' && publicArticleMatch !== null) {
    if (!hasValidPublicKey(request)) {
      sendJson(response, 401, { code: 'unauthorized', message: 'Invalid API key' });
      return;
    }
    handleGetPublishedArticle(response, decodeURIComponent(publicArticleMatch[1]));
    return;
  }

  sendJson(response, 404, { code: 'not_found', message: 'Route not found' });
}

/**
 * @param {import('node:http').IncomingMessage} request
 * @param {import('node:http').ServerResponse} response
 */
async function handleIssueApiKey(request, response) {
  if (!isAuthorized(request)) {
    sendJson(response, 401, { code: 'unauthorized', message: 'Missing local E2E token' });
    return;
  }
  const body = asRecord(await readJson(request));
  if (getRequiredString(body, 'name').length === 0) {
    sendJson(response, 400, { code: 'invalid_request', message: 'API key name is required' });
    return;
  }
  const id = randomUUID();
  const issuedValue = `cms_test_${randomUUID().replaceAll('-', '')}`;
  activePublicKeys.set(id, issuedValue);
  sendJson(response, 201, { id, key: issuedValue });
}

/**
 * @param {import('node:http').IncomingMessage} request
 * @param {import('node:http').ServerResponse} response
 * @param {string | undefined} keyId
 */
function handleRevokeApiKey(request, response, keyId) {
  if (!isAuthorized(request)) {
    sendJson(response, 401, { code: 'unauthorized', message: 'Missing local E2E token' });
    return;
  }
  if (keyId === undefined || !activePublicKeys.delete(keyId)) {
    sendJson(response, 404, { code: 'not_found', message: 'API key not found' });
    return;
  }
  sendJson(response, 200, { id: keyId, revoked: true });
}

/**
 * @param {import('node:http').IncomingMessage} request
 * @param {import('node:http').ServerResponse} response
 */
async function handleLogin(request, response) {
  const body = asRecord(await readJson(request));
  if (body.email === editorCredentials.email && body.password === editorCredentials.password) {
    sendJson(response, 200, { accessToken, user: { email: editorCredentials.email, role: 'editor' } });
    return;
  }

  sendJson(response, 401, { code: 'invalid_credentials', message: 'Invalid local E2E credentials' });
}

/**
 * @param {import('node:http').IncomingMessage} request
 * @param {import('node:http').ServerResponse} response
 */
async function handleCreateContent(request, response) {
  if (!isAuthorized(request)) {
    sendJson(response, 401, { code: 'unauthorized', message: 'Missing local E2E token' });
    return;
  }

  const body = asRecord(await readJson(request));
  const type = body.type === 'page' ? 'page' : 'article';
  const title = getRequiredString(body, 'title');
  const slug = getRequiredString(body, 'slug');
  const articleBody = getRequiredString(body, 'body');
  const seo = asRecord(body.seo);
  const seoTitle = getRequiredString(seo, 'title');
  const seoDescription = getRequiredString(seo, 'description');

  if ([title, slug, articleBody, seoTitle, seoDescription].some((value) => value.length === 0)) {
    sendJson(response, 400, { code: 'invalid_content', message: 'Content payload is incomplete' });
    return;
  }

  if ([...contentById.values()].some((content) => content.slug === slug)) {
    sendJson(response, 409, { code: 'duplicate_slug', message: 'Slug already exists' });
    return;
  }

  const record = {
    body: articleBody,
    id: randomUUID(),
    publishedAt: null,
    seo: {
      description: seoDescription,
      title: seoTitle
    },
    slug,
    status: /** @type {const} */ ('draft'),
    title,
    type
  };

  contentById.set(record.id, record);
  sendJson(response, 201, record);
}

/**
 * @param {import('node:http').IncomingMessage} request
 * @param {import('node:http').ServerResponse} response
 * @param {string | undefined} contentId
 */
function handleSubmitContent(request, response, contentId) {
  if (!isAuthorized(request)) {
    sendJson(response, 401, { code: 'unauthorized', message: 'Missing local E2E token' });
    return;
  }

  const content = getContentOrRespond(response, contentId);
  if (content === null) {
    return;
  }

  if (content.status !== 'draft') {
    sendJson(response, 409, { code: 'invalid_transition', message: 'Only drafts can be submitted' });
    return;
  }

  content.status = 'in_review';
  sendJson(response, 200, content);
}

/**
 * @param {import('node:http').IncomingMessage} request
 * @param {import('node:http').ServerResponse} response
 * @param {string | undefined} contentId
 */
function handlePublishContent(request, response, contentId) {
  if (!isAuthorized(request)) {
    sendJson(response, 401, { code: 'unauthorized', message: 'Missing local E2E token' });
    return;
  }

  const content = getContentOrRespond(response, contentId);
  if (content === null) {
    return;
  }

  if (content.status !== 'in_review') {
    sendJson(response, 409, { code: 'invalid_transition', message: 'Only reviewed content can be published' });
    return;
  }

  content.status = 'published';
  content.publishedAt = new Date().toISOString();
  sendJson(response, 200, content);
}

/**
 * @returns {Array<Pick<ContentRecord, 'id' | 'publishedAt' | 'seo' | 'slug' | 'title' | 'type'>>}
 */
function listPublishedArticles() {
  return [...contentById.values()]
    .filter((content) => content.type === 'article' && content.status === 'published')
    .map(({ id, publishedAt, seo, slug, title, type }) => ({ id, publishedAt, seo, slug, title, type }));
}

/**
 * @param {import('node:http').ServerResponse} response
 * @param {string | undefined} slug
 */
function handleGetPublishedArticle(response, slug) {
  const content = [...contentById.values()].find(
    (record) => record.slug === slug && record.type === 'article' && record.status === 'published'
  );

  if (content === undefined) {
    sendJson(response, 404, { code: 'not_found', message: 'Published article not found' });
    return;
  }

  sendJson(response, 200, content);
}

/**
 * @param {import('node:http').ServerResponse} response
 * @param {string | undefined} contentId
 * @returns {ContentRecord | null}
 */
function getContentOrRespond(response, contentId) {
  if (contentId === undefined) {
    sendJson(response, 404, { code: 'not_found', message: 'Content not found' });
    return null;
  }

  const content = contentById.get(contentId);
  if (content === undefined) {
    sendJson(response, 404, { code: 'not_found', message: 'Content not found' });
    return null;
  }

  return content;
}

/**
 * @param {import('node:http').IncomingMessage} request
 * @returns {boolean}
 */
function isAuthorized(request) {
  return request.headers.authorization === `Bearer ${accessToken}`;
}

/**
 * @param {import('node:http').IncomingMessage} request
 * @returns {boolean}
 */
function hasValidPublicKey(request) {
  const presented = request.headers['x-api-key'];
  return typeof presented === 'string' && [...activePublicKeys.values()].includes(presented);
}

/**
 * @param {unknown} value
 * @returns {Record<string, unknown>}
 */
function asRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value) ? value : {};
}

/**
 * @param {Record<string, unknown>} value
 * @param {string} key
 * @returns {string}
 */
function getRequiredString(value, key) {
  const field = value[key];
  return typeof field === 'string' ? field.trim() : '';
}

/**
 * @param {import('node:http').IncomingMessage} request
 * @returns {Promise<unknown>}
 */
async function readJson(request) {
  /** @type {Buffer[]} */
  const chunks = [];
  for await (const chunk of request) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }

  if (chunks.length === 0) {
    return {};
  }

  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

/**
 * @param {import('node:http').ServerResponse} response
 * @param {number} statusCode
 * @param {unknown} body
 */
function sendJson(response, statusCode, body) {
  if (response.headersSent) {
    return;
  }

  response.writeHead(statusCode, { 'content-type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(body));
}
