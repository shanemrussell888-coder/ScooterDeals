import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Battery,
  MapPin,
  Zap,
  Clock,
  Sparkles,
  ExternalLink,
  Navigation,
  DollarSign,
  Info,
} from "lucide-react";
import type { Scooter } from "@shared/schema";

interface ScooterDetailProps {
  scooter: Scooter | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCompanyClick?: () => void | Promise<void>;
  companyLoadError?: boolean;
}

function formatDistance(meters: number | undefined): string {
  if (!meters) return "Nearby";
  if (meters < 1000) {
    return `${Math.round(meters)}m`;
  }
  return `${(meters / 1000).toFixed(1)}km`;
}

function getBatteryColor(level: number): string {
  if (level > 60) return "text-green-500";
  if (level > 30) return "text-yellow-500";
  return "text-red-500";
}

function getBatteryBg(level: number): string {
  if (level > 60) return "bg-green-500";
  if (level > 30) return "bg-yellow-500";
  return "bg-red-500";
}

export function ScooterDetail({
  scooter,
  open,
  onOpenChange,
  onCompanyClick,
  companyLoadError = false,
}: ScooterDetailProps) {
  if (!scooter) return null;

  const isFirstRideFree = scooter.currentPromotion?.isFirstRideFree === true;
  const hasPromotion = !!scooter.currentPromotion;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-auto max-h-[70vh] rounded-t-xl">
        <SheetHeader className="text-left">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                style={{ backgroundColor: scooter.companyLogoColor }}
                onClick={onCompanyClick}
                aria-label={`View ${scooter.companyName} company profile`}
                data-testid={`button-company-${scooter.companyId}`}
              >
                {scooter.companyName.charAt(0)}
              </button>
              <div>
                <SheetTitle className="flex items-center gap-2">
                  {scooter.companyName}
                  {scooter.isEmerging && (
                    <Badge variant="secondary" className="text-xs">
                      <Sparkles className="w-3 h-3 mr-1" />
                      New
                    </Badge>
                  )}
                </SheetTitle>
                <SheetDescription className="flex items-center gap-1.5">
                  <MapPin className="w-3 h-3" />
                  {formatDistance(scooter.distance)} away
                </SheetDescription>
              </div>
            </div>
            <div className="text-right">
              <div className={`font-bold text-3xl ${isFirstRideFree ? "text-green-500" : ""}`}>
                {isFirstRideFree ? "FREE" : `$${scooter.pricePerMinute.toFixed(2)}`}
              </div>
              <div className="text-xs text-muted-foreground">
                {isFirstRideFree ? "first ride" : "/min"}
              </div>
            </div>
          </div>
        </SheetHeader>

        <div className="mt-6 space-y-4">
          {companyLoadError && (
            <div
              className="flex items-center justify-between gap-3 rounded-md border border-destructive/30 p-3 text-sm"
              role="alert"
            >
              <span>Company details could not be loaded.</span>
              <Button variant="outline" size="sm" onClick={onCompanyClick}>
                Try again
              </Button>
            </div>
          )}

          <div className="grid grid-cols-3 gap-3">
            <Card className="p-3 text-center">
              <Battery className={`w-5 h-5 mx-auto ${getBatteryColor(scooter.batteryLevel)}`} />
              <div className="mt-1">
                <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full ${getBatteryBg(scooter.batteryLevel)} transition-all`}
                    style={{ width: `${scooter.batteryLevel}%` }}
                  />
                </div>
                <span className="text-xs text-muted-foreground mt-1 block">
                  {scooter.batteryLevel}% charge
                </span>
              </div>
            </Card>
            <Card className="p-3 text-center">
              <Zap className="w-5 h-5 mx-auto text-primary" />
              <div className="font-semibold mt-1">{scooter.estimatedRange}km</div>
              <span className="text-xs text-muted-foreground">Est. range</span>
            </Card>
            <Card className="p-3 text-center">
              <DollarSign className="w-5 h-5 mx-auto text-muted-foreground" />
              <div className="font-semibold mt-1">${scooter.unlockFee.toFixed(2)}</div>
              <span className="text-xs text-muted-foreground">Unlock fee</span>
            </Card>
          </div>

          {hasPromotion && (
            <Card className="p-3 bg-green-500/10 border-green-500/20">
              <div className="flex items-start gap-2">
                <Zap className="w-5 h-5 text-green-500 shrink-0" />
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-green-600 dark:text-green-400">
                      {scooter.currentPromotion?.title}
                    </span>
                    {scooter.currentPromotion?.isFirstRideFree && (
                      <Badge className="bg-green-500 text-white text-xs">
                        First Ride Free
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {scooter.currentPromotion?.description}
                  </p>
                  {scooter.currentPromotion?.expiresAt && (
                    <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      <span>
                        Expires {new Date(scooter.currentPromotion.expiresAt).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          )}

          <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 rounded-md p-2">
            <Info className="w-4 h-4 shrink-0" />
            <span>
              Company websites may provide more information about rentals and apps.
            </span>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <Button asChild variant="outline" className="flex-1" data-testid="button-directions">
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${scooter.latitude},${scooter.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Get directions to ${scooter.companyName} scooter`}
              >
                <Navigation className="w-4 h-4 mr-2" />
                Directions
              </a>
            </Button>
            {scooter.appDownloadUrl ? (
              <Button asChild className="flex-1" data-testid="button-rent-now">
                <a
                  href={scooter.appDownloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Visit ${scooter.companyName} website`}
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Visit company
                </a>
              </Button>
            ) : (
              <Button className="flex-1" disabled>
                Website unavailable
              </Button>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
