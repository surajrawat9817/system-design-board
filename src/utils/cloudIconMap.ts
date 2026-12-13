import AmazonWebServicesIcon from '@thesvg/react/amazon-web-services';
import AwsAmazonApiGateway from '@thesvg/react/aws-amazon-api-gateway';
import AwsAmazonAurora from '@thesvg/react/aws-amazon-aurora';
import AwsAmazonCloudfront from '@thesvg/react/aws-amazon-cloudfront';
import AwsAmazonCloudwatch from '@thesvg/react/aws-amazon-cloudwatch';
import AwsAmazonCognito from '@thesvg/react/aws-amazon-cognito';
import AwsAmazonDynamodb from '@thesvg/react/aws-amazon-dynamodb';
import AwsAmazonEc2 from '@thesvg/react/aws-amazon-ec2';
import AwsAmazonElasticContainerService from '@thesvg/react/aws-amazon-elastic-container-service';
import AwsAmazonElasticache from '@thesvg/react/aws-amazon-elasticache';
import AwsAmazonEventbridge from '@thesvg/react/aws-amazon-eventbridge';
import AwsAmazonKinesis from '@thesvg/react/aws-amazon-kinesis';
import AwsAmazonOpensearchService from '@thesvg/react/aws-amazon-opensearch-service';
import AwsAmazonRedshift from '@thesvg/react/aws-amazon-redshift';
import AwsAmazonRoute53 from '@thesvg/react/aws-amazon-route-53';
import AwsAmazonSimpleNotificationService from '@thesvg/react/aws-amazon-simple-notification-service';
import AwsAmazonSimpleQueueService from '@thesvg/react/aws-amazon-simple-queue-service';
import AwsAmazonSimpleStorageService from '@thesvg/react/aws-amazon-simple-storage-service';
import AwsAwsLambda from '@thesvg/react/aws-aws-lambda';
import AwsAwsStepFunctions from '@thesvg/react/aws-aws-step-functions';
import AwsAwsWaf from '@thesvg/react/aws-aws-waf';
import AwsElasticLoadBalancing from '@thesvg/react/aws-elastic-load-balancing';
import AzureApiManagementServices from '@thesvg/react/azure-api-management-services';
import AzureAppServices from '@thesvg/react/azure-app-services';
import AzureAzureCosmosDb from '@thesvg/react/azure-azure-cosmos-db';
import AzureAzureServiceBus from '@thesvg/react/azure-azure-service-bus';
import AzureAzureSynapseAnalytics from '@thesvg/react/azure-azure-synapse-analytics';
import AzureCacheRedis from '@thesvg/react/azure-cache-redis';
import AzureCognitiveSearch from '@thesvg/react/azure-cognitive-search';
import AzureEntraIdProtection from '@thesvg/react/azure-entra-id-protection';
import AzureEventGridTopics from '@thesvg/react/azure-event-grid-topics';
import AzureEventHubs from '@thesvg/react/azure-event-hubs';
import AzureFrontDoorAndCdnProfiles from '@thesvg/react/azure-front-door-and-cdn-profiles';
import AzureFunctionApps from '@thesvg/react/azure-function-apps';
import AzureKubernetesServices from '@thesvg/react/azure-kubernetes-services';
import AzureLoadBalancers from '@thesvg/react/azure-load-balancers';
import AzureLogicApps from '@thesvg/react/azure-logic-apps';
import AzureMonitor from '@thesvg/react/azure-monitor';
import AzureSqlDatabase from '@thesvg/react/azure-sql-database';
import AzureStorageAccounts from '@thesvg/react/azure-storage-accounts';
import AzureVirtualMachine from '@thesvg/react/azure-virtual-machine';
import GcpApigeeApiPlatform from '@thesvg/react/gcp-apigee-api-platform';
import GcpBigquery from '@thesvg/react/gcp-bigquery';
import GcpBigtable from '@thesvg/react/gcp-bigtable';
import GcpCloudArmor from '@thesvg/react/gcp-cloud-armor';
import GcpCloudCdn from '@thesvg/react/gcp-cloud-cdn';
import GcpCloudDns from '@thesvg/react/gcp-cloud-dns';
import GcpCloudFunctions from '@thesvg/react/gcp-cloud-functions';
import GcpCloudLoadBalancing from '@thesvg/react/gcp-cloud-load-balancing';
import GcpCloudMonitoring from '@thesvg/react/gcp-cloud-monitoring';
import GcpCloudRun from '@thesvg/react/gcp-cloud-run';
import GcpCloudSpanner from '@thesvg/react/gcp-cloud-spanner';
import GcpCloudStorage from '@thesvg/react/gcp-cloud-storage';
import GcpCloudTasks from '@thesvg/react/gcp-cloud-tasks';
import GcpComputeEngine from '@thesvg/react/gcp-compute-engine';
import GcpDataflow from '@thesvg/react/gcp-dataflow';
import GcpFirestore from '@thesvg/react/gcp-firestore';
import GcpGoogleKubernetesEngine from '@thesvg/react/gcp-google-kubernetes-engine';
import GcpMemorystore from '@thesvg/react/gcp-memorystore';
import GcpPubsub from '@thesvg/react/gcp-pubsub';
import GoogleCloudIcon from '@thesvg/react/google-cloud';
import MicrosoftAzureIcon from '@thesvg/react/microsoft-azure';
import type { ComponentType, SVGProps } from 'react';

