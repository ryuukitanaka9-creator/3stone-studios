# 3 Stone Studios

オリジナルのアニメーションをつくるスタジオのサイト。VRChat向け3Dアクセサリーの販売と、モデリング制作の受付も載せています。

**公開サイト**: https://3stonestudios.com

## 構成

- `docs/` — 公開サイト（GitHub Pages。mainブランチの `/docs`）
  - `index.html` — トップページ
  - `kafu/index.html` — 荷風異聞録のページ
  - `admin/index.html` — 管理画面（`/admin/`）
  - `assets/` — CSS、JavaScript、画像、オープニング映像
- `firebase/firestore.rules` — Firestoreのルール
- `business/` — 非公開の内部資料（Git管理外）

ビルドは不要です。文章はHTMLを直接書きかえます。

## 管理画面でできること

- ニュースの投稿、編集、削除（`news`）
- 荷風異聞録の本編、YouTubeチャンネルのURL（`config/links`）。チャンネルは、空なら HTML に書いた `@3stonestudios_jp` のままです。本編のURLは、空なら `docs/assets/js/firebase.js` の `FILM_URL` を使います。URLが入ると、サイトに「本編を見る」と動画が出ます

書きこめるのは、Googleでログインした管理者だけです。ルールを変えたら、Firebaseコンソールに手動で貼って公開します。このリポジトリは公開なので、メールアドレスは `ADMIN_EMAIL` のままコミットし、貼るときに置きかえてください。

ログインせずにニュースを足すときは、`docs/assets/js/utils.js` の `SITE_NEWS` に書きます（管理画面には出ません）。

`scripts`、`heroSlides`、`config/content` は以前のサイトのデータで、今のサイトは使っていません。

## テスト

```sh
npm test
```

依存パッケージは不要で、Node.js 20以上で動きます。GitHub Actions（`.github/workflows/test.yml`）でも push / PR ごとに実行されます。
