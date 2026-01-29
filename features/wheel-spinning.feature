# language: zh-TW
Feature: 轉盤功能
  作為房間的主持人
  我想要發起轉盤隨機選擇
  以便讓命運決定今天吃什麼

  Background:
    Given 我是房間的主持人，暱稱為 "小明"
    And 房間內有以下餐廳:
      | 名稱     | 分類 |
      | 一蘭拉麵 | 日式 |
      | 鼎泰豐   | 中式 |
      | 麥當勞   | 美式 |
      | 肯德基   | 美式 |
    And 我在房間頁面

  @permission @P0
  Scenario: 只有主持人可以發起轉盤
    Then 我應該看到「開始轉盤」按鈕
    And 「開始轉盤」按鈕應該是可點擊的

  @permission @P0
  Scenario: 非主持人無法發起轉盤
    Given 我是一般參與者而非主持人
    Then 我不應該看到「開始轉盤」按鈕

  @animation @P1
  Scenario: 轉盤動畫正確播放
    When 我點擊「開始轉盤」
    Then 轉盤應該開始旋轉
    And 轉盤旋轉時按鈕應該顯示「轉盤中...」
    And 「開始轉盤」按鈕應該被停用
    And 轉盤應該在約 5 秒後停止

  @result @P0
  Scenario: 顯示轉盤結果
    When 我點擊「開始轉盤」
    And 轉盤停止旋轉
    Then 應該顯示結果彈出視窗
    And 結果應該顯示獲選的餐廳名稱
    And 結果應該顯示獲選餐廳的分類
    And 應該有「再轉一次」按鈕
    And 應該有「就決定是你了！」按鈕

  @result @P1
  Scenario: 再次轉盤
    Given 我已經完成一次轉盤，結果是 "一蘭拉麵"
    When 我點擊「再轉一次」按鈕
    Then 結果彈出視窗應該關閉
    And 轉盤應該再次開始旋轉
    And 轉盤停止後應該顯示新的結果

  @validation @P1
  Scenario: 餐廳數量不足無法轉盤
    Given 房間內只有 1 家餐廳
    Then 「開始轉盤」按鈕應該被停用
    And 應該顯示提示 "至少需要 2 家餐廳才能轉盤"

  @validation @P1
  Scenario: 篩選後餐廳不足
    When 我篩選只顯示 "韓式" 餐廳
    Then 「開始轉盤」按鈕應該被停用
    And 應該顯示提示 "至少需要 2 家餐廳才能轉盤"

  @concurrent @P1
  Scenario: 轉盤進行中無法再次發起
    When 我點擊「開始轉盤」
    And 轉盤正在旋轉
    Then 「開始轉盤」按鈕應該被停用

  @randomness @P1
  Scenario: 轉盤結果是隨機的
    When 我連續執行 10 次轉盤
    Then 不應該每次都是相同的結果

  @decide @P2
  Scenario: 確認最終決定
    Given 我已經完成轉盤，結果是 "一蘭拉麵"
    When 我點擊「就決定是你了！」按鈕
    Then 結果彈出視窗應該顯示確認狀態
    And 應該顯示 "今天就吃一蘭拉麵！"
