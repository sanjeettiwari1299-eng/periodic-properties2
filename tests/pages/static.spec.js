import { test, expect } from "@playwright/test";
const base = "/periodic-properties2";
test("project-scoped Pages library, reader, reload, bookmarks and SEO work without a backend", async ({
  page,
  request,
}) => {
  const errors = [];
  const apiRequests = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (r) => {
    if (r.url().includes("/api/")) apiRequests.push(r.url());
  });
  await page.goto(`${base}/`);
  await expect(page.locator(".document-card")).toHaveCount(8);
  await page
    .locator(".subject-chips")
    .getByRole("button", { name: "Chemistry", exact: true })
    .click();
  await expect(page).toHaveURL(new RegExp(`${base}/chemistry-notes$`));
  await expect(page.locator(".document-card")).toHaveCount(2);
  expect((await page.reload()).status()).toBe(200);
  await expect(page.locator(".document-card")).toHaveCount(2);
  await page
    .getByRole("button", {
      name: "Save Periodic Table & Periodic Properties",
      exact: true,
    })
    .click();
  await page.locator(".cover-link").first().click();
  await expect(page.locator(".reading-paper")).toBeVisible();
  await expect(page).toHaveURL(
    new RegExp(`${base}/document/periodic-properties$`),
  );
  expect((await page.reload()).status()).toBe(200);
  await expect(page.locator(".reading-paper")).toContainText(
    "Effective nuclear charge",
  );
  await expect(
    page.getByRole("button", { name: "Saved", exact: true }),
  ).toBeVisible();
  const response = await request.get(`${base}/document/periodic-properties/`);
  const html = await response.text();
  expect(html).toContain("<title>Periodic Table &amp; Periodic Properties");
  expect(html).toContain("application/ld+json");
  expect(html).toContain(
    "https://sanjeettiwari1299-eng.github.io/periodic-properties2/document/periodic-properties/",
  );
  expect(html).toContain("/periodic-properties2/assets/");
  expect((await request.get(`${base}/periodic-table.html`)).status()).toBe(200);
  expect(apiRequests).toEqual([]);
  expect(errors).toEqual([]);
});
test("Pages admin explains static hosting instead of collecting a nonfunctional key", async ({
  page,
  request,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${base}/admin/`);
  await expect(
    page.getByRole("heading", {
      name: "The library is live. Publishing needs a backend.",
    }),
  ).toBeVisible();
  await expect(page.getByText("Never put B2 keys")).toBeVisible();
  await expect(page.getByLabel("Admin access key")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
  const html = await (await request.get(`${base}/admin/`)).text();
  expect(html).toContain("noindex,nofollow");
  const sitemap = await (await request.get(`${base}/sitemap.xml`)).text();
  expect(sitemap).toContain(`${base}/chemistry-notes/`);
  expect(sitemap).not.toContain("/admin");
});
test("Pages unknown-route fallback restores project-scoped paths without external redirects", async ({
  page,
}) => {
  await page.goto(`${base}/document/not-in-catalog`);
  await expect(
    page.getByRole("heading", { name: "That resource isn’t here." }),
  ).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`${base}/document/not-in-catalog$`));
  await page.goto(
    `${base}/?__padhai_route=${encodeURIComponent("https://attacker.example/")}`,
  );
  await expect(page.locator(".document-card")).toHaveCount(8);
  expect(new URL(page.url()).origin).toBe("http://127.0.0.1:3193");
});
