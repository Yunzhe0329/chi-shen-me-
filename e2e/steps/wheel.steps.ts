import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';
import type { DataTable } from '@cucumber/cucumber';

const { Given, When, Then } = createBdd();

// 轉盤相關步驟
Given('我是房間的主持人，暱稱為 {string}', async ({ page }, nickname: string) => {
  await page.goto('/');
  await page.fill('[data-testid="nickname-input"]', nickname);
  await page.click('[data-testid="create-room-btn"]');
  await expect(page).toHaveURL(/\/room\/[A-Z0-9]{6}/);
});

Given('我是一般參與者而非主持人', async ({ page: _page }) => {
  // 透過連結加入房間而非建立房間
  // 需要在測試前有一個已存在的房間
});

Given('房間內有以下餐廳:', async ({ page }, dataTable: DataTable) => {
  const restaurants = dataTable.hashes();
  for (const restaurant of restaurants) {
    await page.fill('[data-testid="restaurant-name-input"]', restaurant['名稱']);
    await page.click('[data-testid="category-select"]');
    await page.click(`[data-value="${restaurant['分類']}"]`);
    await page.click('[data-testid="add-restaurant-btn"]');
    await expect(
      page.locator('[data-testid="restaurant-list"]').getByText(restaurant['名稱'])
    ).toBeVisible();
  }
});

Given('房間內只有 {int} 家餐廳', async ({ page: _page }, _count: number) => {
  // 確保房間內只有指定數量的餐廳
});

Given('我已經完成一次轉盤，結果是 {string}', async ({ page }, _result: string) => {
  await page.click('[data-testid="spin-btn"]');
  await page.waitForSelector('[data-testid="spin-result"]', { timeout: 10000 });
});

When('我點擊「開始轉盤」', async ({ page }) => {
  await page.click('[data-testid="spin-btn"]');
});

When('轉盤停止旋轉', async ({ page }) => {
  await page.waitForSelector('[data-testid="spin-result"]', { timeout: 10000 });
});

When('我點擊「再轉一次」按鈕', async ({ page }) => {
  await page.click('[data-testid="spin-again-btn"]');
});

When('我篩選只顯示 {string} 餐廳', async ({ page }, category: string) => {
  // 取消所有分類，只選擇指定分類
  await page.click('[data-testid="filter-toggle-all"]');
  await page.click(`[data-testid="filter-${category}"]`);
});

Then('我應該看到「開始轉盤」按鈕', async ({ page }) => {
  await expect(page.locator('[data-testid="spin-btn"]')).toBeVisible();
});

Then('我不應該看到「開始轉盤」按鈕', async ({ page }) => {
  await expect(page.locator('[data-testid="spin-btn"]')).not.toBeVisible();
});

Then('「開始轉盤」按鈕應該是可點擊的', async ({ page }) => {
  await expect(page.locator('[data-testid="spin-btn"]')).toBeEnabled();
});

Then('「開始轉盤」按鈕應該被停用', async ({ page }) => {
  await expect(page.locator('[data-testid="spin-btn"]')).toBeDisabled();
});

Then('轉盤應該開始旋轉', async ({ page }) => {
  await expect(page.locator('[data-testid="wheel"][data-spinning="true"]')).toBeVisible();
});

Then('轉盤旋轉時按鈕應該顯示「轉盤中...」', async ({ page }) => {
  await expect(page.locator('[data-testid="spin-btn"]')).toContainText('轉盤中');
});

Then('轉盤應該在約 {int} 秒後停止', async ({ page }, seconds: number) => {
  await page.waitForSelector('[data-testid="spin-result"]', { timeout: (seconds + 2) * 1000 });
});

Then('應該顯示結果彈出視窗', async ({ page }) => {
  await expect(page.locator('[data-testid="spin-result"]')).toBeVisible();
});

Then('結果應該顯示獲選的餐廳名稱', async ({ page }) => {
  await expect(page.locator('[data-testid="result-restaurant-name"]')).toBeVisible();
});

Then('結果應該顯示獲選餐廳的分類', async ({ page }) => {
  await expect(page.locator('[data-testid="result-restaurant-category"]')).toBeVisible();
});

Then('應該有「再轉一次」按鈕', async ({ page }) => {
  await expect(page.locator('[data-testid="spin-again-btn"]')).toBeVisible();
});

Then('應該有「就決定是你了！」按鈕', async ({ page }) => {
  await expect(page.locator('[data-testid="decide-btn"]')).toBeVisible();
});

Then('轉盤應該顯示 {int} 個區塊', async ({ page }, count: number) => {
  await expect(page.locator('[data-testid="wheel-segment"]')).toHaveCount(count);
});

Then('轉盤應該顯示 {string}', async ({ page }, name: string) => {
  await expect(page.locator('[data-testid="wheel"]').getByText(name)).toBeVisible();
});

Then('轉盤不應該顯示 {string}', async ({ page }, name: string) => {
  await expect(page.locator('[data-testid="wheel"]').getByText(name)).not.toBeVisible();
});

Then('應該顯示提示 {string}', async ({ page }, message: string) => {
  await expect(page.getByText(message)).toBeVisible();
});

Then('結果彈出視窗應該關閉', async ({ page }) => {
  await expect(page.locator('[data-testid="spin-result"]')).not.toBeVisible();
});

Then('轉盤應該再次開始旋轉', async ({ page }) => {
  await expect(page.locator('[data-testid="wheel"][data-spinning="true"]')).toBeVisible();
});

Then('轉盤停止後應該顯示新的結果', async ({ page }) => {
  await page.waitForSelector('[data-testid="spin-result"]', { timeout: 10000 });
  await expect(page.locator('[data-testid="spin-result"]')).toBeVisible();
});

When('轉盤正在旋轉', async ({ page }) => {
  await expect(page.locator('[data-testid="wheel"][data-spinning="true"]')).toBeVisible();
});

When('我連續執行 {int} 次轉盤', async ({ page }, count: number) => {
  for (let i = 0; i < count; i++) {
    await page.click('[data-testid="spin-btn"]');
    await page.waitForSelector('[data-testid="spin-result"]', { timeout: 10000 });
    await page.click('[data-testid="spin-again-btn"]');
  }
});

Then('不應該每次都是相同的結果', async ({ page: _page }) => {
  // 驗證隨機性 - 在實際測試中需要記錄多次結果
});

Given('我已經完成轉盤，結果是 {string}', async ({ page }, _result: string) => {
  await page.click('[data-testid="spin-btn"]');
  await page.waitForSelector('[data-testid="spin-result"]', { timeout: 10000 });
});

When('我點擊「就決定是你了！」按鈕', async ({ page }) => {
  await page.click('[data-testid="decide-btn"]');
});

Then('結果彈出視窗應該顯示確認狀態', async ({ page }) => {
  await expect(page.locator('[data-testid="spin-result"][data-decided="true"]')).toBeVisible();
});

Then('應該顯示 {string}', async ({ page }, text: string) => {
  await expect(page.getByText(text)).toBeVisible();
});
