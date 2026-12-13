import type { ArchEdge, ArchNode, BoardSnapshot, ComponentKind } from '../types/board';

export interface CatalogItem {
  kind: ComponentKind;
  label: string;
  shortDesc: string;
  shortcut: string;
  defaultTitle: string;
  defaultSubtitle?: string;
  defaultTech?: string;
  defaultCloud?: string;
  category: 'system' | 'cloud' | 'flowchart' | 'sequence' | 'notes';
}

export const COMPONENT_CATALOG: CatalogItem[] = [
  {
    kind: 'client',
    label: 'Client / App',
    shortDesc: 'Browser, Mobile, or External Consumer',
    shortcut: 'U',
    defaultTitle: 'Web / Mobile Client',
    defaultSubtitle: 'HTTPS / WebSocket',
    defaultTech: 'React / iOS',
    category: 'system',
  },
  {
    kind: 'gateway',
    label: 'API Gateway / LB',
    shortDesc: 'Load balancer, CDN, or rate limiter',
    shortcut: 'G',
    defaultTitle: 'API Gateway',
    defaultSubtitle: 'TLS, Auth, Rate Limit',
    defaultTech: 'Nginx / Envoy',
    category: 'system',
  },
  {
    kind: 'service',
    label: 'Service / Worker',
    shortDesc: 'Stateless microservice or background worker',
    shortcut: 'R',
    defaultTitle: 'Core Service',
    defaultSubtitle: 'Stateless REST / gRPC',
    defaultTech: 'Go / Node',
    category: 'system',
  },
  {
    kind: 'database',
    label: 'Database',
    shortDesc: 'Relational, NoSQL, or Object Storage cylinder',
    shortcut: 'D',
    defaultTitle: 'Primary DB',
    defaultSubtitle: 'Sharded + Read Replicas',
    defaultTech: 'PostgreSQL',
    category: 'system',
  },
  {
    kind: 'cache',
    label: 'Cache',
    shortDesc: 'In-memory key-value / hot layer',
    shortcut: 'C',
    defaultTitle: 'Redis Cache',
    defaultSubtitle: 'LRU · TTL 15m',
    defaultTech: 'Redis Cluster',
    category: 'system',
  },
  {
    kind: 'queue',
    label: 'Queue / Stream',
    shortDesc: 'Event bus, pub/sub, or async job broker',
    shortcut: 'Q',
    defaultTitle: 'Event Stream',
    defaultSubtitle: 'Partitioned Topics',
    defaultTech: 'Kafka',
    category: 'system',
  },
  {
    kind: 'cloud',
    label: 'Cloud Resource',
    shortDesc: 'AWS Lambda, GCP, Azure & custom services',
    shortcut: 'A',
    defaultTitle: 'AWS Lambda',
    defaultSubtitle: 'Serverless Compute',
    defaultTech: 'Lambda',
    defaultCloud: 'AWS',
    category: 'cloud',
  },
  // Flowchart items
  {
    kind: 'flowStart',
    label: 'Start / End',
    shortDesc: 'Flowchart terminator pill',
    shortcut: '1',
    defaultTitle: 'Start Request',
    category: 'flowchart',
  },
  {
    kind: 'flowProcess',
    label: 'Process Step',
    shortDesc: 'Action, computation, or API step',
    shortcut: '2',
    defaultTitle: 'Validate Payload',
    defaultSubtitle: 'Check auth & schema',
    category: 'flowchart',
  },
  {
    kind: 'flowDecision',
    label: 'Decision (If/Else)',
    shortDesc: 'Branching condition diamond',
    shortcut: '3',
    defaultTitle: 'Cache Hit?',
    category: 'flowchart',
  },
  {
    kind: 'flowData',
    label: 'Input / Output',
    shortDesc: 'Data read, response, or payload',
    shortcut: '4',
    defaultTitle: 'Return JSON',
    category: 'flowchart',
  },
  {
    kind: 'flowSubprocess',
    label: 'Subprocess',
    shortDesc: 'Reusable sub-flow or module',
    shortcut: '5',
    defaultTitle: 'Retry & Backoff',
    category: 'flowchart',
  },
  // Sequence Diagram items
  {
    kind: 'seqLifeline',
    label: 'Sequence Lifeline',
    shortDesc: 'Actor / Service vertical timeline',
    shortcut: 'L',
    defaultTitle: 'API Gateway',
    defaultSubtitle: 'Service Actor',
    category: 'sequence',
  },
  {
    kind: 'seqBlock',
    label: 'Alt / Loop Frame',
    shortDesc: 'Conditional, loop, or parallel block',
    shortcut: 'F',
    defaultTitle: 'alt [cache hit]',
    category: 'sequence',
  },
  // Notes & Boundaries
  {
    kind: 'group',
    label: 'Zone / VPC Box',
    shortDesc: 'Resizable boundary for regions or clusters',
    shortcut: 'B',
    defaultTitle: 'VPC / Service Cluster',
    defaultSubtitle: 'us-east-1',
    category: 'notes',
  },
  {
    kind: 'textNote',
    label: 'Sticky Note',
    shortDesc: 'Boxed rich-text card & scratchpad',
    shortcut: 'N',
    defaultTitle: 'Architecture Note',
    category: 'notes',
  },
];

export interface NoteQuickPreset {
  id: string;
  label: string;
  shortDesc: string;
  noteVariant: 'bullets' | 'numbered' | 'heading' | 'paragraph' | 'note';
  accent: 'amber' | 'indigo' | 'emerald' | 'rose' | 'slate';
  html: string;
}

