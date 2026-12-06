import { MapPin, RefreshCw, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "./theme-toggle";
import {
  LocationPicker,
  type SelectedLocation,
} from "./location-picker";

export type LocationSource = "device" | "selected" | "fallback";

interface LocationHeaderProps {
  locationName: string | null;
  locationSource: LocationSource;
  isLoading: boolean;
  onRefresh: () => void;
  onLocationSelect: (location: SelectedLocation) => void;
}

export function LocationHeader({
  locationName,
  locationSource,
  isLoading,
  onRefresh,
  onLocationSelect,
}: LocationHeaderProps) {
  const sourceLabel =
    locationSource === "device"
      ? "Live device location"
      : locationSource === "selected"
        ? "Manually selected"
        : "San Francisco demo";

  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
      <div className="flex items-center justify-between gap-2 p-3">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <MapPin className="w-4 h-4 text-primary" />
          </div>
          <div className="min-w-0 leading-tight">
            <p className="text-[11px] text-muted-foreground">{sourceLabel}</p>
            <p className="text-sm font-medium truncate" data-testid="text-location">
              {locationName || "Finding your location..."}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <LocationPicker onLocationSelect={onLocationSelect} />
          <Button
            variant="ghost"
            size="icon"
            onClick={onRefresh}
            disabled={isLoading}
            aria-label={isLoading ? "Updating location" : "Retry location lookup"}
            title={isLoading ? "Updating location" : "Retry location lookup"}
            data-testid="button-refresh-location"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4" />
            )}
          </Button>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
