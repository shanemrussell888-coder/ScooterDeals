import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { filterOptionsSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get("/api/scooters", async (req, res) => {
    try {
      const latitudeResult = z.coerce.number().finite().min(-90).max(90).safeParse(req.query.latitude);
      const longitudeResult = z.coerce.number().finite().min(-180).max(180).safeParse(req.query.longitude);

      if (!latitudeResult.success || !longitudeResult.success) {
        return res.status(400).json({
          error: "Invalid coordinates. Provide latitude between -90 and 90 and longitude between -180 and 180.",
        });
      }

      const companiesParam = req.query.companies;
      const emergingParam = req.query.showEmergingOnly;
      const filtersResult = filterOptionsSchema.safeParse({
        priceRange: req.query.priceRange ?? "all",
        companies:
          typeof companiesParam === "string"
            ? companiesParam.split(",").filter(Boolean)
            : companiesParam === undefined
              ? []
              : null,
        maxDistance:
          req.query.maxDistance === undefined
            ? 5000
            : typeof req.query.maxDistance === "string"
              ? Number(req.query.maxDistance)
              : null,
        showEmergingOnly:
          emergingParam === undefined
            ? false
            : emergingParam === "true"
              ? true
              : emergingParam === "false"
                ? false
                : null,
      });

      if (!filtersResult.success) {
        return res.status(400).json({
          error: "Invalid scooter filters.",
          details: filtersResult.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        });
      }

      const scooters = await storage.getScooters(
        latitudeResult.data,
        longitudeResult.data,
        filtersResult.data
      );

      return res.json({
        scooters,
        total: scooters.length,
      });
    } catch (error) {
      console.error("Error fetching scooters:", error);
      return res.status(500).json({ error: "Failed to fetch scooters" });
    }
  });

  app.get("/api/locations/search", async (req, res) => {
    const query = typeof req.query.q === "string" ? req.query.q.trim() : "";
    if (query.length < 2 || query.length > 120) {
      return res.status(400).json({
        error: "Enter a location between 2 and 120 characters long.",
      });
    }

    try {
      const searchUrl = new URL("https://nominatim.openstreetmap.org/search");
      searchUrl.searchParams.set("q", query);
      searchUrl.searchParams.set("format", "jsonv2");
      searchUrl.searchParams.set("addressdetails", "1");
      searchUrl.searchParams.set("limit", "5");

      const response = await fetch(searchUrl, {
        headers: {
          "User-Agent": "ScooterDealsDemo/1.0 (location search)",
        },
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) {
        return res.status(502).json({
          error: "Location search is temporarily unavailable. Please try again.",
        });
      }

      const places = (await response.json()) as Array<{
        lat: string;
        lon: string;
        name?: string;
        display_name: string;
        address?: Record<string, string>;
      }>;
      const locations = places
        .map((place) => {
          const latitude = Number(place.lat);
          const longitude = Number(place.lon);
          const address = place.address || {};
          const name =
            address.neighbourhood ||
            address.suburb ||
            address.city ||
            address.town ||
            address.village ||
            place.name ||
            place.display_name.split(",")[0];
          return {
            name,
            displayName: place.display_name,
            latitude,
            longitude,
          };
        })
        .filter(
          (place) =>
            Number.isFinite(place.latitude) &&
            place.latitude >= -90 &&
            place.latitude <= 90 &&
            Number.isFinite(place.longitude) &&
            place.longitude >= -180 &&
            place.longitude <= 180
        );

      return res.json({ locations });
    } catch (error) {
      console.error("Error searching locations:", error);
      return res.status(502).json({
        error: "Location search is temporarily unavailable. Please try again.",
      });
    }
  });

  app.get("/api/locations/reverse", async (req, res) => {
    const latitudeResult = z.coerce.number().finite().min(-90).max(90).safeParse(req.query.latitude);
    const longitudeResult = z.coerce.number().finite().min(-180).max(180).safeParse(req.query.longitude);

    if (!latitudeResult.success || !longitudeResult.success) {
      return res.status(400).json({
        error: "Provide a valid latitude and longitude.",
      });
    }

    try {
      const reverseUrl = new URL("https://nominatim.openstreetmap.org/reverse");
      reverseUrl.searchParams.set("lat", String(latitudeResult.data));
      reverseUrl.searchParams.set("lon", String(longitudeResult.data));
      reverseUrl.searchParams.set("format", "jsonv2");
      reverseUrl.searchParams.set("addressdetails", "1");

      const response = await fetch(reverseUrl, {
        headers: {
          "User-Agent": "ScooterDealsDemo/1.0 (location lookup)",
        },
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) {
        return res.status(502).json({
          error: "Location lookup is temporarily unavailable.",
        });
      }

      const place = (await response.json()) as {
        name?: string;
        display_name?: string;
        address?: Record<string, string>;
      };
      const address = place.address || {};
      const name =
        address.neighbourhood ||
        address.suburb ||
        address.quarter ||
        address.city_district ||
        address.borough ||
        address.city ||
        address.town ||
        address.village ||
        place.name ||
        place.display_name?.split(",")[0];

      if (!name) {
        return res.status(502).json({
          error: "No nearby place name was found.",
        });
      }

      return res.json({ name });
    } catch (error) {
      console.error("Error looking up location:", error);
      return res.status(502).json({
        error: "Location lookup is temporarily unavailable.",
      });
    }
  });

  app.get("/api/companies", async (req, res) => {
    try {
      const companies = await storage.getCompanies();
      return res.json({ companies });
    } catch (error) {
      console.error("Error fetching companies:", error);
      return res.status(500).json({ error: "Failed to fetch companies" });
    }
  });

  app.get("/api/companies/:id", async (req, res) => {
    try {
      const company = await storage.getCompanyById(req.params.id);
      
      if (!company) {
        return res.status(404).json({ error: "Company not found" });
      }
      
      return res.json(company);
    } catch (error) {
      console.error("Error fetching company:", error);
      return res.status(500).json({ error: "Failed to fetch company" });
    }
  });

  return httpServer;
}
