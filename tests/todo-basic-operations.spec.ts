import { test, expect } from '@playwright/test';

test.describe('TODO Basic Operations', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('1.1 TODOの追加 - should add new TODO', async ({ page }) => {
    // 入力フィールドに「買い物をする」と入力
    await page.fill('input[placeholder="新しいタスクを入力..."]', '買い物をする');
    
    // 「追加」ボタンをクリック
    await page.click('button:has-text("追加")');
    
    // TODOリストに「買い物をする」が表示される
    await expect(page.locator('label:has-text("買い物をする")')).toBeVisible();
    
    // 入力フィールドがクリアされる
    await expect(page.locator('input[placeholder="新しいタスクを入力..."]')).toHaveValue('');
    
    // 統計が「1件のタスク（アクティブ: 1件、完了: 0件）」になる
    await expect(page.locator('text=1件のタスク（アクティブ: 1件、完了: 0件）')).toBeVisible();
  });

  test('1.2 TODOの完了切り替え - should toggle TODO completion', async ({ page }) => {
    // TODOを1つ追加
    await page.fill('input[placeholder="新しいタスクを入力..."]', 'テストタスク');
    await page.click('button:has-text("追加")');
    
    // チェックボックスをクリック
    const checkbox = page.locator('[role="checkbox"]').first();
    await checkbox.click();
    
    // TODOにチェックマークが付く（チェックボックスがチェック状態になる）
    await expect(checkbox).toBeChecked();
    
    // テキストに取り消し線が表示される
    await expect(page.locator('label:has-text("テストタスク")')).toHaveClass(/line-through/);
    
    // 統計が「1件のタスク（アクティブ: 0件、完了: 1件）」になる
    await expect(page.locator('text=1件のタスク（アクティブ: 0件、完了: 1件）')).toBeVisible();
  });

  test('1.3 TODOの編集 - should edit existing TODO', async ({ page }) => {
    // TODOを1つ追加
    await page.fill('input[placeholder="新しいタスクを入力..."]', '元のタスク');
    await page.click('button:has-text("追加")');
    
    // 編集ボタンをクリック（最初のアイコンボタン）
    await page.locator('button').filter({ hasText: /^$/ }).first().click();
    
    // 編集用入力フィールドにテキストを入力
    const editInput = page.getByRole('textbox').nth(1);
    await editInput.fill('更新されたタスク');
    
    // 保存ボタンをクリック（編集モード内の最初のボタン）
    await page.locator('button').filter({ hasText: /^$/ }).first().click();
    
    // TODOのテキストが「更新されたタスク」に変更される
    await expect(page.getByText('更新されたタスク')).toBeVisible();
    
    // 編集モードが終了する（編集用入力フィールドが見えなくなる）
    await expect(editInput).not.toBeVisible();
  });

  test('1.4 TODOの削除 - should delete TODO', async ({ page }) => {
    // TODOを1つ追加
    await page.fill('input[placeholder="新しいタスクを入力..."]', '削除予定のタスク');
    await page.click('button:has-text("追加")');
    
    // TODOが追加されたことを確認
    await expect(page.getByText('削除予定のタスク')).toBeVisible();
    
    // 削除ボタン（2番目のアイコンボタン）をクリック
    await page.locator('button').filter({ hasText: /^$/ }).nth(1).click();
    
    // TODOがリストから削除される
    await expect(page.getByText('削除予定のタスク')).not.toBeVisible();
    
    // 統計が「0件のタスク（アクティブ: 0件、完了: 0件）」になる
    await expect(page.locator('text=0件のタスク（アクティブ: 0件、完了: 0件）')).toBeVisible();
    
    // 「タスクがありません」メッセージが表示される
    await expect(page.locator('text=タスクがありません')).toBeVisible();
  });

  test('4.1 Enterキーでの追加 - should add TODO with Enter key', async ({ page }) => {
    // 入力フィールドにテキストを入力
    const input = page.locator('input[placeholder="新しいタスクを入力..."]');
    await input.fill('Enterキーで追加');
    
    // Enterキーを押す
    await input.press('Enter');
    
    // TODOが追加される
    await expect(page.locator('label:has-text("Enterキーで追加")')).toBeVisible();
  });

  test('4.2 編集時のキーボード操作 - should handle keyboard operations during edit', async ({ page }) => {
    // TODOを追加
    await page.fill('input[placeholder="新しいタスクを入力..."]', 'キーボードテスト');
    await page.click('button:has-text("追加")');
    
    // 編集モードにする（編集ボタンをクリック）
    await page.locator('button').filter({ hasText: /^$/ }).first().click();
    
    // テキストを変更してEnterキーを押す
    const editInput = page.getByRole('textbox').nth(1);
    await editInput.fill('Enter保存テスト');
    await editInput.press('Enter');
    
    // Enterキーで保存される
    await expect(page.getByText('Enter保存テスト')).toBeVisible();
    
    // 別のTODOを追加して編集モードにする
    await page.fill('input[placeholder="新しいタスクを入力..."]', 'エスケープテスト');
    await page.click('button:has-text("追加")');
    
    // 2つ目のTODOを編集モードにする（最後のTODOの編集ボタン）
    await page.locator('button').filter({ hasText: /^$/ }).nth(2).click();
    
    // Escapeキーを押す
    const editInput2 = page.getByRole('textbox').nth(1);
    await editInput2.press('Escape');
    
    // Escapeキーで編集がキャンセルされる（編集モードが終了）
    await expect(editInput2).not.toBeVisible();
    await expect(page.getByText('エスケープテスト')).toBeVisible();
  });
});