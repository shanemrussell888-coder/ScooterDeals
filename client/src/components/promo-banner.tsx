import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Zap, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import type { Scooter } from "@shared/schema";

interface PromoBannerProps {
  deals: Scooter[];
  onDealClick: (scooter: Scooter) => void;
}

export function PromoBanner({ deals, onDealClick }: PromoBannerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const freeDeals = deals.filter(
    (d) => d.currentPromotion?.isFirstRideFree || d.unlockFee === 0
  );

  useEffect(() => {
    if (freeDeals.length <= 1 || isPaused) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % freeDeals.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [freeDeals.length, isPaused]);

  useEffect(() => {
    if (currentIndex >= freeDeals.length) {
      setCurrentIndex(0);
    }
  }, [currentIndex, freeDeals.length]);

  if (freeDeals.length === 0) return null;

  const goToPrev = () => {
    setCurrentIndex((prev) => (prev - 1 + freeDeals.length) % freeDeals.length);
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % freeDeals.length);
  };

  return (
    <div
      className="relative"
      role="region"
      aria-roledescription="carousel"
      aria-label="Free ride deals"
      aria-live="off"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setIsPaused(false);
        }
      }}
      data-testid="promo-banner"
    >
      <div
        className="overflow-hidden rounded-xl"
      >
        <div
          className="flex transition-transform duration-300 ease-out"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {freeDeals.map((deal, index) => (
            <div
              role="button"
              tabIndex={index === currentIndex ? 0 : -1}
              key={deal.id}
              className="flex-shrink-0 w-full rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={`View ${deal.companyName} free ride deal details`}
              aria-hidden={index !== currentIndex}
              onClick={() => onDealClick(deal)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onDealClick(deal);
                }
              }}
              data-testid={`promo-card-${deal.id}`}
            >
              <Card
                className="p-4 overflow-visible"
                style={{
                  background: `linear-gradient(135deg, ${deal.companyLogoColor}20 0%, ${deal.companyLogoColor}05 100%)`,
                  borderColor: `${deal.companyLogoColor}30`,
                }}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold shrink-0"
                    style={{ backgroundColor: deal.companyLogoColor }}
                    aria-hidden="true"
                  >
                    {deal.companyName.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold">{deal.companyName}</span>
                      {deal.isEmerging && (
                        <Badge variant="secondary" className="text-xs py-0">
                          <Sparkles className="w-3 h-3 mr-1" />
                          New
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground mt-0.5">
                      <Zap className="w-4 h-4 text-green-500" />
                      <span className="font-medium text-green-600 dark:text-green-400">
                        {deal.currentPromotion?.title || "Free ride available"}
                      </span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-bold text-2xl text-green-500">
                      {deal.currentPromotion?.isFirstRideFree ? "FREE" : "$0"}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {deal.currentPromotion?.isFirstRideFree ? "First ride" : "Unlock fee"}
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          ))}
        </div>
      </div>

      {freeDeals.length > 1 && (
        <>
          <Button
            variant="ghost"
            size="icon"
            onClick={goToPrev}
            aria-label="Previous free ride deal"
            className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-background/80 backdrop-blur-sm shadow-md"
            data-testid="button-promo-prev"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={goToNext}
            aria-label="Next free ride deal"
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-background/80 backdrop-blur-sm shadow-md"
            data-testid="button-promo-next"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
            {freeDeals.map((_, idx) => (
              <Button
                key={idx}
                variant="ghost"
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Show free ride deal ${idx + 1}`}
                aria-current={idx === currentIndex}
                className={`w-1.5 h-1.5 p-0 min-h-0 rounded-full transition-all ${
                  idx === currentIndex ? "bg-foreground w-4" : "bg-foreground/30"
                }`}
                data-testid={`button-promo-dot-${idx}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
