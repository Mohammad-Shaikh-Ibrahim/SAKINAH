import { expect, test } from '@playwright/test';

async function assertNoOverflow(page) {
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}

async function openDemo(page, role, name) {
    await page.goto('signin/');
    await page.getByRole('button', { name: role, exact: true }).click();
    await expect(page).toHaveURL(/\/dashboard\/?$/);
    await expect(page.getByRole('note')).toContainText(name);
}

test('landing, translated routes, and browser icon are static and usable', async ({ page }) => {
    await page.goto('./');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('A calmer workspace');
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
    await assertNoOverflow(page);
    const icon = await page.locator('link[rel="icon"]').getAttribute('href');
    expect(icon).toBe('/SAKINAH/sakinah-mark.svg');
    expect((await page.request.get(new URL(icon, page.url()).href)).ok()).toBe(true);

    await page.getByRole('button', { name: 'عربي' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('مساحة أهدأ');
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await assertNoOverflow(page);
    await page.getByRole('link', { name: 'افتح النسخة التجريبية' }).click();
    await expect(page).toHaveURL(/\/signin\/?$/);
    const reloaded = await page.reload();
    expect(reloaded.ok()).toBe(true);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('سكينة');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.locator('input[type=password]')).toHaveCount(0);
});

test('admin demo navigates with Arabic RTL and a persisted session', async ({ page }) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await openDemo(page, 'Administrator', 'Demo only');
    await page.getByRole('button', { name: 'عربي' }).click();
    const quickMenu = page.getByText('قائمة مساحة العمل', { exact: true });
    if (await quickMenu.isVisible()) await quickMenu.click();
    await page.getByRole('navigation', { name: 'التنقّل في مساحة العمل' }).getByRole('link', { name: 'المرضى', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'المرضى', level: 1 })).toBeVisible();
    await assertNoOverflow(page);
    await page.getByRole('link', { name: 'إضافة مريض' }).click();
    await expect(page.getByLabel('الاسم الأول')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    expect((await page.reload()).ok()).toBe(true);
    await expect(page.getByLabel('الاسم الأول')).toBeVisible();
    await assertNoOverflow(page);
    expect(errors).toEqual([]);
});

test('representative clinic screens render on refreshed Pages URLs', async ({ page }) => {
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await openDemo(page, 'Administrator', 'Demo only');
    for (const route of ['dashboard/appointments/', 'dashboard/appointments/settings/', 'dashboard/waiting-room/', 'dashboard/prescriptions/', 'dashboard/help/']) {
        const response = await page.goto(route);
        expect(response.ok()).toBe(true);
        await expect(page.getByRole('note')).toContainText('Demo only');
        await expect(page.getByRole('main').locator('.MuiCircularProgress-root')).toHaveCount(0);
        await expect(page.getByText('Page Not Found', { exact: true })).toHaveCount(0);
    }
    expect(errors).toEqual([]);
});

test('the doctor can open a sample patient and refresh a dynamic route', async ({ page }) => {
    await openDemo(page, 'Doctor', 'Demo only');
    await page.goto('dashboard/patients/');
    await expect(page.getByRole('table', { name: 'patients table' })).toBeVisible();
    const sampleRecord = page.getByRole('link', { name: 'View Ahmed Al-Mansour' });
    await expect(sampleRecord).toBeVisible();
    await sampleRecord.click();
    await expect(page.getByRole('tab', { name: 'Documents' })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('tab', { name: 'Documents' })).toBeVisible();
    await page.getByRole('button', { name: 'عربي' }).click();
    await expect(page.getByRole('tab', { name: 'المستندات' })).toBeVisible();
    await assertNoOverflow(page);
});
