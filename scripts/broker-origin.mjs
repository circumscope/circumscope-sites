export function brokerOrigin(status) {
  const suffix = status?.CurrentTailnet?.MagicDNSSuffix;
  if (
    status?.BackendState !== 'Running' ||
    status.CurrentTailnet?.MagicDNSEnabled !== true ||
    !Array.isArray(status.Self?.Tags) ||
    status.Self.Tags.length !== 1 ||
    status.Self.Tags[0] !== 'tag:circumscope-ci' ||
    typeof suffix !== 'string' ||
    !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.ts\.net$/.test(suffix)
  ) {
    throw new Error(
      'The runner must join the Circumscope broker network with MagicDNS enabled.',
    );
  }
  return new URL(`https://openbao.${suffix}`);
}
