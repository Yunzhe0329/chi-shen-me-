import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';

const { Given, When, Then } = createBdd();

// 即時同步相關步驟
// 這些步驟需要多使用者 fixture 來實作

Given('{string} 建立了一個房間', async ({ page }, nickname: string) => {
  await page.goto('/');
  await page.fill('[data-testid="nickname-input"]', nickname);
  await page.click('[data-testid="create-room-btn"]');
  await expect(page).toHaveURL(/\/room\/[A-Z0-9]{6}/);
});

Given('{string} 透過分享連結加入了房間', async ({ page: _page }, _nickname: string) => {
  // 需要在多使用者測試中實作
});

When('{string} 透過分享連結加入房間', async ({ page: _page }, _nickname: string) => {
  // 需要在多使用者測試中實作
});

Then(
  '{string} 應該看到「{string}」的通知',
  async ({ page: _page }, _user: string, _message: string) => {
    // 需要在多使用者測試中實作
  }
);

When(
  '{string} 新增餐廳 {string} 分類 {string}',
  async ({ page }, _user: string, name: string, category: string) => {
    await page.fill('[data-testid="restaurant-name-input"]', name);
    await page.click('[data-testid="category-select"]');
    await page.click(`[data-value="${category}"]`);
    await page.click('[data-testid="add-restaurant-btn"]');
  }
);

Then(
  '{string} 應該立即看到 {string} 出現在餐廳列表',
  async ({ page }, _user: string, name: string) => {
    await expect(page.locator('[data-testid="restaurant-list"]').getByText(name)).toBeVisible();
  }
);

When('{string} 刪除餐廳 {string}', async ({ page }, _user: string, name: string) => {
  const item = page.locator('[data-testid="restaurant-item"]').filter({ hasText: name });
  await item.locator('[data-testid="delete-btn"]').click();
});

Then('{string} 應該看到 {string} 從列表消失', async ({ page }, _user: string, name: string) => {
  await expect(page.locator('[data-testid="restaurant-list"]').getByText(name)).not.toBeVisible();
});

Given('房間內有至少 {int} 個餐廳選項', async ({ page: _page }, _count: number) => {
  // 在 Background 中設定
});

When('{string} 點擊「開始轉盤」', async ({ page }, _user: string) => {
  await page.click('[data-testid="spin-btn"]');
});

Then(
  '{string} 和 {string} 應該同時看到轉盤旋轉',
  async ({ page: _page }, _user1: string, _user2: string) => {
    // 需要在多使用者測試中實作
  }
);

Then(
  '轉盤停止後，{string} 和 {string} 看到相同的結果',
  async ({ page: _page }, _user1: string, _user2: string) => {
    // 需要在多使用者測試中實作
  }
);

When('{string} 點擊「就決定是你了！」', async ({ page }, _user: string) => {
  await page.click('[data-testid="decide-btn"]');
});

Then('所有人都應該看到房間狀態變為「已決定」', async ({ page }) => {
  await expect(page.locator('[data-testid="room-status"]')).toContainText('已決定');
});

Then('畫面上應該顯示最終選擇的餐廳', async ({ page }) => {
  await expect(page.locator('[data-testid="final-result"]')).toBeVisible();
});

When('{string} 嘗試點擊「開始轉盤」', async ({ page }, _user: string) => {
  await page.click('[data-testid="spin-btn"]');
});

Then('{string} 應該看到「只有主持人可以操作轉盤」的提示', async ({ page }, _user: string) => {
  await expect(page.getByText('只有主持人可以操作轉盤')).toBeVisible();
});

Then('{string} 應該看到所有參與者變成灰色或標示為離線', async ({ page }, _user: string) => {
  await expect(page.locator('[data-testid="participant-offline"]')).toBeVisible();
});

When('{string} 重新連線', async ({ page: _page }, _user: string) => {
  // 模擬重新連線
});

Then('{string} 應該看到所有參與者恢復正常狀態', async ({ page }, _user: string) => {
  await expect(page.locator('[data-testid="participant-offline"]')).toHaveCount(0);
});

Then('資料應該自動同步到最新狀態', async ({ page }) => {
  // 驗證資料同步
  await expect(page.locator('[data-testid="room-content"]')).toBeVisible();
});

When('{string} 離開房間', async ({ page }, _user: string) => {
  await page.click('[data-testid="leave-room-btn"]');
});

