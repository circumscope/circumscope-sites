import { dispatchPublisher } from '../scripts/publisher-dispatch.mjs';

const repo = 'circumscope-dev';
const workflow =
  'repos/circumscope/circumscope-dev/actions/workflows/publish.yml';
const fixturePath = '.github/workflows/publisher-liveness-check.yml';
const fixture =
  'repos/circumscope/circumscope-dev/actions/workflows/publisher-liveness-check.yml';

function fixtureApi(api, simulateInactivity) {
  let firstRead = true;
  return async (path, options) => {
    const method = options?.method ?? 'GET';
    if (path === workflow && method === 'GET') {
      const result = await api(fixture);
      if (firstRead && simulateInactivity) {
        firstRead = false;
        if (result.state !== 'disabled_manually') {
          throw new Error('GitHub did not report a disabled test workflow.');
        }
        return { ...result, state: 'disabled_inactivity' };
      }
      return result;
    }
    if (
      simulateInactivity &&
      path === workflow + '/enable' &&
      method === 'PUT'
    ) {
      return api(fixture + '/enable', options);
    }
    if (
      simulateInactivity &&
      path === workflow + '/dispatches' &&
      method === 'POST'
    ) {
      return api(fixture + '/dispatches', options);
    }
    throw new Error('Unexpected operation in the quiet-period test.');
  };
}

export async function verifyQuietPeriod(api, publisher, releaseRunId) {
  if (publisher !== repo || (await api(workflow)).state !== 'active') {
    throw new Error(
      'The production .dev publisher must be active for this test.',
    );
  }
  const test = await api(fixture);
  if (
    test.path !== fixturePath ||
    !['active', 'disabled_manually'].includes(test.state)
  ) {
    throw new Error('The exact test workflow was not found.');
  }
  if (test.state === 'active') {
    await api(fixture + '/disable', { method: 'PUT' });
  }

  const paused = await dispatchPublisher(
    fixtureApi(api, false),
    repo,
    releaseRunId,
  );
  if (!paused.paused)
    throw new Error('The dispatcher did not respect the manual pause.');
  console.log(
    'Quiet-period test: the real disabled test workflow remained paused.',
  );

  const resumed = await dispatchPublisher(
    fixtureApi(api, true),
    repo,
    releaseRunId,
  );
  if (resumed.paused || (await api(fixture)).state !== 'active') {
    throw new Error(
      'The test workflow did not recover from simulated inactivity.',
    );
  }
  if ((await api(workflow)).state !== 'active') {
    throw new Error('The production .dev publisher changed state.');
  }
  console.log(
    'Quiet-period test: GitHub enabled and dispatched the test workflow for release ' +
      releaseRunId +
      '.',
  );
}
