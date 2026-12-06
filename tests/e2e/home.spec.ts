import { expect, test, type Page, type Route } from "@playwright/test";
import type {
  CompaniesResponse,
  Scooter,
  ScootersResponse,
} from "../../shared/schema";

const bird: Scooter = {
  id: "bird-1",
  companyId: "bird",
  companyName: "Bird",
  companyLogoColor: "#00D4AA",
  isEmerging: false,
  appDownloadUrl: "https://bird.co",
  latitude: 37.775,
  longitude: -122.419,
  batteryLevel: 86,
  pricePerMinute: 0.25,
  unlockFee: 1,
  estimatedRange: 24,
  distance: 350,
};

const scootersResponse: ScootersResponse = {
  scooters: [bird],
  total: 1,
};

const companiesResponse: CompaniesResponse = {
  companies: [
    {
      id: "bird",
      name: "Bird",
      logoColor: "#00D4AA",
      isEmerging: false,
      rating: 4.3,
      totalRides: 15_000_000,
      appDownloadUrl: "https://bird.co",
      promotions: [],
    },
  ],
};

interface ApiOverrides {
  scooters?: (route: Route) => Promise<void>;
  companies?: (route: Route) => Promise<void>;
  reverseLocation?: (route: Route) => Promise<void>;
}

async function preparePage(page: Page, overrides: ApiOverrides = {}) {
  await page.context().grantPermissions(["geolocation"]);
  await page.context().setGeolocation({
    latitude: 37.7749,
    longitude: -122.4194,
  });

  await page.route("https://nominatim.openstreetmap.org/**", (route) =>
    route.fulfill({
      contentType: "application/json",
      body: JSON.stringify({ address: { city: "San Francisco" } }),
    }),
  );
  await page.route("https://*.tile.openstreetmap.org/**", (route) =>
    route.fulfill({ status: 204, body: "" }),
  );
  await page.route(
    "**/api/locations/reverse**",
    overrides.reverseLocation ??
      ((route) =>
        route.fulfill({
          contentType: "application/json",
          body: JSON.stringify({ name: "Mission District" }),
        })),
  );
  await page.route("**/api/scooters**", overrides.scooters ?? ((route) => {
    const url = new URL(route.request().url());
    const noResults = url.searchParams.get("priceRange") === "free";
    const response: ScootersResponse = noResults
      ? { scooters: [], total: 0 }
      : scootersResponse;
    return route.fulfill({
      contentType: "application/json",
      body: JSON.stringify(response),
    });
  }));
  await page.route("**/api/companies", overrides.companies ?? ((route) =>
    route.fulfill({
      contentType: "application/json",
      body: JSON.stringify(companiesResponse),
    })));

  await page.goto("/");
}

test("labels a map-selected point by its nearby neighborhood", async ({
  page,
}) => {
  await preparePage(page);
  await expect(page.getByTestId("text-location")).toHaveText("San Francisco");

  await page.getByTestId("map-container").click({ position: { x: 220, y: 220 } });

  await expect(page.getByTestId("text-location")).toHaveText("Mission District");
  await expect(page.getByText("Manually selected")).toBeVisible();
  await expect(
    page.locator(".user-location-marker"),
  ).toHaveAttribute("title", "Manually selected location: Mission District");
});

test("keeps a coordinate label when a map location lookup fails", async ({
  page,
}) => {
  await preparePage(page, {
    reverseLocation: (route) =>
      route.fulfill({
        status: 502,
        contentType: "application/json",
        body: JSON.stringify({ error: "Location lookup failed" }),
      }),
  });
  await expect(page.getByTestId("text-location")).toHaveText("San Francisco");

  await page.getByTestId("map-container").click({ position: { x: 220, y: 220 } });

  await expect(page.getByTestId("text-location")).toHaveText(
    /^Map point \(-?\d+\.\d{4}, -?\d+\.\d{4}\)$/,
  );
  await expect(page.getByText("Manually selected")).toBeVisible();
  await expect(
    page.locator(".user-location-marker"),
  ).toHaveAttribute(
    "title",
    /^Manually selected location: Map point \(-?\d+\.\d{4}, -?\d+\.\d{4}\)$/,
  );
});

