import type {
  Scooter,
  ScooterCompany,
  Promotion,
  CompanyWithPromotions,
  FilterOptions,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getScooters(
    latitude: number,
    longitude: number,
    filters?: Partial<FilterOptions>
  ): Promise<Scooter[]>;
  getCompanies(): Promise<CompanyWithPromotions[]>;
  getCompanyById(id: string): Promise<CompanyWithPromotions | undefined>;
}

const companies: ScooterCompany[] = [
  {
    id: "bird",
    name: "Bird",
    logoColor: "#00D4AA",
    isEmerging: false,
    rating: 4.3,
    totalRides: 15000000,
    appDownloadUrl: "https://bird.co",
  },
  {
    id: "lime",
    name: "Lime",
    logoColor: "#32D583",
    isEmerging: false,
    rating: 4.4,
    totalRides: 20000000,
    appDownloadUrl: "https://li.me",
  },
  {
    id: "spin",
    name: "Spin",
    logoColor: "#FF5733",
    isEmerging: false,
    rating: 4.1,
    totalRides: 8000000,
    appDownloadUrl: "https://spin.app",
  },
  {
    id: "tier",
    name: "TIER",
    logoColor: "#0D1B3E",
    isEmerging: false,
    rating: 4.2,
    totalRides: 12000000,
    appDownloadUrl: "https://tier.app",
  },
  {
    id: "voi",
    name: "Voi",
    logoColor: "#F56600",
    isEmerging: false,
    rating: 4.0,
    totalRides: 6000000,
    appDownloadUrl: "https://voiscooters.com",
  },
  {
    id: "wheels",
    name: "Wheels",
    logoColor: "#FFD700",
    isEmerging: true,
    rating: 4.5,
    totalRides: 500000,
    appDownloadUrl: "https://takewheels.com",
  },
  {
    id: "gotrax",
    name: "GoTrax",
    logoColor: "#1E90FF",
    isEmerging: true,
    rating: 3.9,
    totalRides: 150000,
    appDownloadUrl: "https://gotrax.com",
  },
  {
    id: "hopr",
    name: "HOPR",
    logoColor: "#8B5CF6",
    isEmerging: true,
    rating: 4.2,
    totalRides: 80000,
    appDownloadUrl: "https://gohopr.com",
  },
  {
    id: "revel",
    name: "Revel",
    logoColor: "#2563EB",
    isEmerging: true,
    rating: 4.4,
    totalRides: 250000,
    appDownloadUrl: "https://gorevel.com",
  },
  {
    id: "scoot",
    name: "Scoot",
    logoColor: "#EF4444",
    isEmerging: true,
    rating: 4.0,
    totalRides: 100000,
    appDownloadUrl: "https://scoot.co",
  },
];