export const NOTE_PRESETS: NoteQuickPreset[] = [
  {
    id: 'note-heading',
    label: 'Heading',
    shortDesc: 'Direct canvas title (H1 / H2)',
    noteVariant: 'heading',
    accent: 'slate',
    html: '<h2></h2>',
  },
  {
    id: 'note-paragraph',
    label: 'Paragraph Text',
    shortDesc: 'Direct freeform text on canvas (T)',
    noteVariant: 'paragraph',
    accent: 'slate',
    html: '<p></p>',
  },
  {
    id: 'note-bullets',
    label: 'Bullet Points',
    shortDesc: 'Key design points & takeaways',
    noteVariant: 'bullets',
    accent: 'slate',
    html: '<ul><li><p></p></li></ul>',
  },
  {
    id: 'note-numbered',
    label: 'Numbered Steps',
    shortDesc: 'Ordered request flow or checklist',
    noteVariant: 'numbered',
    accent: 'indigo',
    html: '<ol><li><p></p></li></ol>',
  },
];

export const TECH_BADGE_SUGGESTIONS: Record<string, string[]> = {
  service: ['Go', 'Node.js', 'Rust', 'Java', 'Python', 'Lambda', 'K8s Pod'],
  database: ['PostgreSQL', 'DynamoDB', 'MongoDB', 'Cassandra', 'S3', 'ClickHouse', 'MySQL'],
  cache: ['Redis', 'Memcached', 'Elasticache', 'CDN Edge'],
  queue: ['Kafka', 'RabbitMQ', 'SQS', 'NATS', 'Pub/Sub'],
  gateway: ['Nginx', 'Envoy', 'Cloudflare', 'AWS ALB', 'Kong'],
  client: ['Web App', 'iOS / Android', 'CLI / SDK', 'Webhook'],
  cloud: ['Lambda', 'Cloud Run', 'Azure Functions', 'S3', 'BigQuery', 'Cosmos DB'],
};

export type CloudProviderTab = 'AWS' | 'GCP' | 'Azure';

export interface CloudPresetOption {
  id: string;
  provider: CloudProviderTab;
  name: string;
  subtitle: string;
  techBadge: string;
  iconKey: ComponentVariantOption['iconKey'];
}

