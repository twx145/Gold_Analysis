type NetlifyEnvironment = {
  env?: {
    get?: (key: string) => string | undefined;
  };
};

declare const Netlify: NetlifyEnvironment | undefined;

export function readServerEnv(name: string): string | undefined {
  const netlifyValue =
    typeof Netlify !== "undefined" ? Netlify.env?.get?.(name) : undefined;

  return netlifyValue ?? process.env[name];
}

export function readNumberEnv(name: string, fallback: number): number {
  const raw = readServerEnv(name);
  const parsed = raw ? Number(raw) : Number.NaN;

  return Number.isFinite(parsed) ? parsed : fallback;
}
