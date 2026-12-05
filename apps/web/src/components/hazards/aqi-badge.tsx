import { aqiCategory, type AqiTone } from '@nimbuswatch/shared';
import { Badge } from '@/components/ui/badge';

const TONE_MAP: Record<AqiTone, 'good' | 'warning' | 'danger' | 'purple' | 'maroon' | 'neutral'> = {
  good: 'good',
  moderate: 'warning',
  sensitive: 'warning',
  unhealthy: 'danger',
  very_unhealthy: 'purple',
  hazardous: 'maroon',
};

export function AqiBadge({ aqi }: { aqi: number }) {
  const category = aqiCategory(aqi);
  return (
    // Long category names ("Unhealthy for Sensitive Groups") may wrap rather than overflow at 320px (WCAG 1.4.10).
    <Badge tone={TONE_MAP[category.tone]} className="whitespace-normal">
      AQI {aqi} · {category.name}
    </Badge>
  );
}
