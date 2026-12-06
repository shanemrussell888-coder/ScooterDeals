import { z } from "zod";

// Scooter Company schema
export const scooterCompanySchema = z.object({
  id: z.string(),
  name: z.string(),
  logoColor: z.string(),
  isEmerging: z.boolean(),
  rating: z.number().min(0).max(5),
  totalRides: z.number(),
  appDownloadUrl: z.string().optional(),
});

export type ScooterCompany = z.infer<typeof scooterCompanySchema>;

// Promotion schema
export const promotionSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  discountPercent: z.number().optional(),
  freeRides: z.number().optional(),
  expiresAt: z.string().optional(),
  isFirstRideFree: z.boolean(),
});

export type Promotion = z.infer<typeof promotionSchema>;

// Scooter schema
export const scooterSchema = z.object({
  id: z.string(),
  companyId: z.string(),
  companyName: z.string(),
  companyLogoColor: z.string(),
  isEmerging: z.boolean(),
  appDownloadUrl: z.string().url().optional(),
  latitude: z.number(),
  longitude: z.number(),
  batteryLevel: z.number().min(0).max(100),
  pricePerMinute: z.number(),
  unlockFee: z.number(),
  currentPromotion: promotionSchema.optional(),
  estimatedRange: z.number(),
  distance: z.number().optional(),
});

export type Scooter = z.infer<typeof scooterSchema>;

// Filter options schema
export const filterOptionsSchema = z.object({
  priceRange: z.enum(["free", "under1", "under3", "under5", "all"]),
  companies: z.array(z.string()),
  maxDistance: z.number().min(0).max(5000),
  showEmergingOnly: z.boolean(),
});

export type FilterOptions = z.infer<typeof filterOptionsSchema>;

// Location schema
export const locationSchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
});

export type Location = z.infer<typeof locationSchema>;

// API response schemas
export const scootersResponseSchema = z.object({
  scooters: z.array(scooterSchema),
  total: z.number(),
});

export type ScootersResponse = z.infer<typeof scootersResponseSchema>;

export const companiesResponseSchema = z.object({
  companies: z.array(scooterCompanySchema.extend({
    promotions: z.array(promotionSchema),
  })),
});

export type CompaniesResponse = z.infer<typeof companiesResponseSchema>;

export type CompanyWithPromotions = ScooterCompany & {
  promotions: Promotion[];
};

// Keep user schema for potential future use
export const users = {
  id: "",
  username: "",
  password: "",
};

export const insertUserSchema = z.object({
  username: z.string(),
  password: z.string(),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = {
  id: string;
  username: string;
  password: string;
};