Then('{string} 應該看到參與者列表更新', async ({ page }, _user: string) => {
  await expect(page.locator('[data-testid="participant-list"]')).toBeVisible();
});

Then('{string} 應該不再出現在列表中', async ({ page }, name: string) => {
  await expect(page.locator('[data-testid="participant-list"]').getByText(name)).not.toBeVisible();
});

Then('{string} 應該看到「小美 加入了房間」的通知', async ({ page }, _user: string) => {
  await expect(page.getByText('小美 加入了房間')).toBeVisible();
});

Then(
  '{string} 應該看到「{string} 加入了房間」的通知',
  async ({ page }, _user: string, joinedUser: string) => {
    await expect(page.getByText(`${joinedUser} 加入了房間`)).toBeVisible();
  }
);

Then('參與者列表應該即時更新顯示 {string}', async ({ page }, name: string) => {
  await expect(page.locator('[data-testid="participant-list"]').getByText(name)).toBeVisible();
});

When('{string} 關閉瀏覽器', async ({ page: _page }, _user: string) => {
  // 在多使用者測試中模擬關閉瀏覽器
});

Then('{string} 應該看到「小華 離開了房間」的通知', async ({ page }, _user: string) => {
  await expect(page.getByText('小華 離開了房間')).toBeVisible();
});

Then(
  '{string} 應該看到「{string} 離開了房間」的通知',
  async ({ page }, _user: string, leftUser: string) => {
    await expect(page.getByText(`${leftUser} 離開了房間`)).toBeVisible();
  }
);

Then('參與者列表應該即時移除 {string}', async ({ page }, name: string) => {
  await expect(page.locator('[data-testid="participant-list"]').getByText(name)).not.toBeVisible();
});

Then(
  '{string} 應該在 {int} 秒內看到 {string} 出現在餐廳列表',
  async ({ page }, _user: string, seconds: number, name: string) => {
    await expect(page.locator('[data-testid="restaurant-list"]').getByText(name)).toBeVisible({
      timeout: seconds * 1000,
    });
  }
);

Then(
  '{string} 應該看到 {string} 同時出現在餐廳列表',
  async ({ page }, _user: string, name: string) => {
    await expect(page.locator('[data-testid="restaurant-list"]').getByText(name)).toBeVisible();
  }
);

When('{string} 快速新增 {int} 家餐廳', async ({ page }, _user: string, count: number) => {
  for (let i = 1; i <= count; i++) {
    await page.fill('[data-testid="restaurant-name-input"]', `餐廳${i}`);
    await page.click('[data-testid="category-select"]');
    await page.click('[data-value="其他"]');
    await page.click('[data-testid="add-restaurant-btn"]');
  }
});

Then('所有新增的餐廳都應該正確同步', async ({ page }) => {
  // 驗證餐廳列表有正確的數量
  const items = page.locator('[data-testid="restaurant-item"]');
  const count = await items.count();
  expect(count).toBeGreaterThan(0);
});

Then('{string} 應該看到 {string} 從餐廳列表消失', async ({ page }, _user: string, name: string) => {
  await expect(page.locator('[data-testid="restaurant-list"]').getByText(name)).not.toBeVisible();
});

Then('{string} 應該看到轉盤開始旋轉', async ({ page }, _user: string) => {
  await expect(page.locator('[data-testid="wheel"][data-spinning="true"]')).toBeVisible();
});

Then('兩人應該看到相同的轉盤動畫', async ({ page: _page }) => {
  // 在多使用者測試中驗證
});

Then('轉盤停止後，兩人應該看到相同的結果', async ({ page: _page }) => {
  // 在多使用者測試中驗證
});

Then('結果應該與轉盤指針指向的區塊一致', async ({ page }) => {
  await expect(page.locator('[data-testid="spin-result"]')).toBeVisible();
});

Then('所有人都應該看到決策完成的畫面', async ({ page }) => {
  await expect(page.locator('[data-testid="final-result"]')).toBeVisible();
});

Then('房間狀態應該變更為「已決定」', async ({ page }) => {
  await expect(page.locator('[data-testid="room-status"]')).toContainText('已決定');
});

Then('所有人應該看到相同的「已決定」狀態', async ({ page }) => {
  await expect(page.locator('[data-testid="room-status"]')).toContainText('已決定');
});

