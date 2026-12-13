import { execFile, execFileSync } from 'node:child_process';
import { promisify } from 'node:util';
import { brokerOrigin } from './broker-origin.mjs';
import { githubApi, requireInstallationRepository } from './github-api.mjs';
import { dispatchPublisher } from './publisher-dispatch.mjs';
import { reconcilePages } from './reconcile-pages.mjs';
import { verifyQuietPeriod } from '../tests/quiet-period-live.mjs';

const {
  PUBLISHER_REPO: repo,
  RELEASE_RUN_ID,
  ACTIONS_ID_TOKEN_REQUEST_URL,
  ACTIONS_ID_TOKEN_REQUEST_TOKEN,
} = process.env;
const task = process.argv[2];
const repositories = [
  'circumscope-sites',
  'circumscope-app',
  'circumscope-org',
  'circumscope-dev',
];
if (
  !['pages', 'dispatch'].includes(task) ||
  !repositories.includes(repo) ||
  (task === 'dispatch' && repo === 'circumscope-sites')
) {
  throw new Error('Invalid Circumscope broker request.');
}
if (!ACTIONS_ID_TOKEN_REQUEST_URL || !ACTIONS_ID_TOKEN_REQUEST_TOKEN) {
  throw new Error('The GitHub OIDC identity is missing.');
}
let tailscaleStatus;
try {
  tailscaleStatus = JSON.parse(
    execFileSync('tailscale', ['status', '--json', '--peers=false'], {
      encoding: 'utf8',
      timeout: 5_000,
      stdio: ['ignore', 'pipe', 'pipe'],
    }),
  );
} catch {
  throw new Error('Tailscale status is unavailable.');
}
const broker = brokerOrigin(tailscaleStatus);
const brokerAuthTimeout = 45_000;

async function request(
  url,
  label,
  { timeout = 15_000, ...options } = {},
  expectedStatus,
) {
  let response;
  try {
    response = await fetch(url, {
      ...options,
      redirect: 'error',
      signal: AbortSignal.timeout(timeout),
    });
  } catch (error) {
    if (error.name === 'TimeoutError') {
      throw new Error(`${label} timed out after ${timeout / 1_000} seconds.`);
    }
    throw new Error(`${label} is unreachable.`);
  }
  if (expectedStatus !== undefined) {
    await response.body?.cancel();
    if (response.status !== expectedStatus) {
      throw new Error(
        `${label} returned HTTP ${response.status}, expected ${expectedStatus}.`,
      );
    }
    return;
  }
  if (!response.ok)
    throw new Error(`${label} returned HTTP ${response.status}.`);
  return response.status === 204 ? undefined : response.json();
}

const health = new URL('/v1/sys/health', broker);
try {
  await request(health, 'OpenBao listener', {}, 200);
} catch (error) {
  const run = promisify(execFile);
  const results = await Promise.all(
    [4, 6].map(async (family) => {
      try {
        const { stdout } = await run(
          'curl',
          [
            `-${family}`,
            '--noproxy',
            '*',
            '--silent',
            '--max-time',
            '7',
            '--output',
            '/dev/null',
            '--write-out',
            '%{http_code}',
            health.href,
          ],
          { timeout: 8_000 },
        );
        return /^\d{3}$/.test(stdout) ? `HTTP ${stdout}` : 'no HTTP status';
      } catch (failure) {
        return Number.isInteger(failure.code)
          ? `curl exit ${failure.code}`
          : 'probe unavailable';
      }
    }),
  );
  console.error(
    `OpenBao direct HTTPS: IPv4 ${results[0]}, IPv6 ${results[1]}.`,
  );
  throw error;
}

const role = `circumscope-${task}-${repo}`;
const oidc = new URL(ACTIONS_ID_TOKEN_REQUEST_URL);
oidc.searchParams.set('audience', 'circumscope-openbao');
const { value: jwt } = await request(oidc, 'GitHub OIDC', {
  headers: { Authorization: `Bearer ${ACTIONS_ID_TOKEN_REQUEST_TOKEN}` },
});
if (!jwt) throw new Error('GitHub OIDC did not return an identity token.');

const { auth } = await request(
  new URL('/v1/auth/github-actions/login', broker),
  'OpenBao login',
  {
    timeout: brokerAuthTimeout,
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role, jwt }),
  },
);
if (!auth?.client_token)
  throw new Error('OpenBao did not return a session token.');
const headers = { 'X-Vault-Token': auth.client_token };
try {
  const siblingRepo =
    repo === 'circumscope-app' ? 'circumscope-dev' : 'circumscope-app';
  const deniedPaths = [
    '/v1/github-circumscope/token',
    `/v1/github-circumscope/token/circumscope-${task}-${siblingRepo}`,
  ];
  for (const path of deniedPaths) {
    await request(
      new URL(path, broker),
      'OpenBao access check',
      { headers },
      403,
    );
  }
  console.log(`${repo}: broker denied generic and sibling token requests.`);
  const { data } = await request(
    new URL(`/v1/github-circumscope/token/${role}`, broker),
    'OpenBao token broker',
    { headers, timeout: brokerAuthTimeout },
  );
  if (!data?.token)
    throw new Error('The broker did not return an installation token.');
  const api = githubApi(data.token);
  await requireInstallationRepository(api, repo);
  if (task === 'dispatch') {
    const result = await dispatchPublisher(api, repo, RELEASE_RUN_ID);
    if (result.paused)
      console.log(`${repo}: publisher is paused by an operator.`);
    else
      console.log(
        `${repo}: dispatched publisher run ${result.runId ?? '(ID unavailable)'}.`,
      );
    if (process.env.QUIET_PERIOD_CI_TEST === 'true') {
      await verifyQuietPeriod(api, repo, RELEASE_RUN_ID);
    }
  } else {
    const result = await reconcilePages(api, repo);
    console.log(
      `${result.domain}: ${result.changed ? 'applied declared Pages settings' : 'no Pages settings changes'}.`,
    );
  }
} finally {
  await request(
    new URL('/v1/auth/token/revoke-self', broker),
    'OpenBao session revocation',
    { method: 'POST', headers },
  ).catch(() =>
    console.warn(
      'OpenBao session revocation failed. Its configured lease TTL still applies.',
    ),
  );
}
