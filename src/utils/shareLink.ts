import type { ArchEdge, ArchNode, BoardSnapshot, InkStroke } from '../types/board';

const HASH_PARAM = 'board';
const QUERY_PARAM = 'id';
const COMPRESSED_PREFIX = 'z1.';
const PLAIN_PREFIX = 'j1.';
const SHARE_API_BASE = (import.meta.env.VITE_SHARE_API_URL as string | undefined)?.replace(/\/+$/, '') ?? '';

export interface ShareLinkResult {
  url: string;
  mode: 'short' | 'hash';
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(token: string): Uint8Array {
  const base64 = token.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function compressBytes(input: Uint8Array): Promise<Uint8Array> {
  const stream = new Blob([input as unknown as BlobPart])
    .stream()
    .pipeThrough(new CompressionStream('deflate-raw'));
  const buffer = await new Response(stream).arrayBuffer();
  return new Uint8Array(buffer);
}

async function decompressBytes(input: Uint8Array): Promise<Uint8Array> {
  const stream = new Blob([input as unknown as BlobPart])
    .stream()
    .pipeThrough(new DecompressionStream('deflate-raw'));
  const buffer = await new Response(stream).arrayBuffer();
  return new Uint8Array(buffer);
}

function sanitizeSnapshotForShare(snapshot: BoardSnapshot): BoardSnapshot {
  const nodes: ArchNode[] = snapshot.nodes.map((node) => {
    const { selected: _sel, dragging: _drag, measured: _meas, ...rest } = node;
    return {
      ...rest,
      position: {
        x: round1(node.position.x),
        y: round1(node.position.y),
      },
    } as ArchNode;
  });
  const edges: ArchEdge[] = snapshot.edges.map((edge) => {
    const { selected: _sel, ...rest } = edge;
    return rest as ArchEdge;
  });
  const strokes: InkStroke[] = (snapshot.strokes ?? []).map((stroke) => ({
    ...stroke,
    points: stroke.points.map(([x, y, p]) => [round1(x), round1(y), round2(p)]),
  }));
  return {
    version: snapshot.version || '1.0.0',
    title: snapshot.title || 'Untitled System Design',
    nodes,
    edges,
    strokes,
    designDocHtml: snapshot.designDocHtml ?? '',
  };
}

function normalizeDecodedSnapshot(parsed: unknown): BoardSnapshot | null {
  if (!parsed || typeof parsed !== 'object') return null;
  const candidate = parsed as Partial<BoardSnapshot>;
  if (!Array.isArray(candidate.nodes) || !Array.isArray(candidate.edges)) {
    return null;
  }
  return {
    version: typeof candidate.version === 'string' ? candidate.version : '1.0.0',
    title: typeof candidate.title === 'string' && candidate.title ? candidate.title : 'Shared System Design',
    nodes: candidate.nodes,
    edges: candidate.edges,
    strokes: Array.isArray(candidate.strokes) ? candidate.strokes : [],
    designDocHtml: typeof candidate.designDocHtml === 'string' ? candidate.designDocHtml : '',
  };
}

function buildBaseUrlWithoutBoardParams(): string {
  const params = new URLSearchParams(window.location.search);
  params.delete(QUERY_PARAM);
  const qs = params.toString();
  return `${window.location.origin}${window.location.pathname}${qs ? `?${qs}` : ''}`;
}

/**
 * Encodes a board snapshot into a self-contained static share URL using the URL hash.
 */
export async function buildShareUrl(snapshot: BoardSnapshot): Promise<string> {
  const clean = sanitizeSnapshotForShare(snapshot);
  const jsonBytes = new TextEncoder().encode(JSON.stringify(clean));

  let token: string;
  if (typeof CompressionStream !== 'undefined') {
    const compressed = await compressBytes(jsonBytes);
    token = `${COMPRESSED_PREFIX}${bytesToBase64Url(compressed)}`;
  } else {
    token = `${PLAIN_PREFIX}${bytesToBase64Url(jsonBytes)}`;
  }

  return `${buildBaseUrlWithoutBoardParams()}#${HASH_PARAM}=${token}`;
}

/**
 * Creates a short Cloudflare KV share link (`?id=...`) when `/api/boards` is available,
 * and falls back cleanly to a compressed `#board=...` URL when running purely static/local.
 */
export async function createShareLink(snapshot: BoardSnapshot): Promise<ShareLinkResult> {
  const clean = sanitizeSnapshotForShare(snapshot);
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 4000);

  try {
    const res = await fetch(`${SHARE_API_BASE}/api/boards`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(clean),
      signal: controller.signal,
    });
    if (res.ok) {
      const data = (await res.json()) as { id?: unknown };
      if (typeof data.id === 'string' && data.id.length >= 4) {
        const params = new URLSearchParams(window.location.search);
        params.set(QUERY_PARAM, data.id);
        return {
          url: `${window.location.origin}${window.location.pathname}?${params.toString()}`,
          mode: 'short',
        };
      }
    }
  } catch {
    // Fall back to static hash link when KV API is unavailable
  } finally {
    window.clearTimeout(timeout);
  }

  return {
    url: await buildShareUrl(clean),
    mode: 'hash',
  };
}

/**
 * Extracts and decodes a shared board snapshot from a URL hash (e.g. `#board=z1....`).
 */
export async function parseShareHash(hash: string): Promise<BoardSnapshot | null> {
  if (!hash || hash.length < 2) return null;
  const params = new URLSearchParams(hash.startsWith('#') ? hash.slice(1) : hash);
  const token = params.get(HASH_PARAM);
  if (!token) return null;

  try {
    let jsonBytes: Uint8Array;
    if (token.startsWith(COMPRESSED_PREFIX)) {
      if (typeof DecompressionStream === 'undefined') return null;
      const compressed = base64UrlToBytes(token.slice(COMPRESSED_PREFIX.length));
      jsonBytes = await decompressBytes(compressed);
    } else if (token.startsWith(PLAIN_PREFIX)) {
      jsonBytes = base64UrlToBytes(token.slice(PLAIN_PREFIX.length));
    } else {
      return null;
    }

    const parsed: unknown = JSON.parse(new TextDecoder().decode(jsonBytes));
    return normalizeDecodedSnapshot(parsed);
  } catch {
    return null;
  }
}

export async function fetchSharedBoardById(id: string): Promise<BoardSnapshot | null> {
  if (!/^[a-zA-Z0-9_-]{4,24}$/.test(id)) return null;
  try {
    const res = await fetch(`${SHARE_API_BASE}/api/boards?id=${encodeURIComponent(id)}`);
    if (!res.ok) return null;
    const parsed: unknown = await res.json();
    return normalizeDecodedSnapshot(parsed);
  } catch {
    return null;
  }
}

export async function loadSharedBoardFromLocation(): Promise<BoardSnapshot | null> {
  const params = new URLSearchParams(window.location.search);
  const shortId = params.get(QUERY_PARAM)?.trim();
  if (shortId) {
    const fromApi = await fetchSharedBoardById(shortId);
    if (fromApi) return fromApi;
  }
  if (window.location.hash) {
    return parseShareHash(window.location.hash);
  }
  return null;
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy textarea copy
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