export const CLOUD_RESOURCE_PRESETS: Record<CloudProviderTab, CloudPresetOption[]> = {
  AWS: [
    {
      id: 'aws-lambda',
      provider: 'AWS',
      name: 'AWS Lambda',
      subtitle: 'Serverless Event Compute',
      techBadge: 'Lambda',
      iconKey: 'zap',
    },
    {
      id: 'aws-ec2',
      provider: 'AWS',
      name: 'Amazon EC2 / ASG',
      subtitle: 'Virtual Machines & Auto Scaling',
      techBadge: 'EC2',
      iconKey: 'server',
    },
    {
      id: 'aws-ecs',
      provider: 'AWS',
      name: 'Amazon ECS / EKS',
      subtitle: 'Managed Containers & Kubernetes',
      techBadge: 'ECS / EKS',
      iconKey: 'cog',
    },
    {
      id: 'aws-apigw',
      provider: 'AWS',
      name: 'AWS API Gateway',
      subtitle: 'Managed REST / WebSocket Edge',
      techBadge: 'API GW',
      iconKey: 'shield',
    },
    {
      id: 'aws-alb',
      provider: 'AWS',
      name: 'AWS ALB / NLB',
      subtitle: 'Elastic Load Balancing',
      techBadge: 'ELB',
      iconKey: 'network',
    },
    {
      id: 'aws-cloudfront',
      provider: 'AWS',
      name: 'CloudFront CDN',
      subtitle: 'Global Edge Distribution',
      techBadge: 'CloudFront',
      iconKey: 'cloud',
    },
    {
      id: 'aws-route53',
      provider: 'AWS',
      name: 'Amazon Route 53',
      subtitle: 'Geo-DNS & Traffic Routing',
      techBadge: 'Route 53',
      iconKey: 'globe',
    },
    {
      id: 'aws-s3',
      provider: 'AWS',
      name: 'Amazon S3',
      subtitle: 'Object & Media Storage',
      techBadge: 'S3',
      iconKey: 'harddrive',
    },
    {
      id: 'aws-rds',
      provider: 'AWS',
      name: 'Amazon Aurora / RDS',
      subtitle: 'Managed Relational DB',
      techBadge: 'Aurora',
      iconKey: 'database',
    },
    {
      id: 'aws-dynamo',
      provider: 'AWS',
      name: 'Amazon DynamoDB',
      subtitle: 'Serverless NoSQL KV',
      techBadge: 'DynamoDB',
      iconKey: 'database',
    },
    {
      id: 'aws-elasticache',
      provider: 'AWS',
      name: 'Amazon ElastiCache',
      subtitle: 'Managed Redis / Memcached',
      techBadge: 'ElastiCache',
      iconKey: 'zap',
    },
    {
      id: 'aws-sqs',
      provider: 'AWS',
      name: 'Amazon SQS',
      subtitle: 'Managed Pull Message Queue',
      techBadge: 'SQS',
      iconKey: 'layers',
    },
    {
      id: 'aws-sns',
      provider: 'AWS',
      name: 'Amazon SNS',
      subtitle: 'Pub / Sub Fan-Out Messaging',
      techBadge: 'SNS',
      iconKey: 'bell',
    },
    {
      id: 'aws-kinesis',
      provider: 'AWS',
      name: 'Amazon Kinesis',
      subtitle: 'Real-Time Data Streams',
      techBadge: 'Kinesis',
      iconKey: 'gitBranch',
    },
    {
      id: 'aws-eventbridge',
      provider: 'AWS',
      name: 'EventBridge',
      subtitle: 'Serverless Event Bus',
      techBadge: 'EventBridge',
      iconKey: 'network',
    },
    {
      id: 'aws-stepfunctions',
      provider: 'AWS',
      name: 'Step Functions',
      subtitle: 'Serverless Workflow Orchestrator',
      techBadge: 'Step Func',
      iconKey: 'gitBranch',
    },
    {
      id: 'aws-opensearch',
      provider: 'AWS',
      name: 'Amazon OpenSearch',
      subtitle: 'Managed Search & Log Analytics',
      techBadge: 'OpenSearch',
      iconKey: 'search',
    },
    {
      id: 'aws-redshift',
      provider: 'AWS',
      name: 'Amazon Redshift',
      subtitle: 'Cloud Data Warehouse / OLAP',
      techBadge: 'Redshift',
      iconKey: 'barChart',
    },
    {
      id: 'aws-cognito',
      provider: 'AWS',
      name: 'Amazon Cognito / IAM',
      subtitle: 'User Auth, OAuth2 & Access',
      techBadge: 'Cognito',
      iconKey: 'lock',
    },
    {
      id: 'aws-waf',
      provider: 'AWS',
      name: 'AWS WAF / Shield',
      subtitle: 'DDoS & Edge Firewall',
      techBadge: 'WAF',
      iconKey: 'shield',
    },
    {
      id: 'aws-cloudwatch',
      provider: 'AWS',
      name: 'CloudWatch / X-Ray',
      subtitle: 'Metrics, Logs & Tracing',
      techBadge: 'CloudWatch',
      iconKey: 'radio',
    },
  ],
  GCP: [
    {
      id: 'gcp-cloud-run',
      provider: 'GCP',
      name: 'Cloud Run',
      subtitle: 'Serverless Containers',
      techBadge: 'Cloud Run',
      iconKey: 'server',
    },
    {
      id: 'gcp-functions',
      provider: 'GCP',
      name: 'Cloud Functions',
      subtitle: 'Event-Driven FaaS',
      techBadge: 'Cloud Func',
      iconKey: 'zap',
    },
    {
      id: 'gcp-gce',
      provider: 'GCP',
      name: 'Compute Engine',
      subtitle: 'GCE VMs & Instance Groups',
      techBadge: 'GCE',
      iconKey: 'server',
    },
    {
      id: 'gcp-gke',
      provider: 'GCP',
      name: 'Google GKE',
      subtitle: 'Managed Kubernetes',
      techBadge: 'GKE',
      iconKey: 'cog',
    },
    {
      id: 'gcp-lb',
      provider: 'GCP',
      name: 'Cloud Load Balancing',
      subtitle: 'Global Anycast L4 / L7 LB',
      techBadge: 'Cloud LB',
      iconKey: 'network',
    },
    {
      id: 'gcp-cdn',
      provider: 'GCP',
      name: 'Cloud CDN',
      subtitle: 'Google Global Edge Cache',
      techBadge: 'Cloud CDN',
      iconKey: 'cloud',
    },
    {
      id: 'gcp-apigee',
      provider: 'GCP',
      name: 'API Gateway / Apigee',
      subtitle: 'API Management & Auth',
      techBadge: 'Apigee',
      iconKey: 'shield',
    },
    {
      id: 'gcp-dns',
      provider: 'GCP',
      name: 'Cloud DNS',
      subtitle: 'Global Low-Latency DNS',
      techBadge: 'Cloud DNS',
      iconKey: 'globe',
    },
    {
      id: 'gcp-gcs',
      provider: 'GCP',
      name: 'Cloud Storage',
      subtitle: 'Unified Object Storage',
      techBadge: 'GCS',
      iconKey: 'harddrive',
    },
    {
      id: 'gcp-spanner',
      provider: 'GCP',
      name: 'Cloud Spanner / SQL',
      subtitle: 'Globally Distributed SQL',
      techBadge: 'Spanner',
      iconKey: 'database',
    },
    {
      id: 'gcp-bigtable',
      provider: 'GCP',
      name: 'Cloud Bigtable',
      subtitle: 'Wide-Column High-Write NoSQL',
      techBadge: 'Bigtable',
      iconKey: 'database',
    },
    {
      id: 'gcp-firestore',
      provider: 'GCP',
      name: 'Firestore',
      subtitle: 'Serverless Document DB',
      techBadge: 'Firestore',
      iconKey: 'database',
    },
    {
      id: 'gcp-memorystore',
      provider: 'GCP',
      name: 'Memorystore',
      subtitle: 'Managed Redis / Memcached',
      techBadge: 'Memorystore',
      iconKey: 'zap',
    },
    {
      id: 'gcp-pubsub',
      provider: 'GCP',
      name: 'Cloud Pub/Sub',
      subtitle: 'Global Event Messaging',
      techBadge: 'Pub/Sub',
      iconKey: 'layers',
    },
    {
      id: 'gcp-tasks',
      provider: 'GCP',
      name: 'Cloud Tasks / Workflows',
      subtitle: 'Async Task Queue & Flows',
      techBadge: 'Cloud Tasks',
      iconKey: 'gitBranch',
    },
    {
      id: 'gcp-dataflow',
      provider: 'GCP',
      name: 'Cloud Dataflow',
      subtitle: 'Stream & Batch Pipelines',
      techBadge: 'Dataflow',
      iconKey: 'gitBranch',
    },
    {
      id: 'gcp-bigquery',
      provider: 'GCP',
      name: 'BigQuery',
      subtitle: 'Serverless Data Warehouse',
      techBadge: 'BigQuery',
      iconKey: 'barChart',
    },
    {
      id: 'gcp-armor',
      provider: 'GCP',
      name: 'Cloud Armor / IAM',
      subtitle: 'WAF, DDoS & Zero Trust',
      techBadge: 'Cloud Armor',
      iconKey: 'lock',
    },
    {
      id: 'gcp-monitoring',
      provider: 'GCP',
      name: 'Cloud Monitoring',
      subtitle: 'Observability, Logs & Trace',
      techBadge: 'Ops Suite',
      iconKey: 'radio',
    },
  ],
  Azure: [
    {
      id: 'azure-functions',
      provider: 'Azure',
      name: 'Azure Functions',
      subtitle: 'Serverless Compute',
      techBadge: 'Functions',
      iconKey: 'zap',
    },
    {
      id: 'azure-vm',
      provider: 'Azure',
      name: 'Azure VMs / VMSS',
      subtitle: 'Virtual Machine Scale Sets',
      techBadge: 'VMSS',
      iconKey: 'server',
    },
    {
      id: 'azure-aks',
      provider: 'Azure',
      name: 'Azure AKS',
      subtitle: 'Managed Kubernetes Service',
      techBadge: 'AKS',
      iconKey: 'cog',
    },
    {
      id: 'azure-appservice',
      provider: 'Azure',
      name: 'Azure App Service',
      subtitle: 'Managed Web & API Hosting',
      techBadge: 'App Service',
      iconKey: 'globe',
    },
    {
      id: 'azure-apim',
      provider: 'Azure',
      name: 'API Management',
      subtitle: 'API Gateway & Throttling',
      techBadge: 'APIM',
      iconKey: 'shield',
    },
    {
      id: 'azure-lb',
      provider: 'Azure',
      name: 'Load Balancer / App GW',
      subtitle: 'L4 / L7 Traffic Routing',
      techBadge: 'App GW',
      iconKey: 'network',
    },
    {
      id: 'azure-frontdoor',
      provider: 'Azure',
      name: 'Azure Front Door',
      subtitle: 'Global CDN & WAF Edge',
      techBadge: 'Front Door',
      iconKey: 'cloud',
    },
    {
      id: 'azure-blob',
      provider: 'Azure',
      name: 'Azure Blob Storage',
      subtitle: 'Scalable Object Store',
      techBadge: 'Blob Store',
      iconKey: 'harddrive',
    },
    {
      id: 'azure-cosmos',
      provider: 'Azure',
      name: 'Azure Cosmos DB',
      subtitle: 'Multi-Model Distributed DB',
      techBadge: 'Cosmos DB',
      iconKey: 'database',
    },
    {
      id: 'azure-sql',
      provider: 'Azure',
      name: 'Azure SQL Database',
      subtitle: 'Managed Relational SQL',
      techBadge: 'Azure SQL',
      iconKey: 'database',
    },
    {
      id: 'azure-redis',
      provider: 'Azure',
      name: 'Azure Cache for Redis',
      subtitle: 'Managed In-Memory Cache',
      techBadge: 'Azure Redis',
      iconKey: 'zap',
    },
    {
      id: 'azure-servicebus',
      provider: 'Azure',
      name: 'Azure Service Bus',
      subtitle: 'Enterprise Message Broker',
      techBadge: 'Service Bus',
      iconKey: 'layers',
    },
    {
      id: 'azure-eventhubs',
      provider: 'Azure',
      name: 'Azure Event Hubs',
      subtitle: 'High-Throughput Telemetry',
      techBadge: 'Event Hubs',
      iconKey: 'gitBranch',
    },
    {
      id: 'azure-eventgrid',
      provider: 'Azure',
      name: 'Azure Event Grid',
      subtitle: 'Serverless Event Routing',
      techBadge: 'Event Grid',
      iconKey: 'network',
    },
    {
      id: 'azure-logicapps',
      provider: 'Azure',
      name: 'Logic Apps / Durable',
      subtitle: 'Workflow Orchestration',
      techBadge: 'Logic Apps',
      iconKey: 'gitBranch',
    },
    {
      id: 'azure-search',
      provider: 'Azure',
      name: 'Azure Search',
      subtitle: 'Full-Text & Vector Index',
      techBadge: 'Azure Search',
      iconKey: 'search',
    },
    {
      id: 'azure-synapse',
      provider: 'Azure',
      name: 'Azure Synapse',
      subtitle: 'Analytics & Data Warehouse',
      techBadge: 'Synapse',
      iconKey: 'barChart',
    },
    {
      id: 'azure-entra',
      provider: 'Azure',
      name: 'Microsoft Entra ID',
      subtitle: 'Identity, SSO & RBAC',
      techBadge: 'Entra ID',
      iconKey: 'lock',
    },
    {
      id: 'azure-monitor',
      provider: 'Azure',
      name: 'Azure Monitor',
      subtitle: 'Metrics, Logs & App Insights',
      techBadge: 'Monitor',
      iconKey: 'radio',
    },
  ],
};

