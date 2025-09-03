import { test, expect } from '@playwright/test';

test.describe('TODO Responsive Design Tests', () => {
  test('デスクトップでの表示確認 - should display correctly on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/');
    
    // TODOを追加
    await page.fill('input[placeholder="新しいタスクを入力..."]', 'デスクトップテスト');
    await page.click('button:has-text("追加")');
    
    // レイアウトが適切に表示される
    await expect(page.locator('label:has-text("デスクトップテスト")')).toBeVisible();
    
    // カードの最大幅が適切に制限されている
    const card = page.locator('div').filter({ hasText: 'TODO アプリ' }).first();
    const cardBbox = await card.boundingBox();
    
    if (cardBbox) {
      // デスクトップでカードが画面全体を占有しないこと
      expect(cardBbox.width).toBeLessThan(1920);
    }
  });

  test('タブレットでの表示確認 - should display correctly on tablet', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/');
    
    // TODOを追加
    await page.fill('input[placeholder="新しいタスクを入力..."]', 'タブレットテスト');
    await page.click('button:has-text("追加")');
    
    // レイアウトが適切に表示される
    await expect(page.locator('label:has-text("タブレットテスト")')).toBeVisible();
    
    // ボタンがタップしやすいサイズになっている
    const addButton = page.locator('button:has-text("追加")');
    const buttonBbox = await addButton.boundingBox();
    
    if (buttonBbox) {
      // ボタンが十分なサイズを持っている（最小44px推奨）
      expect(buttonBbox.height).toBeGreaterThan(40);
    }
  });

  test('モバイルでの表示確認 - should display correctly on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    
    // TODOを追加
    await page.fill('input[placeholder="新しいタスクを入力..."]', 'モバイルテスト');
    await page.click('button:has-text("追加")');
    
    // レイアウトが適切に表示される
    await expect(page.locator('label:has-text("モバイルテスト")')).toBeVisible();
    
    // フィルターボタンが適切に配置されている
    const filterButtons = page.locator('button').filter({ hasText: /すべて|アクティブ|完了/ });
    await expect(filterButtons.first()).toBeVisible();
    
    // 要素が画面からはみ出していない
    const container = page.locator('div').filter({ hasText: 'TODO アプリ' }).first();
    const containerBbox = await container.boundingBox();
    
    if (containerBbox) {
      expect(containerBbox.width).toBeLessThanOrEqual(375);
    }
  });

  test('縦向きから横向きへの画面回転 - should handle orientation changes', async ({ page }) => {
    // 縦向き（ポートレート）
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    
    await page.fill('input[placeholder="新しいタスクを入力..."]', '画面回転テスト');
    await page.click('button:has-text("追加")');
    
    // 横向き（ランドスケープ）に変更
    await page.setViewportSize({ width: 667, height: 375 });
    
    // TODOが正しく表示され続ける
    await expect(page.locator('label:has-text("画面回転テスト")')).toBeVisible();
    
    // レイアウトが適応する
    const card = page.locator('div').filter({ hasText: 'TODO アプリ' }).first();
    await expect(card).toBeVisible();
  });

  test('極小サイズでの表示確認 - should handle very small screens', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto('/');
    
    // 基本機能が動作する
    await page.fill('input[placeholder="新しいタスクを入力..."]', '極小画面');
    await page.click('button:has-text("追加")');
    
    await expect(page.locator('label:has-text("極小画面")')).toBeVisible();
    
    // フィルターボタンが適切に表示される（改行されても良い）
    await expect(page.locator('button:has-text("すべて")')).toBeVisible();
    await expect(page.locator('button:has-text("アクティブ")')).toBeVisible();
    await expect(page.locator('button:has-text("完了")')).toBeVisible();
    
    // スクロールが必要な場合でも機能する
    await page.locator('button:has-text("完了")').scrollIntoViewIfNeeded();
    await page.click('button:has-text("完了")');
  });

  test('大画面での表示確認 - should handle large screens', async ({ page }) => {
    await page.setViewportSize({ width: 2560, height: 1440 });
    await page.goto('/');
    
    // TODOを追加
    await page.fill('input[placeholder="新しいタスクを入力..."]', '大画面テスト');
    await page.click('button:has-text("追加")');
    
    await expect(page.locator('label:has-text("大画面テスト")')).toBeVisible();
    
    // コンテンツが画面中央に適切に配置されている
    const card = page.locator('div').filter({ hasText: 'TODO アプリ' }).first();
    const cardBbox = await card.boundingBox();
    
    if (cardBbox) {
      // カードが画面の中央寄りに配置されている
      const screenCenter = 2560 / 2;
      const cardCenter = cardBbox.x + cardBbox.width / 2;
      
      // 中央付近にある（許容範囲内）
      expect(Math.abs(cardCenter - screenCenter)).toBeLessThan(500);
    }
  });

  test('タッチデバイスでの操作確認 - should work on touch devices', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    
    // タッチイベントをシミュレート
    await page.fill('input[placeholder="新しいタスクを入力..."]', 'タッチテスト');
    
    // タップでTODOを追加
    await page.tap('button:has-text("追加")');
    
    await expect(page.locator('label:has-text("タッチテスト")')).toBeVisible();
    
    // チェックボックスをタップ
    await page.tap('[role="checkbox"]');
    await expect(page.locator('[role="checkbox"]')).toBeChecked();
    
    // フィルターボタンをタップ
    await page.tap('button:has-text("完了")');
    await expect(page.locator('label:has-text("タッチテスト")')).toBeVisible();
  });

  test('フォントサイズ変更への対応 - should handle font size changes', async ({ page }) => {
    await page.goto('/');
    
    // フォントサイズを大きくする
    await page.addStyleTag({
      content: `
        * { 
          font-size: 24px !important; 
        }
      `
    });
    
    // TODOを追加
    await page.fill('input[placeholder="新しいタスクを入力..."]', 'フォントサイズテスト');
    await page.click('button:has-text("追加")');
    
    // レイアウトが崩れない
    await expect(page.locator('label:has-text("フォントサイズテスト")')).toBeVisible();
    
    // 要素が重なったりはみ出したりしない
    const todoItems = page.locator('div').filter({ hasText: 'フォントサイズテスト' });
    await expect(todoItems).toBeVisible();
  });

  test('ズーム機能への対応 - should handle browser zoom', async ({ page }) => {
    await page.goto('/');
    
    // ズームイン（150%）
    await page.evaluate(() => {
      document.body.style.zoom = '1.5';
    });
    
    await page.fill('input[placeholder="新しいタスクを入力..."]', 'ズームテスト');
    await page.click('button:has-text("追加")');
    
    // 機能が正常に動作する
    await expect(page.locator('label:has-text("ズームテスト")')).toBeVisible();
    
    // チェックボックスが操作可能
    await page.click('[role="checkbox"]');
    await expect(page.locator('[role="checkbox"]')).toBeChecked();
    
    // ズームアウト（75%）
    await page.evaluate(() => {
      document.body.style.zoom = '0.75';
    });
    
    // 小さくても機能が動作する
    await page.click('button:has-text("すべて")');
    await expect(page.locator('label:has-text("ズームテスト")')).toBeVisible();
  });
});