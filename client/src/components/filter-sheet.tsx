import { useEffect, useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
  SheetClose,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { SlidersHorizontal, X, Sparkles } from "lucide-react";
import type { FilterOptions, ScooterCompany } from "@shared/schema";
import {
  formatDistanceValue,
  getDistanceUnitLabel,
  type DistanceUnit,
} from "@/lib/distance";

interface FilterSheetProps {
  filters: FilterOptions;
  onFiltersChange: (filters: FilterOptions) => void;
  companies: ScooterCompany[];
  activeFilterCount: number;
  distanceUnit: DistanceUnit;
  onDistanceUnitChange: (unit: DistanceUnit) => void;
  companiesError?: boolean;
  onRetryCompanies?: () => void;
}

type PriceRange = FilterOptions["priceRange"];

const priceRanges: { value: PriceRange; label: string }[] = [
  { value: "free", label: "Free" },
  { value: "under1", label: "< $1/min" },
  { value: "under3", label: "< $3/min" },
  { value: "under5", label: "< $5/min" },
  { value: "all", label: "All" },
];

export function FilterSheet({
  filters,
  onFiltersChange,
  companies,
  activeFilterCount,
  distanceUnit,
  onDistanceUnitChange,
  companiesError = false,
  onRetryCompanies,
}: FilterSheetProps) {
  const [localFilters, setLocalFilters] = useState(filters);

  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  const handlePriceChange = (price: PriceRange) => {
    setLocalFilters((prev) => ({ ...prev, priceRange: price }));
  };

  const handleCompanyToggle = (companyId: string) => {
    setLocalFilters((prev) => ({
      ...prev,
      companies:
        prev.companies.length === 0
          ? companies.filter((company) => company.id !== companyId).map((company) => company.id)
          : prev.companies.includes(companyId)
            ? (() => {
                const remaining = prev.companies.filter((id) => id !== companyId);
                return remaining.length === companies.length ? [] : remaining;
              })()
            : (() => {
                const next = [...prev.companies, companyId];
                return next.length === companies.length ? [] : next;
              })(),
    }));
  };

  const handleDistanceChange = (value: number[]) => {
    setLocalFilters((prev) => ({ ...prev, maxDistance: value[0] }));
  };

  const handleEmergingToggle = (checked: boolean) => {
    setLocalFilters((prev) => ({ ...prev, showEmergingOnly: checked }));
  };

  const handleApply = () => {
    onFiltersChange(localFilters);
  };

  const handleReset = () => {
    const defaultFilters: FilterOptions = {
      priceRange: "all",
      companies: [],
      maxDistance: 2000,
      showEmergingOnly: false,
    };
    setLocalFilters(defaultFilters);
    onFiltersChange(defaultFilters);
  };

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="relative"
          aria-label={`Filters${activeFilterCount > 0 ? `, ${activeFilterCount} active` : ""}`}
          data-testid="button-filters"
        >
          <SlidersHorizontal className="w-4 h-4 mr-2" />
          Filters
          {activeFilterCount > 0 && (
            <Badge
              variant="default"
              className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center text-xs"
              aria-hidden="true"
            >
              {activeFilterCount}
            </Badge>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom" className="h-[80vh] rounded-t-xl">
        <SheetHeader className="text-left">
          <SheetTitle>Filter Deals</SheetTitle>
          <SheetDescription>
            Find the perfect scooter for your ride
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-6 overflow-y-auto pb-24">
          <div>
            <Label className="text-sm font-medium mb-3 block">Price Range</Label>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Price per minute">
              {priceRanges.map((range) => (
                <Button
                  key={range.value}
                  variant={localFilters.priceRange === range.value ? "default" : "outline"}
                  size="sm"
                  onClick={() => handlePriceChange(range.value)}
                  aria-pressed={localFilters.priceRange === range.value}
                  data-testid={`filter-price-${range.value}`}
                >
                  {range.label}
                </Button>
              ))}
            </div>
          </div>

          <div>
            <Label className="text-sm font-medium mb-3 block">Distance units</Label>
            <div className="flex gap-2" role="group" aria-label="Distance units">
              {([
                { value: "km", label: "Kilometers" },
                { value: "mi", label: "Miles" },
              ] as const).map((unit) => (
                <Button
                  key={unit.value}
                  type="button"
                  variant={distanceUnit === unit.value ? "default" : "outline"}
                  size="sm"
                  onClick={() => onDistanceUnitChange(unit.value)}
                  aria-pressed={distanceUnit === unit.value}
                  data-testid={`distance-unit-${unit.value}`}
                >
                  {unit.label}
                </Button>
              ))}
            </div>
          </div>

          <div>
            <Label htmlFor="max-distance" className="text-sm font-medium mb-3 block">
              Max Distance: {formatDistanceValue(localFilters.maxDistance, distanceUnit)} {distanceUnit}
            </Label>
            <Slider
              id="max-distance"
              value={[localFilters.maxDistance]}
              onValueChange={handleDistanceChange}
              max={5000}
              min={100}
              step={100}
              className="py-4"
              aria-label="Maximum distance"
              thumbAriaValueText={`${formatDistanceValue(localFilters.maxDistance, distanceUnit)} ${getDistanceUnitLabel(distanceUnit)}`}
              data-testid="slider-distance"
            />
          </div>

          <div>
            <Label className="text-sm font-medium mb-3 block">Companies</Label>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Scooter companies">
              {companies.map((company) => (
                <Button
                  key={company.id}
                  variant={
                    localFilters.companies.length === 0 ||
                    localFilters.companies.includes(company.id)
                      ? "default"
                      : "outline"
                  }
                  size="sm"
                  onClick={() => handleCompanyToggle(company.id)}
                  aria-pressed={
                    localFilters.companies.length === 0 ||
                    localFilters.companies.includes(company.id)
                  }
                  data-testid={`filter-company-${company.id}`}
                >
                  {company.name}
                  {company.isEmerging && (
                    <Sparkles className="w-3 h-3 ml-1" />
                  )}
                </Button>
              ))}
            </div>
            {companiesError && (
              <div className="mt-3 flex items-center justify-between gap-3 text-sm text-destructive" role="alert">
                <span>Company filters could not be loaded.</span>
                {onRetryCompanies && (
                  <Button variant="outline" size="sm" onClick={onRetryCompanies}>
                    Try again
                  </Button>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between py-2">
            <div className="space-y-0.5">
              <Label htmlFor="show-emerging" className="text-sm font-medium">Show Emerging Only</Label>
              <p className="text-xs text-muted-foreground">
                Discover new scooter companies in your area
              </p>
            </div>
            <Switch
              id="show-emerging"
              checked={localFilters.showEmergingOnly}
              onCheckedChange={handleEmergingToggle}
              data-testid="switch-emerging"
            />
          </div>
        </div>

        <SheetFooter className="absolute bottom-0 left-0 right-0 p-4 bg-background border-t flex gap-2">
          <Button
            variant="outline"
            className="flex-1"
            onClick={handleReset}
            data-testid="button-reset-filters"
          >
            <X className="w-4 h-4 mr-2" />
            Reset
          </Button>
          <SheetClose asChild>
            <Button
              className="flex-1"
              onClick={handleApply}
              data-testid="button-apply-filters"
            >
              Apply Filters
            </Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
