import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';

const { Given, When, Then } = createBdd();

// 房間相關步驟
Given('已經有一個房間存在，代碼為 {string}', async ({ page: _page }, _code: string) => {
  // 這個步驟需要在測試環境中預先建立房間
  // 可以透過 API 或直接操作資料庫
  // 暫時跳過，在整合測試時實作
});

Given('該房間的主持人是 {string}', async ({ page: _page }, _hostName: string) => {
  // 設定房間主持人
});

When('我輸入房間代碼 {string}', async ({ page }, code: string) => {
  await page.fill('[data-testid="room-code-input"]', code);
});

When('我在暱稱對話框輸入 {string}', async ({ page }, nickname: string) => {
  await page.fill('[data-testid="nickname-dialog-input"]', nickname);
});

Then('我應該在參與者列表中看到 {string}', async ({ page }, nickname: string) => {
  await expect(page.locator('[data-testid="participant-list"]').getByText(nickname)).toBeVisible();
});

Then('我應該看到 {string} 被標記為主持人', async ({ page }, nickname: string) => {
  const hostBadge = page
    .locator('[data-testid="participant-list"]')
    .locator(`text=${nickname}`)
    .locator('xpath=..')
    .locator('[data-testid="host-badge"]');
  await expect(hostBadge).toBeVisible();
});

Then('我不應該被標記為主持人', async ({ page }) => {
  // 驗證當前使用者沒有主持人標記
  const currentUserHost = page
    .locator('[data-testid="current-user"]')
    .locator('[data-testid="host-badge"]');
  await expect(currentUserHost).not.toBeVisible();
});

Then('我應該成功進入房間', async ({ page }) => {
  await expect(page.locator('[data-testid="room-content"]')).toBeVisible();
});

Then('我應該看到「找不到這個房間」頁面', async ({ page }) => {
  await expect(page.getByText('找不到這個房間')).toBeVisible();
});

Then('頁面應該有回到首頁的連結', async ({ page }) => {
  await expect(page.locator('a[href="/"]')).toBeVisible();
});

Then('房間代碼應該只包含英文字母和數字', async ({ page }) => {
  const codeElement = page.locator('[data-testid="room-code"]');
  const code = await codeElement.textContent();
  expect(code).toMatch(/^[A-Z0-9]{6}$/);
});

Then('房間代碼不應該包含容易混淆的字元 {string}', async ({ page }, excludeChars: string) => {
  const codeElement = page.locator('[data-testid="room-code"]');
  const code = await codeElement.textContent();
  for (const char of excludeChars) {
    expect(code).not.toContain(char);
  }
});

Then('我應該看到暱稱輸入對話框', async ({ page }) => {
  await expect(page.locator('[data-testid="nickname-dialog"]')).toBeVisible();
});

Given('該房間已經過期', async ({ page: _page }) => {
  // 測試過期房間的場景
});

Then('我應該看到「房間已過期」訊息', async ({ page }) => {
  await expect(page.getByText('房間已過期')).toBeVisible();
});

Given('房間內已經有 {string}', async ({ page: _page }, _nickname: string) => {
  // 在多使用者測試中設定已有的參與者
});

Then('我應該看到錯誤訊息 {string} 並留在對話框', async ({ page }, message: string) => {
  await expect(page.getByText(message)).toBeVisible();
  await expect(page.locator('[data-testid="nickname-dialog"]')).toBeVisible();
});

Then('我應該看到房間代碼', async ({ page }) => {
  await expect(page.locator('[data-testid="room-code"]')).toBeVisible();
});

Then('我應該還是在暱稱輸入對話框', async ({ page }) => {
  await expect(page.locator('[data-testid="nickname-dialog"]')).toBeVisible();
});
