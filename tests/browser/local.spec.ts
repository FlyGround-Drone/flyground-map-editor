import { test, expect } from "@playwright/test";

test("local workspace", async ({ page, baseURL }, info) => {
  const unexpected: string[] = [];
  page.on("pageerror", error => unexpected.push(error.message));
  page.on("request", request => {
    const url = new URL(request.url());
    if (url.protocol.startsWith("http") && (url.origin !== baseURL || url.pathname.startsWith("/api/"))) unexpected.push(url.pathname);
  });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole("button", { name: "Create a map" }).click();
  await expect(page.getByRole("button", { name: "Test flight" })).toHaveCount(0);
  await expect(page.locator(".st-space canvas").first()).toBeVisible();
  const title = page.getByLabel("Map name");
  await title.fill("Local course");
  await title.blur();
  await page.getByRole("button", { name: "Save locally" }).click();
  const dialog = page.getByRole("dialog");
  const download = page.waitForEvent("download");
  await dialog.getByText("Export project (.json)").click();
  const project = await download;
  expect(project.suggestedFilename()).toBe("Local course.json");
  await dialog.getByRole("button", {name: "Save locally"}).click();
  await expect(dialog).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("button", {name:"Local course"})).toBeVisible();
  await page.locator('input[accept=".json"]').setInputFiles((await project.path())!);
  await expect(page.getByLabel("Map name")).toHaveValue("Local course");
  if (process.env.CAPTURE_DOCS) await page.screenshot({path: "docs/" + info.project.name + ".png"});
  expect(unexpected).toEqual([]);
});
