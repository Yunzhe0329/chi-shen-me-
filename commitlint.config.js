module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [
      2,
      'always',
      [
        'feat',     // 新功能
        'fix',      // 修復 bug
        'docs',     // 文件更新
        'style',    // 程式碼格式（不影響邏輯）
        'refactor', // 重構
        'test',     // 測試相關
        'chore',    // 建置工具、套件管理等
        'perf',     // 效能改進
        'ci',       // CI 設定
        'revert',   // 還原 commit
      ],
    ],
    'subject-case': [0],
    'body-max-line-length': [0],
  },
};
