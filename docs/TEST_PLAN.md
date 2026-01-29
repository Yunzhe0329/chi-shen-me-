# 測試計劃 (Test Plan)

**專案名稱**: 吃什麼 (Chi-Shen-Me)
**版本**: 1.0.0
**最後更新**: 2026-01-28

---

## 目錄

1. [測試策略概述](#1-測試策略概述)
2. [測試金字塔](#2-測試金字塔)
3. [測試工具選型](#3-測試工具選型)
4. [BDD Feature 檔案清單](#4-bdd-feature-檔案清單)
5. [E2E 測試場景](#5-e2e-測試場景)
6. [整合測試範圍](#6-整合測試範圍)
7. [單元測試範圍](#7-單元測試範圍)
8. [測試環境設定](#8-測試環境設定)
9. [測試執行流程](#9-測試執行流程)
10. [驗收標準](#10-驗收標準)

---

## 1. 測試策略概述

### 1.1 BDD (Behavior-Driven Development) 方法論

本專案採用 BDD 開發模式，測試策略遵循以下原則：

1. **Feature First** - 先撰寫 Feature 檔案定義預期行為
2. **Outside-In** - 從 E2E 測試開始，逐步向內實作
3. **Red-Green-Refactor** - 紅燈 → 綠燈 → 重構的循環
4. **Living Documentation** - Feature 檔案即是活文件

### 1.2 測試層級

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│   E2E Tests (BDD Features)                                  │
│   ├── 驗證完整使用者旅程                                      │
│   ├── 多人即時同步測試                                        │
│   └── 跨瀏覽器相容性                                          │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   Integration Tests                                         │
│   ├── Server Actions 測試                                   │
│   ├── Supabase 整合測試                                      │
│   └── React Hooks 測試                                       │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   Unit Tests                                                │
│   ├── 工具函式 (wheel-math, room-code)                       │
│   ├── 元件渲染測試                                           │
│   └── 型別驗證                                               │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 1.3 測試覆蓋目標

| 測試類型 | 覆蓋率目標 | 優先級 |
|----------|------------|--------|
| E2E (BDD) | 100% Feature Scenarios | 最高 |
| Integration | 80% Server Actions | 高 |
| Unit | 70% 工具函式 | 中 |
| Component | 50% 關鍵元件 | 中 |

---

## 2. 測試金字塔

```
                    ┌─────────────────┐
                    │   E2E Tests     │  數量: 最少
                    │   (Playwright   │  執行: 最慢
                    │    + BDD)       │  成本: 最高
                    │                 │  信心: 最高
                    └────────┬────────┘
                             │
              ┌──────────────┴──────────────┐
              │      Integration Tests       │  數量: 中等
              │      (Vitest + React         │  執行: 中等
              │       Testing Library)       │  成本: 中等
              │                              │  信心: 高
              └──────────────┬───────────────┘
                             │
    ┌────────────────────────┴────────────────────────┐
    │                   Unit Tests                     │  數量: 最多
    │                   (Vitest)                       │  執行: 最快
    │                                                  │  成本: 最低
    │                                                  │  信心: 中等
    └──────────────────────────────────────────────────┘
```

### 2.1 各層級數量分配

| 層級 | 預估測試數量 | 執行時間目標 |
|------|-------------|-------------|
| E2E | ~30 scenarios | < 5 分鐘 |
| Integration | ~40 tests | < 2 分鐘 |
| Unit | ~60 tests | < 30 秒 |

---

## 3. 測試工具選型

### 3.1 測試框架

| 工具 | 用途 | 版本 |
|------|------|------|
| **Playwright** | E2E 測試執行 | latest |
| **playwright-bdd** | BDD/Gherkin 整合 | latest |
| **Vitest** | 單元/整合測試 | latest |
| **@testing-library/react** | React 元件測試 | latest |
| **@testing-library/user-event** | 使用者互動模擬 | latest |
| **msw** | API Mock | latest |

### 3.2 安裝指令

```bash
# E2E 測試
npm install -D @playwright/test playwright-bdd

# 單元/整合測試
npm install -D vitest @vitest/ui @vitest/coverage-v8
npm install -D @testing-library/react @testing-library/jest-dom
npm install -D @testing-library/user-event
npm install -D jsdom

# API Mock (可選)
npm install -D msw
```

### 3.3 設定檔案

#### playwright.config.ts
```typescript
import { defineConfig, devices } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';

const testDir = defineBddConfig({
  features: 'features/**/*.feature',
  steps: 'e2e/steps/**/*.ts',
});

export default defineConfig({
  testDir,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['html'], ['list']],
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 5'] },
    },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },
});
```

#### vitest.config.ts
```typescript
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
    include: ['__tests__/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        '.next/',
        'e2e/',
        'features/',
      ],
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
```

---

## 4. BDD Feature 檔案清單

### 4.1 Feature 總覽

| Feature 檔案 | 描述 | Scenario 數量 |
|--------------|------|---------------|
| `room-creation.feature` | 建立房間 | 5 |
| `room-joining.feature` | 加入房間 | 6 |
| `restaurant-management.feature` | 餐廳管理 | 6 |
| `category-filtering.feature` | 分類篩選 | 4 |
| `wheel-spinning.feature` | 轉盤功能 | 5 |
| `realtime-sync.feature` | 即時同步 | 6 |
| **總計** | | **32** |

### 4.2 Feature 檔案位置

```
features/
├── room-creation.feature
├── room-joining.feature
├── restaurant-management.feature
├── category-filtering.feature
├── wheel-spinning.feature
└── realtime-sync.feature
```

### 4.3 Step Definitions 位置

```
e2e/
├── steps/
│   ├── common.steps.ts      # 共用步驟
│   ├── room.steps.ts        # 房間相關步驟
│   ├── restaurant.steps.ts  # 餐廳相關步驟
│   └── wheel.steps.ts       # 轉盤相關步驟
│
└── fixtures/
    └── multi-user.fixture.ts  # 多人測試 fixture
```

---

## 5. E2E 測試場景

### 5.1 房間建立 (room-creation.feature)

| Scenario | 描述 | 優先級 |
|----------|------|--------|
| 成功建立房間 | 輸入暱稱，成功建立並顯示房間資訊 | P0 |
| 暱稱不能為空 | 空白暱稱顯示錯誤訊息 | P1 |
| 暱稱長度限制 | 超過 20 字顯示錯誤 | P1 |
| 房間代碼格式 | 驗證產生的代碼為 6 碼英數字 | P1 |
| 建立者成為主持人 | 驗證 is_host 狀態 | P1 |

### 5.2 加入房間 (room-joining.feature)

| Scenario | 描述 | 優先級 |
|----------|------|--------|
| 透過連結加入 | 開啟連結後輸入暱稱加入 | P0 |
| 透過代碼加入 | 在首頁輸入代碼加入 | P0 |
| 房間不存在 | 顯示 404 頁面 | P1 |
| 房間已過期 | 顯示過期訊息 | P1 |
| 暱稱重複 | 顯示錯誤訊息 | P1 |
| 代碼格式錯誤 | 顯示格式錯誤訊息 | P2 |

### 5.3 餐廳管理 (restaurant-management.feature)

| Scenario | 描述 | 優先級 |
|----------|------|--------|
| 新增餐廳 | 輸入名稱和分類，成功新增 | P0 |
| 餐廳名稱不能為空 | 空白名稱顯示錯誤 | P1 |
| 餐廳名稱重複 | 同房間不可重複 | P1 |
| 刪除自己的餐廳 | 可以刪除自己新增的 | P1 |
| 無法刪除他人的餐廳 | 不顯示刪除按鈕 | P1 |
| 餐廳名稱長度限制 | 超過 50 字顯示錯誤 | P2 |

### 5.4 分類篩選 (category-filtering.feature)

| Scenario | 描述 | 優先級 |
|----------|------|--------|
| 預設全選 | 所有分類預設被選取 | P1 |
| 單選分類 | 只顯示選取分類的餐廳 | P1 |
| 多選分類 | 可同時選取多個分類 | P1 |
| 篩選影響轉盤 | 轉盤只顯示篩選後的餐廳 | P0 |

### 5.5 轉盤功能 (wheel-spinning.feature)

| Scenario | 描述 | 優先級 |
|----------|------|--------|
| 主持人發起轉盤 | 只有主持人可以發起 | P0 |
| 轉盤動畫播放 | 驗證動畫正確執行 | P1 |
| 顯示轉盤結果 | 動畫結束後顯示結果 | P0 |
| 再次轉盤 | 結果後可重新轉盤 | P1 |
| 餐廳不足 | 少於 2 個時按鈕 disabled | P1 |

### 5.6 即時同步 (realtime-sync.feature)

| Scenario | 描述 | 優先級 |
|----------|------|--------|
| 參與者加入通知 | 其他人收到加入通知 | P1 |
| 參與者離開通知 | 其他人收到離開通知 | P2 |
| 餐廳新增同步 | 新增餐廳即時顯示給其他人 | P0 |
| 餐廳刪除同步 | 刪除餐廳即時從其他人列表移除 | P1 |
| 轉盤開始同步 | 所有人同時看到轉盤旋轉 | P0 |
| 轉盤結果同步 | 所有人看到相同結果 | P0 |

---

## 6. 整合測試範圍

### 6.1 Server Actions 測試

| Action | 測試項目 |
|--------|----------|
| `createRoom` | 成功建立、暱稱驗證、回傳格式 |
| `joinRoom` | 成功加入、房間驗證、暱稱重複 |
| `addRestaurant` | 成功新增、名稱驗證、分類驗證 |
| `removeRestaurant` | 成功刪除、權限驗證 |
| `recordSpin` | 成功記錄、主持人驗證 |

### 6.2 測試範例

```typescript
// __tests__/actions/create-room.test.ts

import { describe, it, expect, beforeEach } from 'vitest';
import { createRoom } from '@/actions/create-room';

describe('createRoom', () => {
  it('should create a room with valid nickname', async () => {
    const result = await createRoom({ nickname: '小明' });

    expect(result.success).toBe(true);
    expect(result.data?.room.code).toHaveLength(6);
    expect(result.data?.participant.is_host).toBe(true);
  });

  it('should reject empty nickname', async () => {
    const result = await createRoom({ nickname: '' });

    expect(result.success).toBe(false);
    expect(result.error).toBe('請輸入暱稱');
  });

  it('should reject nickname longer than 20 characters', async () => {
    const result = await createRoom({
      nickname: '這是一個超過二十個字的暱稱測試用例'
    });

    expect(result.success).toBe(false);
    expect(result.error).toBe('暱稱不能超過 20 個字');
  });
});
```

### 6.3 Hooks 測試

| Hook | 測試項目 |
|------|----------|
| `useRoomChannel` | 連線建立、斷線處理、cleanup |
| `usePresence` | 追蹤自己、同步狀態、加入/離開事件 |
| `useRestaurants` | 初始載入、即時更新、錯誤處理 |
| `useSession` | 取得/建立 session、持久化 |

---

## 7. 單元測試範圍

### 7.1 工具函式

#### wheel-math.ts

```typescript
// __tests__/lib/wheel-math.test.ts

import { describe, it, expect } from 'vitest';
import {
  calculateSegmentAngle,
  calculateSpinTarget,
  getWinnerFromAngle,
  describeArc,
} from '@/lib/wheel-math';

describe('wheel-math', () => {
  describe('calculateSegmentAngle', () => {
    it('should divide 360 degrees evenly', () => {
      expect(calculateSegmentAngle(4)).toBe(90);
      expect(calculateSegmentAngle(6)).toBe(60);
      expect(calculateSegmentAngle(12)).toBe(30);
    });
  });

  describe('calculateSpinTarget', () => {
    it('should return angle with multiple rotations', () => {
      const target = calculateSpinTarget(0, 4);
      expect(target.targetAngle).toBeGreaterThan(360 * 5); // 至少 5 圈
    });

    it('should land on correct segment', () => {
      const target = calculateSpinTarget(2, 4);
      const winnerIndex = getWinnerFromAngle(target.targetAngle % 360, 4);
      expect(winnerIndex).toBe(2);
    });
  });

  describe('describeArc', () => {
    it('should generate valid SVG path', () => {
      const path = describeArc(100, 100, 80, 0, 90);
      expect(path).toContain('M');
      expect(path).toContain('A');
      expect(path).toContain('Z');
    });
  });
});
```

#### room-code.ts

```typescript
// __tests__/lib/room-code.test.ts

import { describe, it, expect } from 'vitest';
import { generateRoomCode, isValidRoomCode } from '@/lib/room-code';
import { ROOM_CODE_ALPHABET } from '@/lib/constants';

describe('room-code', () => {
  describe('generateRoomCode', () => {
    it('should generate 6-character code', () => {
      const code = generateRoomCode();
      expect(code).toHaveLength(6);
    });

    it('should only use allowed characters', () => {
      const code = generateRoomCode();
      for (const char of code) {
        expect(ROOM_CODE_ALPHABET).toContain(char);
      }
    });

    it('should generate unique codes', () => {
      const codes = new Set();
      for (let i = 0; i < 100; i++) {
        codes.add(generateRoomCode());
      }
      expect(codes.size).toBe(100);
    });
  });

  describe('isValidRoomCode', () => {
    it('should accept valid codes', () => {
      expect(isValidRoomCode('ABC123')).toBe(true);
      expect(isValidRoomCode('XYZ789')).toBe(true);
    });

    it('should reject invalid length', () => {
      expect(isValidRoomCode('ABC')).toBe(false);
      expect(isValidRoomCode('ABC12345')).toBe(false);
    });

    it('should reject invalid characters', () => {
      expect(isValidRoomCode('ABC10O')).toBe(false); // 0 和 O 不允許
      expect(isValidRoomCode('ABCIL1')).toBe(false); // I, L, 1 不允許
    });
  });
});
```

### 7.2 元件測試

#### WheelSegment

```typescript
// __tests__/components/wheel/wheel-segment.test.tsx

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { WheelSegment } from '@/components/wheel/wheel-segment';

describe('WheelSegment', () => {
  const defaultProps = {
    restaurant: { id: '1', name: '一蘭拉麵', category: '日式' },
    index: 0,
    total: 4,
    color: '#FF6B6B',
  };

  it('should render restaurant name', () => {
    render(
      <svg>
        <WheelSegment {...defaultProps} />
      </svg>
    );
    expect(screen.getByText('一蘭拉麵')).toBeInTheDocument();
  });

  it('should apply correct color', () => {
    const { container } = render(
      <svg>
        <WheelSegment {...defaultProps} />
      </svg>
    );
    const path = container.querySelector('path');
    expect(path).toHaveAttribute('fill', '#FF6B6B');
  });

  it('should truncate long names', () => {
    render(
      <svg>
        <WheelSegment
          {...defaultProps}
          restaurant={{ ...defaultProps.restaurant, name: '這是一個很長的餐廳名稱' }}
        />
      </svg>
    );
    expect(screen.getByText(/這是一個/)).toBeInTheDocument();
  });
});
```

---

## 8. 測試環境設定

### 8.1 測試資料庫

E2E 測試使用獨立的 Supabase 專案或本地 Supabase：

```bash
# 選項 1: 使用測試專案
NEXT_PUBLIC_SUPABASE_URL=https://test-xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=test-anon-key

# 選項 2: 本地 Supabase
npx supabase start
# 使用 local URLs
```

### 8.2 測試資料重置

每個 E2E 測試前清理資料：

```typescript
// e2e/fixtures/database.fixture.ts

import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY! // 需要 service key 來刪除資料
);

export async function cleanupTestData() {
  // 刪除測試房間 (級聯刪除會清理相關資料)
  await supabase
    .from('rooms')
    .delete()
    .like('code', 'TEST%');
}
```

### 8.3 多瀏覽器測試 Fixture

```typescript
// e2e/fixtures/multi-user.fixture.ts

import { test as base, BrowserContext, Page } from '@playwright/test';

interface MultiUserFixtures {
  hostContext: BrowserContext;
  hostPage: Page;
  guestContext: BrowserContext;
  guestPage: Page;
}

export const test = base.extend<MultiUserFixtures>({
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
});
```

---

## 9. 測試執行流程

### 9.1 本地開發

```bash
# 執行單元測試 (watch mode)
npm test

# 執行單元測試 (coverage)
npm test -- --coverage

# 執行 E2E 測試
npx playwright test

# 執行 E2E 測試 (UI mode)
npx playwright test --ui

# 執行特定 feature
npx playwright test --grep "建立房間"
```

### 9.2 CI 流程

```yaml
# .github/workflows/test.yml

name: Test

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

jobs:
  unit-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Run unit tests
        run: npm test -- --coverage

      - name: Upload coverage
        uses: codecov/codecov-action@v3

  e2e-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Install Playwright browsers
        run: npx playwright install --with-deps

      - name: Run E2E tests
        run: npx playwright test
        env:
          NEXT_PUBLIC_SUPABASE_URL: ${{ secrets.TEST_SUPABASE_URL }}
          NEXT_PUBLIC_SUPABASE_ANON_KEY: ${{ secrets.TEST_SUPABASE_ANON_KEY }}

      - name: Upload test report
        uses: actions/upload-artifact@v4
        if: always()
        with:
          name: playwright-report
          path: playwright-report/
```

### 9.3 測試優先執行順序

1. **Unit Tests** - 最快，先執行
2. **Integration Tests** - 中等速度
3. **E2E Tests** - 最慢，最後執行

### 9.4 Pre-commit Hook

```bash
# .husky/pre-commit
npx lint-staged
npm test -- --run --reporter=dot
```

---

## 10. 驗收標準

### 10.1 Feature 完成標準

每個 Feature 必須滿足：

- [ ] 所有 Scenarios 通過 (綠燈)
- [ ] 無 skipped 或 pending 測試
- [ ] 在 CI 環境中穩定通過 (無 flaky tests)

### 10.2 Release 標準

發布前必須滿足：

- [ ] 所有 E2E tests 通過
- [ ] 單元測試覆蓋率 >= 70%
- [ ] 無 P0 或 P1 bug
- [ ] 跨瀏覽器測試通過 (Chrome, Safari, Firefox)
- [ ] 行動裝置測試通過

### 10.3 效能標準

| 指標 | 目標 |
|------|------|
| E2E 測試總時間 | < 5 分鐘 |
| 單元測試總時間 | < 30 秒 |
| Flaky test 比例 | < 1% |

### 10.4 測試報告

每次 CI 執行產出：

1. **Unit Test Coverage Report** - HTML 格式
2. **Playwright HTML Report** - 含截圖和 trace
3. **Test Summary** - 通過/失敗數量

---

## 附錄 A: 測試 Checklist

### 新功能開發 Checklist

- [ ] 撰寫 Feature 檔案 (Gherkin)
- [ ] 撰寫 Step Definitions
- [ ] 執行 E2E 測試確認失敗 (紅燈)
- [ ] 實作功能
- [ ] 執行 E2E 測試確認通過 (綠燈)
- [ ] 撰寫必要的單元測試
- [ ] 確認測試覆蓋率
- [ ] 重構程式碼
- [ ] 確認所有測試仍然通過

### Bug 修復 Checklist

- [ ] 撰寫重現 bug 的測試
- [ ] 確認測試失敗 (紅燈)
- [ ] 修復 bug
- [ ] 確認測試通過 (綠燈)
- [ ] 確認沒有破壞其他測試

---

## 附錄 B: 常見測試模式

### B.1 等待即時同步

```typescript
// 等待元素出現 (來自即時同步)
await expect(page.getByText('小華 加入了房間')).toBeVisible({
  timeout: 5000
});
```

### B.2 多使用者操作

```typescript
// 主持人新增餐廳
await hostPage.fill('[data-testid="restaurant-name"]', '麥當勞');
await hostPage.click('[data-testid="add-restaurant"]');

// 等待來賓看到更新
await expect(guestPage.getByText('麥當勞')).toBeVisible();
```

### B.3 動畫等待

```typescript
// 等待轉盤動畫結束
await page.waitForSelector('[data-testid="spin-result"]', {
  state: 'visible',
  timeout: 10000  // 轉盤動畫約 5 秒
});
```
