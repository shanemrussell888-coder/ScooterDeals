import { useState, useEffect, useCallback, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { ScooterMap } from "@/components/scooter-map";
import { DealCard } from "@/components/deal-card";
import { FilterSheet } from "@/components/filter-sheet";
import { CompanyProfile } from "@/components/company-profile";
import { ScooterDetail } from "@/components/scooter-detail";
import { PromoBanner } from "@/components/promo-banner";
import { ViewToggle } from "@/components/view-toggle";
import { LocationHeader, type LocationSource } from "@/components/location-header";
import type { SelectedLocation } from "@/components/location-picker";
import type { DistanceUnit } from "@/lib/distance";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import {
  DealListSkeleton,
  PromoBannerSkeleton,
} from "@/components/loading-skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import type {
  Scooter,
  FilterOptions,
  ScootersResponse,
  CompaniesResponse,
  CompanyWithPromotions,
} from "@shared/schema";

const SAVED_LOCATION_STORAGE_KEY = "scooter-location";

function parseSavedLocation(savedLocation: string): SelectedLocation | null {
  try {
    const location: unknown = JSON.parse(savedLocation);
    if (
      typeof location !== "object" ||
      location === null ||
      !("name" in location) ||
      !("latitude" in location) ||
      !("longitude" in location) ||
      typeof location.name !== "string" ||
      !location.name.trim() ||
      typeof location.latitude !== "number" ||
      typeof location.longitude !== "number" ||
      !Number.isFinite(location.latitude) ||
      !Number.isFinite(location.longitude) ||
      location.latitude < -90 ||
      location.latitude > 90 ||
      location.longitude < -180 ||
      location.longitude > 180
    ) {
      return null;
    }

    return {
      name: location.name,
      latitude: location.latitude,
      longitude: location.longitude,
    };
  } catch (error) {
    console.warn("Could not restore the saved location:", error);
    return null;
  }
}

function readSavedLocation(): SelectedLocation | null {
  try {
    const savedLocation = localStorage.getItem(SAVED_LOCATION_STORAGE_KEY);
    if (savedLocation === null) return null;

    const location = parseSavedLocation(savedLocation);
    if (!location) localStorage.removeItem(SAVED_LOCATION_STORAGE_KEY);
    return location;
  } catch (error) {
    console.warn("Could not restore the saved location:", error);
    return null;
  }
}

