import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Star, ExternalLink, Zap, Sparkles, Users, Clock } from "lucide-react";
import type { CompanyWithPromotions } from "@shared/schema";

interface CompanyProfileProps {
  company: CompanyWithPromotions | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function formatRides(count: number): string {
  if (count >= 1000000) {
    return `${(count / 1000000).toFixed(1)}M`;
  }
  if (count >= 1000) {
    return `${(count / 1000).toFixed(0)}K`;
  }
  return count.toString();
}

export function CompanyProfile({ company, open, onOpenChange }: CompanyProfileProps) {
  if (!company) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-xl"
              style={{ backgroundColor: company.logoColor }}
            >
              {company.name.charAt(0)}
            </div>
            <div>
              <DialogTitle className="flex items-center gap-2">
                {company.name}
                {company.isEmerging && (
                  <Badge variant="secondary" className="text-xs">
                    <Sparkles className="w-3 h-3 mr-1" />
                    New
                  </Badge>
                )}
              </DialogTitle>
              <DialogDescription className="flex items-center gap-2 mt-0.5">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                  <span className="font-medium">{company.rating.toFixed(1)}</span>
                </div>
                <span className="text-muted-foreground/50">|</span>
                <div className="flex items-center gap-1">
                  <Users className="w-4 h-4" />
                  <span>{formatRides(company.totalRides)} rides</span>
                </div>
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="mt-4 space-y-4">
          <div>
            <h4 className="text-sm font-medium mb-2">Current Promotions</h4>
            {company.promotions.length > 0 ? (
              <div className="space-y-2">
                {company.promotions.map((promo) => (
                  <Card
                    key={promo.id}
                    className="p-3 bg-green-500/5 border-green-500/20"
                  >
                    <div className="flex items-start gap-2">
                      <Zap className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium text-sm text-green-600 dark:text-green-400">
                            {promo.title}
                          </span>
                          {promo.isFirstRideFree && (
                            <Badge className="bg-green-500 text-white text-xs">
                              First Ride Free
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {promo.description}
                        </p>
                        {promo.expiresAt && (
                          <div className="flex items-center gap-1 mt-1.5 text-xs text-muted-foreground">
                            <Clock className="w-3 h-3" />
                            <span>Expires {new Date(promo.expiresAt).toLocaleDateString()}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No active promotions at this time
              </p>
            )}
          </div>

          {company.isEmerging && (
            <Card className="p-3 bg-yellow-500/5 border-yellow-500/20">
              <div className="flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-yellow-500 mt-0.5" />
                <div>
                  <span className="font-medium text-sm text-yellow-600 dark:text-yellow-400">
                    New to your area
                  </span>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {company.name} is a growing scooter company. They often offer great
                    introductory deals to attract new riders.
                  </p>
                </div>
              </div>
            </Card>
          )}

          {company.appDownloadUrl ? (
            <Button asChild className="w-full" data-testid={`button-download-${company.id}`}>
              <a
                href={company.appDownloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Visit ${company.name} website`}
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Visit {company.name} website
              </a>
            </Button>
          ) : (
            <Button className="w-full" disabled>
              Website unavailable
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
