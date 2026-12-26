/* CastNote interface localization; independent of subtitle and speech language. */
(() => {
 const dict={
"未列出的预设":["一覧外のプリセット","Unlisted preset"],
"当前模型未出现在接口列表中":["選択中のモデルは API 一覧にありません","Selected model is not in API list"],
"刷新模型列表":["モデル一覧を更新", "Refresh model list"],
"正在获取模型列表…":["モデル一覧を取得中…", "Loading model list…"],
"保存 API Key 后自动获取":["API キー保存後に自動取得", "Auto-load after saving API key"],
"模型列表刷新失败，保留可用选项":["モデル一覧の更新失敗・既存の選択肢を保持", "Refresh failed; keeping available choices"],
"已获取候选模型":["候補モデルを取得", "Candidate models loaded"],
"可手动输入模型名称":["モデル名を手入力できます", "Enter a model ID manually"],
"模型列表不保证接口兼容；选中模型不会自动更换。":["一覧は API 互換性を保証しません。選択中のモデルは自動変更されません。", "Listing does not guarantee API compatibility; the selected model never changes automatically."],

"下次导入的字幕行":["次回読み込む行","Lines for next import"],
"全部行":["すべての行","All lines"],
"仅首行":["先頭行のみ","First line only"],
"仅末行":["最終行のみ","Last line only"],
"双语文件可按原文和译文顺序选择。单行字幕保留。":["対訳の順序に合わせて選択します。1 行の字幕は保持されます。","Choose by line order in bilingual files. Single-line cues are kept."],
"读取已展开的 YouTube 文字记录":["開いている YouTube 文字起こしを使用","Use open YouTube transcript"],
"请打开文字记录并开启同语言字幕。核对当前句后预读，结束时间为估算。云端模式可能产生 API 费用。":["文字起こしと同じ言語の字幕を表示してください。現在の字幕と照合し、終了時刻を推定します。クラウドでは API 料金が発生する場合があります。","Open the transcript and enable captions in the same language. The current line must match. End times are estimated. Cloud API fees may apply."],
"文字记录（估算时间）":["文字起こし（推定時刻）","Transcript (estimated times)"],
"未找到可预读的原文":["先読み可能な原文なし","No source timeline"],
"未发现后续时间轴":["後続の時刻情報なし","No future timeline"],
"网页字幕文件":["ページの字幕ファイル","Page subtitle file"],
"播放器字幕轨":["プレーヤーの字幕トラック","Player text track"],
"后续字幕":["後続の字幕","Upcoming cues"],
"最远":["最も先の開始時刻","Furthest start"],
"译文就绪":["翻訳済み","Translations ready"],

"语音引擎与请求不符":["音声エンジンが要求と一致しません","Speech engine mismatch"],
"Gemini 未返回音频":["Gemini から音声が返されませんでした","Gemini returned no audio"],
"Gemini 音频格式无效":["Gemini の音声形式が無効です","Invalid Gemini audio format"],
"Gemini TTS 响应不完整":["Gemini TTS の応答が未完了です","Incomplete Gemini TTS response"],
"手选字幕与唯一显示中的同语言字幕轨当前句一致时，Gemini 也会预读该轨后续字幕。":["手動選択した字幕と、同じ言語で表示中の唯一の字幕トラックの現在の文が一致すると、Gemini はその後の字幕も先読みします。","When a manual selection matches the current cue of the only showing track in that language, Gemini also prefetches its upcoming cues."],
"手选字幕匹配显示中的字幕轨":["選択字幕が表示中のトラックと一致","Selection matches showing track"],
"网页时间轴（部分）":["ページの時間軸（一部）","Partial page timeline"],
"已取得字幕时间轴":["字幕タイムラインを取得","Subtitle timeline loaded"],
"实时识别，暂无后续时间轴":["リアルタイム認識・後続の時間軸なし","Live detection, no future timeline"],
"系统语音按句朗读":["システム音声で一文ずつ読み上げ","System voice reads one cue at a time"],
"后续音频就绪":["後続音声の準備完了","Upcoming audio ready"],
"启动缓冲 · 正在预读下一句语音":["再生準備 · 次の音声を先読み中","Startup buffering · Preparing next clip"],
"等待当前句音频就绪 · 视频自动暂停":["音声準備待ち · 動画を自動停止","Waiting for audio · Video paused automatically"],
"已取得网页字幕时间轴（部分），提前生成语音":["読み込み済みの字幕タイムライン（一部）から音声を先読み", "Loaded page caption timeline (partial); preparing speech ahead"],
"字幕文件语言不符，请选择匹配的字幕。":["字幕ファイルの言語が一致しません。対応する字幕を選んでください。", "Subtitle file language does not match; choose matching subtitles."],

"添加GPT翻译字幕":["GPT翻訳字幕を追加", "Add GPT-translated subtitles"],
"使用已有字幕生成音频":["既存字幕から音声を生成", "Generate audio from existing subtitles"],
"字幕位置识别失败？点击这里手动选择字幕位置 / 上传字幕文件":["字幕位置を検出できない場合：ここをクリックして字幕位置を手動選択 / 字幕ファイルを読み込み", "Subtitle position detection failed? Click here to select subtitle position manually / upload subtitle file"],
"建议顺序：① 先点“手动选择字幕位置”并点击视频中的字幕文字；② 如果仍然无法读取，再上传 VTT / SRT / TTML 字幕文件。":["①「字幕位置を手動選択」を押し、動画上の字幕をクリックします。② 読み取れない場合は VTT / SRT / TTML 字幕ファイルを読み込んでください。", "1. Select the subtitle position manually, then click the subtitle text on the video. 2. If detection still fails, upload a VTT / SRT / TTML subtitle file."],
"已有字幕无需 GPT。优先读取所选语言的字幕文件及字幕轨，按时间轴预读；无法取得可用时间轴时，才实时识别画面字幕。":["既存字幕には GPT は不要です。選択言語の字幕ファイル・字幕トラックを優先し、時間軸に沿って先読みします。利用できる時間軸がない場合のみ画面上の字幕を検出します。", "Existing subtitles do not require GPT. Prefer subtitle files and tracks in the selected language and prefetch by timestamps; detect on-screen captions only when no usable timeline is available."],

"自动识别失败时，可尝试手动选择字幕位置。": ["自動検出できない場合は、字幕の位置を手動で選択してください。", "If automatic detection fails, try selecting the subtitle position manually."],
"恢复自动识别": ["自動検出に戻す", "Return to automatic detection"],
"使用已导入字幕": ["読み込んだ字幕を使用", "Use imported subtitles"],
"请点击视频中的字幕文字（Esc 取消）": ["動画上の字幕をクリックしてください（Escで取消）", "Click the subtitle text on the video (Esc to cancel)"],
"未选中有效字幕，请点击字幕文字": ["有効な字幕が選択されていません。字幕をクリックしてください。", "No valid subtitle selected. Click the subtitle text."],

"已有字幕语言":["既存字幕の言語", "Existing subtitle language"],
"原字幕语言选择":["原文字幕の言語", "Source subtitle language"],
"自动识别语言":["言語を自動判定", "Auto-detect language"],
"正在识别字幕语言":["字幕の言語を判定中", "Detecting subtitle language"],
"字幕语言未确定，请手动选择":["字幕の言語を判定できません。手動で選択してください。", "Subtitle language is uncertain; select it manually."],
"未找到指定原文语言的字幕轨":["指定した原文言語の字幕トラックが見つかりません", "No subtitle track found for the selected source language."],
"手动指定":["手動指定", "Manually selected"],
"字幕语言":["字幕の言語", "Subtitle language"],

"功能选择":["機能選択", "Function selection"],
"使用已有字幕":["既存の字幕を使用", "Use existing subtitles"],
"翻译字幕后生成音频":["字幕を翻訳して音声を生成", "Translate subtitles, then generate audio"],
"启用语音输出":["音声出力を有効にする", "Enable speech output"],
"关闭语音时仅翻译字幕，不生成音频。":["音声をオフにすると字幕翻訳のみ行い、音声は生成しません。", "With speech disabled, only subtitles are translated; no audio is generated."],
"目标翻译语言":["翻訳先の言語", "Target translation language"],
"字幕翻译与朗读":["字幕翻訳・読み上げ", "Subtitle Translator & Reader"],
"一键缓存全片译文":["全編の翻訳を一括キャッシュ", "Cache all subtitle translations"],
"缓存当前视频已取得的所有字幕译文？缺少的译文会调用 GPT，可能产生费用；不生成音频。":["取得済み字幕の翻訳を一括キャッシュしますか？不足分には GPT の利用料金が発生する場合があります。音声は生成しません。", "Cache all acquired subtitle translations? Missing translations may incur GPT API charges; no audio is generated."],
"仅缓存译文，不生成音频。":["翻訳のみをキャッシュし、音声は生成しません。", "Cache translations only; no audio is generated."],
"已有字幕且语音关闭，无需生成缓存。":["既存字幕で音声がオフの場合、生成キャッシュは不要です。", "Existing subtitles with speech off need no generated cache."],
"无需生成缓存":["生成キャッシュ不要", "No generated cache needed"],
"字幕翻译与朗读 · Edge 4.9.48":["字幕翻訳・読み上げ · Edge 4.9.48", "Subtitles & Speech · Edge 4.9.48"],
"字幕翻译与朗读 · Safari 4.9.33":["字幕翻訳・読み上げ · Safari 4.9.33", "Subtitles & Speech · Safari 4.9.33"],
"语音关闭，仅翻译字幕":["音声オフ・字幕翻訳のみ", "Speech off · translation only"],
"容量与存储说明":["容量とストレージの説明", "Capacity and storage information"],
"缓存设置":["キャッシュ設定", "Cache settings"],

"原字幕语言":["元字幕の言語", "Original subtitle language"],
"字幕语言标签":["字幕の言語タグ", "Subtitle language tag"],
"根据文字估计":["文字から推定", "Estimated from text"],
"语言未确定，GPT 自动判断":["言語未確定・GPT が自動判定", "Undetermined; GPT will detect"],
"正在自动识别原文语言":["元字幕の言語を自動検出中", "Detecting original subtitle language"],

"使用已有译文":["既存の翻訳字幕を使用", "With translated subtitles"],
"从原文开始翻译":["原文字幕から翻訳", "From original subtitles"],
"已取得字幕":["取得済み字幕","Acquired subtitles"],
"已取得字幕时间轴，提前生成语音":["字幕タイムラインを取得しました。音声を先読みします。", "Subtitle timeline available; preparing speech ahead."],
"正在读取字幕文件":["字幕ファイルを読み込み中", "Reading subtitle file"],
"正在读取视频字幕轨":["動画の字幕トラックを読み込み中", "Reading video subtitle track"],
"优先使用画面字幕，实时识别":["画面の字幕を優先してリアルタイム検出します","Prioritizing on-screen captions (real-time detection)"],
"未取得可读字幕轨，实时识别字幕":["読み込める字幕トラックがないためリアルタイム検出します", "No readable subtitle track; detecting captions in real time"],
"已有字幕直接朗读，无需 GPT。画面字幕优先；一致的字幕时间轴可用于预读，导入字幕按时间轴朗读。":["既存字幕は GPT を使わず直接読み上げます。画面の字幕を優先し、一致する字幕タイムラインで先読みします。読み込んだ字幕は時間軸に沿って読み上げます。", "Read existing subtitles directly without GPT. Prefer visible captions; use matching timed cues for lookahead. Imported subtitles follow their timestamps."],
"全片缓存：已有字幕直接生成音频，GPT 模式先翻译。仅处理已取得的字幕；动态字幕可能不完整。":["一括キャッシュ：既存字幕は直接音声を生成し、GPT モードでは先に翻訳します。取得済み字幕のみ対象で、動的字幕は不完全な場合があります。", "Full cache: synthesize existing subtitles directly; translate first in GPT mode. Only acquired cues are processed; dynamic tracks may be incomplete."],
"缓存当前视频已取得的所有字幕及 Gemini 音频？已有字幕直接生成音频，GPT 模式先翻译；缺少的记录会调用 API，可能产生费用。":["取得済みの字幕と Gemini 音声を一括キャッシュしますか？既存字幕は直接読み上げ、GPT モードは先に翻訳します。API 利用料金が発生する場合があります。", "Cache all acquired subtitles and Gemini audio? Existing subtitles are synthesized directly; GPT mode translates first. Missing records may incur API charges."],
"全片缓存：已有字幕无需 GPT，GPT 模式需要 OpenAI Key；云端音频使用 Gemini Key。":["一括キャッシュ：既存字幕は GPT 不要、GPT モードには OpenAI キーが必要です。クラウド音声は Gemini キーを使用します。", "Full cache: existing subtitles need no GPT; GPT mode needs an OpenAI key. Cloud speech uses the Gemini key."],

"未自动识别到字幕":["字幕を自動検出できませんでした", "No subtitles detected automatically"],
"已连续播放约12秒，未检测到有效字幕。请选择其他方式，或继续自动识别。":["約12秒間再生しましたが、有効な字幕が見つかりません。別の方法を選ぶか、自動検出を続けてください。", "No valid subtitles were found during about 12 seconds of playback. Choose another method or keep detecting automatically."],
"手动选择字幕位置":["字幕の位置を手動で選択", "Select subtitle position manually"],
"上传字幕文件（VTT/SRT/TTML）":["字幕ファイルを選択（VTT/SRT/TTML）", "Upload subtitle file (VTT/SRT/TTML)"],
"继续自动识别":["自動検出を続ける", "Continue automatic detection"],
"请上传与朗读语言一致的字幕。原文字幕请在 GPT 翻译模式导入。":["読み上げ言語と同じ字幕を選んでください。原文字幕は GPT 翻訳モードで読み込んでください。", "Choose subtitles in the speech language. Import original-language subtitles in GPT translation mode."],
"已导入字幕文件":["字幕ファイルを読み込み済み", "Imported subtitle file"],
"已导入字幕，按时间轴直接朗读":["字幕を読み込みました。時間軸に沿って直接読み上げます。", "Subtitles imported; read directly by timestamps."],
"字幕文件无有效时间轴，请选择 VTT、SRT 或 TTML 文件。":["有効なタイムコードがありません。VTT、SRT、TTML ファイルを選んでください。", "No valid timestamps found. Choose a VTT, SRT or TTML file."],
"无法读取字幕文件，请重新选择。":["字幕ファイルを読み込めません。再選択してください。", "Could not read the subtitle file. Please select it again."],
"等待导入字幕的时间点":["読み込んだ字幕の時刻を待機中", "Waiting for imported subtitle timestamps"],

"专用文字朗读模型，使用同一个 Gemini Key。":["専用の読み上げモデルです。同じ Gemini キーを使用します。","Dedicated text-to-speech model; uses the same Gemini key."],
"全片缓存使用 GPT 和所选 Gemini 模型；系统语音模式下使用 Live 模型。如需设置 Key，请切换到对应的字幕来源和语音引擎。":["全体キャッシュには GPT と選択中の Gemini モデルを使用します。システム音声モードでは Live モデルを使用します。キーの設定は対応する字幕ソースと音声エンジンに切り替えてください。","Full-video caching uses GPT and the selected Gemini model; system voice mode uses the Live model. Switch to the relevant subtitle source and speech engine to configure keys."],

"云端请求超时":["クラウド要求タイムアウト", "Cloud request timed out"],
"云端连接或网络失败":["クラウド接続・通信失敗", "Cloud connection or network failure"],
"云端语音响应中断":["クラウド音声応答の中断", "Cloud audio response interrupted"],
"异常翻译：返回格式不符":["翻訳異常：応答形式が不正", "Translation: invalid response format"],

"异常翻译：空白或错误回复":["翻訳異常：空欄またはエラー応答", "Translation: empty or error response"],
"异常语音：缺少转写":["音声異常：文字起こしなし", "Audio: missing transcript"],
"异常语音：错误回复":["音声異常：エラー応答", "Audio: error response"],
"异常语音：转写与字幕不符":["音声異常：字幕と文字起こしが不一致", "Audio: transcript mismatch"],
"异常语音：无音频或格式错误":["音声異常：音声なし・形式不正", "Audio: missing or invalid audio"],
"异常语音：静音或采样率不符":["音声異常：無音・サンプルレート不一致", "Audio: silence or sample-rate mismatch"],
"异常语音：响应过长":["音声異常：応答が長すぎます", "Audio: response too large"],
"异常语音：编码失败":["音声異常：エンコード失敗", "Audio: encoding failed"],
"云端请求失败或超时":["クラウド通信失敗・タイムアウト", "Cloud request failed or timed out"],
"请求限流":["リクエスト制限","Rate limited"],
"服务繁忙":["サービス混雑中","Service busy"],
"冷却":["待機","Cooldown"],
"可用额度不足，请检查用量和账单":["利用上限です。使用量と請求を確認してください","Quota exhausted. Check usage and billing"],
"密钥无效或未认证":["キーが無効または未認証です","Invalid key or authentication failed"],
"没有访问权限，请检查项目和模型权限":["プロジェクトとモデルの権限を確認してください","Access denied. Check project and model permissions"],
"模型或接口不可用":["モデルまたは API が利用できません","Model or endpoint unavailable"],
"请求参数不被接受":["リクエストパラメータが拒否されました","Request parameters rejected"],
"优先重试：":["優先再試行：", "Priority retry: "],
"请求失败，未保存：":["リクエスト失敗・保存なし：", "Request failed, not saved: "],
"全片缓存完成":["一括キャッシュ完了", "Full cache complete"],
"异常记录优先重试":["異常レコードを優先再試行", "Retry failed records first"],
"缓存未完整，仍有异常记录":["キャッシュ未完了・異常レコードあり", "Incomplete cache; failed records remain"],

"OpenAI Key 设置":["OpenAI キー設定", "OpenAI key settings"],
"Gemini Key 设置":["Gemini キー設定", "Gemini key settings"],
"打开 OpenAI Key 设置":["OpenAI キー設定を開く", "Open OpenAI key settings"],
"打开 Gemini Key 设置":["Gemini キー設定を開く", "Open Gemini key settings"],
"全片缓存使用 GPT 和 Gemini；如需设置 Key，请切换到对应的字幕来源和语音引擎。":["全体キャッシュには GPT と Gemini を使用します。キーを設定するには、対応する字幕ソースと音声エンジンに切り替えてください。", "Full-video caching uses GPT and Gemini. To configure keys, switch to the corresponding subtitle source and speech engine."],
"无限（设备允许范围内）":["無制限（端末の許容範囲内）", "Unlimited (device limits apply)"],
"自定义容量":["容量を指定", "Custom capacity"],
"自定义数值":["指定する数値", "Custom amount"],
"自定义单位":["指定単位", "Custom unit"],
"插件容量上限":["拡張機能の容量上限", "CastNote capacity limit"],
"不设固定上限":["固定上限なし", "No fixed limit"],
"已存缓存（估算）":["保存済みキャッシュ（概算）", "Cached data (estimated)"],
"浏览器总配额（估算）":["ブラウザー総割当容量（概算）", "Browser total quota (estimate)"],
"浏览器未提供配额信息":["ブラウザーから割当容量の情報を取得できません", "Browser quota unavailable"],
"受设备可用存储限制":["端末の空き容量に依存", "Limited by device storage"],
"容量上限适用于字幕和音频的合计大小；预计语音时长随压缩方式变化。":["容量上限は字幕と音声の合計サイズに適用されます。推定音声時間は圧縮方式によって変わります。", "The capacity limit applies to subtitles and audio combined; estimated speech duration varies with the compression method."],
"有限模式超限会淘汰旧记录；无限模式不主动按容量淘汰。":["有限モードは上限超過時に古い記録を削除し、無制限モードは容量による自動削除を行いません。", "Finite limits evict old entries when exceeded; unlimited mode does not evict by capacity."],
"浏览器可能清理缓存；存储不足时停止写入。":["ブラウザーがキャッシュを削除する場合があります。容量不足時は書き込みを停止します。", "Browsers may evict caches. Writes stop when storage is insufficient."],
"自定义容量无效，暂停写入":["指定容量が無効なため書き込みを停止します", "Invalid custom capacity; writes paused"],
"存储空间不足，本次未保存缓存":["保存容量不足のため今回はキャッシュを保存できませんでした", "Insufficient storage; cache write skipped"],
"存储空间不足，请释放空间或备份后清理缓存":["容量不足です。空き容量を確保するかバックアップ後にキャッシュを削除してください", "Insufficient storage; free space or back up and clear cache"],

"二进制":["バイナリ", "Binary"],
"按所示采样率及单声道估算：PCM 使用 Base64，ADPCM 使用二进制；字幕和记录开销会缩短实际时长。":["表示のサンプリング周波数・モノラルで概算：PCM は Base64、ADPCM はバイナリ。字幕や記録の分だけ実際の時間は短くなります。", "Estimated for the displayed mono sample rate: PCM uses Base64, ADPCM uses binary. Subtitles and metadata reduce actual duration."],
"旧 ADPCM 缓存读取时自动迁移为二进制，不重新编码；已有音频按原采样率播放。":["旧 ADPCM キャッシュは読み込み時に再エンコードせずバイナリ化し、元のサンプリング周波数で再生します。", "Legacy ADPCM is migrated to binary on read without re-encoding; audio plays at its stored sample rate."],
"PCM 保留 Base64 备份；含 ADPCM 的分卷采用二进制 .castnote 格式。支持导入新旧两种备份。":["PCM は Base64 のまま保存し、ADPCM を含む分割ファイルはバイナリ .castnote 形式です。新旧両方のバックアップを読み込めます。", "PCM stays Base64; parts containing ADPCM use binary .castnote. Both old and new archives can be imported."],

"ADPCM 4-bit 24 kHz（较高音质）":["ADPCM 4-bit 24 kHz（高音質）", "ADPCM 4-bit 24 kHz (higher quality)"],
"ADPCM 4-bit 16 kHz（推荐）":["ADPCM 4-bit 16 kHz（推奨）", "ADPCM 4-bit 16 kHz (recommended)"],
"ADPCM 4-bit 12 kHz（节省空间）":["ADPCM 4-bit 12 kHz（省容量）", "ADPCM 4-bit 12 kHz (save space)"],
"ADPCM 4-bit 8 kHz（电话音质）":["ADPCM 4-bit 8 kHz（電話音質）", "ADPCM 4-bit 8 kHz (telephone quality)"],
"新音频缓存格式":["新規音声キャッシュ形式", "New audio cache format"],
"按所示采样率、单声道及 Base64 容量算法估算；字幕和记录开销会缩短实际时长。":["表示のサンプリング周波数・モノラル・Base64 容量計算による概算です。字幕や記録の分だけ実際の時間は短くなります。", "Estimate uses the displayed sample rate, mono audio and Base64 accounting; subtitle and record overhead reduce actual duration."],
"压缩仅用于新保存的 Gemini 音频；已有缓存按原格式复用，不自动重新压缩。":["圧縮設定は新規保存する Gemini 音声にのみ適用します。既存のキャッシュは元の形式で再利用し、自動再圧縮しません。", "Compression applies only to newly saved Gemini audio. Existing cache is reused in its original format without recompression."],
"16 kHz 兼顾清晰度和容量；12 kHz 更省空间；8 kHz 接近电话音质。":["16 kHz は明瞭さと容量のバランス、12 kHz は省容量、8 kHz は電話に近い音質です。", "16 kHz balances clarity and size; 12 kHz saves more space; 8 kHz is close to telephone quality."],
"PCM 保留源采样率（通常 24 kHz）。":["PCM は元のサンプリング周波数（通常 24 kHz）を保持します。", "PCM preserves the source sample rate (usually 24 kHz)."],

"实际缓存格式":["実際の保存形式", "Actual cache format"],
"预计纯语音缓存上限":["推定音声キャッシュ上限", "Estimated pure audio capacity"],
"按 24 kHz 单声道及当前 Base64 容量算法估算；字幕和记录开销会缩短实际时长。":["24 kHz モノラル・現在の Base64 容量計算による概算です。字幕や記録の分だけ実際の時間は短くなります。", "Estimated at 24 kHz mono with current Base64 accounting; subtitles and record overhead reduce actual duration."],
"分钟":["分", "min"],

"API 使用提示":["API 利用上の注意", "API usage notes"],
"GPT 翻译需要 OpenAI Key，使用 API 可能产生费用。":["GPT 翻訳には OpenAI キーが必要です。API 利用料金が発生する場合があります。", "GPT translation requires an OpenAI key. API charges may apply."],
"Gemini 朗读需要 Gemini Key，字幕会发送至 Google，可能产生费用。":["Gemini 読み上げには Gemini キーが必要です。字幕は Google に送信され、料金が発生する場合があります。", "Gemini speech requires a Gemini key. Subtitles are sent to Google and charges may apply."],
"翻译说明":["翻訳の補足", "Translation help"],
"关闭字幕显示后仍可朗读。":["字幕を非表示にしても読み上げは続きます。", "Speech continues when subtitle display is off."],
"可暂停视频等待预翻译。全片预读会分批翻译已取得的全部字幕，可能增加 API 费用。":["動画を一時停止して先行翻訳を待てます。全体の先読みでは取得済みの字幕を分割翻訳するため、API 料金が増える場合があります。", "Pause the video to wait for pretranslation. Full-video lookahead translates all available cues in batches and may increase API costs."],
"开启缓存后，重复播放优先使用已保存的翻译和云端语音。":["キャッシュを有効にすると、再生時に保存済みの翻訳とクラウド音声を優先します。", "When caching is enabled, saved translations and cloud speech are reused on replay."],
"播放说明":["再生の補足", "Playback help"],
"备份说明":["バックアップの補足", "Backup help"],

"缓存管理":["キャッシュ管理", "Cache management"],
"音频设置":["音声設定", "Audio settings"],
"全片缓存独立于播放预读。批量翻译，按连续缓存、生成速度和设备负载动态调整音频并发（最多2路，限流后1路），逐句验证后保存。仅处理已取得的字幕；动态字幕可能不完整。按当前语言、模型和音色检查；系统语音不能保存音频。":["一括キャッシュは再生時の先読みに依存しません。字幕をまとめて翻訳し、連続キャッシュ・生成速度・端末負荷に応じて音声の並列数を調整します（最大2、制限後は1）。1文ずつ検証して保存します。取得済み字幕のみ対象です。現在の言語・モデル・音声で確認します。動的字幕は不完全な場合があり、システム音声は保存できません。", "Full caching is independent of playback lookahead. Batch translation and adaptive speech concurrency based on contiguous cache, generation speed and device load (up to 2, then 1 after throttling); each cue is verified before storage. Only available cues are processed, using current language, models and voice. Dynamic tracks may be incomplete; system speech cannot be cached."],
"音频并发":["音声並列", "Audio concurrency"],"前方连续缓存":["前方の連続キャッシュ", "Continuous cache ahead"],"秒":["秒", "sec"],
"云端限流，已切换为单路生成":["クラウドの利用制限により音声生成を1並列に変更しました", "Cloud rate limit: switched to one speech request at a time"],
"全片缓存":["一括キャッシュ", "Full cache"],
"备份恢复":["バックアップ・復元", "Backup & restore"],
"删除缓存":["キャッシュ削除", "Delete cache"],
"说明":["補足", "Details"],
"音频与容量说明":["音声・容量について", "Audio & capacity details"],
"当前网站 · 当前语言":["現在のサイト · 現在の言語", "Current site · Current language"],
"当前网站 · 全部语言":["現在のサイト · 全言語", "Current site · All languages"],

"完整缓存（导入字幕）":["完全キャッシュ（読込字幕）","Complete cache (imported cues)"],
"一键缓存全片字幕＋音频":["全字幕・音声を一括キャッシュ", "Cache all subtitles + audio"],
"停止全片缓存":["一括キャッシュを停止", "Stop full cache"],
"正在检查全片缓存":["全体キャッシュを確認中", "Checking full cache"],
"尚未取得完整字幕轨":["字幕トラックを取得できません", "Subtitle track not available"],
"无已验证缓存":["検証済みキャッシュなし", "No verified cache"],
"部分缓存":["一部キャッシュ済み", "Partially cached"],
"已取得字幕全部缓存":["取得済み字幕はすべてキャッシュ済み", "All available cues cached"],
"正在全片缓存":["一括キャッシュ中", "Caching all available cues"],
"已停止全片缓存":["一括キャッシュを停止しました", "Full cache stopped"],
"全片缓存未完成":["一括キャッシュ未完了", "Full cache incomplete"],
"缓存已关闭":["キャッシュ無効", "Cache disabled"],
"缓存检查失败":["キャッシュの確認に失敗", "Cache check failed"],
"按当前语言、GPT 模型、Gemini 模型和音色检查。仅能确认已取得的字幕；动态字幕可能不完整。系统语音不能保存音频。":["現在の言語、GPT モデル、Gemini モデル、音声で確認します。取得済みの字幕のみ確認可能です。動的字幕は不完全な場合があります。システム音声は保存できません。", "Checks current language, GPT model, Gemini model and voice. Only available cues can be confirmed; dynamic tracks may be incomplete. System voices cannot be cached."],
"缓存当前视频已取得的所有字幕及 Gemini 音频？将优先处理当前位置之后的字幕，再补齐之前的字幕。缺少的记录会调用 API，可能产生费用。":["現在の動画の取得済み字幕と Gemini 音声をすべてキャッシュしますか？現在位置以降を優先し、その後前の字幕を補完します。不足分の API 呼び出しには料金がかかる場合があります。", "Cache all available subtitles and Gemini audio for this video? Process from the current position first, then earlier cues. Missing records may incur API charges."],
"请求或存储失败，可再次点击继续":["通信または保存に失敗。再度クリックして続行できます", "Request or storage failed; click again to resume"],
"字幕轨已更新，请再次缓存":["字幕トラックが更新されました。再度キャッシュしてください", "Subtitle track updated; cache again"],
"部分记录未保存或已被淘汰，可重试":["一部未保存または削除済み。再試行できます", "Some records were not saved or were evicted; retry"],

"缓存删除范围":["キャッシュ削除範囲", "Cache deletion scope"],
"当前视频 · 当前语言":["現在の動画 · 現在の言語", "Current video · Current language"],
"当前视频 · 全部语言":["現在の動画 · 全言語", "Current video · All languages"],
"全部视频 · 当前语言":["全動画 · 現在の言語", "All videos · Current language"],
"全部视频 · 全部语言":["全動画 · 全言語", "All videos · All languages"],
"确认删除以下字幕和音频缓存？":["以下の字幕・音声キャッシュを削除しますか？", "Delete the following subtitle and audio cache?"],
"包括对应语言的所有模型和音色。不会删除外部备份或 API Key。":["対象言語の全モデル・音声タイプを含みます。外部バックアップや API キーは削除しません。", "Includes all models and voices for the selected languages. External backups and API keys are kept."],
"请先停止其他页面的朗读，避免缓存被重新写入。":["再保存を防ぐため、他のページの読み上げを停止してください。", "Stop readers in other tabs first to avoid recreating deleted cache."],
"正在删除缓存":["キャッシュ削除中", "Deleting cache"],
"已删除缓存":["削除済みキャッシュ", "Deleted cache"],
"字幕记录":["字幕レコード", "Subtitle records"],
"音频记录":["音声レコード", "Audio records"],
"其他记录":["その他のレコード", "Other records"],
"重复播放优先使用缓存。超限自动淘汰最旧记录。全部视频范围：Edge 扩展；Safari 当前网站（播放器来源）。":["再生時にキャッシュを優先し、上限超過時は古い項目を削除します。全動画の範囲：Edge 拡張機能全体、Safari は現在のサイト（プレーヤーのオリジン）。", "Reuse cache on replay; oldest entries are evicted over the limit. All videos: Edge extension-wide; Safari current site (player origin)."],

"异常记录跳过":["異常レコードをスキップ","Invalid records skipped"],
"已跳过异常翻译，未保存缓存":["異常な翻訳をスキップしました（キャッシュ未保存）", "Invalid translation skipped; not cached"],
"已跳过异常语音，未保存缓存":["異常または未確認の音声をスキップしました（キャッシュ未保存）", "Invalid or unverified speech skipped; not cached"],

"启动缓冲 · 正在准备最近一句字幕及语音":["再生準備 · 直近の字幕と音声を準備中", "Startup buffering · Preparing the nearest subtitle and audio"],
"启动缓冲失败，继续播放":["再生準備に失敗しました。再生を続けます", "Startup preparation failed; continuing playback"],
"启动缓冲超时，继续播放":["再生準備がタイムアウトしました。再生を続けます", "Startup buffering timed out; continuing playback"],
"首次缓冲 · 正在准备字幕及语音":["初回バッファリング · 字幕と音声を準備中","Initial buffering · Preparing subtitles and audio"],
"正在后台准备语音":["バックグラウンドで音声を準備中","Preparing speech in background"],
"正在核对云端语音":["クラウド音声を照合中", "Verifying cloud speech"],
"翻译响应失败或不完整，已拒绝缓存":["翻訳応答が失敗または不完全です（キャッシュ未保存）", "Translation failed or incomplete; not cached"],
"Gemini 语音响应失败，已丢弃":["Gemini 音声応答に失敗しました（破棄済み）", "Gemini speech response failed; discarded"],

"缓存备份与恢复": ["キャッシュのバックアップと復元", "Cache backup & restore"], "打开缓存备份管理": ["キャッシュ管理を開く", "Open cache backup manager"], "备份目录": ["バックアップ先", "Backup folder"], "选择备份目录": ["バックアップ先を選択", "Choose backup folder"], "未设置备份目录": ["バックアップ先未設定", "No backup folder selected"], "取消备份目录": ["バックアップ先を解除", "Forget backup folder"], "保存到备份目录": ["バックアップ先に保存", "Save to backup folder"], "备份范围": ["バックアップ範囲", "Backup scope"], "全部缓存": ["すべてのキャッシュ", "All cached videos"], "当前视频": ["現在の動画", "Current video"], "当前网站全部缓存": ["現在のサイトの全キャッシュ", "All cache on this site"], "刷新缓存列表": ["キャッシュ一覧を更新", "Refresh video list"], "备份名称（可选）": ["バックアップ名（任意）", "Backup name (optional)"], "生成备份文件": ["バックアップを作成", "Prepare backup file"], "下载当前备份": ["現在のバックアップをダウンロード", "Download backup part"], "分享／存到文件": ["共有／ファイルに保存", "Share / Save to Files"], "下一份备份": ["次のバックアップファイル", "Next backup part"], "导入备份文件": ["バックアップを読み込む", "Import backup files"], "先停止其他视频的字幕朗读，避免备份期间缓存发生变化。": ["バックアップ中の変更を避けるため、他の動画の読み上げを停止してください。", "Stop subtitle readers in other video tabs before backing up to avoid changes during export."], "播放仍使用浏览器内部缓存；所选目录用于手动备份，不是实时缓存位置。": ["再生にはブラウザー内のキャッシュを使用します。選択したフォルダーは手動バックアップ用です。", "Playback still uses browser storage. The selected folder is for manual backups, not live caching."], "文件仅含字幕、音频及视频标识（可能含私有网址），不含 API Key。请勿公开私人课程备份。": ["字幕・音声・動画識別子（非公開 URL を含む場合があります）のみ保存し、API キーは含めません。非公開の講座データは公開しないでください。", "Contains subtitles, audio and video identifiers (possibly private URLs), not API keys. Do not publish private course backups."], "大文件自动分成约24 MiB一份。保存每份后再点击下一份；可同时导入多份，已有缓存不覆盖，容量不足时跳过。": ["約24 MiBごとに分割します。各ファイルを保存してから次へ進みます。複数ファイルの読み込みが可能で、既存データは上書きせず容量不足分はスキップします。", "Split into parts of about 24 MiB. Save each part before continuing. Import multiple parts; existing entries are kept and entries exceeding capacity are skipped."], "Safari：保存到“文件”App、iCloud Drive 等位置。恢复时请在原课程网站（同一播放器来源）打开此面板。": ["Safari：「ファイル」アプリや iCloud Drive に保存できます。復元は元の講座サイト（同じプレーヤーのオリジン）で行ってください。", "Safari: save to Files or iCloud Drive. Restore from the original course site (same player origin)."], "当前设备浏览器不支持选目录时，可以使用下载，再移动到自己的课程文件夹。": ["フォルダー選択非対応の場合はダウンロードして講座フォルダーへ移動してください。", "If folder picking is unavailable, download and move the files into your course folder."], "正在准备备份": ["バックアップを準備中", "Preparing backup"], "备份文件已准备好": ["バックアップファイルの準備完了", "Backup file ready"], "没有可备份的缓存": ["バックアップ対象がありません", "No cached entries to back up"], "保存本份后继续下一份": ["保存してから次へ", "Save this part before continuing"], "当前视频不可用": ["現在の動画を取得できません", "Current video unavailable"], "备份操作失败": ["バックアップ処理に失敗", "Backup operation failed"], "已取消": ["キャンセルしました", "Canceled"], "系统不支持分享此文件，请使用下载": ["このファイルは共有できません。ダウンロードしてください。", "File sharing unavailable; use Download"], "已打开系统分享": ["システム共有を開きました", "System share opened"], "正在导入备份": ["バックアップを読み込み中", "Importing backup"], "导入完成": ["読み込み完了", "Import finished"], "新增": ["追加", "Added"], "已存在": ["既存", "Already present"], "容量不足跳过": ["容量不足でスキップ", "Skipped (capacity)"], "其他网站跳过": ["別サイトのためスキップ", "Skipped (other origin)"], "失败文件": ["失敗ファイル", "Failed files"], "当前浏览器不支持目录选择，请下载备份": ["フォルダー選択非対応。ダウンロードしてください。", "Directory picker unavailable; download instead"], "备份目录已保存": ["バックアップ先を保存しました", "Backup folder saved"], "备份目录仅本次有效": ["バックアップ先は今回のみ有効", "Backup folder valid for this session only"], "已取消备份目录": ["バックアップ先を解除しました", "Backup folder forgotten"], "目录访问未授权，请重新选择或下载": ["フォルダーの権限がありません。再選択またはダウンロードしてください。", "Folder access denied; select again or download"], "正在保存备份": ["バックアップを保存中", "Saving backup"], "已保存到备份目录": ["バックアップ先に保存しました", "Saved to backup folder"], "个文件": ["ファイル", "files"], "缓存列表已刷新": ["キャッシュ一覧を更新しました", "Cache list refreshed"], "重复播放优先使用缓存。超限自动淘汰最旧记录。清除范围：Edge 扩展全部缓存；Safari 当前网站。": ["キャッシュを優先し、上限超過時は古い項目を削除します。削除範囲：Edge 全体／Safari 現在のサイト。", "Cache is reused on replay. Oldest entries are evicted at the limit. Clear scope: all Edge cache or the current Safari site."], "视频暂停 · 读缓存 ": ["動画一時停止 · キャッシュ読込 ", "Video paused · From cache "],

"保存翻译及云端语音缓存":["翻訳・クラウド音声を保存", "Save translation and cloud voice cache"],"清除本地缓存":["ローカルキャッシュを削除", "Clear local cache"],"音频缓存设置":["音声キャッシュ設定", "Audio cache settings"],"音频压缩方式":["音声圧縮方式", "Audio compression"],"ADPCM（低性能设备）":["ADPCM（低性能端末）", "ADPCM (low-power devices)"],"PCM（无损，不压缩）":["PCM（無劣化・非圧縮）", "PCM (lossless, uncompressed)"],"最大缓存容量":["最大キャッシュ容量", "Maximum cache size"],"预计纯语音缓存时长（按所选方式估算）":["推定音声キャッシュ時間（選択方式の概算）", "Estimated pure speech cache time (approx.)"],"异步压缩，不阻塞字幕朗读。":["非同期圧縮。字幕読み上げを妨げません。", "Async compression; does not block subtitle reading."],"小时":["時間", "hours"],"Gemini 读缓存：":["Gemini キャッシュ再生：", "Gemini cache: "],"读缓存 ":["キャッシュ読込 ", "From cache "],"清除本地字幕和语音缓存？":["ローカルの字幕・音声キャッシュを削除しますか？", "Clear local subtitle and audio cache?"],"本地缓存已清除":["ローカルキャッシュを削除しました", "Local cache cleared"],"本地缓存清除失败":["ローカルキャッシュの削除に失敗しました", "Could not clear local cache"],"翻译缓存命中":["翻訳キャッシュヒット", "Translation cache hits"],"语音缓存命中":["音声キャッシュヒット", "Audio cache hits"],"本地存储不可用，仅临时缓存":["ローカル保存不可。一時キャッシュのみ", "Local storage unavailable; temporary cache only"],"重复播放优先使用缓存。最多约128 MB，超限自动淘汰最旧记录。清除范围：Edge 扩展全部缓存；Safari 当前网站。":["再生時にキャッシュを優先します。上限は約128 MBで、古い項目から削除します。削除範囲：Edge は拡張機能全体、Safari は現在のサイト。", "Reuse cache on replay. About 128 MB maximum; oldest entries are evicted. Clear scope: all Edge extension cache, or the current Safari site."],

 "界面语言": [
  "表示言語",
  "Interface language"
 ],
 "字幕朗读 · Edge 4.9.29": [
  "字幕読み上げ · Edge 4.9.29",
  "Subtitle Reader · Edge 4.9.29"
 ],
 "单击展开或收起，按住拖动": [
  "クリックで開閉、ドラッグで移動",
  "Click to expand/collapse; drag to move"
 ],
 "字幕朗读：单击展开或收起，按住拖动": [
  "字幕読み上げ：クリックで開閉、ドラッグで移動",
  "Subtitle reader: click to expand/collapse; drag to move"
 ],
 "开始": [
  "開始",
  "Start"
 ],
 "停止": [
  "停止",
  "Stop"
 ],
 "滚动设置": [
  "設定をスクロール",
  "Scroll settings"
 ],
 "API Key 设置": [
  "API キー設定",
  "API key settings"
 ],
 "打开 API Key 设置": [
  "API キー設定を開く",
  "Open API key settings"
 ],
 "字幕来源": [
  "字幕の取得元",
  "Subtitle source"
 ],
 "已有翻译字幕": [
  "既存の翻訳字幕",
  "Existing translated subtitles"
 ],
 "GPT 预翻译原始字幕": [
  "GPT で元字幕を先行翻訳",
  "Pretranslate original subtitles with GPT"
 ],
 "字幕识别方式": [
  "字幕の検出方法",
  "Subtitle detection"
 ],
 "自动识别": [
  "自動検出",
  "Auto-detect"
 ],
 "手动选字幕": [
  "字幕を手動選択",
  "Select subtitles manually"
 ],
 "重新选字幕": [
  "字幕を選び直す",
  "Reselect subtitles"
 ],
 "GPT 模型": [
  "GPT モデル",
  "GPT model"
 ],
 "选择模型": [
  "モデルを選択",
  "Select model"
 ],
 "自定义（手动输入）": [
  "カスタム（手動入力）",
  "Custom (manual entry)"
 ],
 "手动输入模型名称": [
  "モデル名を手動入力",
  "Enter model name"
 ],
 "预读时间": [
  "先読み時間",
  "Lookahead"
 ],
 "15秒": [
  "15秒",
  "15 sec"
 ],
 "30秒": [
  "30秒",
  "30 sec"
 ],
 "60秒": [
  "60秒",
  "60 sec"
 ],
 "120秒": [
  "120秒",
  "120 sec"
 ],
 "3分钟": [
  "3分",
  "3 min"
 ],
 "视频全部字幕缓存": [
  "動画全体の字幕をキャッシュ",
  "Cache all video subtitles"
 ],
 "导入原字幕 VTT/SRT/TTML": [
  "元字幕 VTT/SRT/TTML を読み込む",
  "Import original VTT/SRT/TTML subtitles"
 ],
 "视频播放时显示GPT翻译字幕": [
  "動画再生中にGPT翻訳字幕を表示",
  "Show GPT-translated subtitles during video playback"
 ],
 "仅显示 GPT 翻译结果；关闭后仍可朗读。": [
  "GPT の翻訳結果のみを表示します。オフでも読み上げは継続します。",
  "Display GPT translations only. Speech continues when disabled."
 ],
 "先在扩展 API Key 设置中保存 OpenAI Key；可暂停视频等待预翻译。全片模式分批翻译已取得的全部字幕，可能产生更多 API 费用；可保存翻译和云端语音，重复播放优先使用缓存。": [
  "拡張機能の API キー設定で OpenAI キーを保存してください。動画を一時停止して先行翻訳を待てます。全体モードは取得済みの全字幕を分割翻訳するため、API 料金が増える場合があります。翻訳とクラウド音声を保存し、再生時にキャッシュを優先します。",
  "Save your OpenAI key in extension settings first. You can pause the video while pretranslation runs. Full-video mode translates all available subtitles in batches and may cost more. Translations and cloud audio can be saved and reused on replay."
 ],
 "语音引擎": [
  "音声エンジン",
  "Speech engine"
 ],
 "系统语音（免费）": [
  "システム音声（無料）",
  "System voice (free)"
 ],
 "模型": [
  "モデル",
  "Model"
 ],
 "音色": [
  "音声タイプ",
  "Voice"
 ],
 "在扩展 API Key 设置中保存 API Key；字幕发送至 Google，可能收费。": [
  "拡張機能の API キー設定でキーを保存してください。字幕は Google に送信され、料金が発生する場合があります。",
  "Save your API key in extension settings. Subtitles are sent to Google and charges may apply."
 ],
 "字幕及朗读语言": [
  "字幕・読み上げ言語",
  "Subtitle & speech language"
 ],
 "速度": [
  "読み上げ速度",
  "Speech rate"
 ],
 "等待当前字幕朗读完成再播放": [
  "字幕の読み上げが終わってから再生",
  "Wait for speech before continuing"
 ],
 "开启后，下一句到来而上一句尚未读完时自动暂停视频；音频播放结束后自动继续。": [
  "オンにすると、前の字幕の読み上げ中に次の字幕が表示された際に動画を一時停止し、読み上げ終了後に再開します。",
  "When enabled, the video pauses if the next subtitle arrives before the previous one finishes, and resumes when speech ends."
 ],
 "原声音量": [
  "動画の音量",
  "Original audio volume"
 ],
 "静音": [
  "ミュート",
  "Mute"
 ],
 "原音量": [
  "元の音量",
  "Original volume"
 ],
 "已检测到视频 · 正在初始化": [
  "動画を検出 · 初期化中",
  "Video detected · Initializing"
 ],
 "已保存 Key": [
  "キーを保存済み",
  "Key saved"
 ],
 "尚未设置 Key": [
  "キー未設定",
  "No key set"
 ],
 "Edge 扩展通信失败，请刷新网页：": [
  "Edge 拡張機能との通信に失敗しました。ページを再読み込みしてください：",
  "Edge extension communication failed. Refresh the page: "
 ],
 "自动恢复播放被浏览器阻止，请手动播放": [
  "自動再開がブラウザーにブロックされました。手動で再生してください。",
  "Automatic playback resume was blocked. Please resume manually."
 ],
 "请手动恢复播放：": [
  "手動で再生を再開してください：",
  "Please resume playback manually: "
 ],
 "等待当前字幕朗读结束 · 视频自动暂停": [
  "読み上げ終了待ち · 動画を自動一時停止",
  "Waiting for speech · Video paused automatically"
 ],
 "Gemini 连接断开，请重新开始": [
  "Gemini の接続が切断されました。再度開始してください。",
  "Gemini disconnected. Please restart."
 ],
 "Gemini 已连接，等待字幕": [
  "Gemini に接続済み · 字幕待ち",
  "Gemini connected · Waiting for subtitles"
 ],
 "音频播放失败：": [
  "音声の再生に失敗しました：",
  "Audio playback failed: "
 ],
 "Gemini 朗读：": [
  "Gemini 読み上げ：",
  "Gemini reading: "
 ],
 "浏览器限制网页音量调节，请手动调整": [
  "ブラウザーが音量調整を制限しています。手動で調整してください。",
  "The browser restricts volume control. Adjust it manually."
 ],
 "已停止": [
  "停止しました",
  "Stopped"
 ],
 "系统语音超时，请重新点击开始": [
  "システム音声がタイムアウトしました。再度「開始」をクリックしてください。",
  "System speech timed out. Click Start again."
 ],
 "语音错误：": [
  "音声エラー：",
  "Speech error: "
 ],
 "朗读：": [
  "読み上げ：",
  "Reading: "
 ],
 "未取得原始字幕轨：请开启原文字幕，或导入 VTT/SRT 文件": [
  "元字幕トラックを取得できません。元字幕を有効にするか、VTT/SRT ファイルを読み込んでください。",
  "No original subtitle track found. Enable original subtitles or import a VTT/SRT file."
 ],
 "全片字幕 ": [
  "全体字幕 ",
  "All subtitles "
 ],
 "GPT 翻译失败：": [
  "GPT 翻訳に失敗しました：",
  "GPT translation failed: "
 ],
 "视频暂停 · 预翻译 ": [
  "動画一時停止 · 先行翻訳 ",
  "Video paused · Pretranslation "
 ],
 "预翻译 ": [
  "先行翻訳 ",
  "Pretranslation "
 ],
 " · 等待字幕时间点": [
  " · 字幕の表示時刻待ち",
  " · Waiting for subtitle timing"
 ],
 " · 当前字幕尚未就绪": [
  " · 現在の字幕を翻訳中",
  " · Current subtitle not ready"
 ],
 "等待视频": [
  "動画待ち",
  "Waiting for video"
 ],
 "视频暂停": [
  "動画一時停止",
  "Video paused"
 ],
 "请点击重新选字幕，选择翻译文字": [
  "「字幕を選び直す」をクリックし、翻訳字幕を選択してください。",
  "Click Reselect subtitles and select the translated text."
 ],
 "等待翻译字幕": [
  "翻訳字幕待ち",
  "Waiting for translated subtitles"
 ],
 "未选中有效字幕，请点击翻译文字": [
  "有効な字幕が選択されていません。翻訳字幕をクリックしてください。",
  "No valid subtitle selected. Click the translated text."
 ],
 "未找到视频": [
  "動画が見つかりません",
  "Video not found"
 ],
 "已锁定字幕区域，自动追踪：": [
  "字幕領域を固定しました。自動追跡中：",
  "Subtitle area locked; tracking: "
 ],
 "请点击视频中的翻译字幕文字（Esc 取消）": [
  "動画内の翻訳字幕をクリックしてください（Esc でキャンセル）",
  "Click the translated subtitles in the video (Esc to cancel)."
 ],
 "自动识别模式": [
  "自動検出モード",
  "Auto-detect mode"
 ],
 "后台未响应，请重新加载扩展并刷新网页": [
  "バックグラウンドが応答しません。拡張機能とページを再読み込みしてください。",
  "Background service not responding. Reload the extension and refresh the page."
 ],
 "已检测到视频 · ": [
  "動画を検出 · ",
  "Video detected · "
 ],
 "主页面": [
  "メインページ",
  "Main page"
 ],
 "嵌入播放器": [
  "埋め込みプレーヤー",
  "Embedded player"
 ],
 " · 设置已恢复，点击开始": [
  " · 設定を復元しました。「開始」をクリックしてください。",
  " · Settings restored. Click Start."
 ],
 "读取设置失败：": [
  "設定の読み込みに失敗しました：",
  "Failed to load settings: "
 ],
 "保存设置失败：": [
  "設定の保存に失敗しました：",
  "Failed to save settings: "
 ],
 "已导入 ": [
  "読み込み済み：",
  "Imported "
 ],
 " 条字幕，点击开始": [
  " 件の字幕。「開始」をクリックしてください。",
  " subtitles. Click Start."
 ],
 "浏览器不支持语音": [
  "ブラウザーが音声読み上げに対応していません",
  "Speech synthesis is not supported by this browser"
 ],
 "音频解锁失败：": [
  "音声の有効化に失敗しました：",
  "Could not enable audio: "
 ],
 "等待字幕": [
  "字幕待ち",
  "Waiting for subtitles"
 ],
 "朗读已开启": [
  "読み上げを開始しました",
  "Reading enabled"
 ],
 "已取消重新选择，继续追踪原字幕": [
  "選択をキャンセルしました。元の字幕を追跡します。",
  "Reselection canceled. Tracking the previous subtitles."
 ],
 "已取消选择，请点击重新选字幕": [
  "選択をキャンセルしました。「字幕を選び直す」をクリックしてください。",
  "Selection canceled. Click Reselect subtitles."
 ],
 "运行错误：": [
  "実行エラー：",
  "Runtime error: "
 ],
 "不允许的 Key 设置请求": [
  "許可されていないキー設定リクエスト",
  "Unauthorized key settings request"
 ],
 "未知请求": [
  "不明なリクエスト",
  "Unknown request"
 ],
 "请先在面板中保存 Gemini API Key": [
  "先に拡張機能の設定で Gemini API キーを保存してください。",
  "Save your Gemini API key in extension settings first."
 ],
 "连接超时": [
  "接続タイムアウト",
  "Connection timed out"
 ],
 "无法解析语音响应": [
  "音声レスポンスを解析できません",
  "Could not parse speech response"
 ],
 "Gemini 连接失败，请检查 Key、网络及模型权限": [
  "Gemini 接続に失敗しました。キー、ネットワーク、モデルの利用権限を確認してください。",
  "Gemini connection failed. Check your key, network and model access."
 ],
 "Gemini 连接关闭 ": [
  "Gemini 接続終了 ",
  "Gemini connection closed "
 ],
 "语音生成超时": [
  "音声生成タイムアウト",
  "Speech generation timed out"
 ],
 "请先在面板保存 OpenAI API Key": [
  "先に拡張機能の設定で OpenAI API キーを保存してください。",
  "Save your OpenAI API key in extension settings first."
 ],
 "字幕批次无效": [
  "無効な字幕バッチ",
  "Invalid subtitle batch"
 ],
 "语言无效": [
  "無効な言語",
  "Invalid language"
 ],
 "OpenAI 请求超时": [
  "OpenAI リクエストのタイムアウト",
  "OpenAI request timed out"
 ],
 "OpenAI 网络请求或响应失败：": [
  "OpenAI の通信または応答に失敗しました：",
  "OpenAI request or response failed: "
 ],
 "GPT 返回字幕数量或编号不匹配": [
  "GPT が返した字幕の件数または ID が一致しません",
  "GPT returned mismatched subtitle counts or IDs"
 ],
 "扩展后台未响应": [
  "拡張機能のバックグラウンドが応答しません",
  "Extension background is not responding"
 ],
 "请输入 Key": [
  "キーを入力してください",
  "Enter an API key"
 ],
 "打开含视频的网页，默认右上角会出现圆形字幕按钮（可拖动）。无视频的网页不会显示面板。": [
  "動画のあるページを開くと、初期位置（右上）にドラッグ可能な丸い字幕ボタンが表示されます。動画のないページには表示されません。",
  "Open a page with a video to see the draggable round subtitle button (top right by default). No panel appears on pages without video."
 ],
 "用于 GPT 预翻译原字幕。": [
  "GPT による元字幕の先行翻訳に使用します。",
  "Used to pretranslate original subtitles with GPT."
 ],
 "输入 OpenAI API Key": [
  "OpenAI API キーを入力",
  "Enter OpenAI API key"
 ],
 "保存": [
  "保存",
  "Save"
 ],
 "删除": [
  "削除",
  "Delete"
 ],
 "用于 Gemini Live 和 TTS 朗读；系统语音不需要 Key。": [
  "Gemini Live と TTS の読み上げに使用します。システム音声にはキーは不要です。",
  "Used for Gemini Live and TTS speech. System voices do not require a key."
 ],
 "输入 Gemini API Key": [
  "Gemini API キーを入力",
  "Enter Gemini API key"
 ],
 "Key 仅保存在此浏览器的扩展本地存储，不自动同步。使用云端功能时，字幕会发往所选服务商，并可能产生 API 费用。旧 Userscript 的设置不会自动迁移。": [
  "キーはこのブラウザーの拡張機能のローカルストレージにのみ保存され、自動同期されません。クラウド機能では字幕が選択したサービスに送信され、API 料金が発生する場合があります。旧 Userscript の設定は自動移行されません。",
  "Keys are stored locally in this browser extension and are not synced. Cloud features send subtitles to the selected provider and may incur API fees. Old userscript settings are not migrated automatically."
 ]
};
 const supported=['zh-CN','ja-JP','en-US'];
 const normalize=l=>supported.includes(l)?l:'zh-CN';
 const t=(s,l)=>{const i=supported.indexOf(l)-1;return i>=0&&Object.hasOwn(dict,s)?dict[s][i]:s;};
 const sources=new WeakMap();
 function staticUI(root,l){
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
  while(n=walker.nextNode()){
   if(n.parentElement?.closest('style,script,#status,#start,#openstatus,#gemstatus,[role="status"]'))continue;
   if(!sources.has(n))sources.set(n,n.nodeValue);
   const original=sources.get(n), key=original.trim();
   if(Object.hasOwn(dict,key))n.nodeValue=original.replace(key,()=>t(key,l));
  }
  for(const e of root.querySelectorAll('[title],[aria-label],[placeholder]')){
   if(!sources.has(e))sources.set(e,Object.fromEntries(['title','aria-label','placeholder'].filter(a=>e.hasAttribute(a)).map(a=>[a,e.getAttribute(a)])));
   for(const [a,v] of Object.entries(sources.get(e)))e.setAttribute(a,t(v,l));
  }
 }
 const speechPrefixes=['Gemini 朗读：','Gemini 读缓存：','朗读：','已锁定字幕区域，自动追踪：'];
 const errorPrefixes=['优先重试：','请求失败，未保存：','Edge 扩展通信失败，请刷新网页：','请手动恢复播放：','音频播放失败：','语音错误：','GPT 翻译失败：','读取设置失败：','保存设置失败：','音频解锁失败：','运行错误：','OpenAI 网络请求或响应失败：','Gemini 连接关闭 '];
 function message(s,l){
  s=String(s??'');if(l==='zh-CN')return s;
  if(Object.hasOwn(dict,s))return t(s,l);
  for(const p of speechPrefixes)if(s.startsWith(p))return t(p,l)+s.slice(p.length);
  for(const p of errorPrefixes)if(s.startsWith(p))return t(p,l)+message(s.slice(p.length),l);
  let m=s.match(/^(视频暂停 · 预翻译 |视频暂停 · 读缓存 |预翻译 |读缓存 )(全片字幕 )?(\d+\/\d+)(.*)$/s);
  if(m)return t(m[1],l)+(m[2]?t(m[2],l):'')+m[3]+t(m[4],l);
  m=s.match(/^(已检测到视频 · )(主页面|嵌入播放器)( · 设置已恢复，点击开始)$/);if(m)return m.slice(1).map(x=>t(x,l)).join('');
  m=s.match(/^(已导入 )(\d+)( 条字幕，点击开始)$/);if(m)return t(m[1],l)+m[2]+t(m[3],l);
  return s;
 }
 globalThis.CastNoteI18n={t,normalize,staticUI,message};
})();
