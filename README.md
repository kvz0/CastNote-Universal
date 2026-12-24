# CastNote-Universal

**English** · [日本語](README.ja.md) · [简体中文](README.zh-CN.md)

> AI video subtitle translation & text-to-speech

![Edge](https://img.shields.io/badge/Edge-4.7.4-0078D7) ![Safari](https://img.shields.io/badge/Safari%20Userscript-4.7.4-147EFB) ![License](https://img.shields.io/badge/license-MIT-green) ![AI](https://img.shields.io/badge/developed%20with-ChatGPT-16836e)

---

A universal AI-powered video subtitle translator and reader with GPT pre-translation, Gemini Live voice, system TTS, and synchronized playback. This project is based on the original [CastNote](https://github.com/Zshali/Castnote) and was developed and extended using ChatGPT.

Designed for watching foreign-language videos, online courses and educational content without having to constantly read subtitles. Two editions are available: the Microsoft Edge extension (Manifest V3) and a Safari Userscript for iPhone and iPad.

**Real-time subtitle reading:** Read subtitles translated by [Immersive Translate](https://immersivetranslate.com/) in sync with video playback with minimal added latency, or use a video’s accessible built-in subtitle tracks for GPT pre-translation and reading. Choose free built-in system TTS or Google Gemini Live (API) for speech, and use the OpenAI GPT API for subtitle translation.

## Downloads & supported platforms

| Edition | Version | Download / source |
| --- | --- | --- |
| Microsoft Edge (Windows/macOS) | 4.7.4 | [Edge extension](edge/) |
| Safari + Userscripts (iOS/iPadOS) | 4.7.4 | [Script source](safari/CastNote-Universal-iOS-v4.7.4.user.js) · [Raw .user.js](https://raw.githubusercontent.com/kvz0/CastNote-Universal/main/safari/CastNote-Universal-iOS-v4.7.4.user.js) |

Both editions now support subtitle detection, GPT pre-translation, VTT/SRT import, system TTS, Gemini Live, synchronized playback, a draggable 36 × 36 px round button, saved panel position and a three-language interface (English, Japanese and Simplified Chinese). Edge uses a separate API settings page; Safari saves API keys in the video panel. Safari v4.7.4 has been tested and accepted by the project maintainer.

## Safari v4.7.4 — update

The Safari edition now includes the draggable floating button and header, remembered panel position, responsive portrait/landscape layout, and independent English/Japanese/Simplified Chinese interface selection. The maintainer confirmed the test version works.

## Features

| Feature | Description |
| --- | --- |
| Existing translated subtitles | Read translated subtitles already displayed by tools such as Immersive Translate. Automatic detection and manual subtitle selection are available. |
| GPT pre-translation | Translate available timed subtitles in advance using your own OpenAI API key; optionally display the translated text on the video. |
| Look-ahead cache | 15, 30, 60, 120 or 180 seconds, or all available subtitles. |
| Subtitle import | Import `.vtt` or `.srt` files when a native subtitle track is unavailable. |
| Voice engines | System TTS (no API key required) or Gemini Live with configurable voice and model. |
| Playback synchronization | Optionally pause at a subtitle boundary while the previous line is still being spoken, then resume automatically. |
| Adjustable audio | Speech language, speed (0.75–2×) and original video volume. |
| Floating controls | A draggable 36 × 36 px round button; click to expand or collapse the scrollable panel. It appears only when a video is detected. |
| Multilingual interface | English, Japanese and Simplified Chinese. UI language and subtitle/speech language are independent. Settings and panel position are remembered. |

## Installation — Microsoft Edge

1. Download the [repository ZIP](https://github.com/kvz0/CastNote-Universal/archive/refs/heads/main.zip) and extract it.
2. Enter `edge://extensions/` in the Edge address bar.
3. Enable **Developer mode** and click **Load unpacked**.
4. Select the `edge` folder containing `manifest.json` (if you downloaded a standalone extension ZIP, select its extracted extension folder instead).
5. Refresh the video page. The small round subtitle button should appear when a video is detected.

No Userscripts or Tampermonkey extension is required. Disable older CastNote versions or userscripts to avoid duplicate reading.

## Installation — Safari (iPhone / iPad)

1. Install [Userscripts](https://apps.apple.com/app/userscripts/id1463298887) from the App Store and open it.
2. Tap **Set Userscripts Directory** and choose a folder in the Files app (for example, `On My iPhone/Userscripts` or `On My iPad/Userscripts`).
3. Open **Settings → Apps → Safari → Extensions → Userscripts** (on older iOS/iPadOS: **Settings → Safari → Extensions**), enable it and allow access to the video website. Grant access only to sites you intend to use.
4. Open the [raw .user.js file](https://raw.githubusercontent.com/kvz0/CastNote-Universal/main/safari/CastNote-Universal-iOS-v4.7.4.user.js) in Safari. If Userscripts offers installation, follow the prompt. Otherwise download the repository ZIP, extract it in Files, and copy the file from `safari/` into the selected Userscripts directory. Keep the `.user.js` extension; do not copy the ZIP itself.
5. Open the video website in Safari. In the Safari extension menu, open Userscripts and ensure the script is enabled for the page. Reload the webpage.
6. When a video is detected, a small round subtitle button appears. Tap to expand or collapse it, or drag the button or panel header to move it. Choose the interface language, subtitle source and voice engine, then tap **Start**.

For GPT or Gemini Live, expand **API Key 设置** in the Safari panel, enter your own key, and tap the corresponding save button. Unlike Edge, Safari does not have a separate extension settings page. Choose English / 日本語 / 中文 in the interface language selector; subtitle and speech language is set separately.

[Userscripts setup and troubleshooting](https://github.com/quoid/userscripts). On iOS/iPadOS, video volume adjustment, autoplay/resume, WebSocket connections and subtitle detection can depend on Safari permissions and the player. If nothing appears, check the folder, file extension, website permission and whether a video is present; refresh and tap Start again if speech requires a user gesture. The project maintainer confirmed the Safari v4.7.4 test version works in their environment; this does not establish compatibility with every device, website or cloud model.

## How to use

The usage examples below use English interface labels. Both editions support the three interface languages. On Safari, save API keys in the video panel rather than in a separate settings page.

**Mode A — Read existing translated subtitles (no translation API required)**

1. Open a video and enable subtitles. If needed, use a separate subtitle translation tool such as [Immersive Translate](https://immersivetranslate.com/).
2. Click the floating button. Choose **Existing translated subtitles** as the subtitle source.
3. Select **Auto-detect**, or choose **Select subtitles manually** and click the translated text on the video.
4. Select **System voice (free)**, the matching subtitle language and the desired speech speed. Click **Start** and play the video.

**Mode B — GPT subtitle pre-translation**

1. Open API key settings (Edge: browser toolbar; Safari: video panel) and save your [OpenAI API key](https://platform.openai.com/api-keys).
2. Select **GPT pre-translation of original subtitles**, choose a model available to your API account, a target language and a look-ahead duration.
3. Enable the original subtitle track or import a VTT/SRT file. Enable translated subtitle display if desired.
4. Click **Start**. Pause the video briefly if necessary to allow translations to be prepared.

**Optional — Gemini Live speech and synchronization**

Save a [Gemini API key](https://aistudio.google.com/apikey), select **Google Gemini Live**, and choose an available model and voice. Gemini reads the subtitle text rather than translating it. Enable **Wait for speech before continuing** to let playback pause automatically until the previous subtitle has finished being read.

---

## Screenshots

All six screenshots below show the **Edge v4.7.4** interface. They are not Safari screenshots.

> Captured from the v4.7.4 UI code on a local demonstration page using simulated extension responses. These screenshots illustrate settings and controls, not a live cloud translation or voice test.

### 01 · Floating button

Click to open; drag to move.

![Floating button](docs/screenshots/01-floating-button.png)

### 02 · Subtitle detection

Automatic or manual detection, with system speech.

![Subtitle detection](docs/screenshots/02-reader-zh.png)

### 03 · GPT pre-translation

Model selection, subtitle import and look-ahead duration.

![GPT pre-translation](docs/screenshots/03-gpt-ja.png)

### 04 · Gemini Live

Choose the cloud voice engine and model.

![Gemini Live](docs/screenshots/04-gemini-en.png)

### 05 · API key settings

Keys are entered in the extension's settings.

<img src="docs/screenshots/05-api-settings.png" alt="API key settings" width="460">

### 06 · Synchronized playback

Wait for speech before continuing, with speech and original audio controls.

![Synchronized playback](docs/screenshots/06-playback-sync.png)

---

## API, privacy & limitations

| Mode | Required key |
| --- | --- |
| Existing translated subtitles + system TTS | None for CastNote |
| GPT pre-translation + system TTS | OpenAI API Key |
| Existing translated subtitles + Gemini Live | Gemini API Key |
| GPT pre-translation + Gemini Live | OpenAI + Gemini API Keys |

API keys and settings are stored locally by the extension (Edge) or Userscripts GM storage (Safari). Cloud features send subtitle text to the selected API provider and may incur charges; a separate translation tool may have its own fees. System voices are provided by the browser/OS; availability and offline operation depend on the installed voice. Model names and availability depend on the provider and your account; listed model names are not a guarantee of access. This is a subtitle-based tool, not speech recognition (ASR) or direct audio dubbing. Whole-video caching covers only subtitles already accessible to the extension; it does not download video or cache speech, and the translation cache is lost on page refresh. Not every website exposes timed subtitles or permits detection; try VTT/SRT import or manual selection. This release does not implement the original project's note-taking and transcript export features. Keep keys private and never commit them to GitHub. Real Edge and live API behavior may vary; the demonstration screenshots do not verify them.

## Updating

Replace the files in the existing extension directory without uninstalling it, reload the extension in `edge://extensions/`, then refresh the video page to retain existing extension storage where possible.

For Safari, replace the old `.user.js` file in the configured Userscripts directory (avoid duplicate enabled copies), then reload the video page. The script namespace is unchanged; settings may be retained by the script manager. Back up keys securely if needed.


## License & credits

Released under the [MIT License](LICENSE). Original project: [Zshali/Castnote](https://github.com/Zshali/Castnote). Original copyright: **Copyright (c) 2026 Zshali**. This derivative was developed and extended using ChatGPT. Thanks to the original author for making CastNote open source.

[Report an issue](https://github.com/kvz0/CastNote-Universal/issues)

---

**English** · [日本語](README.ja.md) · [简体中文](README.zh-CN.md)