export interface ComponentVariantOption {
  id: string;
  name: string;
  subtitle: string;
  techBadge: string;
  iconKey:
    | 'globe'
    | 'smartphone'
    | 'terminal'
    | 'radio'
    | 'webhook'
    | 'shield'
    | 'network'
    | 'cloud'
    | 'server'
    | 'lock'
    | 'cog'
    | 'zap'
    | 'search'
    | 'bell'
    | 'database'
    | 'harddrive'
    | 'barChart'
    | 'layers'
    | 'gitBranch';
}

export const COMPONENT_VARIANTS: Record<
  'client' | 'gateway' | 'service' | 'database' | 'cache' | 'queue',
  ComponentVariantOption[]
> = {
  client: [
    {
      id: 'web',
      name: 'Web Browser',
      subtitle: 'SPA / SSR · HTTPS',
      techBadge: 'React / Web',
      iconKey: 'globe',
    },
    {
      id: 'mobile',
      name: 'Mobile App',
      subtitle: 'iOS & Android · REST / GraphQL',
      techBadge: 'iOS / Android',
      iconKey: 'smartphone',
    },
    {
      id: 'desktop-cli',
      name: 'Desktop / CLI',
      subtitle: 'SDK · gRPC / HTTPS',
      techBadge: 'CLI / Electron',
      iconKey: 'terminal',
    },
    {
      id: 'iot',
      name: 'IoT / Edge Device',
      subtitle: 'Telemetry · MQTT / WS',
      techBadge: 'IoT Sensor',
      iconKey: 'radio',
    },
    {
      id: 'webhook',
      name: '3rd-Party Client',
      subtitle: 'External API / Webhook',
      techBadge: 'Partner API',
      iconKey: 'webhook',
    },
    {
      id: 'admin',
      name: 'Admin / Internal',
      subtitle: 'Ops Dashboard · VPN / SSO',
      techBadge: 'Internal UI',
      iconKey: 'shield',
    },
  ],
  gateway: [
    {
      id: 'api-gw',
      name: 'API Gateway',
      subtitle: 'Auth, Routing & Rate Limit',
      techBadge: 'Envoy / Kong',
      iconKey: 'shield',
    },
    {
      id: 'load-balancer',
      name: 'Load Balancer',
      subtitle: 'L4 / L7 Health Checks',
      techBadge: 'AWS ALB / HAProxy',
      iconKey: 'network',
    },
    {
      id: 'cdn',
      name: 'CDN / Edge Network',
      subtitle: 'Static Assets & Edge Cache',
      techBadge: 'Cloudflare',
      iconKey: 'cloud',
    },
    {
      id: 'reverse-proxy',
      name: 'Reverse Proxy',
      subtitle: 'TLS Termination · Routing',
      techBadge: 'Nginx',
      iconKey: 'server',
    },
    {
      id: 'waf',
      name: 'WAF / Firewall',
      subtitle: 'DDoS & Bot Protection',
      techBadge: 'Cloud WAF',
      iconKey: 'lock',
    },
  ],
  service: [
    {
      id: 'api-service',
      name: 'API Microservice',
      subtitle: 'Stateless REST / gRPC',
      techBadge: 'Go / Node',
      iconKey: 'server',
    },
    {
      id: 'auth-service',
      name: 'Auth & Identity',
      subtitle: 'JWT · OAuth2 · RBAC',
      techBadge: 'Auth Service',
      iconKey: 'lock',
    },
    {
      id: 'worker',
      name: 'Background Worker',
      subtitle: 'Async Job Consumer',
      techBadge: 'Worker Pool',
      iconKey: 'cog',
    },
    {
      id: 'serverless',
      name: 'Serverless Function',
      subtitle: 'Event-Driven FaaS',
      techBadge: 'AWS Lambda',
      iconKey: 'zap',
    },
    {
      id: 'search',
      name: 'Search Engine',
      subtitle: 'Inverted Index · Full-Text',
      techBadge: 'Elasticsearch',
      iconKey: 'search',
    },
    {
      id: 'notifier',
      name: 'Notification Service',
      subtitle: 'Push · Email · SMS',
      techBadge: 'FCM / SES',
      iconKey: 'bell',
    },
  ],
  database: [
    {
      id: 'postgres',
      name: 'Relational SQL',
      subtitle: 'ACID · Primary + Replicas',
      techBadge: 'PostgreSQL',
      iconKey: 'database',
    },
    {
      id: 'mysql',
      name: 'MySQL Cluster',
      subtitle: 'InnoDB · Sharded',
      techBadge: 'MySQL',
      iconKey: 'database',
    },
    {
      id: 'dynamodb',
      name: 'Key-Value / NoSQL',
      subtitle: 'Partitioned O(1) Lookup',
      techBadge: 'DynamoDB',
      iconKey: 'database',
    },
    {
      id: 'cassandra',
      name: 'Wide-Column Store',
      subtitle: 'Multi-Region High Write',
      techBadge: 'Cassandra',
      iconKey: 'database',
    },
    {
      id: 'mongodb',
      name: 'Document Store',
      subtitle: 'Flexible JSON Schemas',
      techBadge: 'MongoDB',
      iconKey: 'database',
    },
    {
      id: 's3',
      name: 'Object / Blob Storage',
      subtitle: 'Durable Media & Files',
      techBadge: 'AWS S3',
      iconKey: 'harddrive',
    },
    {
      id: 'olap',
      name: 'Analytics Warehouse',
      subtitle: 'Columnar OLAP Queries',
      techBadge: 'ClickHouse',
      iconKey: 'barChart',
    },
  ],
  cache: [
    {
      id: 'redis',
      name: 'Redis Cluster',
      subtitle: 'In-Memory KV · LRU · TTL',
      techBadge: 'Redis',
      iconKey: 'zap',
    },
    {
      id: 'memcached',
      name: 'Memcached',
      subtitle: 'Multi-Threaded RAM Cache',
      techBadge: 'Memcached',
      iconKey: 'zap',
    },
    {
      id: 'edge-cache',
      name: 'HTTP / Edge Cache',
      subtitle: 'Stale-While-Revalidate',
      techBadge: 'Varnish / CDN',
      iconKey: 'cloud',
    },
    {
      id: 'local-cache',
      name: 'Local L1 Cache',
      subtitle: 'In-Process Memory',
      techBadge: 'In-Memory LRU',
      iconKey: 'server',
    },
  ],
  queue: [
    {
      id: 'kafka',
      name: 'Event Stream',
      subtitle: 'Partitioned Log & Replay',
      techBadge: 'Kafka',
      iconKey: 'layers',
    },
    {
      id: 'rabbitmq',
      name: 'Message Broker',
      subtitle: 'AMQP Routing & Retries',
      techBadge: 'RabbitMQ',
      iconKey: 'layers',
    },
    {
      id: 'sqs',
      name: 'Managed Queue',
      subtitle: 'Decoupled Pull Workers',
      techBadge: 'AWS SQS',
      iconKey: 'layers',
    },
    {
      id: 'pubsub',
      name: 'Pub / Sub Topic',
      subtitle: 'Fan-Out Event Broadcast',
      techBadge: 'Pub/Sub',
      iconKey: 'gitBranch',
    },
  ],
};

