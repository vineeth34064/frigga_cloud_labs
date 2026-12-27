import { test, expect } from '@playwright/test';
test.beforeEach(async ({ request }) => {
  const response = await request.get('/api/applications');
  for (const application of (await response.json()).applications) {
    await request.delete('/api/applications/' + application._id);
  }
});
test('application lifecycle, search, filters and persistence', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByText('Your next chapter is unwritten')).toBeVisible();
  await page
    .getByRole('button', { name: 'Add application', exact: true })
    .click();
  await page.getByLabel('Company *').fill('Test Opportunity');
  await page.getByLabel('Role *').fill('MERN Intern');
  await page.getByLabel('Location', { exact: true }).fill('Remote');
  await page.getByLabel('Status', { exact: true }).selectOption('Applied');
  await page.getByLabel('Follow-up date', { exact: true }).fill('2027-01-10');
  await page.getByLabel('Notes', { exact: true }).fill('Review the assessment');
  await page
    .getByRole('button', { name: 'Save application', exact: true })
    .click();
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await page.reload();
  await expect(
    page.getByRole('button', { name: 'Edit Test Opportunity application' }),
  ).toBeVisible();
  await page
    .getByRole('button', { name: 'Edit Test Opportunity application' })
    .click();
  await expect(page.getByLabel('Notes', { exact: true })).toHaveValue(
    'Review the assessment',
  );
  await page.getByLabel('Status', { exact: true }).selectOption('Interview');
  await page
    .getByRole('button', { name: 'Save application', exact: true })
    .click();
  await expect(page.locator('tbody .badge')).toHaveText('Interview');
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.setViewportSize({ width: 1440, height: 1080 });
  await page.getByRole('button', { name: 'Applied', exact: true }).click();
  await expect(page.getByText('No matching applications')).toBeVisible();
  await page.getByRole('button', { name: /^All\s*\d*$/ }).click();
  await page.getByLabel('Search applications').fill('nonexistent');
  await expect(page.getByText('No matching applications')).toBeVisible();
  await page.getByLabel('Clear search').click();
  await page
    .getByRole('button', { name: 'Edit Test Opportunity application' })
    .click();
  await page
    .getByRole('button', { name: 'Delete application', exact: true })
    .click();
  await page.getByRole('button', { name: 'Keep application' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page
    .getByRole('button', { name: 'Delete application', exact: true })
    .click();
  await page.getByRole('button', { name: 'Yes, delete' }).click();
  await expect(page.getByText('Your next chapter is unwritten')).toBeVisible();
});
test('mobile layout, keyboard dialog dismissal and empty follow-ups', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page
    .getByRole('button', { name: 'Add application', exact: true })
    .click();
  await expect(page.getByLabel('Company *')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Add application', exact: true }),
  ).toBeFocused();
  await page
    .getByRole('navigation')
    .getByRole('button', { name: 'Follow-ups' })
    .click();
  await expect(page.getByText('You’re all caught up')).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});
test('API failures show a recoverable error', async ({ page }) => {
  await page.route('**/api/applications', (route) =>
    route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: '{"error":"Unavailable"}',
    }),
  );
  await page.goto('/');
  await expect(page.getByRole('alert')).toContainText('couldn’t load');
  await page.unroute('**/api/applications');
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByRole('alert')).not.toBeVisible();
});
