# CastNote-Universal

[English](README.md) · [日本語](README.ja.md) · **简体中文**

![Edge](https://img.shields.io/badge/Edge-4.9.48-0078D7) ![Safari](https://img.shields.io/badge/Safari%20Userscript-4.9.48-147EFB) ![License](https://img.shields.io/badge/license-MIT-green)

## AI 视频字幕翻译与朗读

基于 [CastNote](https://github.com/Zshali/Castnote)，使用 ChatGPT 扩展开发，适用于外语视频、在线课程等。支持朗读已有字幕（包括可获取的 Immersive Translate 字幕），也支持 OpenAI 预翻译字幕，配合系统语音、Gemini Live 或 Gemini TTS 播放。

## 下载与安装（v4.9.48）

| 版本 | 下载／源码 |
| --- | --- |
| Edge（Windows/macOS） | [Edge 扩展](edge/) |
| Safari + Userscripts（iOS/iPadOS/macOS） | [脚本源码](safari/CastNote-Universal-iOS.user.js) · [Raw .user.js](https://raw.githubusercontent.com/kvz0/CastNote-Universal/main/safari/CastNote-Universal-iOS.user.js) |

下载 [仓库 ZIP](https://github.com/kvz0/CastNote-Universal/archive/refs/heads/main.zip)，或访问 [Releases](https://github.com/kvz0/CastNote-Universal/releases)。

**Edge：** 解压 ZIP，在地址栏打开 `edge://extensions/`，开启开发人员模式，点击加载解压缩的扩展，选择含有 `manifest.json` 的 `edge` 文件夹，再刷新视频网页。升级时覆盖原扩展目录，重新加载扩展并刷新视频网页；为尽量保留设置，请不要先卸载旧扩展。

**Safari：** 安装 [Userscripts](https://apps.apple.com/app/userscripts/id1463298887)，设置文件 App 中的脚本目录，将 [单文件脚本](https://raw.githubusercontent.com/kvz0/CastNote-Universal/main/safari/CastNote-Universal-iOS.user.js) 复制到该目录。打开设置 → App → Safari → 扩展（旧系统：设置 → Safari → 扩展），启用 Userscripts 并允许信任的视频网站访问。打开 Safari 的 Userscripts 扩展菜单后刷新网页。升级时替换旧脚本，避免新旧脚本同时启用。macOS 同样使用指定的脚本目录。[Userscripts 使用说明](https://github.com/quoid/userscripts)。

## 4.9.48 更新内容

- 自动通过 OpenAI Models API、Gemini Models API 获取 GPT 翻译、Gemini Live 和 Gemini TTS 候选模型列表。
- 提供 Flash-Lite TTS（`gemini-3.8-flash-lite-tts`）和 Flash TTS（`gemini-3.8-flash-tts`）预设，解除固定 TTS 型号限制；预设不代表实际可用。
- 打开面板、返回网页等操作自动检查模型列表，24 小时缓存、前台每小时检查、手动刷新，失败保留上一次成功列表。
- 保留自定义模型输入，不自动切换已选模型。未来若只是模型名变化且兼容原 API 协议，通常不需要更新插件。

## 功能与使用方法

- 自动识别已有字幕、手动选择字幕、读取可用字幕轨，导入 VTT/SRT/简单 TTML；没有后续字幕时间轴时无法提前预读。
- GPT 预翻译与可选译文显示，支持 15/30/60/120/180 秒或全部已获得字幕的预读。
- 系统语音（无需本插件 API Key）、Gemini Live、Gemini TTS；可设置朗读语言、音色、模型、语速，支持等待朗读结束自动暂停和恢复视频。
- 持久翻译及 Gemini 音频缓存、全部已获得字幕的预处理、PCM/IMA ADPCM、容量设置及缓存备份恢复（`.castnote`、`.castnote.jsonl`）；系统语音不保存音频。
- 仅检测到视频时显示可拖动的面板，记忆设置，支持中日英三种界面语言，与朗读语言独立。

打开视频网页，展开圆形按钮，选择字幕来源及朗读引擎，点击开始。GPT 需要自己的 [OpenAI API Key](https://platform.openai.com/api-keys)，Gemini 需要 [Gemini API Key](https://aistudio.google.com/apikey)。Edge 在扩展设置保存密钥，Safari 在视频面板保存。可刷新模型列表或手动填写模型 ID。

## 隐私、限制与验证

云端功能会将字幕发送给相应服务并可能产生费用。模型列表请求只发送认证及目录查询，不发送字幕。密钥存于 Edge 扩展存储或 Userscripts GM 存储，不包含于缓存备份。Safari 字幕与音频缓存位于播放器来源的 IndexedDB，同源网页脚本可能访问，请只在可信网站使用并妥善保管备份。Safari 的请求队列按页面／frame 隔离。

本工具不提供语音识别、视频下载或 DRM 绕过。字幕开放程度、Safari 用户手势和自动播放限制、WebSocket、存储配额和 iOS 音量控制可能影响功能。候选模型不保证账户权限和接口兼容性，若 API 协议改变仍需适配。4.9.48 已通过语法和模拟测试，尚未通过真实 Edge/Safari 设备与真实 API 的端到端验证。

[详细版本历史与技术说明](docs/CHANGELOG.txt)。

## 界面截图

以下为 Edge v4.7.4 模拟界面历史截图，并非新版 Safari 界面或真实 API 测试。

![01-floating-button](docs/screenshots/01-floating-button.png)

![02-reader-zh](docs/screenshots/02-reader-zh.png)

![03-gpt-ja](docs/screenshots/03-gpt-ja.png)

![04-gemini-en](docs/screenshots/04-gemini-en.png)

![05-api-settings](docs/screenshots/05-api-settings.png)

![06-playback-sync](docs/screenshots/06-playback-sync.png)

## 许可证与致谢

MIT 许可证。原版权 (c) 2026 Zshali。基于原项目 [CastNote](https://github.com/Zshali/Castnote)，使用 ChatGPT 扩展开发。 [LICENSE](LICENSE).

[Issues](https://github.com/kvz0/CastNote-Universal/issues)

[English](README.md) · [日本語](README.ja.md) · **简体中文**
