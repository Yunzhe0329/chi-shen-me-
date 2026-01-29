# 後端開發文件 (Backend Development Guide)

**專案名稱**: 吃什麼 (Chi-Shen-Me)
**版本**: 1.0.0
**最後更新**: 2026-01-28

---

## 目錄

1. [技術架構](#1-技術架構)
2. [資料庫設計](#2-資料庫設計)
3. [Server Actions API 規格](#3-server-actions-api-規格)
4. [即時通訊協定](#4-即時通訊協定)
5. [安全性設計](#5-安全性設計)
6. [錯誤處理策略](#6-錯誤處理策略)
7. [資料驗證](#7-資料驗證)
8. [部署與維運](#8-部署與維運)

---

## 1. 技術架構

### 1.1 架構概述

本專案採用 **Serverless** 架構，後端邏輯主要透過：
- **Next.js Server Actions** - 處理資料變更操作
- **Supabase** - 提供資料庫與即時通訊功能

```
┌─────────────────────────────────────────────────────────────┐
│                      Client (Browser)                        │
└───────────────────────────┬─────────────────────────────────┘
                            │
          ┌─────────────────┼─────────────────┐
          │                 │                 │
          ▼                 ▼                 ▼
┌─────────────────┐ ┌─────────────┐ ┌──────────────────┐
│  Server Actions  │ │  Supabase   │ │   Supabase       │
│  (Vercel Edge)   │ │  REST API   │ │   Realtime       │
│                  │ │  (anon key) │ │   (WebSocket)    │
│  - createRoom    │ │             │ │                  │
│  - joinRoom      │ │             │ │  - Broadcast     │
│  - addRestaurant │ │             │ │  - Presence      │
│  - etc.          │ │             │ │  - Postgres      │
│                  │ │             │ │    Changes       │
└────────┬─────────┘ └──────┬──────┘ └────────┬─────────┘
         │                  │                 │
         └──────────────────┼─────────────────┘
                            │
                    ┌───────▼───────┐
                    │   Supabase    │
                    │   PostgreSQL  │
                    │               │
                    │  - rooms      │
                    │  - participants│
                    │  - restaurants │
                    │  - spin_history│
                    └───────────────┘
```

### 1.2 技術選型

| 類別 | 技術 | 用途 |
|------|------|------|
| 後端框架 | Next.js Server Actions | API 邏輯、資料驗證 |
| 資料庫 | Supabase PostgreSQL | 資料持久化 |
| 即時通訊 | Supabase Realtime | WebSocket 連線 |
| 身份驗證 | 無 (匿名 + Session ID) | 簡化使用流程 |
| 部署平台 | Vercel | Serverless 執行環境 |

### 1.3 Supabase Client 設定

#### Server Client (Server Actions / Server Components)

```typescript
// lib/supabase/server.ts
import { createServerClient as createClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export function createServerClient() {
  const cookieStore = cookies();

  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Server Component 中無法設定 cookie，忽略
          }
        },
      },
    }
  );
}
```

#### Browser Client (Client Components)

```typescript
// lib/supabase/client.ts
import { createBrowserClient } from '@supabase/ssr';

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
```

---

## 2. 資料庫設計

### 2.1 Entity Relationship Diagram (ERD)

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│  ┌─────────────┐         ┌─────────────────┐                   │
│  │    rooms    │         │  participants   │                   │
│  ├─────────────┤         ├─────────────────┤                   │
│  │ id (PK)     │◄───┐    │ id (PK)         │                   │
│  │ code (UQ)   │    │    │ room_id (FK)    │───────┐           │
│  │ status      │    │    │ nickname        │       │           │
│  │ result_id   │────┼──┐ │ session_id (UQ) │       │           │
│  │ created_at  │    │  │ │ is_host         │       │           │
│  │ expires_at  │    │  │ │ joined_at       │       │           │
│  └─────────────┘    │  │ └─────────────────┘       │           │
│                     │  │                           │           │
│                     │  │                           │           │
│  ┌─────────────────┐│  │  ┌─────────────────┐     │           │
│  │  restaurants    ││  │  │  spin_history   │     │           │
│  ├─────────────────┤│  │  ├─────────────────┤     │           │
│  │ id (PK)         │◄──┘  │ id (PK)         │     │           │
│  │ room_id (FK)    │──────│ room_id (FK)    │─────┘           │
│  │ name            │◄─────│ restaurant_id   │                 │
│  │ category        │      │ spun_at         │                 │
│  │ added_by (FK)   │──────┼─────────────────┘                 │
│  │ created_at      │      │                                   │
│  └─────────────────┘      │                                   │
│                           │                                   │
│                           └───────────────────────────────────┘
│                                                                 │
│  Legend:                                                        │
│  PK = Primary Key                                               │
│  FK = Foreign Key                                               │
│  UQ = Unique                                                    │
│  ───► = References                                              │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 2.2 資料表定義

#### 2.2.1 rooms (房間)

| 欄位 | 型別 | 限制 | 說明 |
|------|------|------|------|
| id | UUID | PK, DEFAULT uuid_generate_v4() | 主鍵 |
| code | VARCHAR(6) | UNIQUE, NOT NULL | 房間代碼 |
| status | VARCHAR(20) | NOT NULL, DEFAULT 'waiting' | 房間狀態 |
| result_id | UUID | FK → restaurants.id, ON DELETE SET NULL | 轉盤結果 |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | 建立時間 |
| expires_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() + 24h | 過期時間 |

**status 可能值**:
- `waiting` - 等待中，可新增餐廳
- `spinning` - 轉盤進行中
- `decided` - 已決定

**索引**:
- `idx_rooms_code` ON code
- `idx_rooms_expires_at` ON expires_at

#### 2.2.2 participants (參與者)

| 欄位 | 型別 | 限制 | 說明 |
|------|------|------|------|
| id | UUID | PK, DEFAULT uuid_generate_v4() | 主鍵 |
| room_id | UUID | FK → rooms.id, ON DELETE CASCADE, NOT NULL | 所屬房間 |
| nickname | VARCHAR(20) | NOT NULL | 暱稱 |
| session_id | VARCHAR(36) | NOT NULL | 瀏覽器 session ID |
| is_host | BOOLEAN | NOT NULL, DEFAULT FALSE | 是否為主持人 |
| joined_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | 加入時間 |

**唯一限制**:
- `UNIQUE(room_id, nickname)` - 同房間不可重複暱稱
- `UNIQUE(room_id, session_id)` - 同 session 在同房間只能一個參與者

**索引**:
- `idx_participants_room_id` ON room_id

#### 2.2.3 restaurants (餐廳)

| 欄位 | 型別 | 限制 | 說明 |
|------|------|------|------|
| id | UUID | PK, DEFAULT uuid_generate_v4() | 主鍵 |
| room_id | UUID | FK → rooms.id, ON DELETE CASCADE, NOT NULL | 所屬房間 |
| name | VARCHAR(50) | NOT NULL | 餐廳名稱 |
| category | VARCHAR(20) | NOT NULL | 餐廳分類 |
| added_by | UUID | FK → participants.id, ON DELETE CASCADE, NOT NULL | 新增者 |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | 新增時間 |

**唯一限制**:
- `UNIQUE(room_id, name)` - 同房間不可重複餐廳名稱

**索引**:
- `idx_restaurants_room_id` ON room_id
- `idx_restaurants_category` ON (room_id, category)

#### 2.2.4 spin_history (轉盤歷史)

| 欄位 | 型別 | 限制 | 說明 |
|------|------|------|------|
| id | UUID | PK, DEFAULT uuid_generate_v4() | 主鍵 |
| room_id | UUID | FK → rooms.id, ON DELETE CASCADE, NOT NULL | 所屬房間 |
| restaurant_id | UUID | FK → restaurants.id, ON DELETE CASCADE, NOT NULL | 獲選餐廳 |
| spun_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | 轉盤時間 |

**索引**:
- `idx_spin_history_room_id` ON room_id

### 2.3 完整 Migration SQL

```sql
-- migrations/001_initial_schema.sql

-- 啟用 UUID 擴展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- 建立資料表
-- ============================================================

-- 房間
CREATE TABLE rooms (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code        VARCHAR(6) UNIQUE NOT NULL,
  status      VARCHAR(20) NOT NULL DEFAULT 'waiting'
              CHECK (status IN ('waiting', 'spinning', 'decided')),
  result_id   UUID,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at  TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '24 hours')
);

CREATE INDEX idx_rooms_code ON rooms(code);
CREATE INDEX idx_rooms_expires_at ON rooms(expires_at);

-- 參與者
CREATE TABLE participants (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  room_id     UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  nickname    VARCHAR(20) NOT NULL,
  session_id  VARCHAR(36) NOT NULL,
  is_host     BOOLEAN NOT NULL DEFAULT FALSE,
  joined_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE(room_id, nickname),
  UNIQUE(room_id, session_id)
);

CREATE INDEX idx_participants_room_id ON participants(room_id);

-- 餐廳
CREATE TABLE restaurants (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  room_id     UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  name        VARCHAR(50) NOT NULL,
  category    VARCHAR(20) NOT NULL,
  added_by    UUID NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE(room_id, name)
);

CREATE INDEX idx_restaurants_room_id ON restaurants(room_id);
CREATE INDEX idx_restaurants_category ON restaurants(room_id, category);

-- 新增 result_id FK (在 restaurants 表建立後)
ALTER TABLE rooms
ADD CONSTRAINT fk_rooms_result
FOREIGN KEY (result_id) REFERENCES restaurants(id) ON DELETE SET NULL;

-- 轉盤歷史
CREATE TABLE spin_history (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  room_id         UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  restaurant_id   UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  spun_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_spin_history_room_id ON spin_history(room_id);

-- ============================================================
-- Row Level Security (RLS)
-- ============================================================

ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE spin_history ENABLE ROW LEVEL SECURITY;

-- Rooms: 任何人都可以建立和讀取
CREATE POLICY "Anyone can create rooms"
  ON rooms FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Anyone can read rooms"
  ON rooms FOR SELECT TO anon USING (true);

CREATE POLICY "Anyone can update room status"
  ON rooms FOR UPDATE TO anon
  USING (true)
  WITH CHECK (true);

-- Participants: 任何人都可以加入和讀取
CREATE POLICY "Anyone can join rooms"
  ON participants FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Anyone can read participants"
  ON participants FOR SELECT TO anon USING (true);

-- Restaurants: 任何人都可以新增和讀取
CREATE POLICY "Anyone can add restaurants"
  ON restaurants FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Anyone can read restaurants"
  ON restaurants FOR SELECT TO anon USING (true);

CREATE POLICY "Anyone can delete restaurants"
  ON restaurants FOR DELETE TO anon USING (true);

-- Spin history: 任何人都可以記錄和讀取
CREATE POLICY "Anyone can record spins"
  ON spin_history FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Anyone can read spin history"
  ON spin_history FOR SELECT TO anon USING (true);

-- ============================================================
-- Realtime Publication
-- ============================================================

ALTER PUBLICATION supabase_realtime ADD TABLE restaurants;
ALTER PUBLICATION supabase_realtime ADD TABLE rooms;

-- ============================================================
-- 清理過期房間的函式 (可選)
-- ============================================================

CREATE OR REPLACE FUNCTION cleanup_expired_rooms()
RETURNS INTEGER AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM rooms WHERE expires_at < NOW();
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;
```

### 2.4 TypeScript 型別定義

```typescript
// types/database.ts

export type RoomStatus = 'waiting' | 'spinning' | 'decided';

export interface Room {
  id: string;
  code: string;
  status: RoomStatus;
  result_id: string | null;
  created_at: string;
  expires_at: string;
}

export interface Participant {
  id: string;
  room_id: string;
  nickname: string;
  session_id: string;
  is_host: boolean;
  joined_at: string;
}

export interface Restaurant {
  id: string;
  room_id: string;
  name: string;
  category: string;
  added_by: string;
  created_at: string;
}

export interface SpinHistory {
  id: string;
  room_id: string;
  restaurant_id: string;
  spun_at: string;
}

// 關聯型別
export interface RoomWithRelations extends Room {
  participants: Participant[];
  restaurants: Restaurant[];
}

export interface RestaurantWithAddedBy extends Restaurant {
  participant: Pick<Participant, 'nickname'>;
}
```

---

## 3. Server Actions API 規格

### 3.1 createRoom - 建立房間

**檔案**: `actions/create-room.ts`

**輸入**:
```typescript
interface CreateRoomInput {
  nickname: string;  // 1-20 字元
}
```

**輸出**:
```typescript
interface CreateRoomResult {
  success: boolean;
  data?: {
    room: Room;
    participant: Participant;
    sessionId: string;
  };
  error?: string;
}
```

**流程**:
1. 驗證 nickname (非空、長度 <= 20)
2. 產生 6 碼房間代碼 (nanoid)
3. 產生 session_id (UUID)
4. 建立 room 記錄
5. 建立 participant 記錄 (is_host = true)
6. 回傳結果

**錯誤碼**:
| 錯誤 | 訊息 |
|------|------|
| EMPTY_NICKNAME | 請輸入暱稱 |
| NICKNAME_TOO_LONG | 暱稱不能超過 20 個字 |
| DATABASE_ERROR | 建立房間失敗，請稍後再試 |

**實作**:
```typescript
'use server';

import { createServerClient } from '@/lib/supabase/server';
import { generateRoomCode } from '@/lib/room-code';
import { v4 as uuidv4 } from 'uuid';

export async function createRoom(input: CreateRoomInput): Promise<CreateRoomResult> {
  // 驗證
  const nickname = input.nickname?.trim();
  if (!nickname) {
    return { success: false, error: '請輸入暱稱' };
  }
  if (nickname.length > 20) {
    return { success: false, error: '暱稱不能超過 20 個字' };
  }

  const supabase = createServerClient();
  const roomCode = generateRoomCode();
  const sessionId = uuidv4();

  // 建立房間
  const { data: room, error: roomError } = await supabase
    .from('rooms')
    .insert({ code: roomCode })
    .select()
    .single();

  if (roomError) {
    console.error('Create room error:', roomError);
    return { success: false, error: '建立房間失敗，請稍後再試' };
  }

  // 建立參與者 (主持人)
  const { data: participant, error: participantError } = await supabase
    .from('participants')
    .insert({
      room_id: room.id,
      nickname,
      session_id: sessionId,
      is_host: true,
    })
    .select()
    .single();

  if (participantError) {
    console.error('Create participant error:', participantError);
    // 清理已建立的房間
    await supabase.from('rooms').delete().eq('id', room.id);
    return { success: false, error: '建立房間失敗，請稍後再試' };
  }

  return {
    success: true,
    data: { room, participant, sessionId },
  };
}
```

### 3.2 joinRoom - 加入房間

**檔案**: `actions/join-room.ts`

**輸入**:
```typescript
interface JoinRoomInput {
  roomCode: string;  // 6 字元
  nickname: string;  // 1-20 字元
}
```

**輸出**:
```typescript
interface JoinRoomResult {
  success: boolean;
  data?: {
    room: Room;
    participant: Participant;
    sessionId: string;
  };
  error?: string;
}
```

**流程**:
1. 驗證 nickname
2. 驗證 roomCode 格式
3. 查詢房間是否存在且未過期
4. 檢查暱稱是否重複
5. 產生 session_id
6. 建立 participant 記錄
7. 回傳結果

**錯誤碼**:
| 錯誤 | 訊息 |
|------|------|
| EMPTY_NICKNAME | 請輸入暱稱 |
| NICKNAME_TOO_LONG | 暱稱不能超過 20 個字 |
| INVALID_CODE | 請輸入 6 位房間代碼 |
| ROOM_NOT_FOUND | 找不到這個房間 |
| ROOM_EXPIRED | 房間已過期 |
| NICKNAME_TAKEN | 這個暱稱已被使用 |

### 3.3 addRestaurant - 新增餐廳

**檔案**: `actions/add-restaurant.ts`

**輸入**:
```typescript
interface AddRestaurantInput {
  roomId: string;
  name: string;      // 1-50 字元
  category: string;  // 預定義分類之一
  participantId: string;
}
```

**輸出**:
```typescript
interface AddRestaurantResult {
  success: boolean;
  data?: Restaurant;
  error?: string;
}
```

**錯誤碼**:
| 錯誤 | 訊息 |
|------|------|
| EMPTY_NAME | 請輸入餐廳名稱 |
| NAME_TOO_LONG | 餐廳名稱不能超過 50 個字 |
| INVALID_CATEGORY | 請選擇有效的分類 |
| DUPLICATE_NAME | 這間餐廳已在列表中 |

### 3.4 removeRestaurant - 刪除餐廳

**檔案**: `actions/remove-restaurant.ts`

**輸入**:
```typescript
interface RemoveRestaurantInput {
  restaurantId: string;
  participantId: string;  // 用於驗證權限
}
```

**輸出**:
```typescript
interface RemoveRestaurantResult {
  success: boolean;
  error?: string;
}
```

**驗證邏輯**:
- 檢查 restaurant 的 added_by 是否等於 participantId
- 不相等則拒絕刪除

### 3.5 recordSpin - 記錄轉盤結果

**檔案**: `actions/record-spin.ts`

**輸入**:
```typescript
interface RecordSpinInput {
  roomId: string;
  restaurantId: string;  // 獲選餐廳
  participantId: string; // 用於驗證主持人
}
```

**輸出**:
```typescript
interface RecordSpinResult {
  success: boolean;
  error?: string;
}
```

**流程**:
1. 驗證 participant 是主持人
2. 更新 room.status = 'decided'
3. 更新 room.result_id = restaurantId
4. 新增 spin_history 記錄

---

## 4. 即時通訊協定

### 4.1 Channel 命名

每個房間使用獨立的 channel:
```
room:{roomCode}

例如: room:HK7X3P
```

### 4.2 Broadcast 事件

#### SPIN_START - 開始轉盤

**發送者**: 主持人
**接收者**: 所有參與者

```typescript
{
  type: 'broadcast',
  event: 'spin',
  payload: {
    action: 'SPIN_START',
    winnerId: string,      // 獲選餐廳 ID
    targetAngle: number,   // 轉盤停止角度 (如 2520)
    duration: number,      // 動畫時長 (毫秒，如 5000)
    timestamp: number      // Date.now()
  }
}
```

#### SPIN_RESULT - 轉盤結果

**發送者**: 主持人
**接收者**: 所有參與者

```typescript
{
  type: 'broadcast',
  event: 'spin',
  payload: {
    action: 'SPIN_RESULT',
    winnerId: string,
    winnerName: string,
    winnerCategory: string
  }
}
```

### 4.3 Presence 資料

追蹤使用者的 payload:

```typescript
channel.track({
  participantId: string,
  nickname: string,
  isHost: boolean,
  joinedAt: string       // ISO timestamp
});
```

Presence 狀態結構:
```typescript
// presenceState() 回傳格式
{
  [sessionId: string]: [{
    participantId: string,
    nickname: string,
    isHost: boolean,
    joinedAt: string
  }]
}
```

### 4.4 Postgres Changes 訂閱

#### 餐廳變更

```typescript
channel.on(
  'postgres_changes',
  {
    event: '*',           // INSERT, UPDATE, DELETE
    schema: 'public',
    table: 'restaurants',
    filter: `room_id=eq.${roomId}`
  },
  (payload) => {
    // payload.eventType: 'INSERT' | 'UPDATE' | 'DELETE'
    // payload.new: 新資料 (INSERT, UPDATE)
    // payload.old: 舊資料 (UPDATE, DELETE)
  }
);
```

#### 房間狀態變更

```typescript
channel.on(
  'postgres_changes',
  {
    event: 'UPDATE',
    schema: 'public',
    table: 'rooms',
    filter: `id=eq.${roomId}`
  },
  (payload) => {
    // 監聽 status 變更
  }
);
```

### 4.5 事件時序圖

```
主持人                    Supabase                   其他參與者
   │                         │                          │
   │  點擊「開始轉盤」         │                          │
   │  決定 winner, targetAngle │                          │
   │                         │                          │
   │ ──── Broadcast SPIN_START ───►│                    │
   │                         │ ──── Broadcast ─────────►│
   │                         │                          │
   │  開始轉盤動畫             │                   開始轉盤動畫
   │       (5秒)              │                     (5秒)
   │                         │                          │
   │  動畫結束                 │                    動畫結束
   │                         │                          │
   │ ──── recordSpin ────────►│                          │
   │                         │                          │
   │                         │ (更新 rooms.status)       │
   │                         │ (更新 rooms.result_id)    │
   │                         │ (插入 spin_history)       │
   │                         │                          │
   │◄──── 成功回應 ───────────│                          │
   │                         │                          │
   │ ──── Broadcast SPIN_RESULT ──►│                    │
   │                         │ ──── Broadcast ─────────►│
   │                         │                          │
   │  顯示結果                 │                    顯示結果
   │                         │                          │
```

---

## 5. 安全性設計

### 5.1 認證策略

本系統**不使用傳統認證**，改用以下機制：

1. **Session ID**
   - 瀏覽器端產生 UUID
   - 儲存在 sessionStorage
   - 用於辨識同一瀏覽器 session
   - 隨瀏覽器 tab 關閉而失效

2. **Participant ID**
   - 資料庫產生的 UUID
   - 與 room_id + session_id 關聯
   - 用於識別房間內的參與者

### 5.2 Row Level Security (RLS)

由於不使用認證，RLS 規則設計為較寬鬆的匿名存取：

```sql
-- 所有表都允許匿名讀取
CREATE POLICY "Anyone can read" ON [table]
  FOR SELECT TO anon USING (true);

-- 所有表都允許匿名插入
CREATE POLICY "Anyone can insert" ON [table]
  FOR INSERT TO anon WITH CHECK (true);
```

**安全考量**:
- 這是有意的設計選擇，因為系統本身就是開放式的
- 房間代碼是唯一的「密鑰」
- 房間 24 小時自動過期，限制了風險窗口

### 5.3 資料存取控制

雖然 RLS 寬鬆，但在 Server Actions 中實作邏輯驗證：

| 操作 | 驗證邏輯 |
|------|----------|
| 刪除餐廳 | 檢查 added_by === participantId |
| 發起轉盤 | 檢查 participant.is_host === true |
| 更新房間 | 只允許特定欄位更新 |

### 5.4 輸入驗證

所有 Server Actions 都實作輸入驗證：

```typescript
// 範例：新增餐廳
if (!name?.trim()) {
  return { success: false, error: '請輸入餐廳名稱' };
}

if (name.length > 50) {
  return { success: false, error: '餐廳名稱不能超過 50 個字' };
}

if (!VALID_CATEGORIES.includes(category)) {
  return { success: false, error: '請選擇有效的分類' };
}
```

### 5.5 速率限制

**目前未實作**（依賴 Supabase 免費方案的內建限制）

未來可考慮：
- 每個 IP 每分鐘最多建立 5 個房間
- 每個房間每分鐘最多新增 20 個餐廳

---

## 6. 錯誤處理策略

### 6.1 錯誤分類

| 類型 | 處理方式 | 使用者提示 |
|------|----------|------------|
| 驗證錯誤 | 直接回傳錯誤訊息 | 顯示具體的錯誤原因 |
| 資料庫錯誤 | 記錄 log + 通用錯誤 | "操作失敗，請稍後再試" |
| 網路錯誤 | 自動重試 (client) | "網路連線不穩定" |
| 未知錯誤 | 記錄 log + 通用錯誤 | "發生未預期的錯誤" |

### 6.2 Server Action 錯誤回傳格式

```typescript
interface ActionResult<T> {
  success: boolean;
  data?: T;
  error?: string;
  errorCode?: string;  // 可選：程式化錯誤碼
}
```

### 6.3 常見錯誤處理

#### 資料庫唯一性衝突

```typescript
if (error?.code === '23505') {
  // PostgreSQL unique violation
  if (error.message.includes('nickname')) {
    return { success: false, error: '這個暱稱已被使用' };
  }
  if (error.message.includes('name')) {
    return { success: false, error: '這間餐廳已在列表中' };
  }
}
```

#### 外鍵約束錯誤

```typescript
if (error?.code === '23503') {
  // Foreign key violation
  return { success: false, error: '關聯資料不存在' };
}
```

### 6.4 Client 端錯誤處理

```typescript
try {
  const result = await addRestaurant(input);
  if (!result.success) {
    toast.error(result.error);
    return;
  }
  // 成功處理
} catch (error) {
  console.error('Unexpected error:', error);
  toast.error('發生未預期的錯誤，請稍後再試');
}
```

---

## 7. 資料驗證

### 7.1 驗證規則

#### Nickname (暱稱)
- 必填
- 長度: 1-20 字元
- 允許: 中英文、數字、常見符號
- 前後空白會被 trim

#### Room Code (房間代碼)
- 格式: 6 碼英數字
- 字元: A-Z, 2-9 (排除 0, O, 1, I, L 避免混淆)
- 產生: nanoid customAlphabet

#### Restaurant Name (餐廳名稱)
- 必填
- 長度: 1-50 字元
- 同房間內不可重複

#### Category (分類)
- 必填
- 必須是預定義值之一

### 7.2 預定義常數

```typescript
// lib/constants.ts

export const CATEGORIES = [
  '日式',
  '中式',
  '美式',
  '韓式',
  '義式',
  '泰式',
  '東南亞',
  '甜點',
  '飲料',
  '小吃',
  '其他',
] as const;

export type Category = typeof CATEGORIES[number];

export const MAX_NICKNAME_LENGTH = 20;
export const MAX_RESTAURANT_NAME_LENGTH = 50;
export const ROOM_CODE_LENGTH = 6;

// 房間代碼允許字元 (排除易混淆字元)
export const ROOM_CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
```

### 7.3 房間代碼產生

```typescript
// lib/room-code.ts

import { customAlphabet } from 'nanoid';
import { ROOM_CODE_ALPHABET, ROOM_CODE_LENGTH } from './constants';

const nanoid = customAlphabet(ROOM_CODE_ALPHABET, ROOM_CODE_LENGTH);

export function generateRoomCode(): string {
  return nanoid();
}

export function isValidRoomCode(code: string): boolean {
  if (code.length !== ROOM_CODE_LENGTH) return false;
  return [...code].every(c => ROOM_CODE_ALPHABET.includes(c));
}
```

---

## 8. 部署與維運

### 8.1 環境變數

```bash
# .env.local

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# 選用：用於 server-side 的 service key
# SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 8.2 Vercel 部署設定

1. 連結 GitHub repository
2. 設定環境變數
3. 部署設定：
   - Framework: Next.js (自動偵測)
   - Build Command: `next build`
   - Output Directory: `.next`
   - Node.js Version: 20.x

### 8.3 Supabase 專案設定

1. 建立新專案
2. 選擇區域 (建議: Northeast Asia - Tokyo)
3. 在 SQL Editor 執行 migration
4. 啟用 Realtime 功能
5. 複製 Project URL 和 anon key

### 8.4 資料庫維護

#### 過期房間清理

方式一：手動執行
```sql
SELECT cleanup_expired_rooms();
```

方式二：Supabase pg_cron (需付費方案)
```sql
SELECT cron.schedule(
  'cleanup-expired-rooms',
  '0 * * * *',  -- 每小時執行
  'SELECT cleanup_expired_rooms()'
);
```

方式三：外部 cron 服務
- 使用 Vercel Cron Jobs 或 GitHub Actions
- 定期呼叫 Supabase Edge Function

### 8.5 監控指標

| 指標 | 監控方式 | 閾值 |
|------|----------|------|
| 資料庫連線數 | Supabase Dashboard | < 20 (免費方案) |
| Realtime 連線數 | Supabase Dashboard | < 200 (免費方案) |
| API 請求數 | Vercel Analytics | 監控異常增長 |
| 錯誤率 | Vercel Logs | < 1% |

### 8.6 備份策略

Supabase 免費方案提供：
- 7 天自動備份
- 手動備份 (Dashboard)

建議：
- 重要變更前手動備份
- 定期匯出 migration SQL
