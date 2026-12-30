# 3 Stone Studios

VRChat向け3Dモデルの制作・販売をBOOTHにて展開するクリエイティブスタジオ。3Dモデリング受注やオリジナル映画脚本制作も手がけています。

**公開サイト**: https://3stonestudios.com

## 構成

- `docs/` — 公開サイト本体（GitHub Pages公開元）
  - `index.html` — マークアップ本体
  - `assets/css/style.css` — スタイル
  - `assets/js/main.js` — スクリプト（Firebase連携・管理画面ロジック等）
  - 画像、favicon等
- `firebase/` — Firebase関連設定（Firestoreルール等）
- `business/` — 非公開の内部資料（Git管理外）

## サイトの技術構成

- 静的サイト（`docs/index.html` + `assets/css/style.css` + `assets/js/main.js`）
- データ管理: Firebase Firestore（ニュース・脚本作品・ヒーロー画像・サイト内容を管理画面 `/#admin` から編集）
  - 書きこめるのは、Googleでログインした管理者だけ（`firebase/firestore.rules`）。ルールはFirebaseコンソールに手動で貼って公開する。このリポジトリは公開なので、メールアドレスは `ADMIN_EMAIL` のままコミットし、貼るときに置きかえる
  - サイト文言: `main.js` の `CONTENT_DEFAULTS` を書き換えれば、そのまま表示に反映される（Firestore の手動修正は不要）。Firestore(`config/content`)には管理画面で書き換えた項目だけが、編集時点の初期値(`_base`)付きで保存され、その後コード側の初期値が変わった項目はコードの文が優先される
- ホスティング: GitHub Pages（mainブランチ / `/docs`）

## テスト

`docs/assets/js/utils.js` の純粋関数（日付フォーマット・HTMLエスケープ・URL検証・ハッシュ）に単体テストがあります。依存パッケージは不要で、Node.js 20以上の組み込みテストランナーを使います。

```sh
npm test
```

GitHub Actions（`.github/workflows/test.yml`）で push / PR ごとに自動実行されます。
