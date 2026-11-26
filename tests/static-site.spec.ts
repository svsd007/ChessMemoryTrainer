import { expect, test } from "@playwright/test";

test("loads saved positions and images under a repository subpath", async ({ page }) => {
  const failures: string[] = [];
  const positionRequests: string[] = [];
  page.on("pageerror", (error) => failures.push(error.message));
  page.on("response", (response) => {
    if (response.status() >= 400) failures.push(`${response.status()} ${response.url()}`);
  });
  page.on("request", (request) => {
    expect(request.url()).not.toContain("localhost:3000");
    if (request.url().includes("positions-") && request.url().includes(".jsonl")) {
      positionRequests.push(request.url());
    }
  });

  await page.goto("./");
  await expect(page.locator(".board-square")).toHaveCount(64);
  await expect(page.locator("#stock img")).toHaveCount(12);
  await page.locator("#hide-seconds").fill("30");

  for (const [filter, min, max] of [["under-10", 1, 9], ["10-20", 10, 20], ["20-plus", 21, 32]] as const) {
    await page.locator("#piece-count-filter").selectOption(filter);
    await page.locator("#start-hide").click();
    await expect(page.locator("#timer-status")).toContainText("seconds left");
    const count = await page.locator("#board img").count();
    expect(count).toBeGreaterThanOrEqual(min);
    expect(count).toBeLessThanOrEqual(max);
    await expect.poll(() => page.locator("img").evaluateAll((images) =>
      images.every((image) => image.complete && image.naturalWidth > 0),
    )).toBe(true);
  }

  await page.locator("#reset").click();
  await page.locator("#check").click();
  await expect(page.locator(".correct-square")).toHaveCount(await page.locator("#board img").count());

  await page.locator("#hide-seconds").fill("0.1");
  await page.locator("#start-hide").click();
  await expect(page.locator("#timer-status")).toContainText("Pieces hidden");
  await expect(page.locator("#board img")).toHaveCount(0);
  await page.locator("#hint").click();
  await expect(page.locator(".hint-square")).toHaveCount(1);
  await page.locator("#reset").click();
  expect(await page.locator("#board img").count()).toBeGreaterThan(20);
  expect(positionRequests).toHaveLength(1);
  expect(failures).toEqual([]);
  await page.screenshot({ path: `test-results/trainer-${test.info().project.name}.png`, fullPage: true });
});

test("can retry a failed position download", async ({ page }) => {
  await page.route("**/*.jsonl", (route) => route.fulfill({ status: 503, body: "Unavailable" }));
  await page.goto("./");
  await page.locator("#start-hide").click();
  await expect(page.locator("#timer-status")).toContainText("Please try again");
  await page.unroute("**/*.jsonl");
  await page.locator("#start-hide").click();
  await expect(page.locator("#timer-status")).toContainText("seconds left");
  expect(await page.locator("#board img").count()).toBeGreaterThanOrEqual(10);
});