export const CLOUD_BADGES = ['', 'AWS', 'GCP', 'Azure', 'K8s', 'Self-Hosted'];

export const INK_COLORS = [
  '#4f46e5', // Indigo
  '#0f172a', // Slate
  '#dc2626', // Rose/Red
  '#059669', // Emerald
  '#d97706', // Amber
  '#0284c7', // Sky
];

export const DEFAULT_DESIGN_DOC_HTML = `<h2>System Design Overview</h2>
<p>Document requirements, scale assumptions, bottlenecks, and key trade-offs alongside your diagram.</p>
<h3>1. Capacity &amp; Scale Math</h3>
<ul>
  <li><strong>DAU:</strong> 10M users · <strong>Write QPS:</strong> ~1,200 req/s · <strong>Read QPS:</strong> ~12,000 req/s (10:1)</li>
  <li><strong>Storage (5 yrs):</strong> ~18 TB raw + 3x replication</li>
</ul>
<h3>2. Key Trade-Offs</h3>
<ul>
  <li>Read-heavy workload served via <strong>Redis cache-aside</strong> to keep p99 &lt; 25ms.</li>
  <li>Async analytics offloaded to <strong>Kafka</strong> so critical path stays fast.</li>
</ul>`;

export interface TemplateDefinition {
  id: string;
  name: string;
  description: string;
  snapshot: BoardSnapshot;
}

