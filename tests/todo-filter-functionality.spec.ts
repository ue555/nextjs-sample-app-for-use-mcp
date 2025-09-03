import { test, expect } from '@playwright/test';

test.describe('TODO Filter Functionality', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    
    // テスト用のTODOを複数追加
    await page.fill('input[placeholder="新しいタスクを入力..."]', 'アクティブタスク1');
    await page.click('button:has-text("追加")');
    
    await page.fill('input[placeholder="新しいタスクを入力..."]', 'アクティブタスク2');
    await page.click('button:has-text("追加")');
    
    await page.fill('input[placeholder="新しいタスクを入力..."]', '完了予定タスク1');
    await page.click('button:has-text("追加")');
    
    await page.fill('input[placeholder="新しいタスクを入力..."]', '完了予定タスク2');
    await page.click('button:has-text("追加")');
    
    // 一部を完了状態にする
    const checkboxes = page.locator('[role="checkbox"]');
    await checkboxes.nth(2).click(); // 3つ目のTODOを完了
    await checkboxes.nth(3).click(); // 4つ目のTODOを完了
  });

  test('2.1 すべてフィルター - should show all TODOs', async ({ page }) => {
    // 「すべて」ボタンをクリック
    await page.click('button:has-text("すべて")');
    
    // すべてのTODO（アクティブ・完了済み）が表示される
    await expect(page.locator('label:has-text("アクティブタスク1")')).toBeVisible();
    await expect(page.locator('label:has-text("アクティブタスク2")')).toBeVisible();
    await expect(page.locator('label:has-text("完了予定タスク1")')).toBeVisible();
    await expect(page.locator('label:has-text("完了予定タスク2")')).toBeVisible();
    
    // 統計が正しく表示される
    await expect(page.locator('text=4件のタスク（アクティブ: 2件、完了: 2件）')).toBeVisible();
  });

  test('2.2 アクティブフィルター - should show only active TODOs', async ({ page }) => {
    // 「アクティブ」ボタンをクリック
    await page.click('button:has-text("アクティブ")');
    
    // 未完了のTODOのみ表示される
    await expect(page.locator('label:has-text("アクティブタスク1")')).toBeVisible();
    await expect(page.locator('label:has-text("アクティブタスク2")')).toBeVisible();
    
    // 完了済みTODOは非表示になる
    await expect(page.locator('label:has-text("完了予定タスク1")')).not.toBeVisible();
    await expect(page.locator('label:has-text("完了予定タスク2")')).not.toBeVisible();
    
    // 統計が正しく表示される
    await expect(page.locator('text=4件のタスク（アクティブ: 2件、完了: 2件）')).toBeVisible();
  });

  test('2.3 完了フィルター - should show only completed TODOs', async ({ page }) => {
    // 「完了」ボタンをクリック
    await page.click('button:has-text("完了")');
    
    // 完了済みのTODOのみ表示される
    await expect(page.locator('label:has-text("完了予定タスク1")')).toBeVisible();
    await expect(page.locator('label:has-text("完了予定タスク2")')).toBeVisible();
    
    // アクティブなTODOは非表示になる
    await expect(page.locator('label:has-text("アクティブタスク1")')).not.toBeVisible();
    await expect(page.locator('label:has-text("アクティブタスク2")')).not.toBeVisible();
    
    // 統計が正しく表示される
    await expect(page.locator('text=4件のタスク（アクティブ: 2件、完了: 2件）')).toBeVisible();
  });

  test('3.1 完了済みタスクの一括削除 - should delete all completed tasks', async ({ page }) => {
    // 初期状態を確認
    await expect(page.locator('text=4件のタスク（アクティブ: 2件、完了: 2件）')).toBeVisible();
    
    // 「完了済みタスクを削除」ボタンが表示されていることを確認
    await expect(page.locator('button:has-text("完了済みタスクを削除")')).toBeVisible();
    
    // 「完了済みタスクを削除」ボタンをクリック
    await page.click('button:has-text("完了済みタスクを削除")');
    
    // 完了済みTODOのみがすべて削除される
    await expect(page.locator('label:has-text("完了予定タスク1")')).not.toBeVisible();
    await expect(page.locator('label:has-text("完了予定タスク2")')).not.toBeVisible();
    
    // アクティブなTODOは残る
    await expect(page.locator('label:has-text("アクティブタスク1")')).toBeVisible();
    await expect(page.locator('label:has-text("アクティブタスク2")')).toBeVisible();
    
    // 統計が正しく更新される
    await expect(page.locator('text=2件のタスク（アクティブ: 2件、完了: 0件）')).toBeVisible();
    
    // 完了済みタスクがなくなったので削除ボタンが非表示になる
    await expect(page.locator('button:has-text("完了済みタスクを削除")')).not.toBeVisible();
  });

  test('フィルター状態でのTODO操作 - should handle TODO operations while filtering', async ({ page }) => {
    // 「アクティブ」フィルターを適用
    await page.click('button:has-text("アクティブ")');
    
    // アクティブなTODOが2つ表示されることを確認
    await expect(page.locator('label:has-text("アクティブタスク1")')).toBeVisible();
    await expect(page.locator('label:has-text("アクティブタスク2")')).toBeVisible();
    
    // 表示されているTODOの1つを完了状態にする
    const firstCheckbox = page.locator('[role="checkbox"]').first();
    await firstCheckbox.click();
    
    // TODOが「アクティブ」フィルターから消える
    await expect(page.locator('label:has-text("アクティブタスク1")')).not.toBeVisible();
    
    // まだアクティブな方は表示されている
    await expect(page.locator('label:has-text("アクティブタスク2")')).toBeVisible();
    
    // 統計が正しく更新される
    await expect(page.locator('text=4件のタスク（アクティブ: 1件、完了: 3件）')).toBeVisible();
    
    // 「完了」フィルターに切り替える
    await page.click('button:has-text("完了")');
    
    // 完了したTODOが表示される（今完了したものも含む）
    await expect(page.locator('label:has-text("アクティブタスク1")')).toBeVisible();
    await expect(page.locator('label:has-text("完了予定タスク1")')).toBeVisible();
    await expect(page.locator('label:has-text("完了予定タスク2")')).toBeVisible();
  });

  test('空のフィルター状態メッセージ - should show appropriate empty messages', async ({ page }) => {
    // すべてのTODOを完了状態にする
    const checkboxes = page.locator('[role="checkbox"]');
    await checkboxes.nth(0).click(); // 1つ目
    await checkboxes.nth(1).click(); // 2つ目
    
    // すべてのTODOを削除
    await page.click('button:has-text("完了済みタスクを削除")');
    
    // 「すべて」フィルターで空メッセージを確認
    await page.click('button:has-text("すべて")');
    await expect(page.locator('text=タスクがありません')).toBeVisible();
    
    // 「アクティブ」フィルターで空メッセージを確認
    await page.click('button:has-text("アクティブ")');
    await expect(page.locator('text=アクティブなタスクがありません')).toBeVisible();
    
    // 「完了」フィルターで空メッセージを確認
    await page.click('button:has-text("完了")');
    await expect(page.locator('text=完了したタスクがありません')).toBeVisible();
  });
});