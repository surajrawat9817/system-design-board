import { createElement } from 'react';
import { CLOUD_PRESET_ICONS, CLOUD_PROVIDER_LOGOS } from '../../utils/cloudIconMap';

export function CloudServiceGlyph({
  variant,
  cloudBadge,
  className,
}: {
  variant?: string;
  cloudBadge?: string;
  className?: string;
}) {
  const IconComp =
    (variant ? CLOUD_PRESET_ICONS[variant] : undefined) ??
    (cloudBadge ? CLOUD_PROVIDER_LOGOS[cloudBadge] : undefined);
  if (!IconComp) return null;
  return createElement(IconComp, { className });
}

export function CloudProviderGlyph({
  provider,
  className,
}: {
  provider?: string;
  className?: string;
}) {
  const IconComp = provider ? CLOUD_PROVIDER_LOGOS[provider] : undefined;
  if (!IconComp) return null;
  return createElement(IconComp, { className });
}