export default function Home() {
  const [view, setView] = useState<"map" | "list">("map");
  const [distanceUnit, setDistanceUnit] = useState<DistanceUnit>("km");
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [locationName, setLocationName] = useState<string | null>(null);
  const [locationSource, setLocationSource] = useState<LocationSource>("fallback");
  const [locationLoading, setLocationLoading] = useState(true);
  const locationRequestId = useRef(0);
  const [selectedScooter, setSelectedScooter] = useState<Scooter | null>(null);
  const [showScooterDetail, setShowScooterDetail] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<CompanyWithPromotions | null>(null);
  const [showCompanyProfile, setShowCompanyProfile] = useState(false);
  const [filters, setFilters] = useState<FilterOptions>({
    priceRange: "all",
    companies: [],
    maxDistance: 2000,
    showEmergingOnly: false,
  });

  const requestLocation = useCallback(() => {
    try {
      localStorage.removeItem(SAVED_LOCATION_STORAGE_KEY);
    } catch (error) {
      console.warn("Could not clear the saved location:", error);
    }

    const requestId = ++locationRequestId.current;
    setSelectedScooter(null);
    setLocationLoading(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          if (requestId !== locationRequestId.current) return;
          const { latitude, longitude } = position.coords;
          setUserLocation({ latitude, longitude });
          setLocationSource("device");
          
          try {
            const response = await fetch(
              `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
            );
            const data = await response.json();
            const address = data.address;
            const name =
              address.neighbourhood ||
              address.suburb ||
              address.city ||
              address.town ||
              "Your Location";
            if (requestId === locationRequestId.current) setLocationName(name);
          } catch {
            if (requestId === locationRequestId.current) {
              setLocationName("Your Location");
            }
          }
          if (requestId === locationRequestId.current) setLocationLoading(false);
        },
        (error) => {
          if (requestId !== locationRequestId.current) return;
          console.log("Geolocation error, using default location:", error.message);
          setUserLocation({ latitude: 37.7749, longitude: -122.4194 });
          setLocationName("San Francisco (Default)");
          setLocationSource("fallback");
          setLocationLoading(false);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    } else {
      setUserLocation({ latitude: 37.7749, longitude: -122.4194 });
      setLocationName("San Francisco (Default)");
      setLocationSource("fallback");
      setLocationLoading(false);
    }
  }, []);

  const handleLocationSelect = useCallback((location: SelectedLocation) => {
    locationRequestId.current += 1;
    setUserLocation({
      latitude: location.latitude,
      longitude: location.longitude,
    });
    setLocationName(location.name);
    setLocationSource("selected");
    setLocationLoading(false);
    setSelectedScooter(null);
    try {
      localStorage.setItem(SAVED_LOCATION_STORAGE_KEY, JSON.stringify(location));
    } catch (error) {
      console.warn("Could not save the selected location:", error);
    }
  }, []);

  const handleMapLocationSelect = useCallback(
    async (location: { latitude: number; longitude: number }) => {
      const coordinateName = `Map point (${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)})`;
      handleLocationSelect({ ...location, name: coordinateName });
      const requestId = locationRequestId.current;

      try {
        const params = new URLSearchParams({
          latitude: String(location.latitude),
          longitude: String(location.longitude),
        });
        const response = await fetch(`/api/locations/reverse?${params}`);
        if (!response.ok) return;

        const data = (await response.json()) as { name?: unknown };
        if (
          requestId === locationRequestId.current &&
          typeof data.name === "string" &&
          data.name.trim()
        ) {
          setLocationName(data.name);
        }
      } catch {
        // Keep the coordinate label when reverse lookup is unavailable.
      }
    },
    [handleLocationSelect],
  );

  useEffect(() => {
    const savedLocation = readSavedLocation();
    if (savedLocation) {
      setUserLocation({
        latitude: savedLocation.latitude,
        longitude: savedLocation.longitude,
      });
      setLocationName(savedLocation.name);
      setLocationSource("selected");
      setLocationLoading(false);
      return;
    }

    requestLocation();
  }, [requestLocation]);

  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key !== SAVED_LOCATION_STORAGE_KEY) return;

      if (event.newValue === null) {
        requestLocation();
        return;
      }

      const savedLocation = parseSavedLocation(event.newValue);
      if (!savedLocation) {
        try {
          localStorage.removeItem(SAVED_LOCATION_STORAGE_KEY);
        } catch (error) {
          console.warn("Could not clear the invalid saved location:", error);
        }
        requestLocation();
        return;
      }

      locationRequestId.current += 1;
      setUserLocation({
        latitude: savedLocation.latitude,
        longitude: savedLocation.longitude,
      });
      setLocationName(savedLocation.name);
      setLocationSource("selected");
      setLocationLoading(false);
      setSelectedScooter(null);
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [requestLocation]);

  const scootersQueryKey = userLocation
    ? `/api/scooters?latitude=${userLocation.latitude}&longitude=${userLocation.longitude}&priceRange=${filters.priceRange}&maxDistance=${filters.maxDistance}&showEmergingOnly=${filters.showEmergingOnly}${filters.companies.length > 0 ? `&companies=${filters.companies.join(",")}` : ""}`
    : "/api/scooters";

  const scootersQuery = useQuery<ScootersResponse>({
    queryKey: [scootersQueryKey],
    enabled: !!userLocation,
  });

  const companiesQuery = useQuery<CompaniesResponse>({
    queryKey: ["/api/companies"],
  });

  const handleScooterSelect = useCallback((scooter: Scooter) => {
    setSelectedScooter(scooter);
    setShowScooterDetail(true);
  }, []);

  const handleCompanyClick = useCallback(async () => {
    if (!selectedScooter) return;

    let company = companiesQuery.data?.companies.find(
      (c) => c.id === selectedScooter.companyId
    );
    if (!company) {
      const refreshed = await companiesQuery.refetch();
      company = refreshed.data?.companies.find(
        (c) => c.id === selectedScooter.companyId
      );
    }

    if (company) {
      setSelectedCompany(company);
      setShowCompanyProfile(true);
    }
  }, [companiesQuery, selectedScooter]);

  const activeFilterCount =
    (filters.priceRange !== "all" ? 1 : 0) +
    (filters.companies.length > 0 ? 1 : 0) +
    (filters.maxDistance !== 2000 ? 1 : 0) +
    (filters.showEmergingOnly ? 1 : 0);

  const scooters = scootersQuery.data?.scooters || [];
  const companies = companiesQuery.data?.companies || [];

  const sortedScooters = [...scooters].sort((a, b) => {
    const aIsFree = a.currentPromotion?.isFirstRideFree || a.unlockFee === 0;
    const bIsFree = b.currentPromotion?.isFirstRideFree || b.unlockFee === 0;
    if (aIsFree && !bIsFree) return -1;
    if (!aIsFree && bIsFree) return 1;
    return (a.distance || 0) - (b.distance || 0);
  });

  return (
    <div className="flex flex-col h-screen bg-background">
      <LocationHeader
        locationName={locationName}
        locationSource={locationSource}
        isLoading={locationLoading}
        onRefresh={requestLocation}
        onLocationSelect={handleLocationSelect}
      />

      <div className="flex items-center justify-between gap-2 px-3 py-2 border-b bg-background">
        <ViewToggle view={view} onViewChange={setView} />
        <FilterSheet
          filters={filters}
          onFiltersChange={setFilters}
          distanceUnit={distanceUnit}
          onDistanceUnitChange={setDistanceUnit}
          companies={companies}
          activeFilterCount={activeFilterCount}
          companiesError={companiesQuery.isError}
          onRetryCompanies={() => void companiesQuery.refetch()}
        />
      </div>

      <div className="flex-1 overflow-hidden">
        {view === "map" ? (
          <div className="relative h-full">
            <ScooterMap
              scooters={sortedScooters}
              userLocation={userLocation}
              maxDistance={filters.maxDistance}
              distanceUnit={distanceUnit}
              locationName={locationName}
              locationSource={locationSource}
              selectedScooter={selectedScooter}
              onScooterSelect={handleScooterSelect}
              onLocationSelect={handleMapLocationSelect}
              isLoading={locationLoading || scootersQuery.isFetching}
            />

            {scootersQuery.isError && (
              <div className="absolute inset-0 z-20 bg-background/90">
                <EmptyState
                  type="error"
                  onAction={() => void scootersQuery.refetch()}
                />
              </div>
            )}

            {!locationLoading &&
              !scootersQuery.isFetching &&
              !scootersQuery.isError &&
              sortedScooters.length === 0 && (
                <div className="absolute left-4 right-4 top-4 z-20" role="status">
                  <div className="flex items-center justify-between gap-3 rounded-lg border bg-background/95 p-4 shadow-sm">
                    <p className="text-sm font-medium">
                      No scooters match these filters.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setFilters({
                          priceRange: "all",
                          companies: [],
                          maxDistance: 2000,
                          showEmergingOnly: false,
                        })
                      }
                    >
                      Reset filters
                    </Button>
                  </div>
                </div>
              )}
            
            {sortedScooters.some(
              (s) => s.currentPromotion?.isFirstRideFree || s.unlockFee === 0
            ) && (
              <div className="absolute bottom-4 left-4 right-4 z-10">
                <PromoBanner
                  deals={sortedScooters}
                  onDealClick={handleScooterSelect}
                />
              </div>
            )}
          </div>
        ) : (
          <ScrollArea className="h-full">
            <div className="p-4 space-y-4">
              {locationLoading || scootersQuery.isLoading ? (
                <>
                  <PromoBannerSkeleton />
                  <DealListSkeleton count={4} />
                </>
              ) : scootersQuery.isError ? (
                <EmptyState
                  type="error"
                  onAction={() => void scootersQuery.refetch()}
                />
              ) : sortedScooters.length === 0 ? (
                <EmptyState
                  type="no-results"
                  onAction={() =>
                    setFilters({
                      priceRange: "all",
                      companies: [],
                      maxDistance: 2000,
                      showEmergingOnly: false,
                    })
                  }
                />
              ) : (
                <>
                  {sortedScooters.some(
                    (s) => s.currentPromotion?.isFirstRideFree || s.unlockFee === 0
                  ) && (
                    <PromoBanner
                      deals={sortedScooters}
                      onDealClick={handleScooterSelect}
                    />
                  )}
                  
                  <div className="space-y-3">
                    <h2 className="text-lg font-semibold">
                      {sortedScooters.length} scooters nearby
                    </h2>
                    {sortedScooters.map((scooter) => (
                      <DealCard
                        key={scooter.id}
                        scooter={scooter}
                        isSelected={selectedScooter?.id === scooter.id}
                        onClick={() => handleScooterSelect(scooter)}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          </ScrollArea>
        )}
      </div>

      <ScooterDetail
        scooter={selectedScooter}
        open={showScooterDetail}
        onOpenChange={setShowScooterDetail}
        onCompanyClick={handleCompanyClick}
        companyLoadError={companiesQuery.isError}
      />

      <CompanyProfile
        company={selectedCompany}
        open={showCompanyProfile}
        onOpenChange={setShowCompanyProfile}
      />
    </div>
  );
}
