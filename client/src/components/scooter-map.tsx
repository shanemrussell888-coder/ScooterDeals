import { useEffect, useRef } from "react";
import L from "leaflet";
import type { Scooter } from "@shared/schema";
import { MapPin } from "lucide-react";
import type { LocationSource } from "./location-header";
import {
  formatDistanceValue,
  getDistanceUnitLabel,
  type DistanceUnit,
} from "@/lib/distance";

interface ScooterMapProps {
  scooters: Scooter[];
  userLocation: { latitude: number; longitude: number } | null;
  maxDistance: number;
  distanceUnit: DistanceUnit;
  locationName: string | null;
  locationSource: LocationSource;
  selectedScooter: Scooter | null;
  onScooterSelect: (scooter: Scooter) => void;
  onLocationSelect: (location: { latitude: number; longitude: number }) => void;
  isLoading?: boolean;
}

function getMarkerColor(scooter: Scooter): string {
  if (scooter.currentPromotion?.isFirstRideFree || scooter.unlockFee === 0) {
    return "#22c55e";
  }
  if (scooter.pricePerMinute <= 0.15) {
    return "#3b82f6";
  }
  return "#6b7280";
}

function formatPrice(scooter: Scooter): string {
  if (scooter.currentPromotion?.isFirstRideFree) {
    return "FREE";
  }
  if (scooter.unlockFee === 0) {
    return "NO UNLOCK";
  }
  return `$${scooter.pricePerMinute.toFixed(2)}`;
}

function createCustomMarker(scooter: Scooter, isSelected: boolean): L.DivIcon {
  const color = getMarkerColor(scooter);
  const price = formatPrice(scooter);
  const transform = isSelected ? "transform: scale(1.1);" : "";
  const ringStyle = isSelected ? "box-shadow: 0 0 0 2px white;" : "";
  
  return L.divIcon({
    className: "custom-marker",
    html: `
      <div style="display: flex; flex-direction: column; align-items: center; ${transform} transform-origin: bottom center;">
        <div style="position: relative;">
          <div style="padding: 4px 8px; border-radius: 9999px; font-weight: 700; font-size: 12px; color: white; background-color: ${color}; ${ringStyle}">
            ${price}
          </div>
          ${scooter.isEmerging ? '<div style="position: absolute; top: -4px; right: -4px; width: 8px; height: 8px; background-color: #facc15; border-radius: 9999px; border: 1px solid white;"></div>' : ''}
        </div>
        <div style="width: 0; height: 0; border-left: 4px solid transparent; border-right: 4px solid transparent; border-top: 6px solid ${color}; margin-top: -1px;"></div>
      </div>
    `,
    iconSize: [60, 40],
    iconAnchor: [30, 40],
  });
}

