# Page snapshot

```yaml
- generic [ref=e1]:
  - generic [ref=e4]:
    - generic [ref=e6]: TODO アプリ
    - generic [ref=e7]:
      - generic [ref=e9]:
        - textbox "新しいタスクを入力..." [ref=e10]
        - button "追加" [ref=e11]
      - generic [ref=e12]:
        - button "すべて" [ref=e13]
        - button "アクティブ" [ref=e14]
        - button "完了" [ref=e15]
      - generic [ref=e16]: "1件のタスク（アクティブ: 1件、完了: 0件）"
      - generic [ref=e18]:
        - checkbox [ref=e19]
        - generic [ref=e20]:
          - textbox [active] [ref=e21]: 削除予定のタスク
          - button [ref=e22]:
            - img
          - button [ref=e23]:
            - img
  - button "Open Next.js Dev Tools" [ref=e29] [cursor=pointer]:
    - img [ref=e30] [cursor=pointer]
  - alert [ref=e33]
```