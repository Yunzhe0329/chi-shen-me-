/* eslint-disable react-hooks/rules-of-hooks */
import { test as base, BrowserContext, Page } from '@playwright/test';

/**
 * 多使用者測試 fixture
 * 用於測試即時同步功能，模擬多個使用者同時在房間內的情境
 */

interface MultiUserFixture {
  // 主持人 context 和 page
  hostContext: BrowserContext;
  hostPage: Page;
  // 參與者 context 和 page
  guestContext: BrowserContext;
  guestPage: Page;
  // 第二位參與者 (可選)
  guest2Context: BrowserContext;
  guest2Page: Page;
}

export const test = base.extend<MultiUserFixture>({
  hostContext: async ({ browser }, use) => {
    const context = await browser.newContext();
    await use(context);
    await context.close();
  },

  hostPage: async ({ hostContext }, use) => {
    const page = await hostContext.newPage();
    await use(page);
  },

  guestContext: async ({ browser }, use) => {
    const context = await browser.newContext();
    await use(context);
    await context.close();
  },

  guestPage: async ({ guestContext }, use) => {
    const page = await guestContext.newPage();
    await use(page);
  },

  guest2Context: async ({ browser }, use) => {
    const context = await browser.newContext();
    await use(context);
    await context.close();
  },

  guest2Page: async ({ guest2Context }, use) => {
    const page = await guest2Context.newPage();
    await use(page);
  },
});

export { expect } from '@playwright/test';

/**
 * 輔助函式：建立房間並取得房間代碼
 */
export async function createRoomAndGetCode(page: Page, nickname: string): Promise<string> {
  await page.goto('/');
  await page.fill('[data-testid="nickname-input"]', nickname);
  await page.click('[data-testid="create-room-btn"]');
  await page.waitForURL(/\/room\/[A-Z0-9]{6}/);

  const url = page.url();
  const code = url.split('/room/')[1];
  return code;
}

/**
 * 輔助函式：透過代碼加入房間
 */
export async function joinRoomWithCode(page: Page, code: string, nickname: string): Promise<void> {
  await page.goto(`/room/${code}`);
  await page.fill('[data-testid="nickname-dialog-input"]', nickname);
  await page.click('[data-testid="join-btn"]');
  await page.waitForSelector('[data-testid="room-content"]');
}

/**
 * 輔助函式：新增餐廳
 */
export async function addRestaurant(page: Page, name: string, category: string): Promise<void> {
  await page.fill('[data-testid="restaurant-name-input"]', name);
  await page.click('[data-testid="category-select"]');
  await page.click(`[data-value="${category}"]`);
  await page.click('[data-testid="add-restaurant-btn"]');
}
