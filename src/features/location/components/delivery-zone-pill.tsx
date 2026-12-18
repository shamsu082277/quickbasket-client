import { Badge } from "@/components";
import { BRAND } from "@/constants";

export interface DeliveryZonePillProps {
  zoneLabel?: string;
}

export function DeliveryZonePill({
  zoneLabel = BRAND.defaultLocationLabel,
}: DeliveryZonePillProps) {
  return (
    <Badge variant="primary" size="md" className="gap-2 py-1.5 px-3">
      <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
      <span>Delivering to {zoneLabel}</span>
    </Badge>
  );
}
