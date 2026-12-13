import type { ArchEdge, ArchNode, ComponentKind, EdgeFlowType } from '../types/board';

function inferKind(rawName: string): { kind: Exclude<ComponentKind, 'group' | 'textNote'>; label: string } {
  const trimmed = rawName.trim();
  const tagMatch = trimmed.match(/^\[(client|gateway|service|db|database|cache|queue|cloud|aws|gcp|azure)\]\s*(.+)$/i);
  if (tagMatch) {
    const tag = tagMatch[1].toLowerCase();
    const label = tagMatch[2].trim();
    const kindMap: Record<string, Exclude<ComponentKind, 'group' | 'textNote'>> = {
      client: 'client',
      gateway: 'gateway',
      service: 'service',
      db: 'database',
      database: 'database',
      cache: 'cache',
      queue: 'queue',
      cloud: 'cloud',
      aws: 'cloud',
      gcp: 'cloud',
      azure: 'cloud',
    };
    return { kind: kindMap[tag] ?? 'service', label };
  }

  const lower = trimmed.toLowerCase();
  if (/(lambda|cloud run|azure function|eventbridge|step function|cloudfront|bigquery|cosmos)/.test(lower)) {
    return { kind: 'cloud', label: trimmed };
  }
  if (/(postgres|mysql|mongo|dynamo|cassandra|s3|db|database|storage|warehouse)/.test(lower)) {
    return { kind: 'database', label: trimmed };
  }
  if (/(redis|memcache|cache|cdn)/.test(lower)) {
    return { kind: 'cache', label: trimmed };
  }
  if (/(kafka|rabbit|sqs|queue|stream|pubsub|nats|broker)/.test(lower)) {
    return { kind: 'queue', label: trimmed };
  }
  if (/(gateway|lb|load balancer|nginx|envoy|proxy|ingress|waf)/.test(lower)) {
    return { kind: 'gateway', label: trimmed };
  }
  if (/(client|user|browser|mobile|ios|android|web app)/.test(lower)) {
    return { kind: 'client', label: trimmed };
  }
  return { kind: 'service', label: trimmed };
}

export function parseDiagramAsCode(source: string): { nodes: ArchNode[]; edges: ArchEdge[] } {
  const lines = source
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#') && !l.startsWith('//'));

  const nodeMap = new Map<string, { id: string; kind: Exclude<ComponentKind, 'group' | 'textNote'>; label: string }>();
  const rawEdges: { fromKey: string; toKey: string; label?: string; flowType: EdgeFlowType }[] = [];

  const ensureNode = (raw: string) => {
    const { kind, label } = inferKind(raw);
    const key = label.toLowerCase();
    if (!nodeMap.has(key)) {
      const id = `dac-${nodeMap.size + 1}-${Date.now().toString(36).slice(-3)}`;
      nodeMap.set(key, { id, kind, label });
    }
    return key;
  };

  for (const line of lines) {
    // Support `A --> B : label` (async) or `A -> B : label` (sync) or `A ..> B : label` (replication)
    const match = line.match(/^(.+?)\s*(-->|\.\.>|->)\s*([^:]+?)(?::\s*(.+))?$/);
    if (!match) continue;

    const [, leftRaw, arrow, rightRaw, edgeLabel] = match;
    const fromKey = ensureNode(leftRaw);
    const toKey = ensureNode(rightRaw);
    const flowType: EdgeFlowType =
      arrow === '-->' ? 'async' : arrow === '..>' ? 'replication' : 'sync';

    rawEdges.push({
      fromKey,
      toKey,
      label: edgeLabel?.trim(),
      flowType,
    });
  }

  // Compute topological columns (BFS longest-path layer) for clean left-to-right layout
  const depth = new Map<string, number>();
  for (const key of nodeMap.keys()) depth.set(key, 0);

  for (let pass = 0; pass < nodeMap.size; pass++) {
    for (const edge of rawEdges) {
      const dFrom = depth.get(edge.fromKey) ?? 0;
      const dTo = depth.get(edge.toKey) ?? 0;
      if (dTo < dFrom + 1) {
        depth.set(edge.toKey, dFrom + 1);
      }
    }
  }

  const columns = new Map<number, string[]>();
  for (const [key, col] of depth.entries()) {
    const list = columns.get(col) ?? [];
    list.push(key);
    columns.set(col, list);
  }

  const nodes: ArchNode[] = [];
  for (const [col, keys] of columns.entries()) {
    keys.forEach((key, rowIdx) => {
      const info = nodeMap.get(key)!;
      nodes.push({
        id: info.id,
        type: 'systemNode',
        position: {
          x: 80 + col * 280,
          y: 90 + rowIdx * 155,
        },
        style: { width: 228 },
        data: {
          kind: info.kind,
          label: info.label,
          subtitle: info.kind === 'database' ? 'Persistent Store' : info.kind === 'cache' ? 'In-Memory' : '',
          consistency: 'None',
        },
      });
    });
  }

  const edges: ArchEdge[] = rawEdges.map((re, idx) => {
    const fromNode = nodeMap.get(re.fromKey)!;
    const toNode = nodeMap.get(re.toKey)!;
    return {
      id: `dac-edge-${idx}-${Date.now().toString(36).slice(-3)}`,
      source: fromNode.id,
      target: toNode.id,
      sourceHandle: 'right',
      targetHandle: 'left',
      type: 'systemEdge',
      data: {
        label: re.label || (re.flowType === 'async' ? 'Async' : re.flowType === 'replication' ? 'Replica' : 'Sync'),
        flowType: re.flowType,
      },
    };
  });

  return { nodes, edges };
}
