# language: zh-TW
Feature: 建立房間
  作為一個選擇障礙患者
  我想要建立一個決策房間
  以便讓朋友一起決定今天吃什麼

  Background:
    Given 我在首頁

  @happy-path @P0
  Scenario: 成功建立房間
    When 我輸入暱稱 "小明"
    And 我點擊「建立房間」按鈕
    Then 我應該被導向房間頁面
    And 我應該看到 6 碼的房間代碼
    And 我應該看到分享連結
    And 我應該在參與者列表中看到 "小明"
    And 我應該看到 "小明" 被標記為主持人

  @validation @P1
  Scenario: 暱稱不能為空
    When 我不輸入暱稱
    And 我點擊「建立房間」按鈕
    Then 我應該看到錯誤訊息 "請輸入暱稱"
    And 我應該還是在首頁

  @validation @P1
  Scenario: 暱稱不能只有空白
    When 我輸入暱稱 "   "
    And 我點擊「建立房間」按鈕
    Then 我應該看到錯誤訊息 "請輸入暱稱"
    And 我應該還是在首頁

  @validation @P1
  Scenario: 暱稱長度限制
    When 我輸入暱稱 "這是一個超過二十個字的暱稱測試"
    And 我點擊「建立房間」按鈕
    Then 我應該看到錯誤訊息 "暱稱不能超過 20 個字"
    And 我應該還是在首頁

  @P1
  Scenario: 房間代碼格式正確
    When 我輸入暱稱 "小明"
    And 我點擊「建立房間」按鈕
    Then 房間代碼應該只包含英文字母和數字
    And 房間代碼不應該包含容易混淆的字元 "0OIL1"
