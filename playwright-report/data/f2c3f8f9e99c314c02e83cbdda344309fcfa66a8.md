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
      - generic [ref=e16]: "1件のタスク（アクティブ: 0件、完了: 1件）"
      - generic [ref=e18]:
        - checkbox "アクティブ" [checked] [active] [ref=e19]:
          - generic:
            - img
        - generic [ref=e20] [cursor=pointer]: アクティブ
        - button [ref=e21]:
          - img
        - button [ref=e22]:
          - img
      - button "完了済みタスクを削除" [ref=e24]
  - button "Open Next.js Dev Tools" [ref=e30] [cursor=pointer]:
    - img [ref=e31] [cursor=pointer]
  - alert [ref=e34]
```