test("switches between map and list views", async ({ page }) => {
  await preparePage(page);

  await expect(page.getByRole("region", { name: "Scooter map" })).toBeVisible();
  await page.getByTestId("button-view-list").click();
  await expect(page.getByTestId("button-view-list")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByText("1 scooters nearby")).toBeVisible();
  await page.getByTestId("button-view-map").click();
  await expect(page.getByTestId("button-view-map")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByRole("region", { name: "Scooter map" })).toBeVisible();
});

test("saves, reopens, and removes favorite locations", async ({ page }) => {
  await preparePage(page);

  await page.getByTestId("button-choose-location").click();
  await page.getByRole("button", { name: "Save Seattle, WA to favorite places" }).click();
  await expect(page.getByRole("region", { name: "Favorite locations" })).toContainText(
    "Seattle, WA",
  );
  await page.getByRole("button", { name: "Los Angeles, CA", exact: true }).click();
  await expect(page.getByTestId("text-location")).toHaveText("Los Angeles, CA");

  await page.getByTestId("button-choose-location").click();
  const mapRequest = page.waitForRequest((request) =>
    request.url().includes("latitude=47.6062"),
  );
  await page.getByRole("region", { name: "Favorite locations" })
    .getByRole("button", { name: "Seattle, WA", exact: true })
    .click();
  await mapRequest;
  await expect(page.getByTestId("text-location")).toHaveText("Seattle, WA");

  await page.reload();
  await expect(page.getByTestId("text-location")).toHaveText("Seattle, WA");
  await page.getByTestId("button-choose-location").click();
  await page.getByRole("region", { name: "Favorite locations" }).getByRole(
    "button",
    { name: "Remove Seattle, WA from favorite places" },
  ).click();
  await expect(page.getByRole("region", { name: "Favorite locations" })).toHaveCount(0);
});

