import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';

// 房間相關步驟
Given('已經有一個房間存在，代碼為 {string}', async function (this: { page: Page }, _code: string) {
  // 這個步驟需要在測試環境中預先建立房間
  // 可以透過 API 或直接操作資料庫
  // 暫時跳過，在整合測試時實作
});

Given('該房間的主持人是 {string}', async function (this: { page: Page }, _hostName: string) {
  // 設定房間主持人
});

When('我輸入房間代碼 {string}', async function (this: { page: Page }, code: string) {
  await this.page.fill('[data-testid="room-code-input"]', code);
});

When('我在暱稱對話框輸入 {string}', async function (this: { page: Page }, nickname: string) {
  await this.page.fill('[data-testid="nickname-dialog-input"]', nickname);
});

Then('我應該在參與者列表中看到 {string}', async function (this: { page: Page }, nickname: string) {
  await expect(
    this.page.locator('[data-testid="participant-list"]').getByText(nickname)
  ).toBeVisible();
});

Then('我應該看到 {string} 被標記為主持人', async function (this: { page: Page }, nickname: string) {
  const hostBadge = this.page
    .locator('[data-testid="participant-list"]')
    .locator(`text=${nickname}`)
    .locator('xpath=..')
    .locator('[data-testid="host-badge"]');
  await expect(hostBadge).toBeVisible();
});

Then('我不應該被標記為主持人', async function (this: { page: Page }) {
  // 驗證當前使用者沒有主持人標記
  const currentUserHost = this.page
    .locator('[data-testid="current-user"]')
    .locator('[data-testid="host-badge"]');
  await expect(currentUserHost).not.toBeVisible();
});

Then('我應該成功進入房間', async function (this: { page: Page }) {
  await expect(this.page.locator('[data-testid="room-content"]')).toBeVisible();
});

Then('我應該看到「找不到這個房間」頁面', async function (this: { page: Page }) {
  await expect(this.page.getByText('找不到這個房間')).toBeVisible();
});

Then('頁面應該有回到首頁的連結', async function (this: { page: Page }) {
  await expect(this.page.locator('a[href="/"]')).toBeVisible();
});

Then('房間代碼應該只包含英文字母和數字', async function (this: { page: Page }) {
  const codeElement = this.page.locator('[data-testid="room-code"]');
  const code = await codeElement.textContent();
  expect(code).toMatch(/^[A-Z0-9]{6}$/);
});

Then(
  '房間代碼不應該包含容易混淆的字元 {string}',
  async function (this: { page: Page }, excludeChars: string) {
    const codeElement = this.page.locator('[data-testid="room-code"]');
    const code = await codeElement.textContent();
    for (const char of excludeChars) {
      expect(code).not.toContain(char);
    }
  }
);