const urlShortenerNodes: ArchNode[] = [
  {
    id: 'n-client',
    type: 'systemNode',
    position: { x: 40, y: 170 },
    data: {
      kind: 'client',
      label: 'Web & Mobile Clients',
      subtitle: 'HTTPS Requests',
      techBadge: 'Browser / App',
      qps: '12k RPS',
      consistency: 'None',
    },
  },
  {
    id: 'n-gateway',
    type: 'systemNode',
    position: { x: 290, y: 170 },
    data: {
      kind: 'gateway',
      label: 'API Gateway & LB',
      subtitle: 'Rate Limit · TLS',
      techBadge: 'Envoy',
      cloudBadge: 'AWS',
      latency: '4ms',
      consistency: 'None',
    },
  },
  {
    id: 'n-service',
    type: 'systemNode',
    position: { x: 560, y: 170 },
    data: {
      kind: 'service',
      label: 'URL Shortener Service',
      subtitle: 'Base62 KeyGen + Redirect',
      techBadge: 'Go',
      cloudBadge: 'K8s',
      qps: '12k RPS',
      latency: '12ms p99',
      consistency: 'Eventual (AP)',
      scaling: 'Horizontal autoscale on CPU / RPS',
      tradeoffs: 'Pre-generated key ranges avoid DB lock contention.',
    },
  },
  {
    id: 'n-cache',
    type: 'systemNode',
    position: { x: 850, y: 65 },
    data: {
      kind: 'cache',
      label: 'Hot URL Cache',
      subtitle: '80/20 Hit Ratio · LRU',
      techBadge: 'Redis Cluster',
      cloudBadge: 'AWS',
      latency: '1.5ms',
      consistency: 'Eventual (AP)',
      tradeoffs: 'Cache-aside pattern; TTL 24h for hot links.',
    },
  },
  {
    id: 'n-db',
    type: 'systemNode',
    position: { x: 850, y: 245 },
    data: {
      kind: 'database',
      label: 'URL Mapping Store',
      subtitle: 'Partitioned by short_code',
      techBadge: 'DynamoDB',
      cloudBadge: 'AWS',
      latency: '8ms',
      consistency: 'Strong (CP)',
      scaling: 'Consistent hashing across 16 shards',
      tradeoffs: 'NoSQL chosen for O(1) key lookup & effortless sharding.',
    },
  },
  {
    id: 'n-queue',
    type: 'systemNode',
    position: { x: 560, y: 365 },
    data: {
      kind: 'queue',
      label: 'Click Events Stream',
      subtitle: 'Async Analytics Bus',
      techBadge: 'Kafka',
      cloudBadge: 'AWS',
      consistency: 'Eventual (AP)',
      tradeoffs: 'Decouples telemetry writes from 301/302 redirect latency.',
    },
  },
  {
    id: 'n-note',
    type: 'textNoteNode',
    position: { x: 40, y: 335 },
    style: { width: 340, height: 155 },
    data: {
      kind: 'textNote',
      accent: 'indigo',
      html: `<h3>Design Notes · URL Shortener</h3><ul><li><strong>302 Redirect</strong> keeps analytics accurate; <strong>301</strong> offloads to browser cache.</li><li>7-char Base62 gives <code>62^7 ≈ 3.5T</code> unique short codes.</li></ul>`,
    },
  },
];

const urlShortenerEdges: ArchEdge[] = [
  {
    id: 'e-1',
    source: 'n-client',
    target: 'n-gateway',
    sourceHandle: 'right',
    targetHandle: 'left',
    type: 'systemEdge',
    data: { label: 'HTTPS', protocol: 'REST', flowType: 'sync' },
  },
  {
    id: 'e-2',
    source: 'n-gateway',
    target: 'n-service',
    sourceHandle: 'right',
    targetHandle: 'left',
    type: 'systemEdge',
    data: { label: 'Route', protocol: 'gRPC', flowType: 'sync' },
  },
  {
    id: 'e-3',
    source: 'n-service',
    target: 'n-cache',
    sourceHandle: 'right',
    targetHandle: 'left',
    type: 'systemEdge',
    data: { label: 'GET / SET', protocol: 'RESP', flowType: 'sync' },
  },
  {
    id: 'e-4',
    source: 'n-service',
    target: 'n-db',
    sourceHandle: 'right',
    targetHandle: 'left',
    type: 'systemEdge',
    data: { label: 'Read / Write', protocol: 'SDK', flowType: 'sync' },
  },
  {
    id: 'e-5',
    source: 'n-service',
    target: 'n-queue',
    sourceHandle: 'bottom',
    targetHandle: 'top',
    type: 'systemEdge',
    data: { label: 'Click Event', protocol: 'Kafka', flowType: 'async' },
  },
];

