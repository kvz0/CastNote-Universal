# CastNote-Universal

[English](README.md) · **日本語** · [简体中文](README.zh-CN.md)

> AI動画字幕翻訳・読み上げ

![Edge](https://img.shields.io/badge/Edge-4.7.4-0078D7) ![Safari](https://img.shields.io/badge/Safari%20Userscript-4.7.4-147EFB) ![License](https://img.shields.io/badge/license-MIT-green) ![AI](https://img.shields.io/badge/developed%20with-ChatGPT-16836e)

---

GPTによる動画字幕の先読み翻訳、Gemini Live音声、システム音声による読み上げ、動画と音声の同期再生に対応した汎用字幕翻訳ツール。本プロジェクトは、オリジナルの[CastNote](https://github.com/Zshali/Castnote)をベースに、ChatGPTを用いて開発・機能拡張したものです。

外国語の動画やオンライン講座を、自分の理解しやすい言語で聴きながら学習するためのツールです。Microsoft Edge向け拡張機能（Manifest V3）と、iPhone・iPadのSafari向けUserscriptの2種類を公開しています。

**リアルタイム字幕読み上げ：** [Immersive Translate（沉浸式翻訳）](https://immersivetranslate.com/)で翻訳された字幕を、動画の再生に合わせて遅延を極力抑えて読み上げます。動画に内蔵された取得可能な字幕トラックのGPT先読み翻訳・読み上げにも対応します。音声には無料のシステム標準読み上げ機能またはGoogle Gemini Live API、字幕翻訳にはOpenAI GPT APIを利用できます。

## ダウンロード・対応環境

| エディション | バージョン | ダウンロード・ソース |
| --- | --- | --- |
| Microsoft Edge（Windows/macOS） | 4.7.4 | [Edge拡張機能](edge/) |
| Safari + Userscripts（iOS/iPadOS） | 4.7.4 | [スクリプト](safari/CastNote-Universal-iOS-v4.7.4.user.js) · [Raw .user.js](https://raw.githubusercontent.com/kvz0/CastNote-Universal/main/safari/CastNote-Universal-iOS-v4.7.4.user.js) |

両版とも字幕検出、GPT先読み翻訳、VTT/SRT読み込み、システム音声、Gemini Live、同期再生、設定保存、36×36ピクセルの円形ボタンのドラッグ移動、位置の保存、3言語UIに対応します。APIキーはEdge版では独立した設定画面、Safari版では動画上のパネルで設定します。Safari v4.7.4はプロジェクト管理者の環境で動作確認済みです。

## Safari v4.7.4 の更新内容

円形ボタンとタイトルバーのドラッグ移動、位置の記憶、縦向き・横向き画面への対応、日本語・英語・簡体字中国語のUI切り替えを追加しました。プロジェクト管理者の環境でテスト版の動作を確認しました。

## 主な機能

| 機能 | 説明 |
| --- | --- |
| 既存の翻訳字幕の読み上げ | 沈浸式翻訳（Immersive Translate）などが表示する翻訳字幕を自動検出、または手動で選択できます。 |
| GPT字幕先読み翻訳 | OpenAI APIを利用し、取得可能な字幕を事前に翻訳します。翻訳字幕の画面表示も可能です。 |
| 先読みキャッシュ | 15秒・30秒・60秒・120秒・3分・取得済み全字幕から選択できます。 |
| 字幕ファイルの読み込み | VTT/SRT形式の字幕を読み込めます。 |
| 音声エンジン | システム音声（APIキー不要）とGemini Liveに対応。 |
| 動画と読み上げの同期 | 前の字幕の読み上げが終わっていない場合、次の字幕に切り替わる時点で動画を一時停止し、読み上げ終了後に自動再生します。 |
| 音声調整 | 読み上げ言語、速度（0.75〜2倍）、動画の元の音量を設定できます。 |
| フローティングボタン | 36×36ピクセルの円形ボタンをドラッグして移動可能。クリックで開閉し、動画検出時のみ表示されます。 |
| 多言語UI・設定保存 | 日本語・English・中文に対応。UI言語と翻訳・読み上げ言語を個別に設定でき、位置や設定も保存されます。 |

## インストール（Edge）

1. [ZIPをダウンロード](https://github.com/kvz0/CastNote-Universal/archive/refs/heads/main.zip)して解凍します。
2. Edgeのアドレスバーに `edge://extensions/` と入力します。
3. **開発者モード** を有効にし、**展開して読み込み** をクリックします。
4. `manifest.json` が入っている `edge` フォルダーを選択します（拡張機能単体のZIPの場合は、その解凍先フォルダーを選択）。
5. 動画ページを再読み込みし、円形の字幕ボタンが表示されることを確認します。

UserscriptsやTampermonkeyのインストールは不要です。旧版と同時に使用すると二重に読み上げる可能性があるため、旧版は無効にしてください。

## インストール（Safari・iPhone/iPad）

1. App Storeから[Userscripts](https://apps.apple.com/app/userscripts/id1463298887)をインストールして開きます。
2. **Set Userscripts Directory** をタップし、「ファイル」アプリ内のフォルダ（例：「このiPhone内」または「このiPad内」の `Userscripts`）を選択します。
3. 「設定 → アプリ → Safari → 機能拡張 → Userscripts」（旧OSでは「設定 → Safari → 機能拡張」）で有効にし、利用する動画サイトへのアクセスを許可します。
4. Safariで[Raw .user.js](https://raw.githubusercontent.com/kvz0/CastNote-Universal/main/safari/CastNote-Universal-iOS-v4.7.4.user.js)を開き、インストール案内が出たら従います。表示されない場合はリポジトリのZIPを「ファイル」で解凍し、`safari/` 内の `.user.js` ファイルを設定済みのフォルダにコピーします。ZIPのままでは読み込めません。
5. Safariで動画ページを開き、機能拡張メニューのUserscriptsでスクリプトが有効になっていることを確認し、再読み込みします。
6. 動画を検出すると円形の字幕ボタンが表示されます。タップで開閉し、ボタンやタイトルバーをドラッグして移動できます。UI言語、字幕の取得元、音声エンジンを選び、「開始」をタップします。

GPTやGemini Liveを使う場合はパネル内の **API Key 设置** を開き、キーを入力して対応する保存ボタンを押します。Edge版と異なり、独立した設定画面はありません。UI言語は日本語・中文・Englishから選択でき、翻訳・読み上げ言語とは別に設定できます。

[Userscripts公式の設定ガイド](https://github.com/quoid/userscripts)。iOS/iPadOSでは動画の音量調整、自動再生・再開、WebSocket接続、字幕検出がブラウザやプレーヤーの制約を受ける場合があります。表示されない場合はフォルダ、ファイル拡張子、サイト権限、動画の有無を確認してください。音声が出ない場合はページを再読み込みし、開始をタップしてください。Safari v4.7.4はプロジェクト管理者の環境で動作確認済みですが、すべての端末・サイト・クラウドモデルでの動作を保証するものではありません。

## 使い方

以下は日本語UIの表示名で説明します。両版で同じ主要モードを選択できます。Safari版ではAPIキーを動画上のパネルで保存します。

**A. 既存の翻訳字幕を読み上げる**

1. 動画の字幕を有効にし、必要に応じてImmersive Translateなどで翻訳字幕を表示します。
2. 円形ボタンをクリックし、字幕の取得元を「既存の翻訳字幕」に設定します。
3. 自動検出、または手動選択で字幕の位置を指定します。
4. システム音声と字幕に合った読み上げ言語を選び、「開始」をクリックします。

**B. GPTで原文字幕を先読み翻訳する**

1. API設定（Edge：拡張機能の設定画面、Safari：動画上のパネル）に[OpenAI APIキー](https://platform.openai.com/api-keys)を保存します。
2. GPTによる字幕先読み翻訳モードを選び、利用可能なモデル、翻訳先言語、先読み時間を設定します。
3. 原文字幕を有効にするか、VTT/SRTファイルを読み込みます。必要に応じて翻訳字幕の表示をオンにします。
4. 「開始」をクリックします。翻訳が間に合わない場合は一時停止して待つことができます。

**C. Gemini Live音声・同期再生（オプション）**

[Gemini APIキー](https://aistudio.google.com/apikey)を保存し、音声エンジンにGoogle Gemini Liveを選択します。利用可能なモデルと音色を指定してください。Geminiは翻訳ではなく字幕の読み上げを担当します。読み上げ終了まで待つ設定を有効にすると、動画が自動で一時停止・再開します。

---

## スクリーンショット

以下の6枚はすべて **Edge v4.7.4** の画面です。Safari版のスクリーンショットではありません。

> v4.7.4の実際のUIコードを使い、拡張機能の応答を模擬したローカルデモ画面で撮影しています。クラウド翻訳・音声APIの実動作を検証したものではありません。

### 01 · フローティングボタン

クリックで開き、ドラッグで移動。

![フローティングボタン](docs/screenshots/01-floating-button.png)

### 02 · 字幕検出

自動・手動検出とシステム音声。

![字幕検出](docs/screenshots/02-reader-zh.png)

### 03 · GPT先読み翻訳

モデル・字幕ファイル・先読み時間の設定。

![GPT先読み翻訳](docs/screenshots/03-gpt-ja.png)

### 04 · Gemini Live音声

クラウド音声エンジンとモデルの選択。

![Gemini Live音声](docs/screenshots/04-gemini-en.png)

### 05 · APIキー設定

拡張機能の設定画面で入力。

<img src="docs/screenshots/05-api-settings.png" alt="APIキー設定" width="460">

### 06 · 同期再生

読み上げ終了まで待機し、音声を調整。

![同期再生](docs/screenshots/06-playback-sync.png)

---

## API・プライバシー・制限

| モード | 必要なキー |
| --- | --- |
| 既存の翻訳字幕＋システム音声 | CastNoteでは不要 |
| GPT先読み翻訳＋システム音声 | OpenAI API Key |
| 既存の翻訳字幕＋Gemini Live | Gemini API Key |
| GPT先読み翻訳＋Gemini Live | OpenAI + Gemini API Keys |

APIキーと設定はEdge版の拡張機能ストレージ、またはSafari版のUserscriptsのGMストレージに保存されます。クラウド機能では字幕テキストがサービス提供元に送信され、料金が発生する場合があります。外部翻訳ツールの料金は別途必要な場合があります。システム音声の種類やオフライン利用可否はブラウザ・OSに依存します。モデル名は利用可能なものを指定してください。本ツールは字幕ベースであり、音声認識（ASR）や動画音声の直接吹き替えには対応していません。全字幕キャッシュは取得可能な字幕のみが対象で、動画や音声を保存する機能ではありません。ページの再読み込みで翻訳キャッシュは消去されます。字幕を取得できない場合はVTT/SRTファイルまたは手動選択をお試しください。現行版には原版のノート機能・文字起こしのエクスポート機能は含まれていません。APIキーはGitHubに公開しないでください。実際のEdgeやクラウドAPIでの動作は環境によって異なります。

## 更新方法

既存の拡張機能を削除せず、ファイルを上書きし、拡張機能と動画ページを再読み込みしてください。

Safari版は設定済みフォルダの旧 `.user.js` を新しいファイルに置き換え、動画ページを再読み込みします。重複したスクリプトを有効にしないでください。名前空間は変更していませんが、設定の引き継ぎはUserscriptsの動作に依存します。


## ライセンス・謝辞

[MITライセンス](LICENSE)で公開しています。原版CastNoteの作者Zshali氏に感謝いたします。原著作権表示を保持し、ChatGPTを用いて機能拡張・移植を行いました。

[不具合報告](https://github.com/kvz0/CastNote-Universal/issues)

---

[English](README.md) · **日本語** · [简体中文](README.zh-CN.md)
