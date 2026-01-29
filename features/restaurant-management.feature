# language: zh-TW
Feature: 餐廳管理
  作為房間內的參與者
  我想要新增和管理餐廳候選項目
  以便讓大家有更多選擇

  Background:
    Given 我已經加入房間，暱稱為 "小明"
    And 我在房間頁面

  @happy-path @P0
  Scenario: 新增餐廳
    When 我輸入餐廳名稱 "一蘭拉麵"
    And 我選擇分類 "日式"
    And 我點擊「新增」按鈕
    Then 我應該在餐廳列表中看到 "一蘭拉麵"
    And "一蘭拉麵" 應該顯示分類標籤 "日式"
    And 新增表單應該被清空

  @happy-path @P0
  Scenario: 新增多個不同分類的餐廳
    When 我新增餐廳 "一蘭拉麵" 分類 "日式"
    And 我新增餐廳 "鼎泰豐" 分類 "中式"
    And 我新增餐廳 "麥當勞" 分類 "美式"
    Then 餐廳列表應該顯示 3 家餐廳
    And 轉盤應該顯示 3 個區塊

  @validation @P1
  Scenario: 餐廳名稱不能為空
    When 我不輸入餐廳名稱
    And 我選擇分類 "日式"
    And 我點擊「新增」按鈕
    Then 我應該看到錯誤訊息 "請輸入餐廳名稱"
    And 餐廳列表不應該有新增的項目

  @validation @P1
  Scenario: 餐廳名稱不能重複
    Given 房間內已經有餐廳 "一蘭拉麵"
    When 我輸入餐廳名稱 "一蘭拉麵"
    And 我選擇分類 "日式"
    And 我點擊「新增」按鈕
    Then 我應該看到錯誤訊息 "這間餐廳已在列表中"

  @validation @P2
  Scenario: 餐廳名稱長度限制
    When 我輸入餐廳名稱 "這是一個超過五十個字的餐廳名稱測試用例這是一個超過五十個字的餐廳名稱測試用例"
    And 我選擇分類 "其他"
    And 我點擊「新增」按鈕
    Then 我應該看到錯誤訊息 "餐廳名稱不能超過 50 個字"

  @happy-path @P1
  Scenario: 刪除自己新增的餐廳
    Given 我新增了餐廳 "一蘭拉麵" 分類 "日式"
    When 我點擊 "一蘭拉麵" 旁邊的刪除按鈕
    Then 餐廳列表不應該顯示 "一蘭拉麵"
    And 轉盤不應該顯示 "一蘭拉麵"

  @permission @P1
  Scenario: 無法刪除他人新增的餐廳
    Given 房間內有 "小華" 新增的餐廳 "鼎泰豐"
    Then "鼎泰豐" 旁邊不應該顯示刪除按鈕

  @ui @P2
  Scenario: 所有預設分類都可選擇
    When 我點擊分類選擇下拉選單
    Then 我應該看到以下分類選項:
      | 日式    |
      | 中式    |
      | 美式    |
      | 韓式    |
      | 義式    |
      | 泰式    |
      | 東南亞  |
      | 甜點    |
      | 飲料    |
      | 小吃    |
      | 其他    |