const chatNodes: ArchNode[] = [
  {
    id: 'c-client',
    type: 'systemNode',
    position: { x: 40, y: 180 },
    data: {
      kind: 'client',
      label: 'Chat Clients',
      subtitle: 'Persistent WebSocket',
      techBadge: 'iOS / Web',
    },
  },
  {
    id: 'c-gw',
    type: 'systemNode',
    position: { x: 290, y: 180 },
    data: {
      kind: 'gateway',
      label: 'WS Edge Gateway',
      subtitle: 'Stateful Connections',
      techBadge: 'Envoy',
      cloudBadge: 'AWS',
    },
  },
  {
    id: 'c-svc',
    type: 'systemNode',
    position: { x: 560, y: 120 },
    data: {
      kind: 'service',
      label: 'Chat Router Service',
      subtitle: 'Fan-out & Presence',
      techBadge: 'Go',
      cloudBadge: 'K8s',
    },
  },
  {
    id: 'c-presence',
    type: 'systemNode',
    position: { x: 560, y: 310 },
    data: {
      kind: 'cache',
      label: 'Presence & Session Map',
      subtitle: 'User -> Gateway ID',
      techBadge: 'Redis',
    },
  },
  {
    id: 'c-queue',
    type: 'systemNode',
    position: { x: 840, y: 120 },
    data: {
      kind: 'queue',
      label: 'Message Bus',
      subtitle: 'Ordered per Channel',
      techBadge: 'Kafka',
    },
  },
  {
    id: 'c-db',
    type: 'systemNode',
    position: { x: 840, y: 310 },
    data: {
      kind: 'database',
      label: 'Message History',
      subtitle: 'Wide-column by (chat_id, ts)',
      techBadge: 'Cassandra',
    },
  },
];

const chatEdges: ArchEdge[] = [
  {
    id: 'ce-1',
    source: 'c-client',
    target: 'c-gw',
    sourceHandle: 'right',
    targetHandle: 'left',
    type: 'systemEdge',
    data: { label: 'WSS', flowType: 'sync', bidirectional: true },
  },
  {
    id: 'ce-2',
    source: 'c-gw',
    target: 'c-svc',
    sourceHandle: 'right',
    targetHandle: 'left',
    type: 'systemEdge',
    data: { label: 'gRPC Stream', flowType: 'sync' },
  },
  {
    id: 'ce-3',
    source: 'c-svc',
    target: 'c-presence',
    sourceHandle: 'bottom',
    targetHandle: 'top',
    type: 'systemEdge',
    data: { label: 'Lookup', flowType: 'sync' },
  },
  {
    id: 'ce-4',
    source: 'c-svc',
    target: 'c-queue',
    sourceHandle: 'right',
    targetHandle: 'left',
    type: 'systemEdge',
    data: { label: 'Publish', flowType: 'async' },
  },
  {
    id: 'ce-5',
    source: 'c-queue',
    target: 'c-db',
    sourceHandle: 'bottom',
    targetHandle: 'top',
    type: 'systemEdge',
    data: { label: 'Persist', flowType: 'replication' },
  },
];

