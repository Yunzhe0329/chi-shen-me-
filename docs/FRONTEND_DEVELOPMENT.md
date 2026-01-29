# 前端開發文件 (Frontend Development Guide)

**專案名稱**: 吃什麼 (Chi-Shen-Me)
**版本**: 1.0.0
**最後更新**: 2026-01-28

---

## 目錄

1. [技術架構](#1-技術架構)
2. [專案結構](#2-專案結構)
3. [頁面路由規劃](#3-頁面路由規劃)
4. [元件樹與狀態管理](#4-元件樹與狀態管理)
5. [UI/UX 規範](#5-uiux-規範)
6. [即時同步策略](#6-即時同步策略)
7. [效能最佳化策略](#7-效能最佳化策略)
8. [開發規範](#8-開發規範)

---

## 1. 技術架構

### 1.1 技術選型

| 類別 | 技術 | 版本 | 用途 |
|------|------|------|------|
| 框架 | Next.js | 14+ | React 全端框架，App Router |
| 語言 | TypeScript | 5.x | 型別安全 |
| 樣式 | Tailwind CSS | 3.x | Utility-first CSS |
| UI 元件庫 | shadcn/ui | latest | 無障礙 UI 元件 |
| 動畫 | Framer Motion | 11.x | 轉盤旋轉動畫 |
| 即時通訊 | Supabase Realtime | - | WebSocket 連線 |
| ID 產生 | nanoid | 5.x | 房間代碼產生 |
| 套件管理 | npm | 10.x | 依賴管理 |

### 1.2 架構圖

```
┌─────────────────────────────────────────────────────────────────┐
│                         Browser (Client)                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                    Next.js App Router                      │   │
│  │                                                            │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────────┐   │   │
│  │  │  Server     │  │  Client     │  │  Server         │   │   │
│  │  │  Components │  │  Components │  │  Actions        │   │   │
│  │  │             │  │             │  │                 │   │   │
│  │  │  - page.tsx │  │  - Forms    │  │  - createRoom   │   │   │
│  │  │  - layout   │  │  - Wheel    │  │  - joinRoom     │   │   │
│  │  │             │  │  - Lists    │  │  - addRestaurant│   │   │
│  │  └──────┬──────┘  └──────┬──────┘  └────────┬────────┘   │   │
│  │         │                │                   │             │   │
│  │         │         ┌──────▼──────┐           │             │   │
│  │         │         │   Hooks     │           │             │   │
│  │         │         │             │           │             │   │
│  │         │         │ useRoomChannel          │             │   │
│  │         │         │ usePresence │           │             │   │
│  │         │         │ useRestaurants          │             │   │
│  │         │         └──────┬──────┘           │             │   │
│  │         │                │                   │             │   │
│  │         └────────────────┼───────────────────┘             │   │
│  │                          │                                 │   │
│  │                   ┌──────▼──────┐                         │   │
│  │                   │  Supabase   │                         │   │
│  │                   │   Client    │                         │   │
│  │                   └──────┬──────┘                         │   │
│  │                          │                                 │   │
│  └──────────────────────────┼────────────────────────────────┘   │
│                             │ WebSocket + HTTPS                  │
└─────────────────────────────┼────────────────────────────────────┘
                              │
                      ┌───────▼───────┐
                      │   Supabase    │
                      │   Cloud       │
                      └───────────────┘
```

### 1.3 渲染策略

| 頁面/元件 | 渲染方式 | 理由 |
|-----------|----------|------|
| `/` 首頁 | SSG (Static) | 內容固定，可快取 |
| `/room/[code]` | SSR | 需要驗證房間存在 + 載入初始資料 |
| `RoomClient` | CSR | 即時互動、WebSocket 連線 |
| 轉盤元件 | CSR | 動畫需要 client-side rendering |

---

## 2. 專案結構

```
src/
├── app/                              # Next.js App Router
│   ├── layout.tsx                    # Root layout
│   ├── page.tsx                      # 首頁 (/)
│   ├── globals.css                   # 全域樣式
│   ├── not-found.tsx                 # 全域 404 頁面
│   │
│   └── room/
│       └── [code]/
│           ├── page.tsx              # 房間頁面 (Server Component)
│           ├── loading.tsx           # 載入 skeleton
│           └── not-found.tsx         # 房間不存在頁面
│
├── components/
│   ├── ui/                           # shadcn/ui 元件
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── dialog.tsx
│   │   ├── badge.tsx
│   │   ├── select.tsx
│   │   ├── toast.tsx
│   │   ├── toaster.tsx
│   │   └── card.tsx
│   │
│   ├── home/                         # 首頁專用元件
│   │   ├── create-room-form.tsx      # 建立房間表單
│   │   └── join-room-form.tsx        # 加入房間表單
│   │
│   ├── room/                         # 房間頁面專用元件
│   │   ├── room-client.tsx           # 房間主要 Client Component
│   │   ├── nickname-dialog.tsx       # 暱稱輸入對話框
│   │   ├── participant-list.tsx      # 參與者列表
│   │   ├── restaurant-form.tsx       # 新增餐廳表單
│   │   ├── restaurant-list.tsx       # 餐廳列表
│   │   ├── category-filter.tsx       # 分類篩選器
│   │   ├── share-link.tsx            # 分享連結
│   │   └── spin-button.tsx           # 開始轉盤按鈕
│   │
│   └── wheel/                        # 轉盤元件
│       ├── roulette-wheel.tsx        # 轉盤主元件
│       ├── wheel-segment.tsx         # 扇形區塊
│       ├── wheel-pointer.tsx         # 指針
│       └── spin-result.tsx           # 結果顯示
│
├── hooks/                            # 自定義 Hooks
│   ├── use-room-channel.ts           # Supabase channel 管理
│   ├── use-presence.ts               # 在線狀態追蹤
│   ├── use-restaurants.ts            # 餐廳即時同步
│   └── use-session.ts                # Session ID 管理
│
├── lib/                              # 工具函式
│   ├── supabase/
│   │   ├── client.ts                 # Browser Supabase client
│   │   └── server.ts                 # Server Supabase client
│   │
│   ├── room-code.ts                  # 房間代碼產生器
│   ├── constants.ts                  # 常數定義
│   ├── session.ts                    # sessionStorage 管理
│   └── wheel-math.ts                 # 轉盤數學計算
│
├── types/                            # TypeScript 型別
│   ├── database.ts                   # Supabase 資料庫型別
│   ├── room.ts                       # 應用程式型別
│   └── realtime.ts                   # 即時事件型別
│
└── actions/                          # Server Actions
    ├── create-room.ts                # 建立房間
    ├── join-room.ts                  # 加入房間
    ├── add-restaurant.ts             # 新增餐廳
    ├── remove-restaurant.ts          # 刪除餐廳
    └── record-spin.ts                # 記錄轉盤結果
```

---

## 3. 頁面路由規劃

### 3.1 路由表

| 路由 | 檔案 | 描述 | 渲染 |
|------|------|------|------|
| `/` | `app/page.tsx` | 首頁：建立/加入房間 | Static |
| `/room/[code]` | `app/room/[code]/page.tsx` | 房間頁面 | SSR |
| 404 | `app/not-found.tsx` | 全域 404 | Static |
| 404 (房間) | `app/room/[code]/not-found.tsx` | 房間不存在 | Static |

### 3.2 頁面詳細說明

#### 3.2.1 首頁 (`/`)

**職責**：
- 展示應用程式介紹
- 提供建立房間入口
- 提供加入房間入口

**佈局**：
```
┌────────────────────────────────────────┐
│              🎲 吃什麼                  │
│         讓轉盤幫你決定今天吃什麼！        │
├────────────────────────────────────────┤
│                                        │
│  ┌─────────────────┐ ┌───────────────┐ │
│  │   建立房間       │ │   加入房間     │ │
│  │                 │ │               │ │
│  │  暱稱: [____]   │ │ 代碼: [____]  │ │
│  │                 │ │               │ │
│  │  [ 建立房間 ]    │ │ [ 加入房間 ]   │ │
│  └─────────────────┘ └───────────────┘ │
│                                        │
└────────────────────────────────────────┘
```

#### 3.2.2 房間頁面 (`/room/[code]`)

**職責**：
- 顯示房間資訊
- 管理參與者
- 管理餐廳列表
- 顯示轉盤
- 處理即時同步

**佈局 (桌面)**：
```
┌────────────────────────────────────────────────────────────────┐
│  🎲 吃什麼 - 房間 HK7X3P                    [ 複製連結 ]       │
├───────────────────────────────────┬────────────────────────────┤
│                                   │                            │
│                                   │   👥 參與者 (3人)          │
│          🎡 轉盤                   │   ┌──────────────────┐    │
│                                   │   │ ⭐ 小明 (主持人)  │    │
│     ┌─────────────────┐           │   │ 🟢 小華          │    │
│     │                 │           │   │ 🟢 小美          │    │
│     │   [轉盤 SVG]    │           │   └──────────────────┘    │
│     │                 │           │                            │
│     └─────────────────┘           ├────────────────────────────┤
│                                   │                            │
│     [ 🎲 開始轉盤! ]               │   🏷️ 篩選分類              │
│                                   │   [日式][中式][美式]...    │
│                                   │                            │
│                                   ├────────────────────────────┤
│                                   │                            │
│                                   │   🍽️ 餐廳列表 (5家)        │
│                                   │   ┌──────────────────┐    │
│                                   │   │ 一蘭拉麵 [日式] 🗑 │    │
│                                   │   │ 鼎泰豐   [中式]   │    │
│                                   │   │ 麥當勞   [美式] 🗑 │    │
│                                   │   └──────────────────┘    │
│                                   │                            │
│                                   │   + 新增餐廳               │
│                                   │   [餐廳名稱] [分類▼] [新增]│
│                                   │                            │
└───────────────────────────────────┴────────────────────────────┘
```

**佈局 (手機)**：
```
┌──────────────────────────┐
│  🎲 房間 HK7X3P  [分享]  │
├──────────────────────────┤
│                          │
│      🎡 轉盤             │
│   ┌──────────────┐      │
│   │  [轉盤 SVG]  │      │
│   └──────────────┘      │
│                          │
│  [ 🎲 開始轉盤! ]        │
│                          │
├──────────────────────────┤
│  👥 參與者 (3)  ▼        │
├──────────────────────────┤
│  🏷️ 篩選 [日式][中式]... │
├──────────────────────────┤
│  🍽️ 餐廳列表             │
│  ┌────────────────┐     │
│  │ 一蘭拉麵 [日式]🗑│     │
│  │ 鼎泰豐   [中式] │     │
│  └────────────────┘     │
│                          │
│  + 新增餐廳              │
│  [名稱] [分類▼] [新增]   │
└──────────────────────────┘
```

---

## 4. 元件樹與狀態管理

### 4.1 元件樹

```
App (layout.tsx)
├── Toaster (全域 toast 通知)
│
├── HomePage (page.tsx) [Server]
│   ├── CreateRoomForm [Client]
│   │   └── (uses: createRoom server action)
│   └── JoinRoomForm [Client]
│       └── (uses: joinRoom server action)
│
└── RoomPage (room/[code]/page.tsx) [Server]
    ├── NicknameDialog [Client] (if no session)
    │
    └── RoomClient [Client] ← 主要狀態管理中樞
        │
        ├── ShareLink
        │
        ├── ParticipantList
        │   └── (subscribes: usePresence)
        │
        ├── CategoryFilter
        │   └── (local state: selectedCategories)
        │
        ├── RestaurantList
        │   ├── RestaurantItem × N
        │   └── (subscribes: useRestaurants)
        │
        ├── RestaurantForm
        │   └── (uses: addRestaurant server action)
        │
        ├── RouletteWheel
        │   ├── WheelSegment × N
        │   └── WheelPointer
        │
        ├── SpinButton
        │   └── (broadcasts: spin event)
        │
        └── SpinResult (conditional)
            └── (shows after spin completes)
```

### 4.2 狀態管理策略

本專案採用 **「Server State + Local State」** 的簡單策略，不使用全域狀態管理庫。

#### 4.2.1 狀態分類

| 狀態類型 | 儲存位置 | 範例 |
|----------|----------|------|
| Server State | Supabase + React Query/SWR 或直接 fetch | 房間資料、參與者、餐廳列表 |
| Real-time State | Supabase Realtime + React State | 在線狀態、轉盤事件 |
| UI State | React useState | 表單輸入、對話框開關、篩選條件 |
| Session State | sessionStorage | session_id, participant_id |

#### 4.2.2 RoomClient 狀態結構

```typescript
// room-client.tsx

// Server State (從 props 初始化，由 realtime 更新)
const [participants, setParticipants] = useState<Participant[]>(initialParticipants);
const [restaurants, setRestaurants] = useState<Restaurant[]>(initialRestaurants);

// Real-time State
const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());
const [isSpinning, setIsSpinning] = useState(false);
const [spinResult, setSpinResult] = useState<Restaurant | null>(null);
const [wheelRotation, setWheelRotation] = useState(0);

// UI State (local)
const [selectedCategories, setSelectedCategories] = useState<Set<string>>(new Set(ALL_CATEGORIES));
const [showResult, setShowResult] = useState(false);

// Session State (from hook)
const { sessionId, participantId, isHost } = useSession(roomCode);
```

### 4.3 資料流向

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│   ┌─────────────────┐                                       │
│   │  Server Action  │ ←── User Action (form submit)         │
│   │  (mutation)     │                                       │
│   └────────┬────────┘                                       │
│            │                                                │
│            ▼                                                │
│   ┌─────────────────┐                                       │
│   │    Supabase     │                                       │
│   │    Database     │                                       │
│   └────────┬────────┘                                       │
│            │                                                │
│            │ Postgres Changes / Broadcast                   │
│            ▼                                                │
│   ┌─────────────────┐                                       │
│   │  Realtime Hook  │                                       │
│   │  (subscription) │                                       │
│   └────────┬────────┘                                       │
│            │                                                │
│            ▼                                                │
│   ┌─────────────────┐                                       │
│   │  React State    │ ──► UI Update                         │
│   │  (setState)     │                                       │
│   └─────────────────┘                                       │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 5. UI/UX 規範

### 5.1 設計系統

#### 5.1.1 色彩

```css
/* 主要色彩 */
--primary: #6366f1;         /* Indigo - 主要按鈕、強調 */
--primary-hover: #4f46e5;

/* 語意色彩 */
--success: #22c55e;         /* 綠色 - 成功、在線 */
--warning: #f59e0b;         /* 黃色 - 警告 */
--error: #ef4444;           /* 紅色 - 錯誤 */

/* 分類色彩 (轉盤) */
--category-japanese: #FF6B6B;   /* 日式 - 紅 */
--category-chinese: #FFD93D;    /* 中式 - 黃 */
--category-american: #6BCB77;   /* 美式 - 綠 */
--category-korean: #4D96FF;     /* 韓式 - 藍 */
--category-italian: #FF8C32;    /* 義式 - 橙 */
--category-thai: #A66CFF;       /* 泰式 - 紫 */
--category-sea: #00D9FF;        /* 東南亞 - 青 */
--category-dessert: #FF6FD8;    /* 甜點 - 粉 */
--category-drink: #36CFC9;      /* 飲料 - 藍綠 */
--category-snack: #FFA940;      /* 小吃 - 橘 */
--category-other: #8C8C8C;      /* 其他 - 灰 */
```

#### 5.1.2 字型

```css
/* 主要字型 */
font-family: 'Noto Sans TC', system-ui, -apple-system, sans-serif;

/* 字級 */
--text-xs: 0.75rem;    /* 12px - 標籤、說明 */
--text-sm: 0.875rem;   /* 14px - 內文 */
--text-base: 1rem;     /* 16px - 標準 */
--text-lg: 1.125rem;   /* 18px - 小標題 */
--text-xl: 1.25rem;    /* 20px - 標題 */
--text-2xl: 1.5rem;    /* 24px - 頁面標題 */
--text-3xl: 1.875rem;  /* 30px - 結果顯示 */
```

#### 5.1.3 間距

使用 Tailwind 預設的 spacing scale (4px 為基準)。

### 5.2 元件規範

#### 5.2.1 按鈕

| 類型 | 使用情境 | 樣式 |
|------|----------|------|
| Primary | 主要動作（建立房間、開始轉盤） | 實心、主色背景 |
| Secondary | 次要動作（加入房間） | 空心、邊框 |
| Ghost | 輔助動作（複製連結） | 無邊框 |
| Destructive | 刪除動作 | 紅色 |

#### 5.2.2 表單輸入

- 所有輸入框使用 shadcn/ui Input
- 必填欄位顯示 `*`
- 錯誤時顯示紅色邊框 + 錯誤訊息

#### 5.2.3 卡片

- 使用 shadcn/ui Card
- 圓角: `rounded-lg` (8px)
- 陰影: `shadow-sm`

### 5.3 響應式設計

| Breakpoint | 寬度 | 佈局 |
|------------|------|------|
| Mobile | < 768px | 單欄，垂直堆疊 |
| Tablet | 768px - 1024px | 彈性佈局 |
| Desktop | >= 1024px | 雙欄，轉盤在左 |

```css
/* Tailwind breakpoints */
sm: 640px
md: 768px
lg: 1024px
xl: 1280px
```

### 5.4 互動回饋

| 互動 | 回饋 |
|------|------|
| 按鈕點擊 | hover 變色 + active 縮放 |
| 表單提交 | loading 狀態 (spinner) |
| 複製連結 | Toast 提示 "已複製" |
| 新增餐廳 | 列表即時更新 + 輕微動畫 |
| 轉盤開始 | 按鈕 disabled + 轉盤旋轉 |
| 轉盤結果 | 彈出結果卡片 + 慶祝效果 |

### 5.5 載入狀態

- 頁面載入: 使用 Next.js `loading.tsx` 顯示 skeleton
- 按鈕載入: 顯示 spinner + disabled
- 列表載入: skeleton cards

### 5.6 錯誤處理

- 表單驗證錯誤: inline 錯誤訊息（紅色）
- API 錯誤: Toast 通知
- 房間不存在: 專屬 404 頁面
- 網路斷線: Banner 提示

---

## 6. 即時同步策略

### 6.1 Supabase Realtime 架構

每個房間使用一個 channel: `room:{code}`

```typescript
// hooks/use-room-channel.ts
const channel = supabase.channel(`room:${roomCode}`, {
  config: {
    broadcast: { self: true },
    presence: { key: sessionId }
  }
});
```

### 6.2 三種即時機制

#### 6.2.1 Broadcast - 轉盤事件

**用途**: 所有參與者同步看到轉盤旋轉

**事件類型**:
```typescript
// types/realtime.ts
type SpinEvent = {
  type: 'SPIN_START';
  payload: {
    winnerId: string;
    targetAngle: number;
    duration: number;
  };
};

type RoomStatusEvent = {
  type: 'ROOM_STATUS';
  payload: {
    status: 'waiting' | 'spinning' | 'decided';
  };
};
```

**流程**:
1. 主持人點擊轉盤 → 隨機選出結果
2. 計算 `targetAngle` (多圈 + 偏移)
3. Broadcast `SPIN_START` 事件
4. 所有 client 同時開始動畫
5. 動畫結束 → 顯示結果

#### 6.2.2 Presence - 在線追蹤

**用途**: 顯示誰在房間內 + 加入/離開通知

```typescript
// hooks/use-presence.ts
channel
  .on('presence', { event: 'sync' }, () => {
    const state = channel.presenceState();
    updateOnlineUsers(state);
  })
  .on('presence', { event: 'join' }, ({ newPresences }) => {
    showToast(`${newPresences[0].nickname} 加入了房間`);
  })
  .on('presence', { event: 'leave' }, ({ leftPresences }) => {
    showToast(`${leftPresences[0].nickname} 離開了房間`);
  });

// 追蹤自己
channel.track({
  nickname: currentUser.nickname,
  participantId: currentUser.id
});
```

#### 6.2.3 Postgres Changes - 餐廳同步

**用途**: 餐廳新增/刪除即時同步

```typescript
// hooks/use-restaurants.ts
channel
  .on(
    'postgres_changes',
    {
      event: '*',
      schema: 'public',
      table: 'restaurants',
      filter: `room_id=eq.${roomId}`
    },
    (payload) => {
      if (payload.eventType === 'INSERT') {
        addRestaurant(payload.new);
      } else if (payload.eventType === 'DELETE') {
        removeRestaurant(payload.old.id);
      }
    }
  );
```

### 6.3 連線生命週期

```typescript
// room-client.tsx
useEffect(() => {
  const channel = supabase.channel(`room:${roomCode}`, config);

  channel
    .on('broadcast', { event: 'spin' }, handleSpin)
    .on('presence', { event: 'sync' }, handlePresenceSync)
    .on('postgres_changes', { ... }, handleRestaurantChange)
    .subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        await channel.track({ nickname, participantId });
        setIsConnected(true);
      }
    });

  return () => {
    channel.untrack();
    supabase.removeChannel(channel);
  };
}, [roomCode, nickname, participantId]);
```

### 6.4 錯誤處理與重連

- Supabase client 內建自動重連機制
- 斷線時顯示 "連線中..." 提示
- 重連後自動同步最新狀態

---

## 7. 效能最佳化策略

### 7.1 程式碼分割

```typescript
// 動態載入轉盤元件（較大的依賴）
const RouletteWheel = dynamic(
  () => import('@/components/wheel/roulette-wheel'),
  {
    loading: () => <WheelSkeleton />,
    ssr: false  // 轉盤只在 client 渲染
  }
);
```

### 7.2 圖片最佳化

本專案主要為 SVG 和文字，無大量圖片。若有需要：
- 使用 Next.js `<Image>` 元件
- SVG 內嵌或作為元件

### 7.3 Bundle 大小控制

| 套件 | 大小 (gzip) | 處理方式 |
|------|-------------|----------|
| Framer Motion | ~40KB | 僅 import 需要的功能 |
| nanoid | ~0.1KB | 極小，無需處理 |
| Supabase JS | ~30KB | 必要依賴 |
| shadcn/ui | 按需載入 | 只安裝使用的元件 |

```typescript
// 只 import 需要的 framer-motion 功能
import { motion, AnimatePresence } from 'framer-motion';
// 避免 import * from 'framer-motion'
```

### 7.4 渲染最佳化

```typescript
// 使用 memo 避免不必要的重渲染
const WheelSegment = memo(function WheelSegment({ ... }) {
  // ...
});

// 使用 useMemo 快取計算結果
const filteredRestaurants = useMemo(() =>
  restaurants.filter(r => selectedCategories.has(r.category)),
  [restaurants, selectedCategories]
);

// 使用 useCallback 穩定函式參照
const handleAddRestaurant = useCallback(async (data) => {
  // ...
}, [roomId]);
```

### 7.5 Web Vitals 目標

| 指標 | 目標 | 測量工具 |
|------|------|----------|
| LCP (Largest Contentful Paint) | < 2.5s | Lighthouse |
| FID (First Input Delay) | < 100ms | Lighthouse |
| CLS (Cumulative Layout Shift) | < 0.1 | Lighthouse |
| TTFB (Time to First Byte) | < 600ms | WebPageTest |

---

## 8. 開發規範

### 8.1 程式碼風格

使用 ESLint + Prettier，配置如下：

```json
// .eslintrc.json
{
  "extends": ["next/core-web-vitals", "prettier"],
  "rules": {
    "react/display-name": "off",
    "@typescript-eslint/no-unused-vars": "warn"
  }
}
```

```json
// .prettierrc
{
  "semi": true,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "es5"
}
```

### 8.2 命名規範

| 類型 | 規範 | 範例 |
|------|------|------|
| 元件 | PascalCase | `CreateRoomForm` |
| 檔案 (元件) | kebab-case | `create-room-form.tsx` |
| Hooks | camelCase, use 開頭 | `useRoomChannel` |
| 工具函式 | camelCase | `generateRoomCode` |
| 常數 | UPPER_SNAKE_CASE | `MAX_NICKNAME_LENGTH` |
| 型別 | PascalCase | `RoomState`, `SpinEvent` |
| CSS class | kebab-case (Tailwind) | `bg-primary text-white` |

### 8.3 元件結構

```typescript
// components/room/restaurant-form.tsx

'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { addRestaurant } from '@/actions/add-restaurant';
import type { Restaurant } from '@/types/room';

// Props 型別定義
interface RestaurantFormProps {
  roomId: string;
  participantId: string;
}

// 元件實作
export function RestaurantForm({ roomId, participantId }: RestaurantFormProps) {
  const [isLoading, setIsLoading] = useState(false);

  // ... 實作

  return (
    <form onSubmit={handleSubmit}>
      {/* ... */}
    </form>
  );
}
```

### 8.4 Server Actions 結構

```typescript
// actions/add-restaurant.ts

'use server';

import { createServerClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

// 輸入型別
interface AddRestaurantInput {
  roomId: string;
  name: string;
  category: string;
  addedBy: string;
}

// 回傳型別
interface AddRestaurantResult {
  success: boolean;
  data?: Restaurant;
  error?: string;
}

export async function addRestaurant(
  input: AddRestaurantInput
): Promise<AddRestaurantResult> {
  const supabase = createServerClient();

  // 驗證
  if (!input.name.trim()) {
    return { success: false, error: '請輸入餐廳名稱' };
  }

  // 執行
  const { data, error } = await supabase
    .from('restaurants')
    .insert({
      room_id: input.roomId,
      name: input.name.trim(),
      category: input.category,
      added_by: input.addedBy
    })
    .select()
    .single();

  if (error) {
    if (error.code === '23505') { // unique violation
      return { success: false, error: '這間餐廳已在列表中' };
    }
    return { success: false, error: '新增失敗，請稍後再試' };
  }

  return { success: true, data };
}
```

### 8.5 測試規範

- 元件測試: React Testing Library
- Hook 測試: @testing-library/react-hooks
- E2E 測試: Playwright + BDD

詳見 [測試計劃](./TEST_PLAN.md)。
