# CastNote-Universal

[English](README.md) · **日本語** · [简体中文](README.zh-CN.md)

![Edge](https://img.shields.io/badge/Edge-4.9.48-0078D7) ![Safari](https://img.shields.io/badge/Safari%20Userscript-4.9.48-147EFB) ![License](https://img.shields.io/badge/license-MIT-green)

## AI 動画字幕翻訳・読み上げ

外国語の動画やオンライン講座向けの字幕読み上げツールです。[CastNote](https://github.com/Zshali/Castnote) をベースに ChatGPT を用いて拡張しました。既存の字幕（Immersive Translate などの取得可能な字幕を含む）や OpenAI による先読み翻訳を、システム音声、Gemini Live、Gemini TTS で読み上げます。

## ダウンロード・インストール（v4.9.48）

| 対応環境 | ダウンロード・ソース |
| --- | --- |
| Edge（Windows/macOS） | [Edge 拡張機能](edge/) |
| Safari + Userscripts（iOS/iPadOS/macOS） | [スクリプト](safari/CastNote-Universal-iOS.user.js) · [Raw .user.js](https://raw.githubusercontent.com/kvz0/CastNote-Universal/main/safari/CastNote-Universal-iOS.user.js) |

[リポジトリ ZIP](https://github.com/kvz0/CastNote-Universal/archive/refs/heads/main.zip) または [Releases](https://github.com/kvz0/CastNote-Universal/releases) から取得できます。

**Edge：** ZIP を展開し、`edge://extensions/` を開き、開発者モードを有効にして「展開して読み込み」を選択します。`manifest.json` のある `edge` フォルダーを指定し、動画ページを再読み込みしてください。更新時は既存の拡張機能フォルダーに上書きし、拡張機能とページを再読み込みします。設定を保持したい場合は先にアンインストールしないでください。

**Safari：** [Userscripts](https://apps.apple.com/app/userscripts/id1463298887) をインストールし、「ファイル」内に保存先を設定して [単体スクリプト](https://raw.githubusercontent.com/kvz0/CastNote-Universal/main/safari/CastNote-Universal-iOS.user.js) をコピーします。設定 → アプリ → Safari → 機能拡張（旧 OS：設定 → Safari → 機能拡張）から Userscripts を有効にし、信頼できる動画サイトへのアクセスを許可します。Safari の拡張機能メニューを開いてからページを再読み込みしてください。更新時は旧スクリプトを置き換え、重複実行を避けてください。macOS も指定したスクリプト保存先を利用します。[Userscripts の説明](https://github.com/quoid/userscripts)。

## 4.9.48 の変更点

- OpenAI と Gemini の Models API から GPT 翻訳、Gemini Live、Gemini TTS の候補モデルを自動取得。
- Flash-Lite TTS（`gemini-3.8-flash-lite-tts`）と Flash TTS（`gemini-3.8-flash-tts`）のプリセットを用意し、TTS モデル名の固定制限を解除。利用可能性を保証するものではありません。
- パネルを開く時などに自動確認。24 時間の一覧キャッシュ、前面表示中の毎時確認、手動更新、失敗時の前回一覧の保持に対応。
- モデル名の手入力も可能。選択済みモデルは自動変更しません。新モデルが従来の API 仕様に対応していれば、モデル名の変更だけで拡張機能を更新する必要はありません。

## 機能・使い方

- 既存字幕の自動検出・手動選択、取得可能な字幕トラック、VTT/SRT/簡易 TTML の読み込み。後続字幕のタイムラインがない場合は先読みできません。
- GPT 先読み翻訳、任意の訳文表示、15/30/60/120/180 秒または取得済み全字幕の先読み。
- システム音声（本ツールの API キー不要）、Gemini Live、Gemini TTS、言語・音色・速度の設定、読み上げ完了を待って動画を再開する機能。
- 翻訳と Gemini 音声の永続キャッシュ、全取得字幕の一括処理、PCM/IMA ADPCM、容量設定、バックアップと復元（`.castnote`、`.castnote.jsonl`）。システム音声の音声データは保存しません。
- 動画検出時のみ表示される移動可能なボタン、設定の保持、日本語・英語・簡体字中国語の独立した UI 言語設定。

動画ページでボタンを開き、字幕ソースと音声エンジンを選択して開始します。GPT には [OpenAI API キー](https://platform.openai.com/api-keys)、Gemini には [Gemini API キー](https://aistudio.google.com/apikey) を設定します。Edge は拡張機能設定、Safari は動画パネルで保存します。モデル一覧を更新するか、モデル ID を手入力してください。

## プライバシー・制限・検証

クラウド機能は字幕を各サービスに送信するため、API 料金が発生する場合があります。モデル取得では認証と一覧のリクエストのみを送信します。キーは Edge の拡張機能ストレージまたは Userscripts の GM ストレージに保存し、バックアップには含めません。Safari の字幕・音声キャッシュはプレーヤーのオリジンの IndexedDB に保存され、同一オリジンのスクリプトからアクセスされる可能性があります。信頼できるサイトで使用してください。Safari のリクエストキューはページ／フレーム単位です。

音声認識、動画ダウンロード、DRM 回避には対応していません。字幕公開状況、Safari の操作・自動再生制限、WebSocket、ストレージ容量、iOS の音量制御等により機能が制限される場合があります。モデル候補は利用権限や互換性を保証しません。API 仕様の変更には改修が必要です。4.9.48 は構文・模擬テスト済みですが、実機および実 API の一連の動作は未検証です。

[詳細な更新履歴・技術情報](docs/CHANGELOG.txt)。

## スクリーンショット

Edge v4.7.4 の模擬 UI 画像です。最新版や Safari の実機・実 API テストではありません。

![01-floating-button](docs/screenshots/01-floating-button.png)

![02-reader-zh](docs/screenshots/02-reader-zh.png)

![03-gpt-ja](docs/screenshots/03-gpt-ja.png)

![04-gemini-en](docs/screenshots/04-gemini-en.png)

![05-api-settings](docs/screenshots/05-api-settings.png)

![06-playback-sync](docs/screenshots/06-playback-sync.png)

## ライセンス・クレジット

MIT ライセンス。原著作権 (c) 2026 Zshali。[CastNote](https://github.com/Zshali/Castnote) を元に ChatGPT で拡張。 [LICENSE](LICENSE).

[Issues](https://github.com/kvz0/CastNote-Universal/issues)

[English](README.md) · **日本語** · [简体中文](README.zh-CN.md)