export const BOARD_TEMPLATES: TemplateDefinition[] = [
  {
    id: 'url-shortener',
    name: 'URL Shortener (Starter)',
    description: 'Gateway, Go service, Redis cache, DynamoDB cylinder & async Kafka',
    snapshot: {
      version: '1.0.0',
      title: 'URL Shortener Architecture',
      nodes: urlShortenerNodes,
      edges: urlShortenerEdges,
      strokes: [],
      designDocHtml: DEFAULT_DESIGN_DOC_HTML,
    },
  },
  {
    id: 'realtime-chat',
    name: 'Real-Time Chat System',
    description: 'WebSocket gateway, Redis presence, Kafka fan-out & Cassandra store',
    snapshot: {
      version: '1.0.0',
      title: 'Real-Time Chat Architecture',
      nodes: chatNodes,
      edges: chatEdges,
      strokes: [],
      designDocHtml: `<h2>Real-Time Chat Architecture</h2><ul><li>WebSocket gateways maintain long-lived connections and register active socket mappings in <strong>Redis</strong>.</li><li><strong>Cassandra</strong> stores immutable message history partitioned by <code>(channel_id, message_id)</code>.</li></ul>`,
    },
  },
  {
    id: 'auth-sequence',
    name: 'Auth Sequence Diagram',
    description: 'Lifelines, sync/async sequence arrows, ALT cache block & notes',
    snapshot: {
      version: '1.0.0',
      title: 'Auth & Token Sequence Flow',
      nodes: [
        {
          id: 'sq-title',
          type: 'textNoteNode',
          position: { x: 40, y: 20 },
          style: { width: 320, height: 96 },
          data: {
            kind: 'textNote',
            accent: 'slate',
            noteVariant: 'heading',
            html: '<h2>Login Sequence Diagram</h2><p>Drag horizontal lines between lifeline ports</p>',
          },
        },
        {
          id: 'sq-block',
          type: 'sequenceBlockNode',
          position: { x: 255, y: 244 },
          zIndex: -1,
          style: { width: 575, height: 148 },
          data: {
            kind: 'seqBlock',
            blockType: 'ALT',
            condition: 'valid credentials',
            accent: 'indigo',
          },
        },
        {
          id: 'sq-client',
          type: 'sequenceLifelineNode',
          position: { x: 50, y: 140 },
          style: { width: 155, height: 390 },
          data: { kind: 'seqLifeline', label: 'Web Client', role: 'Actor', accent: 'slate' },
        },
        {
          id: 'sq-gw',
          type: 'sequenceLifelineNode',
          position: { x: 280, y: 140 },
          style: { width: 155, height: 390 },
          data: { kind: 'seqLifeline', label: 'Auth Service', role: 'API', accent: 'indigo' },
        },
        {
          id: 'sq-db',
          type: 'sequenceLifelineNode',
          position: { x: 510, y: 140 },
          style: { width: 155, height: 390 },
          data: { kind: 'seqLifeline', label: 'User DB', role: 'Postgres', accent: 'emerald' },
        },
        {
          id: 'sq-redis',
          type: 'sequenceLifelineNode',
          position: { x: 740, y: 140 },
          style: { width: 155, height: 390 },
          data: { kind: 'seqLifeline', label: 'Session Cache', role: 'Redis', accent: 'amber' },
        },
      ],
      edges: [
        {
          id: 'sq-e1',
          source: 'sq-client',
          target: 'sq-gw',
          sourceHandle: 'r-1',
          targetHandle: 'l-1',
          type: 'systemEdge',
          data: { label: '1. POST /login', flowType: 'sync' },
        },
        {
          id: 'sq-e2',
          source: 'sq-gw',
          target: 'sq-db',
          sourceHandle: 'r-2',
          targetHandle: 'l-2',
          type: 'systemEdge',
          data: { label: '2. Verify Hash', flowType: 'sync' },
        },
        {
          id: 'sq-e3',
          source: 'sq-gw',
          target: 'sq-redis',
          sourceHandle: 'r-3',
          targetHandle: 'l-3',
          type: 'systemEdge',
          data: { label: '3. Store Session', flowType: 'async' },
        },
        {
          id: 'sq-e4',
          source: 'sq-gw',
          target: 'sq-client',
          sourceHandle: 'l-4',
          targetHandle: 'r-4',
          type: 'systemEdge',
          data: { label: '4. 200 JWT', flowType: 'replication' },
        },
      ],
      strokes: [],
      designDocHtml: '<h2>Auth Sequence Flow</h2><ol><li>Client posts credentials to Auth Service.</li><li>Auth verifies salted Argon2 hash against User DB.</li><li>Session token cached in Redis before returning JWT.</li></ol>',
    },
  },
  {
    id: 'checkout-flowchart',
    name: 'Order Checkout Flowchart',
    description: 'Start, Process, Decision diamond & I/O flowchart steps',
    snapshot: {
      version: '1.0.0',
      title: 'Order Checkout Flowchart',
      nodes: [
        {
          id: 'fl-1',
          type: 'flowNode',
          position: { x: 320, y: 40 },
          style: { width: 190, height: 64 },
          data: { kind: 'flowStart', shape: 'start', label: 'Checkout Triggered', accent: 'emerald' },
        },
        {
          id: 'fl-2',
          type: 'flowNode',
          position: { x: 310, y: 150 },
          style: { width: 210, height: 78 },
          data: {
            kind: 'flowProcess',
            shape: 'process',
            label: 'Reserve Inventory',
            subtitle: 'Check Redis stock lock',
            accent: 'indigo',
          },
        },
        {
          id: 'fl-3',
          type: 'flowNode',
          position: { x: 325, y: 280 },
          style: { width: 180, height: 120 },
          data: { kind: 'flowDecision', shape: 'decision', label: 'In Stock?', accent: 'amber' },
        },
        {
          id: 'fl-4',
          type: 'flowNode',
          position: { x: 610, y: 308 },
          style: { width: 190, height: 64 },
          data: { kind: 'flowData', shape: 'data', label: '409 Out of Stock', accent: 'rose' },
        },
        {
          id: 'fl-5',
          type: 'flowNode',
          position: { x: 310, y: 455 },
          style: { width: 210, height: 78 },
          data: {
            kind: 'flowSubprocess',
            shape: 'subprocess',
            label: 'Charge Payment Gateway',
            subtitle: 'Idempotency key',
            accent: 'indigo',
          },
        },
      ],
      edges: [
        {
          id: 'fl-e1',
          source: 'fl-1',
          target: 'fl-2',
          sourceHandle: 'bottom',
          targetHandle: 'top',
          type: 'systemEdge',
          data: { label: '', flowType: 'off' },
        },
        {
          id: 'fl-e2',
          source: 'fl-2',
          target: 'fl-3',
          sourceHandle: 'bottom',
          targetHandle: 'top',
          type: 'systemEdge',
          data: { label: '', flowType: 'off' },
        },
        {
          id: 'fl-e3',
          source: 'fl-3',
          target: 'fl-4',
          sourceHandle: 'right',
          targetHandle: 'left',
          type: 'systemEdge',
          data: { label: 'No', flowType: 'sync' },
        },
        {
          id: 'fl-e4',
          source: 'fl-3',
          target: 'fl-5',
          sourceHandle: 'bottom',
          targetHandle: 'top',
          type: 'systemEdge',
          data: { label: 'Yes', flowType: 'sync' },
        },
      ],
      strokes: [],
      designDocHtml: '<h2>Order Checkout Flowchart</h2><ul><li>Inventory lock prevents overselling during flash sales.</li><li>Payment step uses an idempotency key for safe retries.</li></ul>',
    },
  },
  {
    id: 'blank',
    name: 'Blank Canvas',
    description: 'Start fresh with an empty diagram and whiteboard',
    snapshot: {
      version: '1.0.0',
      title: 'Untitled System Design',
      nodes: [],
      edges: [],
      strokes: [],
      designDocHtml: `<h2>System Design Notes</h2><p>Start sketching your services, databases, and trade-offs here.</p>`,
    },
  },
];
