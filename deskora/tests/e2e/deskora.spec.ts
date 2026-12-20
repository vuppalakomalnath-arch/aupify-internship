import { expect, test } from '@playwright/test';

async function fillDeliveryForm(page: import('@playwright/test').Page, email: string) {
  await page.fill('#name', 'Aarav Test');
  await page.fill('#email', email);
  await page.fill('#phone', '+91 98765 43210');
  await page.fill('#postalCode', '560001');
  await page.fill('#address1', '42 MG Road Lane');
  await page.fill('#city', 'Bengaluru');
  await page.fill('#state', 'Karnataka');
}

test.describe('DESKORA core end-to-end journey', () => {
  test('discover -> recommend -> studio -> two guest orders -> multi-order history -> stepper -> admin', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Design your space/i })).toBeVisible();

    // Stage 1: Discover
    await page.getByRole('link', { name: 'Design My Workspace' }).first().click();
    await expect(page.getByRole('heading', { name: 'Who are you?' })).toBeVisible();
    await page.getByRole('button', { name: 'Software developer' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: 'See Recommendations' }).click();

    // Stage 2: Recommendations
    await expect(page.getByRole('heading', { name: 'Why this setup?' })).toBeVisible();

    // Stage 3: Studio loads (2D fallback + Save)
    await page.getByRole('button', { name: 'Customize this workspace' }).click();
    await expect(page.getByLabel('Workspace name')).toBeVisible();
    await page.getByRole('button', { name: '2D View' }).click();
    await page.getByRole('button', { name: 'Save' }).click();

    // Stage 4: Guest Order #1
    await page.goto('/products/kono-compact-desk');
    await page.getByRole('button', { name: 'Add to cart' }).click();
    await expect(page.getByText(/Added 1 × Kono Compact Desk/i)).toBeVisible();
    await page.goto('/cart');
    await page.getByRole('link', { name: 'Continue to order details' }).click();
    await expect(page.getByText(/No online payment required/i)).toBeVisible();
    await fillDeliveryForm(page, 'guest1@example.com');
    await page.getByRole('button', { name: /^Place order$/i }).click();

    await expect(page.getByRole('heading', { name: /DSK-\d{8}-[A-F0-9]{6}/ })).toBeVisible();
    await expect(page.getByText(/Order Confirmed · No online charge/i)).toBeVisible();
    await expect(page.getByText(/Email receipts are not sent automatically/i)).toBeVisible();
    await expect(page.getByRole('list', { name: 'Order progress' })).toBeVisible();

    // Guest Order #2 (tests multi-order guest history!)
    await page.goto('/products/compact-travel-mouse');
    await page.getByRole('button', { name: 'Add to cart' }).click();
    await expect(page.getByText(/Added 1 × Compact Ambidextrous Mouse/i)).toBeVisible();
    await page.goto('/cart');
    await page.getByRole('link', { name: 'Continue to order details' }).click();
    await fillDeliveryForm(page, 'guest2@example.com');
    await page.getByRole('button', { name: /^Place order$/i }).click();
    await expect(page.getByRole('heading', { name: /DSK-\d{8}-[A-F0-9]{6}/ })).toBeVisible();

    // Verify BOTH guest orders appear in Order History!
    await page.goto('/account/orders');
    await expect(page.locator('a[href^="/orders/"]')).toHaveCount(2);

    // Verify Admin Dashboard blocks unauthenticated users
    await page.goto('/admin/orders');
    await expect(page.getByRole('heading', { name: 'Admin access required' })).toBeVisible();
  });

  test('mobile viewport responsiveness (360px & 390px) — zero horizontal overflow', async ({
    page,
  }) => {
    for (const width of [360, 390]) {
      await page.setViewportSize({ width, height: 844 });
      for (const route of ['/', '/inspiration', '/shop', '/guides/student-study-desk-setup', '/cart', '/account/workspaces']) {
        await page.goto(route);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 1,
        );
        expect(overflow, `Horizontal overflow on ${route} at ${width}px`).toBe(false);
      }
    }
  });
});
