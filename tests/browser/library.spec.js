import { test, expect } from "@playwright/test";

test("search, subjects, exam tabs, filters, sorting and empty state", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator(".document-card")).toHaveCount(8);
  await page
    .getByRole("textbox", { name: "Search resources" })
    .fill("calculus");
  await expect(page.locator(".document-card")).toHaveCount(1);
  await expect(page.locator(".card-title")).toHaveText(
    "The Little Guide to Calculus",
  );
  await page.getByRole("button", { name: "Clear search" }).click();
  await page
    .locator(".subject-chips")
    .getByRole("button", { name: "Chemistry", exact: true })
    .click();
  await expect(page.locator(".document-card")).toHaveCount(2);
  await page
    .locator(".tabs")
    .getByRole("button", { name: "JEE", exact: true })
    .click();
  await expect(page.locator(".document-card")).toHaveCount(1);
  await page.getByRole("button", { name: "Filters", exact: true }).click();
  await page
    .locator(".filter-panel")
    .getByLabel("Class", { exact: true })
    .selectOption("Class 12");
  await expect(page.getByText("No resources found just yet.")).toBeVisible();
  await page.getByRole("button", { name: "Reset filters" }).click();
  await expect(page.locator(".document-card")).toHaveCount(8);
  await page.getByLabel("Sort resources").selectOption("Title A–Z");
  await expect(page.locator(".card-title").first()).toHaveText(
    "A Student’s Guide to Studying Smarter",
  );
});

test("bookmarks persist, reader/download work and history is recorded", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", {
      name: "Save Periodic Table & Periodic Properties",
      exact: true,
    })
    .click();
  await page.reload();
  await page.getByRole("button", { name: /^Saved resources/ }).click();
  await expect(page.locator(".document-card")).toHaveCount(1);
  await page.locator(".cover-link").click();
  await expect(page).toHaveURL(/\/document\/periodic-properties/);
  await expect(page.locator(".reading-paper")).toContainText(
    "Effective nuclear charge",
  );
  const downloadPromise = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Download notes", exact: true })
    .click();
  expect((await downloadPromise).suggestedFilename()).toBe(
    "periodic-properties.txt",
  );
  await page
    .getByRole("button", { name: "Back to the library", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Recently read", exact: true })
    .click();
  await expect(page.locator(".document-card")).toHaveCount(1);
  await page
    .getByRole("button", {
      name: "Unsave Periodic Table & Periodic Properties",
      exact: true,
    })
    .click();
  await page
    .getByRole("button", { name: "Saved resources", exact: true })
    .click();
  await expect(
    page.getByText("Make a little room for inspiration."),
  ).toBeVisible();
});

test("admin access, title-based publishing, subject page, lock and deletion", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Upload a resource", exact: true })
    .click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.getByLabel("Admin access key").fill("wrong-key");
  await page.getByRole("button", { name: "Open admin panel" }).click();
  await expect(page.getByRole("alert")).toContainText(
    "valid contributor token",
  );
  await page.getByLabel("Admin access key").fill("browser-test-token");
  await page.getByRole("button", { name: "Open admin panel" }).click();
  await expect(
    page.getByRole("heading", { name: "Your library, in your hands." }),
  ).toBeVisible();
  await expect(page.getByText("9.00 GB")).toBeVisible();
  await page
    .getByLabel("Choose PDF")
    .setInputFiles({
      name: "chemistry-notes.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("%PDF-1.4\n%%EOF"),
    });
  await page
    .getByLabel("Resource title")
    .fill("Chemistry Notes - Atomic Structure");
  await page.getByLabel("Subject", { exact: true }).selectOption("Chemistry");
  await page.getByLabel("Class", { exact: true }).selectOption("Class 11");
  await page.getByLabel("Exam / collection").selectOption("JEE");
  await page.getByLabel("Your name", { exact: true }).fill("Test owner");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Add to the open library" }).click();
  await expect(page.getByRole("status")).toContainText("is now live");
  await expect(page.locator(".admin-document")).toHaveCount(1);
  const href = await page.locator(".admin-document h3 a").getAttribute("href");
  expect(href).toMatch(/^\/document\/chemistry-notes-atomic-structure-/);
  const student = await context.newPage();
  await student.goto("/chemistry-notes");
  await expect(
    student
      .locator(".card-title")
      .filter({ hasText: "Chemistry Notes - Atomic Structure" }),
  ).toBeVisible();
  await student.reload();
  await expect(
    student
      .locator(".card-title")
      .filter({ hasText: "Chemistry Notes - Atomic Structure" }),
  ).toBeVisible();
  await student
    .locator(".tabs")
    .getByRole("button", { name: "JEE", exact: true })
    .click();
  await expect(
    student
      .locator(".card-title")
      .filter({ hasText: "Chemistry Notes - Atomic Structure" }),
  ).toBeVisible();
  await student.goto(href);
  await expect(student.locator("iframe")).toHaveCount(1);
  const tokenStorage = await page.evaluate(() =>
    JSON.stringify({ ...localStorage, ...sessionStorage }),
  );
  expect(tokenStorage).not.toContain("browser-test-token");
  await page.reload();
  await expect(page.getByLabel("Admin access key")).toBeVisible();
  await page.getByLabel("Admin access key").fill("browser-test-token");
  await page.getByRole("button", { name: "Open admin panel" }).click();
  await page
    .getByRole("button", {
      name: "Remove Chemistry Notes - Atomic Structure",
      exact: true,
    })
    .click();
  await page.getByRole("button", { name: "Yes, permanently remove" }).click();
  await expect(page.locator(".admin-document")).toHaveCount(0);
  await student.goto("/chemistry-notes");
  await expect(student.locator(".document-card")).toHaveCount(2);
  await page.getByRole("button", { name: "Lock panel" }).click();
  await expect(page.getByLabel("Admin access key")).toBeVisible();
});

test("mobile navigation, reader, modal and layout stay within viewport", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator(".document-card").first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page
    .locator(".subject-nav")
    .getByRole("button", { name: "Physics", exact: true })
    .click();
  await page
    .locator(".tabs")
    .getByRole("button", { name: "CBSE", exact: true })
    .click();
  await expect(page.locator(".document-card")).toHaveCount(1);
  await page.locator(".cover-link").first().click();
  await expect(page.locator(".reading-paper")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
  await page
    .getByRole("button", { name: "Upload a resource", exact: true })
    .click();
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByLabel("Admin access key")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
  expect(errors).toEqual([]);
});
