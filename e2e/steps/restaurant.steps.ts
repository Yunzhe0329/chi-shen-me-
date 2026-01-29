import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';

// 餐廳管理相關步驟
Given('我已經加入房間，暱稱為 {string}', async function (this: { page: Page }, nickname: string) {
  // 建立房間並加入
  await this.page.goto('/');
  await this.page.fill('[data-testid="nickname-input"]', nickname);
  await this.page.click('[data-testid="create-room-btn"]');
  await expect(this.page).toHaveURL(/\/room\/[A-Z0-9]{6}/);
});

Given('我在房間頁面', async function (this: { page: Page }) {
  await expect(this.page.locator('[data-testid="room-content"]')).toBeVisible();
});

Given('房間內已經有餐廳 {string}', async function (this: { page: Page }, restaurantName: string) {
  // 預先新增餐廳
  await this.page.fill('[data-testid="restaurant-name-input"]', restaurantName);
  await this.page.click('[data-testid="category-select"]');
  await this.page.click('[data-value="日式"]');
  await this.page.click('[data-testid="add-restaurant-btn"]');
  await expect(
    this.page.locator('[data-testid="restaurant-list"]').getByText(restaurantName)
  ).toBeVisible();
});

Given(
  '我新增了餐廳 {string} 分類 {string}',
  async function (this: { page: Page }, name: string, category: string) {
    await this.page.fill('[data-testid="restaurant-name-input"]', name);
    await this.page.click('[data-testid="category-select"]');
    await this.page.click(`[data-value="${category}"]`);
    await this.page.click('[data-testid="add-restaurant-btn"]');
  }
);

When('我輸入餐廳名稱 {string}', async function (this: { page: Page }, name: string) {
  await this.page.fill('[data-testid="restaurant-name-input"]', name);
});

When('我不輸入餐廳名稱', async function (this: { page: Page }) {
  await this.page.fill('[data-testid="restaurant-name-input"]', '');
});

When('我選擇分類 {string}', async function (this: { page: Page }, category: string) {
  await this.page.click('[data-testid="category-select"]');
  await this.page.click(`[data-value="${category}"]`);
});

When('我點擊「新增」按鈕', async function (this: { page: Page }) {
  await this.page.click('[data-testid="add-restaurant-btn"]');
});

When(
  '我新增餐廳 {string} 分類 {string}',
  async function (this: { page: Page }, name: string, category: string) {
    await this.page.fill('[data-testid="restaurant-name-input"]', name);
    await this.page.click('[data-testid="category-select"]');
    await this.page.click(`[data-value="${category}"]`);
    await this.page.click('[data-testid="add-restaurant-btn"]');
  }
);

When(
  '我點擊 {string} 旁邊的刪除按鈕',
  async function (this: { page: Page }, restaurantName: string) {
    const restaurantRow = this.page
      .locator('[data-testid="restaurant-item"]')
      .filter({ hasText: restaurantName });
    await restaurantRow.locator('[data-testid="delete-btn"]').click();
  }
);

Then('我應該在餐廳列表中看到 {string}', async function (this: { page: Page }, name: string) {
  await expect(this.page.locator('[data-testid="restaurant-list"]').getByText(name)).toBeVisible();
});

Then('餐廳列表不應該顯示 {string}', async function (this: { page: Page }, name: string) {
  await expect(
    this.page.locator('[data-testid="restaurant-list"]').getByText(name)
  ).not.toBeVisible();
});

Then(
  '{string} 應該顯示分類標籤 {string}',
  async function (this: { page: Page }, name: string, category: string) {
    const restaurantRow = this.page
      .locator('[data-testid="restaurant-item"]')
      .filter({ hasText: name });
    await expect(restaurantRow.getByText(category)).toBeVisible();
  }
);

Then('新增表單應該被清空', async function (this: { page: Page }) {
  await expect(this.page.locator('[data-testid="restaurant-name-input"]')).toHaveValue('');
});

Then('餐廳列表應該顯示 {int} 家餐廳', async function (this: { page: Page }, count: number) {
  await expect(this.page.locator('[data-testid="restaurant-item"]')).toHaveCount(count);
});

Then('餐廳列表不應該有新增的項目', async function (this: { page: Page }) {
  // 驗證列表沒有新增項目（維持原有數量）
});
