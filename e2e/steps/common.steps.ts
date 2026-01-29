import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';

// 首頁相關步驟
Given('我在首頁', async function (this: { page: Page }) {
  await this.page.goto('/');
});

Given('我開啟房間連結 {string}', async function (this: { page: Page }, url: string) {
  await this.page.goto(url);
});

// 暱稱輸入相關步驟
When('我輸入暱稱 {string}', async function (this: { page: Page }, nickname: string) {
  await this.page.fill('[data-testid="nickname-input"]', nickname);
});

When('我不輸入暱稱', async function (this: { page: Page }) {
  // 確保輸入框是空的
  await this.page.fill('[data-testid="nickname-input"]', '');
});

// 按鈕點擊相關步驟
When('我點擊「建立房間」按鈕', async function (this: { page: Page }) {
  await this.page.click('[data-testid="create-room-btn"]');
});

When('我點擊「加入房間」按鈕', async function (this: { page: Page }) {
  await this.page.click('[data-testid="join-room-btn"]');
});

// 驗證相關步驟
Then('我應該看到錯誤訊息 {string}', async function (this: { page: Page }, message: string) {
  await expect(this.page.getByText(message)).toBeVisible();
});

Then('我應該還是在首頁', async function (this: { page: Page }) {
  await expect(this.page).toHaveURL('/');
});

Then('我應該被導向房間頁面', async function (this: { page: Page }) {
  await expect(this.page).toHaveURL(/\/room\/[A-Z0-9]{6}/);
});

Then('我應該看到 {int} 碼的房間代碼', async function (this: { page: Page }, length: number) {
  const codeElement = this.page.locator('[data-testid="room-code"]');
  await expect(codeElement).toBeVisible();
  const code = await codeElement.textContent();
  expect(code?.length).toBe(length);
});

Then('我應該看到分享連結', async function (this: { page: Page }) {
  await expect(this.page.locator('[data-testid="share-link"]')).toBeVisible();
});
