# language: zh-TW
Feature: 分類篩選
  作為房間內的參與者
  我想要根據分類篩選餐廳
  以便縮小選擇範圍

  Background:
    Given 我已經加入房間，暱稱為 "小明"
    And 房間內有以下餐廳:
      | 名稱     | 分類 |
      | 一蘭拉麵 | 日式 |
      | 壽司郎   | 日式 |
      | 鼎泰豐   | 中式 |
      | 海底撈   | 中式 |
      | 麥當勞   | 美式 |
      | 肯德基   | 美式 |
    And 我在房間頁面

  @default @P1
  Scenario: 預設全部分類都被選取
    Then 所有分類標籤應該都是選取狀態
    And 轉盤應該顯示 6 家餐廳

  @filter @P1
  Scenario: 選擇單一分類
    When 我取消選取除了 "日式" 以外的所有分類
    Then 轉盤應該只顯示 2 家餐廳
    And 轉盤應該顯示 "一蘭拉麵"
    And 轉盤應該顯示 "壽司郎"
    And 轉盤不應該顯示 "鼎泰豐"
    And 轉盤不應該顯示 "麥當勞"

  @filter @P1
  Scenario: 選擇多個分類
    When 我取消選取 "美式" 分類
    Then 轉盤應該顯示 4 家餐廳
    And 轉盤應該顯示 "一蘭拉麵"
    And 轉盤應該顯示 "鼎泰豐"
    And 轉盤不應該顯示 "麥當勞"
    And 轉盤不應該顯示 "肯德基"

  @filter @P0
  Scenario: 篩選結果影響轉盤選擇
    When 我取消選取除了 "中式" 以外的所有分類
    And 主持人點擊「開始轉盤」
    Then 轉盤結果應該是 "鼎泰豐" 或 "海底撈"

  @local @P2
  Scenario: 篩選是本地操作不影響其他人
    Given 房間內有另一個參與者 "小華"
    When 我取消選取 "日式" 分類
    Then "小華" 的轉盤應該仍然顯示 6 家餐廳

  @ui @P2
  Scenario: 可以快速全選或全不選
    When 我點擊「全部」按鈕
    Then 所有分類都應該被選取
    When 我再次點擊「全部」按鈕
    Then 所有分類都應該被取消選取

  @validation @P1
  Scenario: 篩選後餐廳不足無法轉盤
    When 我取消選取所有有餐廳的分類
    Then 「開始轉盤」按鈕應該被停用
    And 應該顯示提示 "至少需要 2 家餐廳才能轉盤"
