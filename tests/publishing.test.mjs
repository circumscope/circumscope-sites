import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { brokerOrigin } from '../scripts/broker-origin.mjs';
import { dispatchPublisher } from '../scripts/publisher-dispatch.mjs';
import { requireInstallationRepository } from '../scripts/github-api.mjs';
import { reconcilePages } from '../scripts/reconcile-pages.mjs';
import {
  holdsManualRollout,
  verifyRelease,
} from '../scripts/release-selection.mjs';

const exampleRelease = {
  id: 12,
  path: '.github/workflows/release.yml',
  head_branch: 'main',
  head_repository: { full_name: 'circumscope/circumscope-sites' },
  head_sha: 'a'.repeat(40),
  event: 'push',
  conclusion: 'success',
  updated_at: '2026-12-11T21:00:00Z',
};

test('derive the broker HTTPS origin from a runner with only the Circumscope tag', () => {
  const status = {
    BackendState: 'Running',
    CurrentTailnet: { MagicDNSEnabled: true, MagicDNSSuffix: 'example.ts.net' },
    Self: { Tags: ['tag:circumscope-ci'] },
  };
  assert.equal(brokerOrigin(status).origin, 'https://openbao.example.ts.net');
  for (const invalid of [
    { ...status, BackendState: 'Stopped' },
    { ...status, Self: { Tags: ['tag:circumscope-ci', 'tag:other'] } },
    {
      ...status,
      CurrentTailnet: { ...status.CurrentTailnet, MagicDNSEnabled: false },
    },
    {
      ...status,
      CurrentTailnet: {
        ...status.CurrentTailnet,
        MagicDNSSuffix: 'example.ts.net/other',
      },
    },
  ]) {
    assert.throws(() => brokerOrigin(invalid), /MagicDNS enabled/);
  }
});

test('reject a brokered installation token that covers sibling repositories', async () => {
  const expected = { full_name: 'circumscope/circumscope-app' };
  await requireInstallationRepository(
    async () => ({ total_count: 1, repositories: [expected] }),
    'circumscope-app',
  );
  await assert.rejects(
    requireInstallationRepository(
      async () => ({
        total_count: 2,
        repositories: [
          expected,
          { full_name: 'circumscope/circumscope-sites' },
        ],
      }),
      'circumscope-app',
    ),
    /single-repository scope/,
  );
});

test('use CI to enable an inactivity-disabled publisher before dispatch', async () => {
  const calls = [];
  let state = 'disabled_inactivity';
  const api = async (path, options = {}) => {
    calls.push(options.method ?? 'GET');
    if (path.endsWith('/enable')) state = 'active';
    if (path.endsWith('/dispatches')) {
      assert.deepEqual(options.body, {
        ref: 'main',
        inputs: { release_run_id: '12' },
      });
      return { workflow_run_id: 23 };
    }
    return { state };
  };
  assert.deepEqual(await dispatchPublisher(api, 'circumscope-app', '12'), {
    runId: 23,
  });
  assert.deepEqual(calls, ['GET', 'PUT', 'GET', 'POST']);
});

test('leave an operator pause in place', async () => {
  const api = async (_path, options) => {
    assert.equal(options, undefined);
    return { state: 'disabled_manually' };
  };
  assert.deepEqual(await dispatchPublisher(api, 'circumscope-app', '12'), {
    paused: true,
  });
});

test('require a successful run of the source release on main', async () => {
  const ancestor = (sha) => sha === exampleRelease.head_sha;
  const runId = '12';
  assert.equal(
    (await verifyRelease(async () => exampleRelease, { runId, ancestor })).id,
    12,
  );
  for (const invalid of [
    { conclusion: 'failure' },
    { head_branch: 'feature' },
    { head_repository: { full_name: 'elsewhere/circumscope-sites' } },
    { path: '.github/workflows/dns.yml' },
    { head_sha: 'b'.repeat(40) },
  ]) {
    await assert.rejects(
      verifyRelease(async () => ({ ...exampleRelease, ...invalid }), {
        runId,
        ancestor,
      }),
      /does not verify/,
    );
  }
});

test('keep a manual rollback through a duplicate automatic dispatch', async () => {
  const api = async () => ({
    workflow_runs: [
      {
        id: 31,
        display_title: 'Automatic release 12',
        updated_at: '2026-12-11T21:15:00Z',
      },
      {
        id: 30,
        display_title: 'Publish website',
        updated_at: '2026-12-11T21:10:00Z',
      },
    ],
  });
  assert.equal(
    await holdsManualRollout(
      api,
      'circumscope/circumscope-app',
      exampleRelease,
    ),
    true,
  );
  assert.equal(
    await holdsManualRollout(api, 'circumscope/circumscope-app', {
      ...exampleRelease,
      updated_at: '2026-12-11T21:15:00Z',
    }),
    false,
  );
});

test('reconcile the declared Pages settings without issuing a write on a match', async () => {
  const current = {
    cname: 'circumscope.app',
    build_type: 'workflow',
    protected_domain_state: 'verified',
    https_enforced: true,
  };
  const api = async (_path, options) => {
    assert.equal(options, undefined);
    return current;
  };
  assert.deepEqual(await reconcilePages(api, 'circumscope-app'), {
    domain: 'circumscope.app',
    changed: false,
  });
  await assert.rejects(
    reconcilePages(api, 'circumscope-org'),
    /unexpected custom domain/,
  );
});
