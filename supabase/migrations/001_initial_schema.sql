-- ============================================================
-- 吃什麼 (Chi-Shen-Me) - Initial Database Schema
-- Version: 1.0.0
-- ============================================================

-- 啟用 UUID 擴展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- 建立資料表
-- ============================================================

-- 房間 (rooms)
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

-- 參與者 (participants)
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

-- 餐廳 (restaurants)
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

-- 轉盤歷史 (spin_history)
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
