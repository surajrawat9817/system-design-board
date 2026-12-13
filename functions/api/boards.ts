interface KVNamespaceLike {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
}

interface Env {
  BOARDS_KV?: KVNamespaceLike;
}

interface PagesContext {
  request: Request;
  env: Env;
}

const MAX_PAYLOAD_BYTES = 2 * 1024 * 1024; // 2 MiB safety cap per shared board
const ID_ALPHABET = '23456789abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ';
const ID_LENGTH = 8;

function generateShortId(): string {
  const random = new Uint8Array(ID_LENGTH);
  crypto.getRandomValues(random);
  let out = '';
  for (let i = 0; i < ID_LENGTH; i++) {
    out += ID_ALPHABET[random[i] % ID_ALPHABET.length];
  }
  return out;
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  });
}

function isValidBoardSnapshot(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as { nodes?: unknown; edges?: unknown };
  return Array.isArray(candidate.nodes) && Array.isArray(candidate.edges);
}

export async function onRequestGet(context: PagesContext): Promise<Response> {
  const kv = context.env.BOARDS_KV;
  if (!kv) {
    return jsonResponse({ error: 'KV_NOT_CONFIGURED' }, 503);
  }

  const url = new URL(context.request.url);
  const id = url.searchParams.get('id')?.trim() ?? '';
  if (!/^[a-zA-Z0-9_-]{4,24}$/.test(id)) {
    return jsonResponse({ error: 'INVALID_ID' }, 400);
  }

  const raw = await kv.get(`board:${id}`);
  if (!raw) {
    return jsonResponse({ error: 'NOT_FOUND' }, 404);
  }

  return new Response(raw, {
    status: 200,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'public, max-age=300',
    },
  });
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const kv = context.env.BOARDS_KV;
  if (!kv) {
    return jsonResponse({ error: 'KV_NOT_CONFIGURED' }, 503);
  }

  const contentLength = Number(context.request.headers.get('content-length') || 0);
  if (contentLength > MAX_PAYLOAD_BYTES) {
    return jsonResponse({ error: 'PAYLOAD_TOO_LARGE' }, 413);
  }

  let bodyText: string;
  try {
    bodyText = await context.request.text();
  } catch {
    return jsonResponse({ error: 'INVALID_BODY' }, 400);
  }

  if (bodyText.length > MAX_PAYLOAD_BYTES) {
    return jsonResponse({ error: 'PAYLOAD_TOO_LARGE' }, 413);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(bodyText);
  } catch {
    return jsonResponse({ error: 'INVALID_JSON' }, 400);
  }

  if (!isValidBoardSnapshot(parsed)) {
    return jsonResponse({ error: 'INVALID_SNAPSHOT' }, 400);
  }

  const id = generateShortId();
  await kv.put(`board:${id}`, JSON.stringify(parsed));

  return jsonResponse({ id }, 201);
}
