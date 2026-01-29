# language: zh-TW
Feature: 加入房間
  作為一個被邀請的朋友
  我想要透過連結或代碼加入房間
  以便參與決策過程

  Background:
    Given 已經有一個房間存在，代碼為 "ABC123"
    And 該房間的主持人是 "小明"

  @happy-path @P0
  Scenario: 透過分享連結加入房間
    Given 我開啟房間連結 "/room/ABC123"
    When 我在暱稱對話框輸入 "小華"
    And 我點擊「加入房間」按鈕
    Then 我應該成功進入房間
    And 我應該在參與者列表中看到 "小明"
    And 我應該在參與者列表中看到 "小華"
    And 我不應該被標記為主持人

  @happy-path @P0
  Scenario: 透過房間代碼加入
    Given 我在首頁
    When 我輸入房間代碼 "ABC123"
    And 我點擊「加入房間」按鈕
    Then 我應該被導向房間頁面
    And 我應該看到暱稱輸入對話框

  @error @P1
  Scenario: 房間不存在
    Given 我開啟房間連結 "/room/NOTEXIST"
    Then 我應該看到「找不到這個房間」頁面
    And 頁面應該有回到首頁的連結

  @error @P1
  Scenario: 房間已過期
    Given 該房間已經過期
    When 我開啟房間連結 "/room/ABC123"
    Then 我應該看到「房間已過期」訊息

  @validation @P1
  Scenario: 暱稱不能與房間內現有參與者重複
    Given 我開啟房間連結 "/room/ABC123"
    When 我在暱稱對話框輸入 "小明"
    And 我點擊「加入房間」按鈕
    Then 我應該看到錯誤訊息 "這個暱稱已被使用"
    And 我應該還是在暱稱輸入對話框

  @validation @P2
  Scenario: 房間代碼格式錯誤
    Given 我在首頁
    When 我輸入房間代碼 "AB"
    And 我點擊「加入房間」按鈕
    Then 我應該看到錯誤訊息 "請輸入 6 位房間代碼"
