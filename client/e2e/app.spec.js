import { test, expect } from '@playwright/test';

const PUBLIC_ROUTES = [
  '/',
  '/about',
  '/services',
  '/academy',
  '/solutions',
  '/pricing',
  '/careers',
  '/contact'
];

const FORBIDDEN_PATTERNS = [
  /linkedin/i,
  /99999/,
  /karthickveeramani837@gmail\.com/i,
  /Your Growth Partner in Technology/i,
  /Copy Email/i,
  /\bUDYAM-/i,
  /\bMSME Registered\b/i
];

test.describe('ELQYRA TECHNOLOGIES Full-Stack E2E Verification', () => {
  test('1. All 8 public routes render with h1, Pure Light Mode, and zero console/page errors', async ({
    page
  }) => {
    const consoleErrors = [];
    const pageErrors = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => {
      pageErrors.push(String(err));
    });

    for (const route of PUBLIC_ROUTES) {
      const response = await page.goto(route, { waitUntil: 'domcontentloaded' });
      expect(response?.status()).toBeLessThan(400);

      const h1 = page.locator('h1').first();
      await expect(h1).toBeVisible({ timeout: 10000 });
      const headingText = (await h1.innerText()).trim();
      expect(headingText.length).toBeGreaterThan(5);

      const bgColor = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      expect(bgColor).toBe('rgb(247, 250, 250)');
    }

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test('2. Hero 3D sculpture mounts cleanly without bottom control pill bar', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const stage = page.locator('#hero-3d-stage');
    await expect(stage).toBeVisible();

    const stageBox = await stage.boundingBox();
    expect(stageBox).not.toBeNull();
    expect(stageBox.width).toBeGreaterThan(200);
    expect(stageBox.height).toBeGreaterThan(200);

    // Either live WebGL <canvas> or WebGL-unavailable light fallback renders cleanly
    const canvasCount = await stage.locator('canvas').count();
    if (canvasCount > 0) {
      const canvasBox = await stage.locator('canvas').first().boundingBox();
      expect(canvasBox.width).toBeGreaterThan(200);
      expect(canvasBox.height).toBeGreaterThan(200);
    }

    await expect(page.getByText('360° Rotate')).toHaveCount(0);
    await expect(page.getByText('Explode Layers')).toHaveCount(0);
    await expect(page.getByText('Interactive View')).toHaveCount(0);
    await expect(page.getByText('Drag to inspect')).toHaveCount(0);
  });

  test('3. Brand & contact compliance audit across all rendered pages', async ({ page }) => {
    for (const route of PUBLIC_ROUTES) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('h1').first()).toBeVisible({ timeout: 10000 });

      const bodyText = await page.locator('body').innerText();
      for (const forbidden of FORBIDDEN_PATTERNS) {
        expect(bodyText, `Route ${route} matched forbidden pattern ${forbidden}`).not.toMatch(
          forbidden
        );
      }

      const whatsappHref = await page.locator('a[href*="wa.me/918531803653"]').count();
      const emailHref = await page.locator('a[href*="mailto:elqra1407@gmail.com"]').count();
      expect(whatsappHref).toBeGreaterThan(0);
      expect(emailHref).toBeGreaterThan(0);
    }
  });

  test('4. Responsive overflow audit at 360x800, 412x915, and 1440x900', async ({ page }) => {
    const viewports = [
      { width: 360, height: 800 },
      { width: 412, height: 915 },
      { width: 1440, height: 900 }
    ];

    for (const vp of viewports) {
      await page.setViewportSize(vp);
      for (const route of PUBLIC_ROUTES) {
        await page.goto(route, { waitUntil: 'domcontentloaded' });
        await expect(page.locator('h1').first()).toBeVisible({ timeout: 10000 });

        const metrics = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth
        }));
        expect(
          metrics.scrollWidth,
          `Horizontal overflow on ${route} at ${vp.width}x${vp.height}`
        ).toBeLessThanOrEqual(metrics.innerWidth);
      }
    }
  });

  test('5. Navigation drawer, Pricing INR estimator, and Contact inquiry submission', async ({
    page
  }) => {
    // Mobile drawer check & Packages nav link
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const menuToggle = page.getByRole('button', { name: /navigation menu/i });
    await expect(menuToggle).toBeVisible();
    await menuToggle.click();
    await expect(page.locator('#mobile-nav-drawer')).toContainText('Packages');
    await expect(page.locator('#mobile-nav-drawer')).toContainText('+91 85318 03653');
    await expect(page.locator('#mobile-nav-drawer')).toContainText('elqra1407@gmail.com');

    // Footer zero copy-clipboard icon button & horizontal lockup
    await expect(page.locator('footer')).toContainText('ELQYRA');
    await expect(page.locator('footer button[aria-label="Copy contact information"]')).toHaveCount(0);

    // Packages estimator flow (via /pricing)
    await page.goto('/pricing', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h1').first()).toContainText('Transparent Project Packages');
    await page.getByRole('button', { name: /Priority Fast-Track/i }).click();
    await expect(page.getByText('50% Project Kickoff', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: /Lock Estimate & Request Proposal/i }).click();
    await expect(page).toHaveURL(/\/contact$/);

    // Mock /api/inquiries and verify Contact submission + confirmation card
    await page.route('**/api/inquiries', async (route) => {
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          referenceId: 'ELQ-INQ-9042',
          data: { referenceId: 'ELQ-INQ-9042' }
        })
      });
    });

    await page.fill('#contact-fullName', 'Karthik Raja');
    await page.fill('#contact-organization', 'Coimbatore Textile Systems');
    await page.fill('#contact-email', 'elqra1407@gmail.com');
    await page.fill('#contact-phone', '+91 85318 03653');
    await page.getByRole('button', { name: /Save & Submit Proposal/i }).click();

    await expect(page.getByRole('heading', { name: 'Proposal Inquiry Saved' })).toBeVisible();
    await expect(page.getByText('ELQ-INQ-9042').first()).toBeVisible();
  });
});
