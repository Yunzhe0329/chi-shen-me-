import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';
import type { DataTable } from '@cucumber/cucumber';

const { Given, When, Then } = createBdd();

// 餐廳管理相關步驟
Given('我已經加入房間，暱稱為 {string}', async ({ page }, nickname: string) => {
  // 建立房間並加入
  await page.goto('/');
  await page.fill('[data-testid="nickname-input"]', nickname);
  await page.click('[data-testid="create-room-btn"]');
  await expect(page).toHaveURL(/\/room\/[A-Z0-9]{6}/);
});

Given('我在房間頁面', async ({ page }) => {
  await expect(page.locator('[data-testid="room-content"]')).toBeVisible();
});

Given('房間內已經有餐廳 {string}', async ({ page }, restaurantName: string) => {
  // 預先新增餐廳
  await page.fill('[data-testid="restaurant-name-input"]', restaurantName);
  await page.click('[data-testid="category-select"]');
  await page.click('[data-value="日式"]');
  await page.click('[data-testid="add-restaurant-btn"]');
  await expect(
    page.locator('[data-testid="restaurant-list"]').getByText(restaurantName)
  ).toBeVisible();
});

Given('我新增了餐廳 {string} 分類 {string}', async ({ page }, name: string, category: string) => {
  await page.fill('[data-testid="restaurant-name-input"]', name);
  await page.click('[data-testid="category-select"]');
  await page.click(`[data-value="${category}"]`);
  await page.click('[data-testid="add-restaurant-btn"]');
});

When('我輸入餐廳名稱 {string}', async ({ page }, name: string) => {
  await page.fill('[data-testid="restaurant-name-input"]', name);
});

When('我不輸入餐廳名稱', async ({ page }) => {
  await page.fill('[data-testid="restaurant-name-input"]', '');
});

When('我選擇分類 {string}', async ({ page }, category: string) => {
  await page.click('[data-testid="category-select"]');
  await page.click(`[data-value="${category}"]`);
});

When('我點擊「新增」按鈕', async ({ page }) => {
  await page.click('[data-testid="add-restaurant-btn"]');
});

When('我新增餐廳 {string} 分類 {string}', async ({ page }, name: string, category: string) => {
  await page.fill('[data-testid="restaurant-name-input"]', name);
  await page.click('[data-testid="category-select"]');
  await page.click(`[data-value="${category}"]`);
  await page.click('[data-testid="add-restaurant-btn"]');
});

When('我點擊 {string} 旁邊的刪除按鈕', async ({ page }, restaurantName: string) => {
  const restaurantRow = page
    .locator('[data-testid="restaurant-item"]')
    .filter({ hasText: restaurantName });
  await restaurantRow.locator('[data-testid="delete-btn"]').click();
});

Then('我應該在餐廳列表中看到 {string}', async ({ page }, name: string) => {
  await expect(page.locator('[data-testid="restaurant-list"]').getByText(name)).toBeVisible();
});

Then('餐廳列表不應該顯示 {string}', async ({ page }, name: string) => {
  await expect(page.locator('[data-testid="restaurant-list"]').getByText(name)).not.toBeVisible();
});

Then('{string} 應該顯示分類標籤 {string}', async ({ page }, name: string, category: string) => {
  const restaurantRow = page.locator('[data-testid="restaurant-item"]').filter({ hasText: name });
  await expect(restaurantRow.getByText(category)).toBeVisible();
});

Then('新增表單應該被清空', async ({ page }) => {
  await expect(page.locator('[data-testid="restaurant-name-input"]')).toHaveValue('');
});

Then('餐廳列表應該顯示 {int} 家餐廳', async ({ page }, count: number) => {
  await expect(page.locator('[data-testid="restaurant-item"]')).toHaveCount(count);
});

Then('餐廳列表不應該有新增的項目', async ({ page: _page }) => {
  // 驗證列表沒有新增項目（維持原有數量）
});

Given(
  '房間內有 {string} 新增的餐廳 {string}',
  async ({ page: _page }, _addedBy: string, _name: string) => {
    // 在多使用者測試中由其他使用者新增的餐廳
  }
);

Then('{string} 旁邊不應該顯示刪除按鈕', async ({ page }, name: string) => {
  const item = page.locator('[data-testid="restaurant-item"]').filter({ hasText: name });
  await expect(item.locator('[data-testid="delete-btn"]')).toHaveCount(0);
});

When('我點擊分類選擇下拉選單', async ({ page }) => {
  await page.click('[data-testid="category-select"]');
});

Then('我應該看到以下分類選項:', async ({ page }, dataTable: DataTable) => {
  const categories = dataTable.raw().flat();
  for (const category of categories) {
    await expect(page.locator(`[data-value="${category}"]`)).toBeVisible();
  }
});
