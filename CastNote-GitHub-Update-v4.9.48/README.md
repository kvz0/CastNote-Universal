# CastNote-Universal

**English** · [日本語](README.ja.md) · [简体中文](README.zh-CN.md)

![Edge](https://img.shields.io/badge/Edge-4.9.48-0078D7) ![Safari](https://img.shields.io/badge/Safari%20Userscript-4.9.48-147EFB) ![License](https://img.shields.io/badge/license-MIT-green)

## AI video subtitle translation & text-to-speech

An AI-powered subtitle reader for foreign-language videos and online courses, based on [CastNote](https://github.com/Zshali/Castnote) and extended using ChatGPT. Read existing subtitles (including accessible subtitles from Immersive Translate), or pre-translate timed subtitles with OpenAI and listen using system speech, Gemini Live or Gemini TTS.

## Download & installation (v4.9.48)

| Edition | Download / source |
| --- | --- |
| Edge (Windows/macOS) | [Edge extension](edge/) |
| Safari + Userscripts (iOS/iPadOS/macOS) | [Script source](safari/CastNote-Universal-iOS.user.js) · [Raw .user.js](https://raw.githubusercontent.com/kvz0/CastNote-Universal/main/safari/CastNote-Universal-iOS.user.js) |

Download the [repository ZIP](https://github.com/kvz0/CastNote-Universal/archive/refs/heads/main.zip) or visit [Releases](https://github.com/kvz0/CastNote-Universal/releases).

**Edge:** Extract the ZIP, open `edge://extensions/`, enable Developer mode, click Load unpacked and select the `edge` folder containing `manifest.json`. Refresh the video page. For upgrades, overwrite the files in the existing extension folder, reload the extension, then refresh the page. Do not uninstall first if you want to retain settings.

**Safari:** Install [Userscripts](https://apps.apple.com/app/userscripts/id1463298887), choose its script directory in Files, and copy the [single .user.js file](https://raw.githubusercontent.com/kvz0/CastNote-Universal/main/safari/CastNote-Universal-iOS.user.js) into it. Enable Userscripts in Settings → Apps → Safari → Extensions (older systems: Settings → Safari → Extensions), allow access to trusted video sites, open the Userscripts extension menu and refresh. When upgrading, replace the old script and disable duplicate copies. On macOS use the configured Userscripts directory. See [Userscripts documentation](https://github.com/quoid/userscripts).

## What's new in 4.9.48

- Automatic model discovery from OpenAI Models API and Gemini Models API, with separate GPT, Gemini Live and Gemini TTS candidate lists.
- Flash-Lite TTS preset (`gemini-3.8-flash-lite-tts`) and Flash TTS preset (`gemini-3.8-flash-tts`); removes the fixed TTS model-name restriction. Presets are not proof of availability.
- Automatic checks on opening the video panel and returning to the page; 24-hour list cache, hourly foreground checks, manual refresh, and fallback to the last successful list on failure.
- Custom model names remain supported. The selected model is never switched automatically. Future model names can work without a plugin update if the existing API protocol remains compatible.

## Features and usage

- Detect existing displayed subtitles automatically or select them manually. Import VTT/SRT/simple TTML or use accessible timed tracks. Only the currently accessible text can be read; future cues cannot be prefetched without a timeline.
- GPT pre-translation with optional translated subtitle overlay; look-ahead of 15/30/60/120/180 seconds or all available cues.
- System TTS (no CastNote API key), Gemini Live and Gemini TTS; configurable speech language, voice, model and speed. Optional wait-for-speech pauses and resumes video at cue boundaries.
- Persistent translation and Gemini audio cache, full available-timeline preparation, PCM/IMA ADPCM options, configurable storage limits and cache backup/restore (`.castnote`, `.castnote.jsonl`). System TTS audio is not cached.
- Draggable video-only floating controls; remembered settings; English, Japanese and Simplified Chinese UI independent of speech language.

Open a video, expand the floating button, choose an existing-subtitle or GPT mode, select the speech engine, and press Start. For GPT save an [OpenAI API key](https://platform.openai.com/api-keys); for Gemini save a [Gemini API key](https://aistudio.google.com/apikey). Edge uses extension settings; Safari saves keys in the video panel. Use Refresh model list or enter a model ID manually.

## Privacy, limitations and testing

Cloud features send subtitle text to the selected provider and may incur fees. Model discovery sends authentication and list requests, not subtitles. Keys are stored in Edge extension storage or Userscripts GM storage, not in cache backups. Safari subtitle/audio cache is stored in the player origin's IndexedDB, which may be accessible to same-origin scripts; use trusted sites and keep backups private. Safari queues are page/frame-local, unlike Edge's shared background queue.

Not ASR or video downloading; no DRM bypass. Site subtitle availability, Safari user gestures, autoplay, WebSockets, storage quotas and iOS volume restrictions can limit operation. Model lists are candidates, not guaranteed access or compatibility. Chat Completions, Gemini Live WebSocket and Gemini TTS Interactions protocols still need to remain compatible. Version 4.9.48 passed syntax and simulated tests, not real API or Safari/Edge device end-to-end validation.

[Detailed release history and technical notes](docs/CHANGELOG.txt).

## Screenshots

Historical Edge v4.7.4 simulated UI screenshots; not current Safari or live API tests.

![01-floating-button](docs/screenshots/01-floating-button.png)

![02-reader-zh](docs/screenshots/02-reader-zh.png)

![03-gpt-ja](docs/screenshots/03-gpt-ja.png)

![04-gemini-en](docs/screenshots/04-gemini-en.png)

![05-api-settings](docs/screenshots/05-api-settings.png)

![06-playback-sync](docs/screenshots/06-playback-sync.png)

## License & credits

MIT License. Original copyright (c) 2026 Zshali. Based on the original [CastNote](https://github.com/Zshali/Castnote); extended using ChatGPT. [LICENSE](LICENSE).

[Issues](https://github.com/kvz0/CastNote-Universal/issues)

**English** · [日本語](README.ja.md) · [简体中文](README.zh-CN.md)
