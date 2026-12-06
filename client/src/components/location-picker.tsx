import { useState, type FormEvent } from "react";
import { Loader2, MapPin, Search, Star, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

export interface SelectedLocation {
  name: string;
  latitude: number;
  longitude: number;
}

interface LocationPickerProps {
  onLocationSelect: (location: SelectedLocation) => void;
}

interface SearchLocation extends SelectedLocation {
  displayName: string;
}

const FAVORITE_LOCATIONS_STORAGE_KEY = "scooter-favorite-locations";

const popularLocations: SelectedLocation[] = [
  { name: "Seattle, WA", latitude: 47.6062, longitude: -122.3321 },
  { name: "Los Angeles, CA", latitude: 34.0522, longitude: -118.2437 },
  { name: "New York, NY", latitude: 40.7128, longitude: -74.006 },
  { name: "Chicago, IL", latitude: 41.8781, longitude: -87.6298 },
  { name: "Toronto, Canada", latitude: 43.6532, longitude: -79.3832 },
  { name: "London, UK", latitude: 51.5072, longitude: -0.1276 },
  { name: "Paris, France", latitude: 48.8566, longitude: 2.3522 },
  { name: "Tokyo, Japan", latitude: 35.6762, longitude: 139.6503 },
];

function isSelectedLocation(value: unknown): value is SelectedLocation {
  if (typeof value !== "object" || value === null) return false;
  if (!("name" in value) || !("latitude" in value) || !("longitude" in value)) {
    return false;
  }

  return (
    typeof value.name === "string" &&
    value.name.trim().length > 0 &&
    typeof value.latitude === "number" &&
    Number.isFinite(value.latitude) &&
    value.latitude >= -90 &&
    value.latitude <= 90 &&
    typeof value.longitude === "number" &&
    Number.isFinite(value.longitude) &&
    value.longitude >= -180 &&
    value.longitude <= 180
  );
}

function readFavoriteLocations(): SelectedLocation[] {
  try {
    const storedLocations = localStorage.getItem(FAVORITE_LOCATIONS_STORAGE_KEY);
    if (!storedLocations) return [];

    const parsed: unknown = JSON.parse(storedLocations);
    if (!Array.isArray(parsed)) {
      localStorage.removeItem(FAVORITE_LOCATIONS_STORAGE_KEY);
      return [];
    }

    return parsed.filter(isSelectedLocation);
  } catch (error) {
    console.warn("Could not restore favorite locations:", error);
    return [];
  }
}

function getLocationKey(location: SelectedLocation) {
  return `${location.latitude.toFixed(5)},${location.longitude.toFixed(5)}`;
}

export function LocationPicker({ onLocationSelect }: LocationPickerProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchLocation[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [favoriteLocations, setFavoriteLocations] =
    useState<SelectedLocation[]>(readFavoriteLocations);

  const isFavorite = (location: SelectedLocation) =>
    favoriteLocations.some(
      (favorite) => getLocationKey(favorite) === getLocationKey(location)
    );

  const toggleFavorite = (location: SelectedLocation) => {
    const nextFavorites = isFavorite(location)
      ? favoriteLocations.filter(
          (favorite) => getLocationKey(favorite) !== getLocationKey(location)
        )
      : [...favoriteLocations, location];

    try {
      localStorage.setItem(
        FAVORITE_LOCATIONS_STORAGE_KEY,
        JSON.stringify(nextFavorites)
      );
      setFavoriteLocations(nextFavorites);
      setError(null);
    } catch (storageError) {
      console.warn("Could not save favorite locations:", storageError);
      setError(
        "Your favorite places couldn’t be saved. Check your browser storage settings."
      );
    }
  };

  const chooseLocation = (location: SelectedLocation) => {
    onLocationSelect(location);
    setOpen(false);
    setQuery("");
    setResults([]);
    setError(null);
  };

  const searchLocations = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const searchTerm = query.trim();
    if (searchTerm.length < 2) {
      setError("Enter at least two characters to search.");
      return;
    }

    setIsSearching(true);
    setError(null);
    setResults([]);
    try {
      const response = await fetch(
        `/api/locations/search?q=${encodeURIComponent(searchTerm)}`
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Location search is unavailable.");
      }
      setResults(data.locations || []);
      if (!data.locations?.length) {
        setError("No matching places found. Try a nearby city or region.");
      }
    } catch (searchError) {
      setError(
        searchError instanceof Error
          ? searchError.message
          : "Location search is unavailable. Please try again."
      );
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Choose a location"
          title="Choose a location"
          data-testid="button-choose-location"
        >
          <Search className="w-4 h-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Choose a location</DialogTitle>
          <DialogDescription>
            Search for a city or choose a popular place to see nearby demo
            scooters. This won’t use your device location.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={searchLocations} className="flex gap-2">
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="City, neighborhood, or address"
            aria-label="Search for a city, neighborhood, or address"
            data-testid="input-location-search"
          />
          <Button type="submit" disabled={isSearching || query.trim().length < 2}>
            {isSearching ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
            <span className="sr-only">Search</span>
          </Button>
        </form>

        {error && (
          <p className="text-sm text-destructive" role="status">
            {error}
          </p>
        )}

        {favoriteLocations.length > 0 && (
          <section aria-label="Favorite locations" className="space-y-2">
            <h3 className="text-sm font-medium">Favorite places</h3>
            <div className="divide-y rounded-md border">
              {favoriteLocations.map((location) => (
                <div
                  key={getLocationKey(location)}
                  className="flex items-center gap-2 p-2"
                >
                  <button
                    type="button"
                    onClick={() => chooseLocation(location)}
                    className="flex min-w-0 flex-1 items-center gap-3 rounded-md p-1 text-left hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <MapPin className="h-4 w-4 shrink-0 text-primary" />
                    <span className="truncate font-medium">{location.name}</span>
                  </button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove ${location.name} from favorite places`}
                    title={`Remove ${location.name} from favorite places`}
                    onClick={() => toggleFavorite(location)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </section>
        )}

        {results.length > 0 && (
          <section aria-label="Search results" className="space-y-2">
            <h3 className="text-sm font-medium">Search results</h3>
            <div className="divide-y rounded-md border">
              {results.map((location) => (
                <div
                  key={`${location.latitude},${location.longitude}`}
                  className="flex items-center gap-2 p-2"
                >
                  <button
                    type="button"
                    onClick={() => chooseLocation(location)}
                    className="flex min-w-0 flex-1 items-start gap-3 rounded-md p-1 text-left hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span className="min-w-0">
                      <span className="block font-medium">{location.name}</span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {location.displayName}
                      </span>
                    </span>
                  </button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`${isFavorite(location) ? "Remove" : "Save"} ${location.name} ${isFavorite(location) ? "from" : "to"} favorite places`}
                    title={`${isFavorite(location) ? "Remove" : "Save"} ${location.name} ${isFavorite(location) ? "from" : "to"} favorite places`}
                    aria-pressed={isFavorite(location)}
                    onClick={() => toggleFavorite(location)}
                  >
                    <Star
                      className={`h-4 w-4 ${isFavorite(location) ? "fill-current text-amber-500" : "text-muted-foreground"}`}
                    />
                  </Button>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="space-y-2">
          <h3 className="text-sm font-medium">Popular locations</h3>
          <div className="grid grid-cols-2 gap-2">
            {popularLocations.map((location) => (
              <div
                key={location.name}
                className="flex min-w-0 items-center gap-1 rounded-md border p-1"
              >
                <button
                  type="button"
                  className="flex min-w-0 flex-1 items-center gap-2 rounded p-2 text-left text-sm hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  onClick={() => chooseLocation(location)}
                >
                  <MapPin className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="truncate">{location.name}</span>
                </button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`${isFavorite(location) ? "Remove" : "Save"} ${location.name} ${isFavorite(location) ? "from" : "to"} favorite places`}
                  title={`${isFavorite(location) ? "Remove" : "Save"} ${location.name} ${isFavorite(location) ? "from" : "to"} favorite places`}
                  aria-pressed={isFavorite(location)}
                  onClick={() => toggleFavorite(location)}
                >
                  <Star
                    className={`h-4 w-4 ${isFavorite(location) ? "fill-current text-amber-500" : "text-muted-foreground"}`}
                  />
                </Button>
              </div>
            ))}
          </div>
        </section>
      </DialogContent>
    </Dialog>
  );
}
