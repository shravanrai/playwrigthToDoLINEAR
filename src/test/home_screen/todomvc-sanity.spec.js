// todomvc-sanity.spec.js
// Run: npx playwright test todomvc-sanity.spec.js
const { test, expect } = require('@playwright/test');

const URL = 'https://demo.playwright.dev/todomvc/#/';

test.beforeEach(async ({ page }) => {
  await page.goto(URL);
});

test('page loads with empty state', async ({ page }) => {
  await expect(page.getByPlaceholder('What needs to be done?')).toBeVisible();
  await expect(page.locator('.todo-list li')).toHaveCount(0);
  await expect(page.locator('.footer')).toBeHidden();
});

test('can add a todo', async ({ page }) => {
  const input = page.getByPlaceholder('What needs to be done?');
  await input.fill('Buy milk');
  await input.press('Enter');
  await expect(page.locator('.todo-list li')).toHaveCount(1);
  await expect(page.locator('.todo-list li')).toContainText('Buy milk');
});

test('counter shows items left', async ({ page }) => {
  const input = page.getByPlaceholder('What needs to be done?');
  await input.fill('Task A'); await input.press('Enter');
  await input.fill('Task B'); await input.press('Enter');
  await expect(page.locator('.todo-count')).toContainText('2 items left');
});

test('can mark a todo complete', async ({ page }) => {
  const input = page.getByPlaceholder('What needs to be done?');
  await input.fill('Walk dog'); await input.press('Enter');
  await page.locator('.todo-list li .toggle').first().check();
  await expect(page.locator('.todo-list li')).toHaveClass(/completed/);
  await expect(page.locator('.todo-count')).toContainText('0 items left');
});

test('filters work: All / Active / Completed', async ({ page }) => {
  const input = page.getByPlaceholder('What needs to be done?');
  await input.fill('Active task'); await input.press('Enter');
  await input.fill('Done task'); await input.press('Enter');
  await page.locator('.todo-list li').nth(1).locator('.toggle').check();

  await page.getByRole('link', { name: 'Active' }).click();
  await expect(page.locator('.todo-list li')).toHaveCount(1);
  await expect(page.locator('.todo-list li')).toContainText('Active task');

  await page.getByRole('link', { name: 'Completed' }).click();
  await expect(page.locator('.todo-list li')).toHaveCount(1);
  await expect(page.locator('.todo-list li')).toContainText('Done task');

  await page.getByRole('link', { name: 'All' }).click();
  await expect(page.locator('.todo-list li')).toHaveCount(2);
});

test('can edit a todo via double-click', async ({ page }) => {
  const input = page.getByPlaceholder('What needs to be done?');
  await input.fill('Old text'); await input.press('Enter');
  const item = page.locator('.todo-list li').first();
  await item.dblclick();
  const edit = item.locator('.edit');
  await edit.fill('New text');
  await edit.press('Enter');
  await expect(item).toContainText('New text');
});

test('can delete a todo', async ({ page }) => {
  const input = page.getByPlaceholder('What needs to be done?');
  await input.fill('Delete me'); await input.press('Enter');
  const item = page.locator('.todo-list li').first();
  await item.hover();
  await item.locator('.destroy').click();
  await expect(page.locator('.todo-list li')).toHaveCount(0);
});

test('toggle all marks every todo complete', async ({ page }) => {
  const input = page.getByPlaceholder('What needs to be done?');
  await input.fill('One'); await input.press('Enter');
  await input.fill('Two'); await input.press('Enter');
  await page.locator('label[for="toggle-all"]').click();
  await expect(page.locator('.todo-list li.completed')).toHaveCount(2);
});

test('clear completed removes done items', async ({ page }) => {
  const input = page.getByPlaceholder('What needs to be done?');
  await input.fill('Keep'); await input.press('Enter');
  await input.fill('Remove'); await input.press('Enter');
  await page.locator('.todo-list li').nth(1).locator('.toggle').check();
  await page.getByRole('button', { name: 'Clear completed' }).click();
  await expect(page.locator('.todo-list li')).toHaveCount(1);
  await expect(page.locator('.todo-list li')).toContainText('Deep');
});
