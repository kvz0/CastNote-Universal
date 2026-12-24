# CastNote-Universal

[English](README.md) · [日本語](README.ja.md) · **简体中文**

> AI 视频字幕翻译与朗读

![Edge](https://img.shields.io/badge/Edge-4.7.4-0078D7) ![Safari](https://img.shields.io/badge/Safari%20Userscript-4.7.4-147EFB) ![License](https://img.shields.io/badge/license-MIT-green) ![AI](https://img.shields.io/badge/developed%20with-ChatGPT-16836e)

---

一款通用 AI 视频字幕翻译与朗读工具，支持 GPT 字幕预读翻译、Gemini Live 语音、免费系统语音及视频与朗读同步播放。本项目基于原版 [CastNote](https://github.com/Zshali/Castnote)，由 ChatGPT 进行二次开发及功能扩展。

适合观看外语视频、在线课程和学习教程，减少一直盯着字幕的需要。目前提供 Microsoft Edge 原生扩展（Manifest V3）和适用于 iPhone、iPad 的 Safari Userscript 两个版本。

**实时同步字幕朗读：** 支持同步朗读[沉浸式翻译（Immersive Translate）](https://immersivetranslate.com/)生成的字幕，尽量减少额外延迟；也支持对视频内置的可获取字幕轨进行 GPT 预读翻译及朗读。语音可选择免费的系统自带语音或 Google Gemini Live API，字幕翻译可使用 OpenAI GPT API。

## 下载与平台支持

| 版本 | 版本号 | 下载 / 源码 |
| --- | --- | --- |
| Microsoft Edge（Windows/macOS） | 4.7.4 | [Edge 扩展](edge/) |
| Safari + Userscripts（iOS/iPadOS） | 4.7.4 | [脚本源码](safari/CastNote-Universal-iOS-v4.7.4.user.js) · [Raw 脚本](https://raw.githubusercontent.com/kvz0/CastNote-Universal/main/safari/CastNote-Universal-iOS-v4.7.4.user.js) |

两个版本现均支持字幕识别、GPT 预读翻译、VTT/SRT 导入、系统语音、Gemini Live、同步播放、设置保存、36×36 像素悬浮圆球、自由拖动及位置记忆，以及中日英三语界面。Edge 使用独立 API 设置页；Safari 在视频面板内设置 API Key。Safari v4.7.4 已由项目维护者测试确认可用。

## Safari v4.7.4 更新内容

新增悬浮圆球及标题栏触屏拖动、位置记忆、横竖屏适配、中日英三语界面切换。项目维护者已确认测试版可用。

## 主要功能

| 功能 | 说明 |
| --- | --- |
| 已有翻译字幕朗读 | 可配合沉浸式翻译等工具，自动识别或手动选取网页上的翻译字幕。 |
| GPT 字幕预读翻译 | 使用自己的 OpenAI API Key，提前翻译可获取的原始字幕，并可在视频上显示译文。 |
| 预读及缓存 | 支持15秒、30秒、60秒、120秒、3分钟，以及全片可获取字幕缓存。 |
| 导入字幕 | 支持 VTT/SRT 文件，适合无法直接获取字幕轨的网页。 |
| 双语音引擎 | 系统语音（无需 API Key）或 Gemini Live，后者支持自选模型及音色。 |
| 同步朗读 | 可在进入下一句时等待上一句读完，自动暂停视频并在朗读结束后继续播放。 |
| 音量及语速 | 支持中日英朗读、0.75–2倍语速及视频原声音量调整。 |
| 悬浮圆形按钮 | 收起后仅36×36像素；点击展开/收起，按住圆球或标题栏自由拖动，检测到视频时才显示。 |
| 三语界面 | 中文、日本語、English 独立切换，自动保存参数及浮窗位置。 |

## 安装方法（Edge）

1. [下载 ZIP](https://github.com/kvz0/CastNote-Universal/archive/refs/heads/main.zip)，解压到本地。
2. 在 Edge 地址栏输入 `edge://extensions/`。
3. 打开 **开发人员模式**，点击 **加载解压缩的扩展**。
4. 选择含有 `manifest.json` 的 `edge` 文件夹（如果下载的是独立扩展 ZIP，则选择它解压后的扩展目录）。
5. 刷新视频网页，检测到视频后会出现小圆形字幕按钮。

无需安装 Userscripts 或 Tampermonkey。建议关闭旧版 CastNote 或脚本，以免重复朗读。

## 安装方法（Safari / iPhone / iPad）

1. 从 App Store 安装 [Userscripts](https://apps.apple.com/app/userscripts/id1463298887) 并打开应用。
2. 点击 **Set Userscripts Directory**（设置脚本目录），在「文件」（ファイル / Files）App 中选择文件夹，例如「我的 iPhone / iPad」下的 `Userscripts`。
3. 打开系统「设置 → App → Safari → 扩展 → Userscripts」（旧系统为「设置 → Safari → 扩展」），启用扩展，并允许访问需要使用的视频网站。
4. 用 Safari 打开 [Raw .user.js 脚本](https://raw.githubusercontent.com/kvz0/CastNote-Universal/main/safari/CastNote-Universal-iOS-v4.7.4.user.js)，如出现 Userscripts 安装提示，按提示安装。如果没有提示，可下载仓库 ZIP，在「文件」App 中解压，将 `safari/` 内的 `.user.js` 文件复制到第2步指定的目录。不要直接放入 ZIP，也不要改成 `.txt`。
5. 打开 Safari 视频网页，在浏览器扩展菜单中进入 Userscripts，确认脚本已启用，然后刷新网页。
6. 检测到视频后，会出现小圆形字幕按钮。点击展开或收起，按住圆球或标题栏可拖动。选择界面语言、字幕来源及语音引擎，点击「开始」。

Safari 版的 API Key 在视频面板内的「API Key 设置」中填写并点击对应保存按钮，不需要进入独立设置页。界面语言支持中文、日本語、English，与字幕翻译及朗读语言分别设置。

参见 [Userscripts 官方安装与设置说明](https://github.com/quoid/userscripts)。iOS/iPadOS 的网页音量调节、自动播放与恢复、WebSocket 连接、字幕获取可能受到浏览器或播放器限制。如果没有出现面板，请检查脚本目录、文件后缀、网站权限和是否存在视频；如果语音未启动，可刷新后手动点击「开始」。Safari v4.7.4 已由项目维护者在自己的环境中测试确认可用，但不保证所有设备、网页及云端模型均兼容。

## 使用方法

以下以中文界面为例，两个版本均可切换三种界面语言。Safari 版的 API Key 在视频面板内保存。

**方式 A：朗读已有翻译字幕（不需要翻译 API）**

1. 打开视频并开启字幕；必要时通过[沉浸式翻译](https://immersivetranslate.com/)等独立工具显示译文。
2. 点击悬浮圆球，将字幕来源设置为「已有翻译字幕」。
3. 选择「自动识别」，或者切换为「手动选字幕」，点击视频上的翻译文字。
4. 选择「系统语音（免费）」、与字幕相符的朗读语言及速度，点击「开始」。

**方式 B：使用 GPT 预读翻译原字幕**

1. 进入 API Key 设置（Edge：浏览器扩展图标；Safari：视频面板），保存自己的 [OpenAI API Key](https://platform.openai.com/api-keys)。
2. 在视频面板中选择「GPT 预翻译原始字幕」，设置可用模型、翻译目标语言及预读时间。
3. 开启原始字幕轨，或者导入 VTT/SRT 文件；按需勾选显示翻译字幕。
4. 点击「开始」。如果当前字幕尚未翻译完成，可以先暂停视频等待预读。

**方式 C：Gemini Live 语音及同步播放（可选）**

保存 [Gemini API Key](https://aistudio.google.com/apikey)，选择 Google Gemini Live，并设置可用的模型和音色。Gemini 在此处负责朗读字幕，不负责翻译。勾选「等待当前字幕朗读完成再播放」，就能在上一句尚未读完而下一句到来时自动暂停，读完后再继续播放。

---

## 使用截图

以下6张截图均为 **Edge v4.7.4** 界面，并非 Safari 版截图。

> 以下截图来自 v4.7.4 实际界面代码与本地模拟播放器，展示界面和设置，不代表真实云端翻译或语音测试结果。

### 01 · 悬浮圆球

点击展开，按住拖动。

![悬浮圆球](docs/screenshots/01-floating-button.png)

### 02 · 字幕识别

自动或手动识别，搭配系统语音。

![字幕识别](docs/screenshots/02-reader-zh.png)

### 03 · GPT预读翻译

模型、字幕导入和预读时长设置。

![GPT预读翻译](docs/screenshots/03-gpt-ja.png)

### 04 · Gemini Live语音

选择云端语音引擎及模型。

![Gemini Live语音](docs/screenshots/04-gemini-en.png)

### 05 · API Key 设置

在扩展自己的设置页面中输入密钥。

<img src="docs/screenshots/05-api-settings.png" alt="API Key 设置" width="460">

### 06 · 同步播放

等待读完后继续播放，并调整语速及原声。

![同步播放](docs/screenshots/06-playback-sync.png)

---

## API、隐私与限制

| 模式 | 所需密钥 |
| --- | --- |
| 已有翻译字幕＋系统语音 | CastNote 无需密钥 |
| GPT 预读翻译＋系统语音 | OpenAI API Key |
| 已有翻译字幕＋Gemini Live | Gemini API Key |
| GPT 预读翻译＋Gemini Live | OpenAI + Gemini API Keys |

API Key 和设置保存在 Edge 扩展本地存储或 Safari Userscripts 的 GM 存储中。使用云端功能时，字幕文字会发送至对应服务商，可能产生费用；独立翻译工具也可能另行收费。系统语音由浏览器或操作系统提供，音色及离线能力取决于具体环境。模型名称需以自己的 API 账户实际可用模型为准。本工具基于字幕，不具备视频音频自动识别（ASR）或直接配音功能。全片缓存仅针对已获取的字幕，不下载视频或缓存语音，刷新网页后翻译缓存会清空。部分网站无法直接获取字幕，可尝试导入 VTT/SRT 或手动识别。当前版本不包含原版的笔记与字幕记录导出功能。请勿将 API Key 上传到 GitHub。真实 Edge 环境及云端 API 的运行情况可能不同，演示截图不是实测证明。

## 升级

无需卸载旧扩展，覆盖原扩展目录中的文件，在 Edge 扩展页面重新加载，然后刷新视频网页，可尽量保留已有设置和 API Key。

Safari 版：在指定脚本目录中替换旧 `.user.js` 文件，避免同时启用多个版本，然后刷新视频网页。脚本命名空间保持不变，设置是否保留取决于 Userscripts 的存储行为。


## 许可证与致谢

本项目采用 [MIT 许可证](LICENSE)，保留原作者 Zshali 的版权及许可声明。感谢原作者开源 CastNote。本衍生版本由 ChatGPT 协助开发、移植与扩展。

[问题反馈](https://github.com/kvz0/CastNote-Universal/issues)

---

[English](README.md) · [日本語](README.ja.md) · **简体中文**