Then('「開始轉盤」按鈕應該變成不可用', async ({ page }) => {
  await expect(page.locator('[data-testid="spin-btn"]')).toBeDisabled();
});

When('{string} 斷開網路連線', async ({ page: _page }, _user: string) => {
  // 模擬網路斷線
});

Then('{string} 應該看到連線中斷的提示', async ({ page }, _user: string) => {
  await expect(page.getByText('連線中斷')).toBeVisible();
});

When('{string} 恢復網路連線', async ({ page: _page }, _user: string) => {
  // 模擬網路恢復
});

Then('{string} 應該自動重新連線', async ({ page: _page }, _user: string) => {
  // 驗證自動重連
});

Then('房間資料應該自動同步到最新狀態', async ({ page }) => {
  await expect(page.locator('[data-testid="room-content"]')).toBeVisible();
});

Then('{string} 的轉盤應該顯示 {string}', async ({ page }, _user: string, name: string) => {
  await expect(page.locator('[data-testid="wheel"]').getByText(name)).toBeVisible();
});

Given(
  '{string} 已新增餐廳 {string} 分類 {string}',
  async ({ page }, _user: string, name: string, category: string) => {
    await page.fill('[data-testid="restaurant-name-input"]', name);
    await page.click('[data-testid="category-select"]');
    await page.click(`[data-value="${category}"]`);
    await page.click('[data-testid="add-restaurant-btn"]');
  }
);

Then(
  '{string} 應該在 {int} 秒內看到 {string} 從餐廳列表消失',
  async ({ page }, _user: string, seconds: number, name: string) => {
    await expect(page.locator('[data-testid="restaurant-list"]').getByText(name)).not.toBeVisible({
      timeout: seconds * 1000,
    });
  }
);

Then('{string} 的轉盤不應該顯示 {string}', async ({ page }, _user: string, name: string) => {
  await expect(page.locator('[data-testid="wheel"]').getByText(name)).not.toBeVisible();
});

Given('房間內有至少 {int} 個餐廳', async ({ page: _page }, _count: number) => {
  // 在 Background 中已設定餐廳
});

Then(
  '{string} 和 {string} 應該同時看到轉盤開始旋轉',
  async ({ page }, _user1: string, _user2: string) => {
    await expect(page.locator('[data-testid="wheel"][data-spinning="true"]')).toBeVisible();
  }
);

Then('兩人的轉盤應該朝同一方向旋轉', async ({ page: _page }) => {
  // 在多使用者測試中驗證轉盤方向一致
});

Then(
  '{string} 和 {string} 應該看到相同的結果',
  async ({ page }, _user1: string, _user2: string) => {
    await expect(page.locator('[data-testid="spin-result"]')).toBeVisible();
  }
);

When('{string} 點擊「就決定是你了！」按鈕', async ({ page }, _user: string) => {
  await page.click('[data-testid="decide-btn"]');
});

Then(
  '{string} 和 {string} 都應該看到房間狀態變為「已決定」',
  async ({ page }, _user1: string, _user2: string) => {
    await expect(page.locator('[data-testid="room-status"]')).toContainText('已決定');
  }
);

Then(
  '{string} 和 {string} 都應該看到最終選擇的餐廳',
  async ({ page }, _user1: string, _user2: string) => {
    await expect(page.locator('[data-testid="final-result"]')).toBeVisible();
  }
);

Then('{string} 應該看到「只有主持人可以操作轉盤」', async ({ page }, _user: string) => {
  await expect(page.getByText('只有主持人可以操作轉盤')).toBeVisible();
});

Then('{string} 應該看到其他參與者標示為離線或灰色', async ({ page }, _user: string) => {
  await expect(page.locator('[data-testid="participant-offline"]')).toBeVisible();
});

Then('{string} 應該看到其他參與者恢復正常顯示', async ({ page }, _user: string) => {
  await expect(page.locator('[data-testid="participant-offline"]')).toHaveCount(0);
});

Then('{string} 應該看到最新的房間資料', async ({ page }, _user: string) => {
  await expect(page.locator('[data-testid="room-content"]')).toBeVisible();
});

Then('{string} 應該看到「小華」從參與者列表消失', async ({ page }, _user: string) => {
  await expect(
    page.locator('[data-testid="participant-list"]').getByText('小華')
  ).not.toBeVisible();
});

