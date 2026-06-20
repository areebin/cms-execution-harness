import { spawn, type ChildProcess } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';

const e2ePort = process.env.E2E_PORT ?? '3100';
const baseUrl = process.env.E2E_BASE_URL ?? `http://127.0.0.1:${e2ePort}`;
const serverPath = fileURLToPath(
  new URL('../../../cms-api/runtime/critical-path-server.mjs', import.meta.url)
);
const editorCredentials = {
  email: 'editor@example.test',
  password: ['local', 'e2e', 'password'].join('-')
};
const article = {
  body: 'A deterministic E2E article body.',
  seo: {
    description: 'Critical path smoke article',
    title: 'Critical Path Smoke'
  },
  slug: 'critical-path-smoke-article',
  title: 'Critical Path Smoke',
  type: 'article'
};

let serverProcess: ChildProcess | undefined;

test.beforeAll(async () => {
  serverProcess = spawn(process.execPath, [serverPath], {
    env: {
      ...process.env,
      E2E_PORT: e2ePort
    },
    stdio: 'ignore',
    windowsHide: true
  });

  await expect
    .poll(
      async () => {
        if (serverProcess?.exitCode !== null) {
          throw new Error(`Critical-path server exited with code ${serverProcess?.exitCode}`);
        }

        try {
          return (await fetch(`${baseUrl}/healthz`)).ok;
        } catch {
          return false;
        }
      },
      { timeout: 10_000 }
    )
    .toBe(true);
});

test.afterAll(async () => {
  if (serverProcess !== undefined) {
    await stopServer(serverProcess);
  }
});

test('editor publishes content only after public API hides the draft', async ({ request }) => {
  const loginResponse = await request.post(`${baseUrl}/api/admin/auth/login`, {
    data: editorCredentials
  });

  expect(loginResponse.ok()).toBe(true);
  const session = (await loginResponse.json()) as { accessToken: string };
  const authorization = {
    Authorization: `Bearer ${session.accessToken}`
  };
  const issueResponse = await request.post(`${baseUrl}/api/admin/api-keys`, {
    data: { name: 'Critical path client' },
    headers: authorization
  });
  expect(issueResponse.ok()).toBe(true);
  const issuedCredential = (await issueResponse.json()) as { id: string; key: string };
  const publicHeaders = { 'X-API-Key': issuedCredential.key };

  const createResponse = await request.post(`${baseUrl}/api/admin/content`, {
    data: article,
    headers: authorization
  });

  expect(createResponse.ok()).toBe(true);
  const created = (await createResponse.json()) as { id: string; slug: string };
  expect(created.slug).toBe(article.slug);

  const publicListBeforePublish = await request.get(`${baseUrl}/api/v1/articles`, {
    headers: publicHeaders
  });
  expect(publicListBeforePublish.ok()).toBe(true);
  const listBeforePublish = (await publicListBeforePublish.json()) as Array<{ slug: string }>;
  expect(listBeforePublish).not.toContainEqual(expect.objectContaining({ slug: article.slug }));

  const publicArticleBeforePublish = await request.get(`${baseUrl}/api/v1/articles/${article.slug}`, {
    headers: publicHeaders
  });
  expect(publicArticleBeforePublish.status()).toBe(404);

  const submitResponse = await request.post(`${baseUrl}/api/admin/content/${created.id}/submit`, {
    headers: authorization
  });
  expect(submitResponse.ok()).toBe(true);

  const publishResponse = await request.post(`${baseUrl}/api/admin/content/${created.id}/publish`, {
    headers: authorization
  });
  expect(publishResponse.ok()).toBe(true);

  const publicArticleAfterPublish = await request.get(`${baseUrl}/api/v1/articles/${article.slug}`, {
    headers: publicHeaders
  });
  expect(publicArticleAfterPublish.ok()).toBe(true);
  const publishedArticle = (await publicArticleAfterPublish.json()) as {
    body: string;
    slug: string;
    title: string;
  };
  expect(publishedArticle).toEqual(
    expect.objectContaining({
      body: article.body,
      slug: article.slug,
      title: article.title
    })
  );

  const revokeResponse = await request.delete(
    `${baseUrl}/api/admin/api-keys/${issuedCredential.id}`,
    { headers: authorization }
  );
  expect(revokeResponse.ok()).toBe(true);
  const requestAfterRevocation = await request.get(`${baseUrl}/api/v1/articles`, {
    headers: publicHeaders
  });
  expect(requestAfterRevocation.status()).toBe(401);
});

async function stopServer(child: ChildProcess): Promise<void> {
  if (child.exitCode !== null || child.signalCode !== null) {
    return;
  }

  child.kill('SIGTERM');
  if (await waitForExit(child, 1_000)) {
    return;
  }

  if (process.platform === 'win32' && child.pid !== undefined) {
    const taskkill = spawn('taskkill', ['/PID', String(child.pid), '/T', '/F'], {
      stdio: 'ignore',
      windowsHide: true
    });
    await waitForExit(taskkill, 5_000);
  } else {
    child.kill('SIGKILL');
  }

  if (!(await waitForExit(child, 5_000))) {
    throw new Error(`Critical-path server process ${child.pid ?? 'unknown'} did not exit`);
  }
}

function waitForExit(child: ChildProcess, timeoutMs: number): Promise<boolean> {
  if (child.exitCode !== null || child.signalCode !== null) {
    return Promise.resolve(true);
  }

  return new Promise((resolve) => {
    const timeout = setTimeout(() => {
      child.off('exit', handleExit);
      resolve(false);
    }, timeoutMs);
    const handleExit = (): void => {
      clearTimeout(timeout);
      resolve(true);
    };

    child.once('exit', handleExit);
  });
}