export function ScooterMap({
  scooters,
  userLocation,
  maxDistance,
  distanceUnit,
  locationName,
  locationSource,
  selectedScooter,
  onScooterSelect,
  onLocationSelect,
  isLoading,
}: ScooterMapProps) {
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const userMarkerRef = useRef<L.Marker | null>(null);
  const searchRadiusRef = useRef<L.Circle | null>(null);
  const onLocationSelectRef = useRef(onLocationSelect);

  useEffect(() => {
    onLocationSelectRef.current = onLocationSelect;
  }, [onLocationSelect]);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const defaultCenter: [number, number] = userLocation
      ? [userLocation.latitude, userLocation.longitude]
      : [37.7749, -122.4194];

    mapRef.current = L.map(mapContainerRef.current, {
      center: defaultCenter,
      zoom: 15,
      zoomControl: false,
    });

    L.control.zoom({ position: "bottomright" }).addTo(mapRef.current);
    const scaleControl = L.control.scale({
      position: "bottomleft",
      metric: true,
      imperial: false,
      maxWidth: 120,
    }).addTo(mapRef.current);
    scaleControl
      .getContainer()
      ?.setAttribute("aria-label", "Map scale in metric units");

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 20,
    }).addTo(mapRef.current);

    mapRef.current.on("click", (event: L.LeafletMouseEvent) => {
      onLocationSelectRef.current({
        latitude: event.latlng.lat,
        longitude: event.latlng.lng,
      });
    });

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current || !userLocation) return;

    mapRef.current.setView([userLocation.latitude, userLocation.longitude], 15);
    userMarkerRef.current?.remove();

    const isLiveLocation = locationSource === "device";
    const markerColor =
      locationSource === "selected"
        ? "#7c3aed"
        : locationSource === "fallback"
          ? "#64748b"
          : "#3b82f6";
    const userIcon = L.divIcon({
      className: "user-location-marker",
      html: isLiveLocation
        ? `
          <div class="relative">
            <div style="width: 16px; height: 16px; background: ${markerColor}; border-radius: 9999px; border: 2px solid white; box-shadow: 0 2px 8px #0005;"></div>
            <div style="position: absolute; inset: 0; width: 16px; height: 16px; background: ${markerColor}; border-radius: 9999px; opacity: .3; animation: ping 1.5s cubic-bezier(0, 0, .2, 1) infinite;"></div>
          </div>
        `
        : `
          <div style="width: 22px; height: 22px; display: grid; place-items: center; color: white; background: ${markerColor}; border: 2px solid white; border-radius: 9999px; box-shadow: 0 2px 8px #0005; font-size: 11px; font-weight: 700;">
            ${locationSource === "selected" ? "S" : "D"}
          </div>
        `,
      iconSize: isLiveLocation ? [16, 16] : [22, 22],
      iconAnchor: isLiveLocation ? [8, 8] : [11, 11],
    });

    userMarkerRef.current = L.marker(
      [userLocation.latitude, userLocation.longitude],
      {
        icon: userIcon,
        title:
          locationSource === "device"
            ? "Your live device location"
            : locationSource === "selected"
              ? `Manually selected location: ${locationName || "Selected place"}`
              : "San Francisco demo location",
        keyboard: true,
      }
    ).addTo(mapRef.current);
  }, [userLocation, locationName, locationSource]);

  useEffect(() => {
    if (!mapRef.current || !userLocation) return;

    const center: L.LatLngExpression = [userLocation.latitude, userLocation.longitude];
    if (!searchRadiusRef.current) {
      searchRadiusRef.current = L.circle(center, {
        radius: maxDistance,
        color: "#7c3aed",
        weight: 2,
        opacity: 0.85,
        dashArray: "6 7",
        fillColor: "#8b5cf6",
        fillOpacity: 0.08,
        interactive: false,
      }).addTo(mapRef.current);
    } else {
      searchRadiusRef.current.setLatLng(center);
      searchRadiusRef.current.setRadius(maxDistance);
    }

    mapRef.current.fitBounds(searchRadiusRef.current.getBounds(), {
      padding: [48, 48],
      maxZoom: 15,
    });
  }, [userLocation, maxDistance]);

  useEffect(() => {
    if (!mapRef.current) return;

    markersRef.current.forEach((marker) => {
      marker.remove();
    });
    markersRef.current.clear();

    scooters.forEach((scooter) => {
      const marker = L.marker([scooter.latitude, scooter.longitude], {
        icon: createCustomMarker(scooter, false),
        title: `${scooter.companyName}: ${formatPrice(scooter)} per minute`,
        alt: `${scooter.companyName} scooter, ${formatPrice(scooter)} per minute`,
        keyboard: true,
      });

      marker.on("click", () => {
        onScooterSelect(scooter);
      });

      marker.addTo(mapRef.current!);
      markersRef.current.set(scooter.id, marker);
    });
  }, [scooters, onScooterSelect]);

  useEffect(() => {
    if (!mapRef.current || !selectedScooter) return;

    const marker = markersRef.current.get(selectedScooter.id);
    if (marker) {
      marker.setIcon(createCustomMarker(selectedScooter, true));
      mapRef.current.panTo([selectedScooter.latitude, selectedScooter.longitude]);
    }

    markersRef.current.forEach((m, id) => {
      if (id !== selectedScooter.id) {
        const scooter = scooters.find((s) => s.id === id);
        if (scooter) {
          m.setIcon(createCustomMarker(scooter, false));
        }
      }
    });
  }, [selectedScooter, scooters]);

  return (
    <div className="relative w-full h-full">
      <div
        ref={mapContainerRef}
        className="w-full h-full"
        role="region"
        aria-label="Scooter map"
        data-testid="map-container"
      />
      <p className="pointer-events-none absolute left-1/2 top-3 z-[1000] -translate-x-1/2 rounded-full border bg-background/95 px-3 py-1.5 text-center text-xs text-muted-foreground shadow-sm">
        Tap the map to choose a new search location
      </p>
      {userLocation && (
        <div
          className="pointer-events-none absolute left-3 top-14 z-[1000] max-w-[12rem] rounded-lg border bg-background/95 px-3 py-2 shadow-sm"
          aria-label={`Search radius: ${formatDistanceValue(maxDistance, distanceUnit)} ${getDistanceUnitLabel(distanceUnit)}. Straight-line limit; scooter availability varies.`}
          data-testid="search-radius-legend"
        >
          <div className="flex items-center gap-2 whitespace-nowrap text-xs font-medium">
            <span
              aria-hidden="true"
              className="h-0 w-5 shrink-0 border-t-2 border-dashed border-violet-600"
            />
            Search radius: {formatDistanceValue(maxDistance, distanceUnit)} {distanceUnit}
          </div>
          <p className="mt-1 text-[10px] leading-tight text-muted-foreground">
            Straight-line limit; scooter availability varies.
          </p>
        </div>
      )}
      {isLoading && (
        <div className="absolute inset-0 bg-background/50 flex items-center justify-center z-10">
          <div className="flex flex-col items-center gap-2">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-muted-foreground">Finding scooters...</span>
          </div>
        </div>
      )}
      {!userLocation && !isLoading && (
        <div className="absolute inset-0 bg-background/80 flex items-center justify-center z-10">
          <div className="flex flex-col items-center gap-3 text-center p-6">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <MapPin className="w-6 h-6 text-primary" />
            </div>
            <h3 className="font-semibold text-lg">Enable Location</h3>
            <p className="text-sm text-muted-foreground max-w-xs">
              Allow location access to find scooter deals near you
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
