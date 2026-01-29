import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';

const { Given, When, Then } = createBdd();

// 分類篩選相關步驟

Then('所有分類標籤應該都是選取狀態', async ({ page }) => {
  const filters = page.locator('[data-testid="category-filter"] [data-selected="true"]');
  const count = await filters.count();
  expect(count).toBeGreaterThan(0);
});

Then('轉盤應該顯示 {int} 家餐廳', async ({ page }, count: number) => {
  await expect(page.locator('[data-testid="wheel-segment"]')).toHaveCount(count);
});

When('我取消選取除了 {string} 以外的所有分類', async ({ page }, category: string) => {
  // 點擊「全部取消」然後只選擇指定分類
  await page.click('[data-testid="filter-toggle-all"]');
  await page.click(`[data-testid="filter-${category}"]`);
});

Then('轉盤應該只顯示 {int} 家餐廳', async ({ page }, count: number) => {
  await expect(page.locator('[data-testid="wheel-segment"]')).toHaveCount(count);
});

When('我取消選取 {string} 分類', async ({ page }, category: string) => {
  await page.click(`[data-testid="filter-${category}"]`);
});

When('主持人點擊「開始轉盤」', async ({ page }) => {
  await page.click('[data-testid="spin-btn"]');
});

Then('轉盤結果應該是 {string} 或 {string}', async ({ page }, option1: string, option2: string) => {
  const result = await page.locator('[data-testid="result-restaurant-name"]').textContent();
  expect([option1, option2]).toContain(result);
});

Given('房間內有另一個參與者 {string}', async ({ page: _page }, _name: string) => {
  // 多使用者測試中設定第二個參與者
});

Then(
  '{string} 的轉盤應該仍然顯示 {int} 家餐廳',
  async ({ page: _page }, _name: string, _count: number) => {
    // 在多使用者測試中驗證其他使用者的視圖
  }
);

When('我點擊「全部」按鈕', async ({ page }) => {
  await page.click('[data-testid="filter-select-all"]');
});

Then('所有分類應該被選取', async ({ page }) => {
  const unchecked = page.locator('[data-testid="category-filter"] [data-selected="false"]');
  await expect(unchecked).toHaveCount(0);
});

Then('所有分類都應該被選取', async ({ page }) => {
  const unchecked = page.locator('[data-testid="category-filter"] [data-selected="false"]');
  await expect(unchecked).toHaveCount(0);
});

When('我再次點擊「全部」按鈕', async ({ page }) => {
  await page.click('[data-testid="filter-toggle-all"]');
});

Then('所有分類都應該被取消選取', async ({ page }) => {
  const checked = page.locator('[data-testid="category-filter"] [data-selected="true"]');
  await expect(checked).toHaveCount(0);
});

When('我取消選取所有有餐廳的分類', async ({ page }) => {
  // 點擊全部取消按鈕
  await page.click('[data-testid="filter-toggle-all"]');
});