test("applies and resets filters", async ({ page }) => {
  await preparePage(page);

  await page.getByRole("button", { name: "Filters" }).click();
  await page.getByTestId("filter-price-under1").click();
  await page.getByTestId("button-apply-filters").click();
  await expect(
    page.getByRole("button", { name: "Filters, 1 active" }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Filters, 1 active" }).click();
  await page.getByTestId("button-reset-filters").click();
  await expect(page.getByRole("button", { name: "Filters" })).toBeVisible();
  await page.getByRole("button", { name: "Close" }).click();

  await page.getByTestId("button-view-list").click();
  await expect(page.getByText("1 scooters nearby")).toBeVisible();
});

test("switches distance units without changing the search radius", async ({
  page,
}) => {
  const requestedDistances: string[] = [];
  await preparePage(page, {
    scooters: (route) => {
      const url = new URL(route.request().url());
      requestedDistances.push(url.searchParams.get("maxDistance") ?? "");
      return route.fulfill({
        contentType: "application/json",
        body: JSON.stringify(scootersResponse),
      });
    },
  });

  await expect(page.getByTestId("search-radius-legend")).toContainText(
    "Search radius: 2.0 km",
  );
  await page.getByRole("button", { name: "Filters" }).click();
  await expect(page.getByText("Max Distance: 2.0 km")).toBeVisible();

  await page.getByTestId("distance-unit-mi").click();
  await expect(page.getByText("Max Distance: 1.2 mi")).toBeVisible();
  await expect(page.getByTestId("search-radius-legend")).toContainText(
    "Search radius: 1.2 mi",
  );

  expect(requestedDistances.length).toBeGreaterThan(0);
  expect(new Set(requestedDistances)).toEqual(new Set(["2000"]));
});

test("recovers from no results by resetting filters", async ({ page }) => {
  await preparePage(page);
  await page.getByRole("button", { name: "Filters" }).click();
  await page.getByTestId("filter-price-free").click();
  await page.getByTestId("button-apply-filters").click();

  await expect(page.getByRole("status")).toContainText(
    "No scooters match these filters.",
  );
  await page.getByRole("button", { name: "Reset filters" }).click();
  await expect(page.getByRole("status")).toHaveCount(0);

  await page.getByTestId("button-view-list").click();
  await expect(page.getByText("1 scooters nearby")).toBeVisible();
});

test("syncs a selected location and scooter results across open tabs", async ({
  page,
}) => {
  const firstTabRequests: string[] = [];
  await preparePage(page, {
    scooters: async (route) => {
      firstTabRequests.push(route.request().url());
      await route.fulfill({
        contentType: "application/json",
        body: JSON.stringify(scootersResponse),
      });
    },
  });

  const secondPage = await page.context().newPage();
  const secondTabRequests: string[] = [];
  await preparePage(secondPage, {
    scooters: async (route) => {
      secondTabRequests.push(route.request().url());
      await route.fulfill({
        contentType: "application/json",
        body: JSON.stringify(scootersResponse),
      });
    },
  });

  await expect(page.getByTestId("text-location")).toHaveText("San Francisco");
  await expect(secondPage.getByTestId("text-location")).toHaveText("San Francisco");

  await page.getByTestId("button-choose-location").click();
  await page.getByRole("button", { name: "Seattle, WA" }).click();

  await expect(page.getByTestId("text-location")).toHaveText("Seattle, WA");
  await expect(secondPage.getByTestId("text-location")).toHaveText("Seattle, WA");
  await expect.poll(() => firstTabRequests.some((url) =>
    new URL(url).searchParams.get("latitude") === "47.6062"
  )).toBe(true);
  await expect.poll(() => secondTabRequests.some((url) =>
    new URL(url).searchParams.get("latitude") === "47.6062"
  )).toBe(true);

  await secondPage.close();
});

test("syncs device-location retry across open tabs", async ({ page }) => {
  const firstTabRequests: string[] = [];
  await preparePage(page, {
    scooters: async (route) => {
      firstTabRequests.push(route.request().url());
      await route.fulfill({
        contentType: "application/json",
        body: JSON.stringify(scootersResponse),
      });
    },
  });

  const secondPage = await page.context().newPage();
  const secondTabRequests: string[] = [];
  await preparePage(secondPage, {
    scooters: async (route) => {
      secondTabRequests.push(route.request().url());
      await route.fulfill({
        contentType: "application/json",
        body: JSON.stringify(scootersResponse),
      });
    },
  });

  await page.getByTestId("button-choose-location").click();
  await page.getByRole("button", { name: "Seattle, WA" }).click();
  await expect(secondPage.getByTestId("text-location")).toHaveText("Seattle, WA");

  await page.context().setGeolocation({
    latitude: 45.5231,
    longitude: -122.6765,
  });
  await page.getByTestId("button-refresh-location").click();

  await expect(page.getByTestId("text-location")).toHaveText("San Francisco");
  await expect(secondPage.getByTestId("text-location")).toHaveText("San Francisco");
  await expect(page.getByText("Live device location")).toBeVisible();
  await expect(secondPage.getByText("Live device location")).toBeVisible();
  await expect.poll(() => page.evaluate(
    () => localStorage.getItem("scooter-location")
  )).toBeNull();
  await expect.poll(() => firstTabRequests.filter((url) =>
    new URL(url).searchParams.get("latitude") === "45.5231" &&
    new URL(url).searchParams.get("longitude") === "-122.6765"
  ).length).toBeGreaterThan(0);
  await expect.poll(() => secondTabRequests.filter((url) =>
    new URL(url).searchParams.get("latitude") === "45.5231" &&
    new URL(url).searchParams.get("longitude") === "-122.6765"
  ).length).toBeGreaterThan(0);

  await secondPage.close();
});

for (const input of ["pointer", "keyboard"] as const) {
  test(`opens scooter details with ${input} input`, async ({ page }) => {
    await preparePage(page);
    await page.getByTestId("button-view-list").click();

    const scooterCard = page.getByRole("button", {
      name: "View Bird scooter details",
    });
    if (input === "pointer") {
      await scooterCard.click();
    } else {
      await scooterCard.press("Enter");
    }

    await expect(page.getByRole("heading", { name: "Bird" })).toBeVisible();
    await expect(page.getByText("86% charge")).toBeVisible();
  });

  test(`opens company profiles with ${input} input`, async ({ page }) => {
    await preparePage(page);
    await page.getByTestId("button-view-list").click();
    const scooterCard = page.getByRole("button", {
      name: "View Bird scooter details",
    });
    if (input === "pointer") {
      await scooterCard.click();
    } else {
      await scooterCard.press("Enter");
    }

    const companyButton = page.getByRole("button", {
      name: "View Bird company profile",
    });
    if (input === "pointer") {
      await companyButton.click();
    } else {
      await companyButton.press("Enter");
    }

    await expect(
      page.getByRole("dialog").getByRole("heading", { name: "Bird" }),
    ).toBeVisible();
    await expect(page.getByText("No active promotions at this time")).toBeVisible();
  });
}

test("announces scooter load failures and retries the request", async ({
  page,
}) => {
  let requests = 0;
  await preparePage(page, {
    scooters: (route) => {
      requests += 1;
      if (requests === 1) {
        return route.fulfill({
          status: 500,
          contentType: "application/json",
          body: JSON.stringify({ error: "temporary failure" }),
        });
      }
      return route.fulfill({
        contentType: "application/json",
        body: JSON.stringify(scootersResponse),
      });
    },
  });
  await page.getByTestId("button-view-list").click();

  const errorAlert = page.getByRole("alert");
  await expect(errorAlert).toContainText("Something went wrong");
  const retry = errorAlert.getByRole("button", { name: "Try Again" });
  await expect(retry).toBeVisible();
  await retry.click();
  await expect(page.getByText("1 scooters nearby")).toBeVisible();
  expect(requests).toBeGreaterThanOrEqual(2);
});

test("announces company filter failures and retries the request", async ({
  page,
}) => {
  let requests = 0;
  await preparePage(page, {
    companies: (route) => {
      requests += 1;
      if (requests === 1) {
        return route.fulfill({
          status: 500,
          contentType: "application/json",
          body: JSON.stringify({ error: "temporary failure" }),
        });
      }
      return route.fulfill({
        contentType: "application/json",
        body: JSON.stringify(companiesResponse),
      });
    },
  });
  await page.getByRole("button", { name: "Filters" }).click();

  const errorAlert = page.getByRole("alert");
  await expect(errorAlert).toContainText("Company filters could not be loaded.");
  const retry = errorAlert.getByRole("button", { name: "Try again" });
  await expect(retry).toBeVisible();
  await retry.click();
  await expect(page.getByTestId("filter-company-bird")).toBeVisible();
  expect(requests).toBeGreaterThanOrEqual(2);
});

test("announces company detail failures and retries into the profile", async ({
  page,
}) => {
  let requests = 0;
  await preparePage(page, {
    companies: (route) => {
      requests += 1;
      if (requests === 1) {
        return route.fulfill({
          status: 500,
          contentType: "application/json",
          body: JSON.stringify({ error: "temporary failure" }),
        });
      }
      return route.fulfill({
        contentType: "application/json",
        body: JSON.stringify(companiesResponse),
      });
    },
  });
  await page.getByTestId("button-view-list").click();
  await page.getByRole("button", { name: "View Bird scooter details" }).click();

  const detailAlert = page.getByRole("alert");
  await expect(detailAlert).toContainText("Company details could not be loaded.");
  await detailAlert.getByRole("button", { name: "Try again" }).click();
  await expect(
    page.getByRole("dialog").getByRole("heading", { name: "Bird" }),
  ).toBeVisible();
  expect(requests).toBeGreaterThanOrEqual(2);
});
