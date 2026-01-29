import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';

// 轉盤相關步驟
Given('我是房間的主持人，暱稱為 {string}', async function (this: { page: Page }, nickname: string) {
  await this.page.goto('/');
  await this.page.fill('[data-testid="nickname-input"]', nickname);
  await this.page.click('[data-testid="create-room-btn"]');
  await expect(this.page).toHaveURL(/\/room\/[A-Z0-9]{6}/);
});

Given('我是一般參與者而非主持人', async function (this: { page: Page }) {
  // 透過連結加入房間而非建立房間
  // 需要在測試前有一個已存在的房間
});

interface DataTable {
  hashes(): Array<Record<string, string>>;
}

Given('房間內有以下餐廳:', async function (this: { page: Page }, dataTable: DataTable) {
  const restaurants = dataTable.hashes();
  for (const restaurant of restaurants) {
    await this.page.fill('[data-testid="restaurant-name-input"]', restaurant['名稱']);
    await this.page.click('[data-testid="category-select"]');
    await this.page.click(`[data-value="${restaurant['分類']}"]`);
    await this.page.click('[data-testid="add-restaurant-btn"]');
    await expect(
      this.page.locator('[data-testid="restaurant-list"]').getByText(restaurant['名稱'])
    ).toBeVisible();
  }
});

Given('房間內只有 {int} 家餐廳', async function (this: { page: Page }, _count: number) {
  // 確保房間內只有指定數量的餐廳
  // TODO: 實作時需要檢查並調整餐廳數量
});

Given(
  '我已經完成一次轉盤，結果是 {string}',
  async function (this: { page: Page }, _result: string) {
    await this.page.click('[data-testid="spin-btn"]');
    await this.page.waitForSelector('[data-testid="spin-result"]', { timeout: 10000 });
  }
);

When('我點擊「開始轉盤」', async function (this: { page: Page }) {
  await this.page.click('[data-testid="spin-btn"]');
});

When('轉盤停止旋轉', async function (this: { page: Page }) {
  await this.page.waitForSelector('[data-testid="spin-result"]', { timeout: 10000 });
});

When('我點擊「再轉一次」按鈕', async function (this: { page: Page }) {
  await this.page.click('[data-testid="spin-again-btn"]');
});

When('我篩選只顯示 {string} 餐廳', async function (this: { page: Page }, category: string) {
  // 取消所有分類，只選擇指定分類
  await this.page.click('[data-testid="filter-toggle-all"]');
  await this.page.click(`[data-testid="filter-${category}"]`);
});

Then('我應該看到「開始轉盤」按鈕', async function (this: { page: Page }) {
  await expect(this.page.locator('[data-testid="spin-btn"]')).toBeVisible();
});

Then('我不應該看到「開始轉盤」按鈕', async function (this: { page: Page }) {
  await expect(this.page.locator('[data-testid="spin-btn"]')).not.toBeVisible();
});

Then('「開始轉盤」按鈕應該是可點擊的', async function (this: { page: Page }) {
  await expect(this.page.locator('[data-testid="spin-btn"]')).toBeEnabled();
});

Then('「開始轉盤」按鈕應該被停用', async function (this: { page: Page }) {
  await expect(this.page.locator('[data-testid="spin-btn"]')).toBeDisabled();
});

Then('轉盤應該開始旋轉', async function (this: { page: Page }) {
  await expect(this.page.locator('[data-testid="wheel"][data-spinning="true"]')).toBeVisible();
});

Then('轉盤旋轉時按鈕應該顯示「轉盤中...」', async function (this: { page: Page }) {
  await expect(this.page.locator('[data-testid="spin-btn"]')).toContainText('轉盤中');
});

Then('轉盤應該在約 {int} 秒後停止', async function (this: { page: Page }, seconds: number) {
  await this.page.waitForSelector('[data-testid="spin-result"]', { timeout: (seconds + 2) * 1000 });
});

Then('應該顯示結果彈出視窗', async function (this: { page: Page }) {
  await expect(this.page.locator('[data-testid="spin-result"]')).toBeVisible();
});

Then('結果應該顯示獲選的餐廳名稱', async function (this: { page: Page }) {
  await expect(this.page.locator('[data-testid="result-restaurant-name"]')).toBeVisible();
});

Then('結果應該顯示獲選餐廳的分類', async function (this: { page: Page }) {
  await expect(this.page.locator('[data-testid="result-restaurant-category"]')).toBeVisible();
});

Then('應該有「再轉一次」按鈕', async function (this: { page: Page }) {
  await expect(this.page.locator('[data-testid="spin-again-btn"]')).toBeVisible();
});

Then('應該有「就決定是你了！」按鈕', async function (this: { page: Page }) {
  await expect(this.page.locator('[data-testid="decide-btn"]')).toBeVisible();
});

Then('轉盤應該顯示 {int} 個區塊', async function (this: { page: Page }, count: number) {
  await expect(this.page.locator('[data-testid="wheel-segment"]')).toHaveCount(count);
});

Then('轉盤應該顯示 {string}', async function (this: { page: Page }, name: string) {
  await expect(this.page.locator('[data-testid="wheel"]').getByText(name)).toBeVisible();
});

Then('轉盤不應該顯示 {string}', async function (this: { page: Page }, name: string) {
  await expect(this.page.locator('[data-testid="wheel"]').getByText(name)).not.toBeVisible();
});

Then('應該顯示提示 {string}', async function (this: { page: Page }, message: string) {
  await expect(this.page.getByText(message)).toBeVisible();
});

Then('結果彈出視窗應該關閉', async function (this: { page: Page }) {
  await expect(this.page.locator('[data-testid="spin-result"]')).not.toBeVisible();
});
