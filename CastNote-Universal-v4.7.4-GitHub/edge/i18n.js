/* CastNote interface localization; independent of subtitle and speech language. */
(() => {
 const dict={
 "界面语言": [
  "表示言語",
  "Interface language"
 ],
 "字幕朗读 · Edge 4.7.4": [
  "字幕読み上げ · Edge 4.7.4",
  "Subtitle Reader · Edge 4.7.4"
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
 "导入原字幕 VTT/SRT": [
  "元字幕 VTT/SRT を読み込む",
  "Import original VTT/SRT subtitles"
 ],
 "显示 GPT 翻译字幕": [
  "GPT 翻訳字幕を表示",
  "Show GPT-translated subtitles"
 ],
 "先在扩展 API Key 设置中保存 OpenAI Key；可暂停视频等待预翻译。全片模式分批翻译已取得的全部字幕，可能产生更多 API 费用；缓存仅在当前网页有效，不缓存语音。": [
  "拡張機能の API キー設定で OpenAI キーを保存してください。動画を一時停止して先行翻訳を待てます。全体モードは取得済みの全字幕を分割翻訳するため、API 料金が増える場合があります。キャッシュは現在のページのみ有効で、音声は保存しません。",
  "Save your OpenAI key in extension settings first. You can pause the video while pretranslation runs. Full-video mode translates all available subtitles in batches and may cost more. The cache lasts only on this page and does not include audio."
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
 "未取得原始字幕轨：请开启英文字幕，或导入 VTT/SRT 文件": [
  "元字幕トラックを取得できません。英語字幕を有効にするか、VTT/SRT ファイルを読み込んでください。",
  "No original subtitle track found. Enable English subtitles or import a VTT/SRT file."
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
 "用于 Gemini Live 朗读；系统语音不需要 Key。": [
  "Gemini Live の読み上げに使用します。システム音声にはキーは不要です。",
  "Used for Gemini Live speech. System voices do not require a key."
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
 const speechPrefixes=['Gemini 朗读：','朗读：','已锁定字幕区域，自动追踪：'];
 const errorPrefixes=['Edge 扩展通信失败，请刷新网页：','请手动恢复播放：','音频播放失败：','语音错误：','GPT 翻译失败：','读取设置失败：','保存设置失败：','音频解锁失败：','运行错误：','OpenAI 网络请求或响应失败：','Gemini 连接关闭 '];
 function message(s,l){
  s=String(s??'');if(l==='zh-CN')return s;
  if(Object.hasOwn(dict,s))return t(s,l);
  for(const p of speechPrefixes)if(s.startsWith(p))return t(p,l)+s.slice(p.length);
  for(const p of errorPrefixes)if(s.startsWith(p))return t(p,l)+message(s.slice(p.length),l);
  let m=s.match(/^(视频暂停 · 预翻译 |预翻译 )(全片字幕 )?(\d+\/\d+)(.*)$/s);
  if(m)return t(m[1],l)+(m[2]?t(m[2],l):'')+m[3]+t(m[4],l);
  m=s.match(/^(已检测到视频 · )(主页面|嵌入播放器)( · 设置已恢复，点击开始)$/);if(m)return m.slice(1).map(x=>t(x,l)).join('');
  m=s.match(/^(已导入 )(\d+)( 条字幕，点击开始)$/);if(m)return t(m[1],l)+m[2]+t(m[3],l);
  return s;
 }
 globalThis.CastNoteI18n={t,normalize,staticUI,message};
})();