export type SvgIconComponent = ComponentType<SVGProps<SVGSVGElement>>;

export const CLOUD_PRESET_ICONS: Record<string, SvgIconComponent> = {
  'aws-lambda': AwsAwsLambda,
  'aws-ec2': AwsAmazonEc2,
  'aws-ecs': AwsAmazonElasticContainerService,
  'aws-apigw': AwsAmazonApiGateway,
  'aws-alb': AwsElasticLoadBalancing,
  'aws-cloudfront': AwsAmazonCloudfront,
  'aws-route53': AwsAmazonRoute53,
  'aws-s3': AwsAmazonSimpleStorageService,
  'aws-rds': AwsAmazonAurora,
  'aws-dynamo': AwsAmazonDynamodb,
  'aws-elasticache': AwsAmazonElasticache,
  'aws-sqs': AwsAmazonSimpleQueueService,
  'aws-sns': AwsAmazonSimpleNotificationService,
  'aws-kinesis': AwsAmazonKinesis,
  'aws-eventbridge': AwsAmazonEventbridge,
  'aws-stepfunctions': AwsAwsStepFunctions,
  'aws-opensearch': AwsAmazonOpensearchService,
  'aws-redshift': AwsAmazonRedshift,
  'aws-cognito': AwsAmazonCognito,
  'aws-waf': AwsAwsWaf,
  'aws-cloudwatch': AwsAmazonCloudwatch,

  'gcp-cloud-run': GcpCloudRun,
  'gcp-functions': GcpCloudFunctions,
  'gcp-gce': GcpComputeEngine,
  'gcp-gke': GcpGoogleKubernetesEngine,
  'gcp-lb': GcpCloudLoadBalancing,
  'gcp-cdn': GcpCloudCdn,
  'gcp-apigee': GcpApigeeApiPlatform,
  'gcp-dns': GcpCloudDns,
  'gcp-gcs': GcpCloudStorage,
  'gcp-spanner': GcpCloudSpanner,
  'gcp-bigtable': GcpBigtable,
  'gcp-firestore': GcpFirestore,
  'gcp-memorystore': GcpMemorystore,
  'gcp-pubsub': GcpPubsub,
  'gcp-tasks': GcpCloudTasks,
  'gcp-dataflow': GcpDataflow,
  'gcp-bigquery': GcpBigquery,
  'gcp-armor': GcpCloudArmor,
  'gcp-monitoring': GcpCloudMonitoring,

  'azure-functions': AzureFunctionApps,
  'azure-vm': AzureVirtualMachine,
  'azure-aks': AzureKubernetesServices,
  'azure-appservice': AzureAppServices,
  'azure-apim': AzureApiManagementServices,
  'azure-lb': AzureLoadBalancers,
  'azure-frontdoor': AzureFrontDoorAndCdnProfiles,
  'azure-blob': AzureStorageAccounts,
  'azure-cosmos': AzureAzureCosmosDb,
  'azure-sql': AzureSqlDatabase,
  'azure-redis': AzureCacheRedis,
  'azure-servicebus': AzureAzureServiceBus,
  'azure-eventhubs': AzureEventHubs,
  'azure-eventgrid': AzureEventGridTopics,
  'azure-logicapps': AzureLogicApps,
  'azure-search': AzureCognitiveSearch,
  'azure-synapse': AzureAzureSynapseAnalytics,
  'azure-entra': AzureEntraIdProtection,
  'azure-monitor': AzureMonitor,
};

export const CLOUD_PROVIDER_LOGOS: Record<string, SvgIconComponent> = {
  AWS: AmazonWebServicesIcon,
  GCP: GoogleCloudIcon,
  Azure: MicrosoftAzureIcon,
};

export function hasRealCloudIcon(variant?: string, cloudBadge?: string): boolean {
  return Boolean(
    (variant && CLOUD_PRESET_ICONS[variant]) ||
      (cloudBadge && CLOUD_PROVIDER_LOGOS[cloudBadge])
  );
}
