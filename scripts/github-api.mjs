export function githubApi(token) {
  return async (path, { method = 'GET', body } = {}) => {
    const response = await fetch(`https://api.github.com/${path}`, {
      method,
      headers: {
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2026-03-10',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(body && { 'Content-Type': 'application/json' }),
      },
      body: body && JSON.stringify(body),
      redirect: 'error',
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) {
      throw new Error(
        `GitHub API ${method} ${path} returned HTTP ${response.status}`,
      );
    }
    return response.status === 204 ? undefined : response.json();
  };
}

export async function requireInstallationRepository(api, repo) {
  const scope = await api('installation/repositories?per_page=2');
  if (
    scope.total_count !== 1 ||
    scope.repositories?.length !== 1 ||
    scope.repositories[0].full_name !== `circumscope/${repo}`
  ) {
    throw new Error(
      'The App token does not match the required single-repository scope.',
    );
  }
}
