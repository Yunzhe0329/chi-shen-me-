import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';

const { Given, When, Then } = createBdd();

// 首頁相關步驟
Given('我在首頁', async ({ page }) => {
  await page.goto('/');
});

Given('我開啟房間連結 {string}', async ({ page }, url: string) => {
  await page.goto(url);
});

// 暱稱輸入相關步驟
When('我輸入暱稱 {string}', async ({ page }, nickname: string) => {
  await page.fill('[data-testid="nickname-input"]', nickname);
});

When('我不輸入暱稱', async ({ page }) => {
  // 確保輸入框是空的
  await page.fill('[data-testid="nickname-input"]', '');
});

// 按鈕點擊相關步驟
When('我點擊「建立房間」按鈕', async ({ page }) => {
  await page.click('[data-testid="create-room-btn"]');
});

When('我點擊「加入房間」按鈕', async ({ page }) => {
  await page.click('[data-testid="join-room-btn"]');
});

// 驗證相關步驟
Then('我應該看到錯誤訊息 {string}', async ({ page }, message: string) => {
  await expect(page.getByText(message)).toBeVisible();
});

Then('我應該還是在首頁', async ({ page }) => {
  await expect(page).toHaveURL('/');
});

Then('我應該被導向房間頁面', async ({ page }) => {
  await expect(page).toHaveURL(/\/room\/[A-Z0-9]{6}/);
});

Then('我應該看到 {int} 碼的房間代碼', async ({ page }, length: number) => {
  const codeElement = page.locator('[data-testid="room-code"]');
  await expect(codeElement).toBeVisible();
  const code = await codeElement.textContent();
  expect(code?.length).toBe(length);
});

Then('我應該看到分享連結', async ({ page }) => {
  await expect(page.locator('[data-testid="share-link"]')).toBeVisible();
});