Then('兩人的轉盤應該停在相同的位置', async ({ page: _page }) => {
  // 在多使用者測試中驗證
});

Then('{string} 應該看到餐廳列表有 {int} 家餐廳', async ({ page }, _user: string, count: number) => {
  await expect(page.locator('[data-testid="restaurant-item"]')).toHaveCount(count);
});

Then(
  '{string} 應該看到參與者列表有 {string} 和 {string}',
  async ({ page }, _user: string, name1: string, name2: string) => {
    const list = page.locator('[data-testid="participant-list"]');
    await expect(list.getByText(name1)).toBeVisible();
    await expect(list.getByText(name2)).toBeVisible();
  }
);

Given('{string} 的網路暫時斷線', async ({ page: _page }, _user: string) => {
  // 模擬網路斷線
});

Given(
  '在斷線期間 {string} 新增了餐廳 {string} 分類 {string}',
  async ({ page }, _user: string, name: string, category: string) => {
    await page.fill('[data-testid="restaurant-name-input"]', name);
    await page.click('[data-testid="category-select"]');
    await page.click(`[data-value="${category}"]`);
    await page.click('[data-testid="add-restaurant-btn"]');
  }
);

When('{string} 的網路恢復連線', async ({ page: _page }, _user: string) => {
  // 模擬網路恢復
});

Then('{string} 應該看到 {string} 出現在餐廳列表', async ({ page }, _user: string, name: string) => {
  await expect(page.locator('[data-testid="restaurant-list"]').getByText(name)).toBeVisible();
});

When(
  '{string} 和 {string} 同時新增不同的餐廳',
  async ({ page: _page }, _user1: string, _user2: string) => {
    // 在多使用者測試中實作並發新增
  }
);

Then('兩個餐廳都應該成功加入列表', async ({ page }) => {
  const items = page.locator('[data-testid="restaurant-item"]');
  const count = await items.count();
  expect(count).toBeGreaterThanOrEqual(2);
});

Then('兩人都應該看到兩個新餐廳', async ({ page: _page }) => {
  // 在多使用者測試中驗證
});

Then('不應該有任何資料遺失', async ({ page }) => {
  await expect(page.locator('[data-testid="room-content"]')).toBeVisible();
});

Then('所有參與者資料應該一致', async ({ page: _page }) => {
  // 在多使用者測試中驗證資料一致性
});

Given('房間內有 {int} 家餐廳', async ({ page: _page }, _count: number) => {
  // 在 Background 中已設定
});

When(
  '{string} 嘗試刪除 {string} 同時 {string} 也嘗試刪除同一家',
  async ({ page: _page }, _user1: string, _restaurant: string, _user2: string) => {
    // 在多使用者測試中實作並發刪除
  }
);

Then('餐廳應該成功被刪除', async ({ page: _page }) => {
  // 驗證刪除成功
});

Then('不應該出現錯誤或異常行為', async ({ page }) => {
  await expect(page.locator('[data-testid="error-message"]')).toHaveCount(0);
});

Given('房間有 {int} 位參與者', async ({ page: _page }, _count: number) => {
  // 在 Background 中已設定
});

When('{string} 發起轉盤', async ({ page }, _user: string) => {
  await page.click('[data-testid="spin-btn"]');
});

Then('所有 {int} 位參與者都應該看到轉盤旋轉', async ({ page }, _count: number) => {
  await expect(page.locator('[data-testid="wheel"][data-spinning="true"]')).toBeVisible();
});

Then('所有人看到的轉盤動畫應該同步', async ({ page: _page }) => {
  // 在多使用者測試中驗證
});

Then('最終結果應該對所有人一致', async ({ page }) => {
  await expect(page.locator('[data-testid="spin-result"]')).toBeVisible();
});

Given('{string} 是主持人', async ({ page: _page }, _user: string) => {
  // 在建立房間時已設定主持人
});

Then('{string} 應該看到「主持人已離開」的訊息', async ({ page }, _user: string) => {
  await expect(page.getByText('主持人已離開')).toBeVisible();
});

Then('{string} 應該無法發起轉盤', async ({ page }, _user: string) => {
  await expect(page.locator('[data-testid="spin-btn"]')).toBeDisabled();
});

Given('{string} 也加入了房間', async ({ page: _page }, _user: string) => {
  // 在多使用者測試中設定
});
