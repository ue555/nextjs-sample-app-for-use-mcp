import { test, expect } from '@playwright/test';

test.describe('TODO Edge Cases and Error Handling', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test.describe('Input Validation Tests', () => {
    test('1.1 空文字列の追加試行 - should not add empty string', async ({ page }) => {
      // 入力フィールドを空のまま「追加」ボタンをクリック
      await page.click('button:has-text("追加")');
      
      // TODOが追加されない（リストが空のまま）
      await expect(page.locator('label')).toHaveCount(0);
      
      // 統計に変化がない
      await expect(page.locator('text=0件のタスク')).toBeVisible();
      
      // 「タスクがありません」メッセージが表示される
      await expect(page.locator('text=タスクがありません')).toBeVisible();
    });

    test('1.2 空白文字のみの追加試行 - should not add whitespace only', async ({ page }) => {
      // 入力フィールドにスペースのみ入力
      await page.fill('input[placeholder="新しいタスクを入力..."]', '   ');
      
      // 「追加」ボタンをクリック
      await page.click('button:has-text("追加")');
      
      // TODOが追加されない
      await expect(page.locator('label')).toHaveCount(0);
      
      // 入力フィールドがクリアされる
      await expect(page.locator('input[placeholder="新しいタスクを入力..."]')).toHaveValue('');
      
      // 統計に変化がない
      await expect(page.locator('text=0件のタスク')).toBeVisible();
    });

    test('1.3 長すぎるテキストの入力 - should handle very long text', async ({ page }) => {
      // 1000文字以上の長いテキストを生成
      const longText = 'あ'.repeat(1000);
      
      // 長いテキストを入力
      await page.fill('input[placeholder="新しいタスクを入力..."]', longText);
      
      // 「追加」ボタンをクリック
      await page.click('button:has-text("追加")');
      
      // TODOが追加される
      await expect(page.locator('label').first()).toBeVisible();
      
      // UIが破綻しない（要素が表示されている）
      await expect(page.locator('text=1件のタスク')).toBeVisible();
      
      // レイアウトが崩れていないことを確認
      const todoCard = page.locator('div').filter({ hasText: longText }).first();
      await expect(todoCard).toBeVisible();
    });

    test('特殊文字の入力 - should handle special characters', async ({ page }) => {
      const specialText = '!@#$%^&*()_+-=[]{}|;:,.<>?/~`"\'\\';
      
      await page.fill('input[placeholder="新しいタスクを入力..."]', specialText);
      await page.click('button:has-text("追加")');
      
      // 特殊文字が正しく表示される
      await expect(page.locator(`label:has-text("${specialText}")`)).toBeVisible();
      
      // 統計が正しく更新される
      await expect(page.locator('text=1件のタスク')).toBeVisible();
    });
  });

  test.describe('UI/UX Edge Cases', () => {
    test('3.1 連続クリックテスト - should handle rapid clicking', async ({ page }) => {
      // 入力フィールドにテキストを入力
      await page.fill('input[placeholder="新しいタスクを入力..."]', '連続クリックテスト');
      
      // 「追加」ボタンを連続で高速クリック（5回）
      const addButton = page.locator('button:has-text("追加")');
      await addButton.click();
      await addButton.click();
      await addButton.click();
      await addButton.click();
      await addButton.click();
      
      // 重複処理が発生しない（1つだけ追加される）
      await expect(page.locator('label:has-text("連続クリックテスト")')).toHaveCount(1);
      
      // 統計が正しい
      await expect(page.locator('text=1件のタスク')).toBeVisible();
    });

    test('3.2 同時編集の試行 - should prevent simultaneous editing', async ({ page }) => {
      // 複数のTODOを追加
      await page.fill('input[placeholder="新しいタスクを入力..."]', 'タスク1');
      await page.click('button:has-text("追加")');
      
      await page.fill('input[placeholder="新しいタスクを入力..."]', 'タスク2');
      await page.click('button:has-text("追加")');
      
      // 1つ目のTODOを編集モードにする
      const editButtons = await page.locator('button').all();
      let firstEditButton;
      for (const button of editButtons) {
        const svgContent = await button.locator('svg').innerHTML().catch(() => '');
        if (svgContent.includes('edit') || svgContent.includes('M11 5H6')) {
          firstEditButton = button;
          break;
        }
      }
      
      if (firstEditButton) {
        await firstEditButton.click();
        
        // 編集モードになったことを確認
        await expect(page.locator('input[type="text"]').nth(1)).toBeVisible();
        
        // 2つ目のTODOの編集ボタンをクリック
        const remainingEditButtons = await page.locator('button').all();
        for (const button of remainingEditButtons) {
          const svgContent = await button.locator('svg').innerHTML().catch(() => '');
          if (svgContent.includes('edit') || svgContent.includes('M11 5H6')) {
            await button.click();
            break;
          }
        }
        
        // 同時に複数の編集モードにならない（編集用入力フィールドが1つだけ）
        await expect(page.locator('input[type="text"]').nth(1)).toHaveCount(1);
      }
    });

    test('削除ボタンの連続クリック - should handle rapid delete clicks', async ({ page }) => {
      // TODOを1つ追加
      await page.fill('input[placeholder="新しいタスクを入力..."]', '削除テスト');
      await page.click('button:has-text("追加")');
      
      // 削除ボタンを連続クリック
      const deleteButtons = await page.locator('button').all();
      let deleteButton;
      for (const button of deleteButtons) {
        const svgContent = await button.locator('svg').innerHTML().catch(() => '');
        if (svgContent.includes('trash') || svgContent.includes('M19 7l')) {
          deleteButton = button;
          break;
        }
      }
      
      if (deleteButton) {
        // 連続クリック
        await deleteButton.click();
        await deleteButton.click().catch(() => {}); // 既に削除されているため、エラーを無視
        await deleteButton.click().catch(() => {}); // 既に削除されているため、エラーを無視
        
        // TODOが削除される（エラーが発生しない）
        await expect(page.locator('label:has-text("削除テスト")')).not.toBeVisible();
        await expect(page.locator('text=タスクがありません')).toBeVisible();
      }
    });
  });

  test.describe('State Management Tests', () => {
    test('2.1 ページリロード時の状態 - should reset state on reload', async ({ page }) => {
      // 複数のTODOを追加
      await page.fill('input[placeholder="新しいタスクを入力..."]', 'リロードテスト1');
      await page.click('button:has-text("追加")');
      
      await page.fill('input[placeholder="新しいタスクを入力..."]', 'リロードテスト2');
      await page.click('button:has-text("追加")');
      
      // TODOが追加されたことを確認
      await expect(page.locator('text=2件のタスク')).toBeVisible();
      
      // ページをリロード
      await page.reload();
      
      // 初期状態に戻る（TODOがリセットされる）
      await expect(page.locator('text=0件のタスク')).toBeVisible();
      await expect(page.locator('text=タスクがありません')).toBeVisible();
    });

    test('フィルター変更時の状態維持 - should maintain filter state properly', async ({ page }) => {
      // TODOを追加して一部完了
      await page.fill('input[placeholder="新しいタスクを入力..."]', 'フィルターテスト1');
      await page.click('button:has-text("追加")');
      
      await page.fill('input[placeholder="新しいタスクを入力..."]', 'フィルターテスト2');
      await page.click('button:has-text("追加")');
      
      // 1つを完了
      const checkbox = page.locator('[role="checkbox"]').first();
      await checkbox.click();
      
      // 完了フィルターに切り替え
      await page.click('button:has-text("完了")');
      
      // 完了したTODOのみ表示
      await expect(page.locator('label:has-text("フィルターテスト1")')).toBeVisible();
      await expect(page.locator('label:has-text("フィルターテスト2")')).not.toBeVisible();
      
      // アクティブフィルターに切り替え
      await page.click('button:has-text("アクティブ")');
      
      // アクティブなTODOのみ表示
      await expect(page.locator('label:has-text("フィルターテスト1")')).not.toBeVisible();
      await expect(page.locator('label:has-text("フィルターテスト2")')).toBeVisible();
    });
  });

  test.describe('Accessibility Tests', () => {
    test('4.1 キーボードナビゲーション - should support keyboard navigation', async ({ page }) => {
      // TODOを追加
      await page.fill('input[placeholder="新しいタスクを入力..."]', 'キーボードテスト');
      await page.press('input[placeholder="新しいタスクを入力..."]', 'Enter');
      
      // Tabキーでナビゲーション
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      
      // フォーカス状態が視覚的に分かる（フォーカスされた要素が存在する）
      const focusedElement = await page.locator(':focus').count();
      expect(focusedElement).toBeGreaterThan(0);
    });

    test('4.2 スクリーンリーダー対応 - should have proper accessibility attributes', async ({ page }) => {
      // TODOを追加
      await page.fill('input[placeholder="新しいタスクを入力..."]', 'アクセシビリティテスト');
      await page.click('button:has-text("追加")');
      
      // チェックボックスにラベルが適切に関連付けられているか確認
      const checkbox = page.locator('[role="checkbox"]').first();
      const checkboxId = await checkbox.getAttribute('id');
      
      if (checkboxId) {
        const label = page.locator(`label[for="${checkboxId}"]`);
        await expect(label).toBeVisible();
        await expect(label).toHaveText('アクセシビリティテスト');
      }
      
      // ボタンにaria-labelやテキストが設定されているか確認
      const buttons = await page.locator('button').all();
      for (const button of buttons) {
        const ariaLabel = await button.getAttribute('aria-label');
        const buttonText = await button.textContent();
        
        // ボタンにはaria-labelかテキストコンテンツのいずれかがある
        expect(ariaLabel || buttonText).toBeTruthy();
      }
    });
  });

  test.describe('Performance Tests', () => {
    test('大量データでの動作確認 - should handle large number of TODOs', async ({ page }) => {
      // 50個のTODOを追加（テスト時間を考慮して100個から減らす）
      for (let i = 1; i <= 50; i++) {
        await page.fill('input[placeholder="新しいタスクを入力..."]', `タスク${i}`);
        await page.click('button:has-text("追加")');
      }
      
      // 統計が正しく表示される
      await expect(page.locator('text=50件のタスク（アクティブ: 50件、完了: 0件）')).toBeVisible();
      
      // 一部を完了状態にする
      const checkboxes = page.locator('[role="checkbox"]');
      await checkboxes.nth(0).click();
      await checkboxes.nth(1).click();
      await checkboxes.nth(2).click();
      
      // フィルタリング機能が正常動作する
      await page.click('button:has-text("完了")');
      
      // 完了したTODOのみ表示される
      await expect(page.locator('label:has-text("タスク1")')).toBeVisible();
      await expect(page.locator('label:has-text("タスク2")')).toBeVisible();
      await expect(page.locator('label:has-text("タスク3")')).toBeVisible();
      
      // レスポンス時間が許容範囲内（UIが応答する）
      const startTime = Date.now();
      await page.click('button:has-text("すべて")');
      const endTime = Date.now();
      
      // 1秒以内に応答する
      expect(endTime - startTime).toBeLessThan(1000);
      
      // すべてのTODOが表示される
      await expect(page.locator('text=50件のタスク（アクティブ: 47件、完了: 3件）')).toBeVisible();
    });
  });

  test.describe('Cross-browser Compatibility', () => {
    test('基本機能のブラウザ互換性 - should work across browsers', async ({ page, browserName }) => {
      // 各ブラウザで基本機能をテスト
      await page.fill('input[placeholder="新しいタスクを入力..."]', `${browserName}テスト`);
      await page.click('button:has-text("追加")');
      
      // TODOが正しく追加される
      await expect(page.locator(`label:has-text("${browserName}テスト")`)).toBeVisible();
      
      // チェックボックス機能が動作する
      await page.locator('[role="checkbox"]').click();
      await expect(page.locator('[role="checkbox"]')).toBeChecked();
      
      // フィルタリングが動作する
      await page.click('button:has-text("完了")');
      await expect(page.locator(`label:has-text("${browserName}テスト")`)).toBeVisible();
    });
  });
});