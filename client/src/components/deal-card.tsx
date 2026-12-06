import type { Scooter } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Battery, MapPin, Zap, Clock, Sparkles, ExternalLink, Navigation } from "lucide-react";

interface DealCardProps {
  scooter: Scooter;
  isSelected?: boolean;
  onClick: () => void;
  compact?: boolean;
}

function getCompanyIcon(companyName: string, color: string) {
  return (
    <div
      className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0"
      style={{ backgroundColor: color }}
    >
      {companyName.charAt(0).toUpperCase()}
    </div>
  );
}

function formatDistance(meters: number | undefined): string {
  if (!meters) return "Nearby";
  if (meters < 1000) {
    return `${Math.round(meters)}m away`;
  }
  return `${(meters / 1000).toFixed(1)}km away`;
}

function getBatteryColor(level: number): string {
  if (level > 60) return "text-green-500";
  if (level > 30) return "text-yellow-500";
  return "text-red-500";
}

export function DealCard({ scooter, isSelected, onClick, compact }: DealCardProps) {
  const isFirstRideFree = scooter.currentPromotion?.isFirstRideFree === true;
  const hasPromotion = !!scooter.currentPromotion;

  if (compact) {
    return (
      <div
        role="button"
        tabIndex={0}
        className={`flex items-center gap-3 p-3 rounded-lg hover-elevate active-elevate-2 cursor-pointer transition-all ${
          isSelected ? "bg-primary/10 ring-1 ring-primary" : "bg-card"
        }`}
        aria-label={`View ${scooter.companyName} scooter details`}
        aria-pressed={isSelected}
        onClick={onClick}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onClick();
          }
        }}
        data-testid={`deal-card-compact-${scooter.id}`}
      >
        {getCompanyIcon(scooter.companyName, scooter.companyLogoColor)}
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-medium text-sm truncate">{scooter.companyName}</span>
            {scooter.isEmerging && (
              <Badge variant="secondary" className="text-xs py-0">
                <Sparkles className="w-3 h-3 mr-1" />
                New
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
            <MapPin className="w-3 h-3" />
            <span>{formatDistance(scooter.distance)}</span>
            <span className="text-muted-foreground/50">|</span>
            <Battery className={`w-3 h-3 ${getBatteryColor(scooter.batteryLevel)}`} />
            <span>{scooter.batteryLevel}%</span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1">
          <span className={`font-bold text-lg ${isFirstRideFree ? "text-green-500" : ""}`}>
            {isFirstRideFree ? "FREE" : `$${scooter.pricePerMinute.toFixed(2)}`}
          </span>
          {hasPromotion && (
            <Badge variant="secondary" className="text-xs bg-green-500/10 text-green-600 dark:text-green-400">
              {scooter.currentPromotion?.discountPercent !== undefined
                ? `${scooter.currentPromotion.discountPercent}% off`
                : scooter.currentPromotion?.title}
            </Badge>
          )}
        </div>
      </div>
    );
  }

  return (
    <Card
      className={`overflow-visible transition-all ${
        isSelected ? "ring-2 ring-primary" : ""
      }`}
      data-testid={`deal-card-${scooter.id}`}
    >
      <div className="p-4">
        <div
          role="button"
          tabIndex={0}
          className="block w-full rounded text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={`View ${scooter.companyName} scooter details`}
          aria-pressed={isSelected}
          onClick={onClick}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              onClick();
            }
          }}
        >
          <div className="flex items-start gap-3">
            {getCompanyIcon(scooter.companyName, scooter.companyLogoColor)}

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold">{scooter.companyName}</span>
                {scooter.isEmerging && (
                  <Badge variant="secondary" className="text-xs">
                    <Sparkles className="w-3 h-3 mr-1" />
                    New to area
                  </Badge>
                )}
              </div>

              <div className="flex items-center gap-3 mt-1.5 text-sm text-muted-foreground flex-wrap">
                <div className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  <span>{formatDistance(scooter.distance)}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Battery className={`w-4 h-4 ${getBatteryColor(scooter.batteryLevel)}`} />
                  <span>{scooter.batteryLevel}%</span>
                </div>
                <div className="flex items-center gap-1">
                  <Zap className="w-4 h-4" />
                  <span>{scooter.estimatedRange}km range</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-end gap-1">
              <span className={`font-bold text-2xl ${isFirstRideFree ? "text-green-500" : ""}`}>
                {isFirstRideFree ? "FREE" : `$${scooter.pricePerMinute.toFixed(2)}`}
              </span>
              <span className="text-xs text-muted-foreground">
                {isFirstRideFree ? "first ride" : "/min"}
              </span>
            </div>
          </div>

          {hasPromotion && (
            <div className="mt-3 p-2.5 rounded-md bg-green-500/10 border border-green-500/20">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-green-500" />
                <span className="text-sm font-medium text-green-600 dark:text-green-400">
                  {scooter.currentPromotion?.title}
                </span>
                {scooter.currentPromotion?.expiresAt && (
                  <div className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    <span>
                      Expires {new Date(scooter.currentPromotion.expiresAt).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>
              {scooter.currentPromotion?.description && (
                <p className="text-xs text-muted-foreground mt-1">
                  {scooter.currentPromotion.description}
                </p>
              )}
            </div>
          )}
        </div>

        <div className="mt-3 flex items-center gap-2">
          <Button asChild variant="outline" className="flex-1" size="sm" data-testid={`button-directions-${scooter.id}`}>
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${scooter.latitude},${scooter.longitude}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Get directions to ${scooter.companyName} scooter`}
            >
              <Navigation className="w-4 h-4" />
              Directions
            </a>
          </Button>
          {scooter.appDownloadUrl ? (
            <Button asChild className="flex-1" size="sm" data-testid={`button-app-${scooter.id}`}>
              <a
                href={scooter.appDownloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Visit ${scooter.companyName} website`}
              >
                <ExternalLink className="w-4 h-4" />
                Visit company
              </a>
            </Button>
          ) : (
            <Button className="flex-1" size="sm" disabled>
              Website unavailable
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
