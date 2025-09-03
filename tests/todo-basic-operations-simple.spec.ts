import { test, expect } from '@playwright/test';

test.describe('TODO Basic Operations - Simple', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('1.1 TODOの追加 - should add new TODO', async ({ page }) => {
    // 入力フィールドに「買い物をする」と入力
    await page.getByRole('textbox', { name: '新しいタスクを入力' }).fill('買い物をする');
    
    // 「追加」ボタンをクリック
    await page.getByRole('button', { name: '追加' }).click();
    
    // TODOリストに「買い物をする」が表示される
    await expect(page.getByText('買い物をする')).toBeVisible();
    
    // 入力フィールドがクリアされる
    await expect(page.getByRole('textbox', { name: '新しいタスクを入力' })).toHaveValue('');
    
    // 統計が「1件のタスク（アクティブ: 1件、完了: 0件）」になる
    await expect(page.getByText('1件のタスク（アクティブ: 1件、完了: 0件）')).toBeVisible();
  });

  test('1.2 TODOの完了切り替え - should toggle TODO completion', async ({ page }) => {
    // TODOを1つ追加
    await page.getByRole('textbox', { name: '新しいタスクを入力' }).fill('テストタスク');
    await page.getByRole('button', { name: '追加' }).click();
    
    // チェックボックスをクリック
    const checkbox = page.getByRole('checkbox', { name: 'テストタスク' });
    await checkbox.click();
    
    // TODOにチェックマークが付く（チェックボックスがチェック状態になる）
    await expect(checkbox).toBeChecked();
    
    // 統計が「1件のタスク（アクティブ: 0件、完了: 1件）」になる
    await expect(page.getByText('1件のタスク（アクティブ: 0件、完了: 1件）')).toBeVisible();
  });

  test('1.4 TODOの削除 - should delete TODO', async ({ page }) => {
    // TODOを1つ追加
    await page.getByRole('textbox', { name: '新しいタスクを入力' }).fill('削除予定のタスク');
    await page.getByRole('button', { name: '追加' }).click();
    
    // TODOが追加されたことを確認
    await expect(page.getByText('削除予定のタスク')).toBeVisible();
    
    // 削除ボタン（2番目のアイコンボタン）をクリック
    await page.locator('button').filter({ hasText: /^$/ }).nth(1).click();
    
    // TODOがリストから削除される
    await expect(page.getByText('削除予定のタスク')).not.toBeVisible();
    
    // 統計が「0件のタスク（アクティブ: 0件、完了: 0件）」になる
    await expect(page.getByText('0件のタスク（アクティブ: 0件、完了: 0件）')).toBeVisible();
    
    // 「タスクがありません」メッセージが表示される
    await expect(page.getByText('タスクがありません')).toBeVisible();
  });

  test('4.1 Enterキーでの追加 - should add TODO with Enter key', async ({ page }) => {
    // 入力フィールドにテキストを入力
    const input = page.getByRole('textbox', { name: '新しいタスクを入力' });
    await input.fill('Enterキーで追加');
    
    // Enterキーを押す
    await input.press('Enter');
    
    // TODOが追加される
    await expect(page.getByText('Enterキーで追加')).toBeVisible();
  });

  test('フィルター機能の基本テスト - should filter TODOs', async ({ page }) => {
    // アクティブなTODOを追加
    await page.getByRole('textbox', { name: '新しいタスクを入力' }).fill('アクティブタスク');
    await page.getByRole('button', { name: '追加' }).click();
    
    // 完了予定のTODOを追加
    await page.getByRole('textbox', { name: '新しいタスクを入力' }).fill('完了予定タスク');
    await page.getByRole('button', { name: '追加' }).click();
    
    // 2つ目のTODOを完了状態にする
    await page.getByRole('checkbox', { name: '完了予定タスク' }).click();
    
    // 「すべて」フィルターで両方表示される
    await page.getByRole('button', { name: 'すべて' }).click();
    await expect(page.getByText('アクティブタスク')).toBeVisible();
    await expect(page.getByText('完了予定タスク')).toBeVisible();
    
    // 「アクティブ」フィルターでアクティブなもののみ表示される
    await page.getByRole('button', { name: 'アクティブ' }).click();
    await expect(page.getByText('アクティブタスク')).toBeVisible();
    await expect(page.getByText('完了予定タスク')).not.toBeVisible();
    
    // 「完了」フィルターで完了したもののみ表示される
    await page.getByRole('button', { name: '完了' }).click();
    await expect(page.getByText('アクティブタスク')).not.toBeVisible();
    await expect(page.getByText('完了予定タスク')).toBeVisible();
  });

  test('完了済みタスクの一括削除 - should delete all completed tasks', async ({ page }) => {
    // 複数のTODOを追加
    await page.getByRole('textbox', { name: '新しいタスクを入力' }).fill('アクティブ');
    await page.getByRole('button', { name: '追加' }).click();
    
    await page.getByRole('textbox', { name: '新しいタスクを入力' }).fill('完了1');
    await page.getByRole('button', { name: '追加' }).click();
    
    await page.getByRole('textbox', { name: '新しいタスクを入力' }).fill('完了2');
    await page.getByRole('button', { name: '追加' }).click();
    
    // 2つのTODOを完了状態にする
    await page.getByRole('checkbox', { name: '完了1' }).click();
    await page.getByRole('checkbox', { name: '完了2' }).click();
    
    // 「完了済みタスクを削除」ボタンをクリック
    await page.getByRole('button', { name: '完了済みタスクを削除' }).click();
    
    // 完了済みTODOが削除される
    await expect(page.getByText('完了1')).not.toBeVisible();
    await expect(page.getByText('完了2')).not.toBeVisible();
    
    // アクティブなTODOは残る
    await expect(page.getByText('アクティブ')).toBeVisible();
    
    // 統計が正しく更新される
    await expect(page.getByText('1件のタスク（アクティブ: 1件、完了: 0件）')).toBeVisible();
  });
});