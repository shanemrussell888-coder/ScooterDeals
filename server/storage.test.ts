import assert from "node:assert/strict";
import test from "node:test";
import type { FilterOptions, Scooter } from "@shared/schema";
import { calculateDistance, filterScooters, MemStorage } from "./storage";

function makeScooter(
  id: string,
  pricePerMinute: number,
  overrides: Partial<Scooter> = {}
): Scooter {
  return {
    id,
    companyId: "bird",
    companyName: "Bird",
    companyLogoColor: "#00D4AA",
    isEmerging: false,
    latitude: 37.7749,
    longitude: -122.4194,
    batteryLevel: 80,
    pricePerMinute,
    unlockFee: 0.5,
    estimatedRange: 15,
    distance: 100,
    ...overrides,
  };
}

const allFilters: FilterOptions = {
  priceRange: "all",
  companies: [],
  maxDistance: 5000,
  showEmergingOnly: false,
};

test("price filters use their labeled per-minute limits", () => {
  const scooters = [
    makeScooter("under-one", 0.99),
    makeScooter("at-one", 1),
    makeScooter("under-three", 2.99),
    makeScooter("at-three", 3),
    makeScooter("under-five", 4.99),
    makeScooter("at-five", 5),
  ];

  assert.deepEqual(
    filterScooters(scooters, { ...allFilters, priceRange: "under1" }).map((s) => s.id),
    ["under-one"]
  );
  assert.deepEqual(
    filterScooters(scooters, { ...allFilters, priceRange: "under3" }).map((s) => s.id),
    ["under-one", "at-one", "under-three"]
  );
  assert.deepEqual(
    filterScooters(scooters, { ...allFilters, priceRange: "under5" }).map((s) => s.id),
    ["under-one", "at-one", "under-three", "at-three", "under-five"]
  );
});

test("free, company, emerging, and distance filters compose", () => {
  const scooters = [
    makeScooter("near-free", 0.2, {
      companyId: "bird",
      unlockFee: 0,
      distance: 100,
      isEmerging: true,
    }),
    makeScooter("near-paid", 0.2, {
      companyId: "lime",
      distance: 200,
      isEmerging: true,
    }),
    makeScooter("far-free", 0.2, {
      companyId: "bird",
      currentPromotion: {
        id: "promo",
        title: "First ride free",
        description: "Free first ride",
        isFirstRideFree: true,
      },
      distance: 300,
      isEmerging: false,
    }),
  ];

  const filtered = filterScooters(scooters, {
    ...allFilters,
    priceRange: "free",
    companies: ["bird"],
    maxDistance: 250,
    showEmergingOnly: true,
  });

  assert.deepEqual(filtered.map((s) => s.id), ["near-free"]);
});

test("cached scooter distances are recalculated for the current coordinates", async () => {
  const storage = new MemStorage();
  const initial = { latitude: 37.7746, longitude: -122.4194 };
  const current = { latitude: 37.7749, longitude: -122.4191 };
  const cachedResults = await storage.getScooters(initial.latitude, initial.longitude);
  const currentResults = await storage.getScooters(current.latitude, current.longitude);
  const currentDistances = new Map(currentResults.map((scooter) => [scooter.id, scooter.distance]));

  assert.equal(currentResults.length, cachedResults.length);
  for (const scooter of cachedResults) {
    assert.equal(
      currentDistances.get(scooter.id),
      calculateDistance(
        current.latitude,
        current.longitude,
        scooter.latitude,
        scooter.longitude
      )
    );
  }
});