const promotions: Record<string, Promotion[]> = {
  bird: [
    {
      id: "bird-promo-1",
      title: "First Ride Free",
      description: "Your first ride is completely free, up to 15 minutes",
      isFirstRideFree: true,
      freeRides: 1,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "bird-promo-2",
      title: "Weekend Special",
      description: "50% off all rides this weekend",
      discountPercent: 50,
      isFirstRideFree: false,
      expiresAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ],
  lime: [
    {
      id: "lime-promo-1",
      title: "Free Unlock",
      description: "No unlock fee on your next 5 rides",
      isFirstRideFree: false,
      freeRides: 5,
    },
  ],
  spin: [
    {
      id: "spin-promo-1",
      title: "First Ride Free",
      description: "Welcome to Spin! Your first ride is on us",
      isFirstRideFree: true,
      freeRides: 1,
    },
  ],
  tier: [
    {
      id: "tier-promo-1",
      title: "30% Off Morning Rides",
      description: "Save 30% on rides before 9 AM",
      discountPercent: 30,
      isFirstRideFree: false,
    },
  ],
  wheels: [
    {
      id: "wheels-promo-1",
      title: "3 Free Rides",
      description: "New in your area! Get 3 free rides to try us out",
      isFirstRideFree: true,
      freeRides: 3,
      expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ],
  gotrax: [
    {
      id: "gotrax-promo-1",
      title: "Launch Special",
      description: "First 100 riders ride free all week",
      isFirstRideFree: true,
      freeRides: 7,
    },
  ],
  hopr: [
    {
      id: "hopr-promo-1",
      title: "First Ride Free",
      description: "Try HOPR with a free first ride",
      isFirstRideFree: true,
      freeRides: 1,
    },
  ],
  revel: [
    {
      id: "revel-promo-1",
      title: "Refer a Friend",
      description: "Both you and your friend get $5 in credits",
      isFirstRideFree: false,
    },
  ],
  scoot: [
    {
      id: "scoot-promo-1",
      title: "Welcome Bonus",
      description: "Your first two rides are completely free",
      isFirstRideFree: true,
      freeRides: 2,
    },
  ],
  voi: [],
};

function generateScootersNearLocation(
  latitude: number,
  longitude: number,
  count: number = 25
): Scooter[] {
  const scooters: Scooter[] = [];
  const companyList = [...companies];

  for (let i = 0; i < count; i++) {
    const company = companyList[i % companyList.length];
    const offsetLat = (Math.random() - 0.5) * 0.02;
    const offsetLng = (Math.random() - 0.5) * 0.02;
    const scooterLat = latitude + offsetLat;
    const scooterLng = longitude + offsetLng;

    const distance = calculateDistance(latitude, longitude, scooterLat, scooterLng);
    const companyPromotions = promotions[company.id] || [];
    const activePromotion = companyPromotions.length > 0 ? companyPromotions[0] : undefined;

    const pricePerMinute = company.isEmerging
      ? Math.round((Math.random() * 0.15 + 0.10) * 100) / 100
      : Math.round((Math.random() * 0.20 + 0.15) * 100) / 100;

    const unlockFee = activePromotion?.isFirstRideFree ? 0 : Math.round(Math.random() * 100) / 100;

    scooters.push({
      id: randomUUID(),
      companyId: company.id,
      companyName: company.name,
      companyLogoColor: company.logoColor,
      isEmerging: company.isEmerging,
      appDownloadUrl: company.appDownloadUrl,
      latitude: scooterLat,
      longitude: scooterLng,
      batteryLevel: Math.floor(Math.random() * 70) + 30,
      pricePerMinute,
      unlockFee,
      currentPromotion: activePromotion,
      estimatedRange: Math.floor(Math.random() * 20) + 5,
      distance,
    });
  }

  return scooters.sort((a, b) => (a.distance || 0) - (b.distance || 0));
}

export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export function filterScooters(
  scooters: Scooter[],
  filters?: Partial<FilterOptions>
): Scooter[] {
  if (!filters) return scooters;

  let filtered = [...scooters];

  if (filters.priceRange && filters.priceRange !== "all") {
    filtered = filtered.filter((s) => {
      const isFree = s.currentPromotion?.isFirstRideFree === true || s.unlockFee === 0;
      switch (filters.priceRange) {
        case "free":
          return isFree;
        case "under1":
          return isFree || s.pricePerMinute < 1;
        case "under3":
          return isFree || s.pricePerMinute < 3;
        case "under5":
          return isFree || s.pricePerMinute < 5;
        default:
          return true;
      }
    });
  }

  if (filters.companies && filters.companies.length > 0) {
    filtered = filtered.filter((s) => filters.companies!.includes(s.companyId));
  }

  if (filters.maxDistance !== undefined) {
    filtered = filtered.filter((s) => (s.distance || 0) <= filters.maxDistance!);
  }

  if (filters.showEmergingOnly === true) {
    filtered = filtered.filter((s) => s.isEmerging === true);
  }

  return filtered.sort((a, b) => {
    const aIsFree = a.currentPromotion?.isFirstRideFree === true || a.unlockFee === 0;
    const bIsFree = b.currentPromotion?.isFirstRideFree === true || b.unlockFee === 0;
    if (aIsFree && !bIsFree) return -1;
    if (!aIsFree && bIsFree) return 1;
    if (a.isEmerging && !b.isEmerging) return -1;
    if (!a.isEmerging && b.isEmerging) return 1;
    return (a.distance || 0) - (b.distance || 0);
  });
}

export class MemStorage implements IStorage {
  private scooterCache: Map<string, Scooter[]> = new Map();

  async getScooters(
    latitude: number,
    longitude: number,
    filters?: Partial<FilterOptions>
  ): Promise<Scooter[]> {
    const cacheKey = `${latitude.toFixed(3)}-${longitude.toFixed(3)}`;
    
    if (!this.scooterCache.has(cacheKey)) {
      const scooters = generateScootersNearLocation(latitude, longitude, 30);
      this.scooterCache.set(cacheKey, scooters);
    }

    const scooters = this.scooterCache.get(cacheKey) || [];
    const withCurrentDistances = scooters.map((scooter) => ({
      ...scooter,
      distance: calculateDistance(
        latitude,
        longitude,
        scooter.latitude,
        scooter.longitude
      ),
    }));
    return filterScooters(withCurrentDistances, filters);
  }

  async getCompanies(): Promise<CompanyWithPromotions[]> {
    return companies.map((c) => ({
      ...c,
      promotions: promotions[c.id] || [],
    }));
  }

  async getCompanyById(id: string): Promise<CompanyWithPromotions | undefined> {
    const company = companies.find((c) => c.id === id);
    if (!company) return undefined;
    return {
      ...company,
      promotions: promotions[id] || [],
    };
  }
}

export const storage = new MemStorage();
