/*
MIT License

Copyright (c) 2026 Zshali

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

*/
(() => {
 'use strict';
if (globalThis.__castnote474) return;
globalThis.__castnote474 = true;
async function sendMessage(m){try{return await chrome.runtime.sendMessage(m);}catch(e){return {error:'Edge 扩展通信失败，请刷新网页：'+e.message};}}
function makePort(){const port=chrome.runtime.connect({name:'castnote-live'});const keep=setInterval(()=>{try{port.postMessage({type:'ping'});}catch{clearInterval(keep);}},20000);port.onDisconnect.addListener(()=>clearInterval(keep));return {postMessage:m=>port.postMessage(m),onMessage:port.onMessage,onDisconnect:port.onDisconnect,disconnect(){clearInterval(keep);port.disconnect();}};}

let host, ui, selected, picking=false, running=false, last='', pending='', changedAt=0, activeVideo, snapshot, wasPaused=false, speaking=false, generation=0;
const synth=window.speechSynthesis;
const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
let videoCache=null, videoScan=0;
const video=()=>{const now=Date.now();if(videoCache?.isConnected && now-videoScan<800)return videoCache;if(now-videoScan<800)return null;videoScan=now;videoCache=roots().flatMap(r=>Array.from(r.querySelectorAll('video'))).filter(v=>v.getBoundingClientRect().width>50&&v.getBoundingClientRect().height>20).sort((a,b)=>Number(a.paused)-Number(b.paused)||b.clientWidth*b.clientHeight-a.clientWidth*a.clientHeight)[0]||null;return videoCache;};
const visible=e=>{if(!e?.isConnected)return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).display!=='none';};
function roots(root=document){const out=[root];for(const e of root.querySelectorAll('iframe, *')){if(e.shadowRoot)out.push(...roots(e.shadowRoot));}return out;}
// Remember a subtitle location and structure, not the transient cue node.
let anchor=null;
const targetSelector='.target-cue, .immersive-translate-target-cue, [class*="immersive-translate"][class*="target-cue"]';
const forbidden='button, [role="button"], input, select, textarea, [role="slider"], [aria-hidden="true"], script, style';
function usable(e){return visible(e)&&!e.closest(forbidden)&&e!==host&&!e.closest('[contenteditable="true"]');}
function languageText(t){const lang=ui.querySelector('#lang').value; t=norm(t); if(!t||t.length>550||/^(play|pause|mute|unmute|settings|fullscreen|exit fullscreen|captions|subtitles|播放|暂停|静音|设置|全屏|再生|一時停止)$/i.test(t))return ''; if(lang.startsWith('zh')&&!/\p{Script=Han}/u.test(t))return ''; if(lang.startsWith('ja')&&!/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(t))return ''; return t;}
function textOf(e){return usable(e)?languageText(e.innerText||e.textContent):'';}
function rectAnchor(e){const r=e.getBoundingClientRect(),v=video()?.getBoundingClientRect();return v?{x:(r.left+r.width/2-v.left)/v.width,y:(r.top+r.height/2-v.top)/v.height}:null;}
function distance(e){const q=rectAnchor(e);return q&&anchor?Math.abs(q.y-anchor.y)*4+Math.abs(q.x-anchor.x):0;}
function getText(){const manual=manualMode();if(manual&&!anchor)return '';const rs=roots();let found=[];for(const r of rs){for(const n of r.querySelectorAll(targetSelector)){const t=textOf(n);if(t&&(!manual||distance(n)<=0.48))found.push({n,t});}}if(found.length){found.sort((a,b)=>distance(a.n)-distance(b.n));return found[0].t;}
if(!manual||!anchor)return '';
// Re-query all open roots every tick; fallback to leaf text near the selected subtitle.
let candidates=[];for(const r of rs){const nodes=r.querySelectorAll(anchor.selector||'span,div,p');for(const n of nodes){const t=textOf(n);if(!t||distance(n)>0.48)continue;if([...n.children].some(c=>textOf(c)===t))continue;candidates.push({n,t,score:distance(n)});}}
if(!candidates.length&&anchor.selector){for(const r of rs){for(const n of r.querySelectorAll('span,div,p')){const t=textOf(n);if(!t||distance(n)>0.32||[...n.children].some(c=>textOf(c)===t))continue;candidates.push({n,t,score:distance(n)+0.12});}}}
candidates.sort((a,b)=>a.score-b.score);return candidates[0]?.t||'';}
const I=globalThis.CastNoteI18n;
let interfaceLanguage='zh-CN', lastStatus='已检测到视频 · 正在初始化', keyState=null, languageRevision=0;
function status(s){lastStatus=s;if(ui)ui.querySelector('#status').textContent=I.message(s,interfaceLanguage);else console.info('[CastNote]',s);}
function renderKeys(){if(!ui||!keyState)return;for(const [name,key,id] of [['OpenAI','openKey','openstatus'],['Gemini','apiKey','gemstatus']])ui.querySelector('#'+id).textContent=keyState.error?I.message(keyState.error,interfaceLanguage):name+'：'+I.t(keyState[key]?'已保存 Key':'尚未设置 Key',interfaceLanguage);}
function applyInterfaceLanguage(value){interfaceLanguage=I.normalize(value);if(!ui)return;host.lang=interfaceLanguage;ui.querySelector('#uilang').value=interfaceLanguage;I.staticUI(ui,interfaceLanguage);ui.querySelector('#start').textContent=I.t(running?'停止':'开始',interfaceLanguage);status(lastStatus);renderKeys();fitFloatingPanel();}
chrome.runtime.onMessage?.addListener(m=>{if(m.type==='interface-language-changed'){languageRevision++;applyInterfaceLanguage(m.value);}});
async function initInterfaceLanguage(){const rev=languageRevision;const r=await sendMessage({type:'get-interface-language'});if(rev===languageRevision&&r&&!r.error)applyInterfaceLanguage(r.value);const select=ui.querySelector('#uilang');select.addEventListener('change',async()=>{const previous=interfaceLanguage,rev=++languageRevision;applyInterfaceLanguage(select.value);const result=await sendMessage({type:'set-interface-language',value:interfaceLanguage});if(result?.error&&rev===languageRevision){applyInterfaceLanguage(previous);status('保存设置失败：'+result.error);}});}

let port=null,ready=false,request=false,queue=[],ctx=null,next=0,sources=new Set();
const cloud=()=>ui.querySelector('#engine').value==='gemini';
// Own only pauses initiated by the reader. Never treat them as a user pause.
let heldVideo=null, heldCaption='', releasing=false;
const waitForSpeech=()=>!!ui?.querySelector('#waitspeech')?.checked;
const speechBusy=()=>cloud()?Boolean(request||queue.length||sources.size):speaking;
function releaseHold(resume=true){
 const v=heldVideo;heldVideo=null;heldCaption='';
 if(!v||!resume||!v.isConnected||v.ended||!v.paused)return;
 releasing=true;
 try{Promise.resolve(v.play()).catch(()=>status('自动恢复播放被浏览器阻止，请手动播放')).finally(()=>{releasing=false;});}
 catch(e){releasing=false;status('请手动恢复播放：'+e.message);}
}
function holdAtBoundary(v){
 if(!waitForSpeech()||!speechBusy()||v.paused||v.ended)return false;
 heldVideo=v;heldCaption=captionBox?.textContent||'';
 v.pause();status('等待当前字幕朗读结束 · 视频自动暂停');return true;
}
function serviceHold(v){
 if(!heldVideo)return false;
 if(heldVideo!==v){releaseHold(false);return false;}
 if(v.ended){releaseHold(false);return false;}
 if(!waitForSpeech()||!speechBusy()){releaseHold();return true;}
 if(!v.paused)v.pause();
 status('等待当前字幕朗读结束 · 视频自动暂停');return true;
}
function cancel(){generation++;speaking=false;synth?.cancel();queue=[];request=false;ready=false;if(port){const old=port;port=null;old.disconnect();}for(const src of sources){try{src.stop()}catch{}}sources.clear();next=0;}
function connect(){if(port)return;const p=makePort();port=p;p.onDisconnect.addListener(()=>{if(port===p){port=null;ready=false;request=false;queue=[];stop();status('Gemini 连接断开，请重新开始');}});p.onMessage.addListener(m=>{if(port!==p)return;if(m.type==='ready'){ready=true;status('Gemini 已连接，等待字幕');pump();}if(m.type==='audio'){try{const raw=atob(m.data),a=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)a[i]=raw.charCodeAt(i);const hz=Number(/rate=(\d+)/.exec(m.mime)?.[1]||24000);const b=ctx.createBuffer(1,Math.floor(a.length/2),hz),d=b.getChannelData(0),v=new DataView(a.buffer);for(let i=0;i<d.length;i++)d[i]=v.getInt16(i*2,true)/32768;const src=ctx.createBufferSource();src.buffer=b;src.playbackRate.value=Number(ui.querySelector('#rate').value);src.connect(ctx.destination);next=Math.max(next,ctx.currentTime+0.06);src.start(next);next+=b.duration/src.playbackRate.value;sources.add(src);src.onended=()=>sources.delete(src);}catch(e){stop();status('音频播放失败：'+e.message);}}if(m.type==='done'){request=false;pump();}if(m.type==='error'){stop();status(m.error);}});p.postMessage({type:'setup',model:ui.querySelector('#model').value.trim(),voice:ui.querySelector('#voice').value});}
function pump(){if(!ready||request||!queue.length||!port)return;const text=queue.shift();request=true;port.postMessage({type:'read',text});status('Gemini 朗读：'+text);}
function cloudSpeak(text){if(!port)connect();queue.push(text);if(queue.length>3)queue.shift();pump();}

function restore(){if(snapshot){snapshot.v.muted=snapshot.muted;try{snapshot.v.volume=snapshot.volume;}catch{}snapshot=null;}}
function audio(){restore();const v=video();if(!v)return;activeVideo=v;snapshot={v,muted:v.muted,volume:v.volume};const level=Number(ui.querySelector('#volume').value);if(level===0)v.muted=true;else{v.muted=false;try{v.volume=snapshot.volume*level;if(Math.abs(v.volume-snapshot.volume*level)>0.05)status("浏览器限制网页音量调节，请手动调整");}catch{}}}
function stop(resume=true){running=false;picking=false;releaseHold(resume!==false);resetTimeline();cancel();restore();last='';pending='';status('已停止');if(ui)ui.querySelector('#start').textContent=I.t('开始',interfaceLanguage);}
function speak(text){if(cloud()){cloudSpeak(text);return;}const lang=ui.querySelector('#lang').value;const u=new SpeechSynthesisUtterance(text);u.lang=lang;u.rate=Number(ui.querySelector('#rate').value);const voices=synth.getVoices();const voice=voices.find(v=>v.lang.toLowerCase()===lang.toLowerCase())||voices.find(v=>v.lang.startsWith(lang.split('-')[0]));if(voice)u.voice=voice;const g=++generation;speaking=true;const watchdog=setTimeout(()=>{if(g===generation&&speaking){speaking=false;synth.cancel();status("系统语音超时，请重新点击开始");}},Math.max(15000,text.length*550));u.onend=()=>{clearTimeout(watchdog);if(g===generation)speaking=false;};u.onerror=e=>{clearTimeout(watchdog);if(g===generation){speaking=false;status('语音错误：'+e.error);}};synth.speak(u);status('朗读：'+text);}
// Timed subtitle pretranslation. No network interception or media downloading.
let imported=[], cache=new Map(), batchBusy=false, retryAt=0, timelineEpoch=0, trackModes=new Map(), shown='', sourceVideo=null, scanAt=0, timeline=[], preError='';
const gptMode=()=>ui.querySelector('#inputmode').value==='gpt';
function cleanCue(t){return norm(String(t||'').replace(/<[^>]*>/g,''));}
function parseSubtitle(s){const time=x=>{const a=x.replace(',','.').split(':').map(Number);return a.reduce((n,v)=>n*60+v,0);};return s.replace(/^\uFEFF/,'').replace(/\r/g,'').split(/\n\s*\n/).flatMap(block=>{const lines=block.split('\n');const i=lines.findIndex(x=>x.includes('-->'));if(i<0)return [];const m=lines[i].match(/([\d:. ,]+)\s*-->\s*([\d:.,]+)/);if(!m)return [];const start=time(m[1].trim()),end=time(m[2]);const text=cleanCue(lines.slice(i+1).join(' '));return Number.isFinite(start)&&end>start&&text?[{start,end,text}]:[];}).sort((a,b)=>a.start-b.start);}
function collect(v){if(imported.length)return imported;const tracks=Array.from(v.textTracks||[]).filter(t=>['subtitles','captions'].includes(t.kind));const t=tracks.find(t=>/^en(?:-|$)/i.test(t.language))||tracks.find(t=>t.mode==='showing')||tracks[0];if(!t)return [];if(t.mode==='disabled'){if(!trackModes.has(t))trackModes.set(t,t.mode);t.mode='hidden';}return Array.from(t.cues||[]).map(c=>({start:c.startTime,end:c.endTime,text:cleanCue(c.text)})).filter(c=>c.text&&c.text.length<=1500).sort((a,b)=>a.start-b.start);}
const cueKey=c=>JSON.stringify([c.start,c.end,c.text]);
function resetTimeline(clear=false){timelineEpoch++;batchBusy=false;retryAt=0;preError='';shown='';scanAt=0;timeline=[];if(clear)cache.clear();for(const [t,m] of trackModes){try{t.mode=m}catch{}}trackModes.clear();if(captionBox)captionBox.hidden=true;}
let captionBox=null;
function displayCaption(text,v){if(!captionBox){captionBox=document.createElement('div');captionBox.style.cssText='position:fixed;z-index:2147483646;pointer-events:none;text-align:center;color:white;background:#000c;border-radius:5px;padding:5px 10px;font:600 20px/1.4 system-ui;white-space:pre-wrap;';(document.fullscreenElement||document.documentElement).append(captionBox);}const r=v.getBoundingClientRect();captionBox.style.left=(r.left+r.width*.1)+'px';captionBox.style.width=(r.width*.8)+'px';captionBox.style.top=Math.max(r.top,r.bottom-105)+'px';captionBox.hidden=!text||!ui.querySelector('#showcaption').checked;captionBox.textContent=text;}
function timelineTick(v){if(sourceVideo!==v){sourceVideo=v;resetTimeline(true);}const now=Date.now(),pos=v.currentTime;if(now-scanAt>1000||!timeline.length){timeline=collect(v);scanAt=now;}
 if(!timeline.length){status('未取得原始字幕轨：请开启英文字幕，或导入 VTT/SRT 文件');return;}
 const lookahead=ui.querySelector('#lookahead').value;const fullCache=lookahead==='all';const upcoming=fullCache?timeline:timeline.filter(c=>c.end>pos&&c.start<pos+Number(lookahead));const prioritized=fullCache?[...upcoming.filter(c=>c.end>pos),...upcoming.filter(c=>c.end<=pos)]:upcoming;const missing=prioritized.filter(c=>!cache.has(cueKey(c))).slice(0,24);
 if(!batchBusy&&missing.length&&now>=retryAt){batchBusy=true;const epoch=timelineEpoch;sendMessage({type:'translate-cues',lang:ui.querySelector('#lang').value,model:ui.querySelector('#gptmodel').value.trim(),cues:missing.map((c,id)=>({id,text:c.text}))}).then(r=>{if(epoch!==timelineEpoch)return;if(r?.error)throw Error(r.error);for(const x of r.items)cache.set(cueKey(missing[x.id]),x.text);preError='';}).catch(e=>{if(epoch!==timelineEpoch)return;preError=e.message;retryAt=Date.now()+15000;}).finally(()=>{if(epoch===timelineEpoch)batchBusy=false;});}
 const current=timeline.find(c=>c.start<=pos&&c.end>pos);const text=current?cache.get(cueKey(current)):'';
 // Pause before starting the next cue, while the previous audio is still playing.
 if(current&&shown&&shown!==cueKey(current)&&holdAtBoundary(v))return;
 displayCaption(text||'',v);
 const progress=(fullCache?'全片字幕 ':'')+upcoming.filter(c=>cache.has(cueKey(c))).length+'/'+upcoming.length;
 if(preError){status('GPT 翻译失败：'+preError);return;}
 if(v.paused){status('视频暂停 · 预翻译 '+progress);return;}
 if(!current){status('预翻译 '+progress+' · 等待字幕时间点');return;}
 if(!text){status('预翻译 '+progress+' · 当前字幕尚未就绪');return;}
 const key=cueKey(current);if(shown!==key){shown=key;if(!cloud()&&speaking)cancel();speak(text);}status('预翻译 '+progress+' · '+text);
}

function tick(){if(!ui){if(video()){mount();console.info('[CastNote] video detected',location.origin);}return;}if(host&&!host.isConnected)document.documentElement.append(host);if(!running||picking)return;const v=video();if(!v){status('等待视频');return;}if(v!==activeVideo){releaseHold(false);cancel();audio();last='';pending='';}if(serviceHold(v)||releasing)return;if(gptMode()){if(v.paused||v.ended){if(!wasPaused){cancel();wasPaused=true;shown='';}}else if(wasPaused){wasPaused=false;shown='';}timelineTick(v);return;}if(v.paused||v.ended){if(!wasPaused){cancel();wasPaused=true;}status('视频暂停');return;}if(wasPaused){wasPaused=false;last='';pending='';if(cloud())connect();}const text=getText();if(text!==pending){pending=text;changedAt=Date.now();}if(!text){status(manualMode()&&!anchor?'请点击重新选字幕，选择翻译文字':'等待翻译字幕');return;}if(text===last)return;if(last&&Date.now()-changedAt>=100&&holdAtBoundary(v))return;if(Date.now()-changedAt<180)return;if(!cloud()&&speaking){if(Date.now()-changedAt<850)return;cancel();}last=text;speak(text);}
function pick(e){if(!picking||gptMode()||!manualMode()||e.composedPath().includes(host))return;e.preventDefault();e.stopImmediatePropagation();const path=e.composedPath().filter(x=>x instanceof Element);const el=path.find(x=>x.matches(targetSelector)&&textOf(x))||path.find(x=>textOf(x));if(!el){status('未选中有效字幕，请点击翻译文字');return;}const pos=rectAnchor(el);if(!pos){status('未找到视频');return;}const classes=[...el.classList].filter(c=>!/^\d/.test(c));anchor={...pos,selector:classes.length?el.localName+classes.map(c=>'.'+CSS.escape(c)).join(''):el.localName};selected=null;picking=false;last='';pending='';status('已锁定字幕区域，自动追踪：'+textOf(el));}
const preferenceKey='readerPreferences';
const preferenceIds=['inputmode','gptmodel','lookahead','showcaption','engine','model','voice','lang','rate','volume','waitspeech','detectmode'];
let preferencesReady=false;
const manualMode=()=>ui?.querySelector('#detectmode')?.value==='manual';
function syncDetection(){
 const external=!gptMode();
 ui.querySelector('#detectsettings').hidden=!external;
 ui.querySelector('#detectauto').checked=!manualMode();
 ui.querySelector('#detectmanual').checked=manualMode();
 ui.querySelector('#pick').hidden=!external||!manualMode();
 if(!external)picking=false;
}
function beginPick(){
 if(!preferencesReady||gptMode()||!manualMode())return;
 picking=true;status('请点击视频中的翻译字幕文字（Esc 取消）');
}
function setDetection(mode){
 if(gptMode()||!preferencesReady)return;
 const field=ui.querySelector('#detectmode');
 if(field.value===mode)return;
 releaseHold();cancel();selected=null;anchor=null;picking=false;last='';pending='';
 field.value=mode;syncDetection();field.dispatchEvent(new Event('change',{bubbles:true}));
 if(mode==='manual')beginPick();else status('自动识别模式');
}

function bindModelPresets(){
 for(const id of ['gptmodel','model']){
  const field=ui.querySelector('#'+id), preset=ui.querySelector('#'+id+'preset');
  const sync=()=>{const value=field.value.trim();preset.value=Array.from(preset.options).some(o=>o.value===value)?value:'';};
  field.addEventListener('input',sync);field.addEventListener('change',sync);
  preset.addEventListener('change',()=>{if(!preset.value){field.focus();field.select();return;}field.value=preset.value;field.dispatchEvent(new Event('change',{bubbles:true}));});
  sync();
 }
}
async function preferenceRequest(message){
 const result=await sendMessage(message);
 if(!result||result.error)throw Error(result?.error||"后台未响应，请重新加载扩展并刷新网页");
 return result.values;
}
// The saved position is relative to the available viewport travel, so it
// remains reachable when the window is resized, or the panel is expanded.
let panelPosition={x:1,y:0};
let fitFloatingPanel=()=>{};
function installFloatingPanel(){
 const details=ui.querySelector('details'), handle=details.querySelector('summary');
 const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
 const viewport=()=>{const vv=window.visualViewport;return {x:vv?.offsetLeft||0,y:vv?.offsetTop||0,w:vv?.width||window.innerWidth,h:vv?.height||window.innerHeight};};
 function bounds(){const v=viewport(),r=host.getBoundingClientRect();const pad=Math.min(8,v.w/4,v.h/4);return {left:v.x+pad,top:v.y+pad,dx:Math.max(0,v.w-2*pad-r.width),dy:Math.max(0,v.h-2*pad-r.height)};}
 function place(){const b=bounds();host.style.left=(b.left+b.dx*panelPosition.x)+'px';host.style.top=(b.top+b.dy*panelPosition.y)+'px';}
 fitFloatingPanel=()=>{const v=viewport();host.style.setProperty('--cn-height',Math.max(0,Math.min(460,v.h-16))+'px');host.style.maxWidth=Math.max(0,v.w-16)+'px';host.style.right='auto';place();};
 let drag=null,suppressClick=false;
 handle.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;suppressClick=false;const r=host.getBoundingClientRect();drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:r.left,top:r.top,moved:false};handle.setPointerCapture(e.pointerId);});
 handle.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.hypot(dx,dy)<5)return;drag.moved=true;suppressClick=true;const b=bounds();panelPosition={x:b.dx?clamp((drag.left+dx-b.left)/b.dx,0,1):panelPosition.x,y:b.dy?clamp((drag.top+dy-b.top)/b.dy,0,1):panelPosition.y};place();e.preventDefault();});
 function finish(e){if(!drag||drag.id!==e.pointerId)return;const moved=drag.moved;drag=null;if(moved){suppressClick=true;handle.dispatchEvent(new Event('cn-position-change'));}}
 handle.addEventListener('pointerup',finish);handle.addEventListener('pointercancel',finish);handle.addEventListener('lostpointercapture',finish);
 handle.addEventListener('click',e=>{if(suppressClick&&e.detail!==0){e.preventDefault();e.stopImmediatePropagation();suppressClick=false;}},true);
 details.addEventListener('toggle',fitFloatingPanel);
 window.addEventListener('resize',fitFloatingPanel);window.visualViewport?.addEventListener('resize',fitFloatingPanel);window.visualViewport?.addEventListener('scroll',fitFloatingPanel);
 document.addEventListener('fullscreenchange',()=>requestAnimationFrame(fitFloatingPanel));
 if(typeof ResizeObserver==='function')new ResizeObserver(()=>{if(!drag)fitFloatingPanel();}).observe(host);
 fitFloatingPanel();
}
async function initPreferences(){
 const controls=preferenceIds.map(id=>ui.querySelector('#'+id));
 const details=ui.querySelector('details');
 controls.forEach(el=>el.disabled=true);ui.querySelector('#start').disabled=true;ui.querySelector('#detectsettings').disabled=true;for(const id of ['gptmodel','model'])ui.querySelector('#'+id+'preset').disabled=true;
 try{
  const stored=await preferenceRequest({type:"get-reader-preferences"})||{};
  for(const el of controls){const value=stored[el.id];if(el.type==='checkbox'){if(typeof value==='boolean')el.checked=value;}else if(typeof value==='string'&&(el.tagName!=='SELECT'||Array.from(el.options).some(o=>o.value===value)))el.value=value;}
  if(stored.panelPosition&&Number.isFinite(stored.panelPosition.x)&&Number.isFinite(stored.panelPosition.y))panelPosition={x:Math.max(0,Math.min(1,stored.panelPosition.x)),y:Math.max(0,Math.min(1,stored.panelPosition.y))};
  if(typeof stored.expanded==='boolean')details.open=stored.expanded;
  fitFloatingPanel();
  ui.querySelector('#gptsettings').hidden=!gptMode();ui.querySelector('#cloudsettings').hidden=!cloud();syncDetection();
  status('已检测到视频 · '+(window===window.top?'主页面':'嵌入播放器')+' · 设置已恢复，点击开始');
 }catch(e){status('读取设置失败：'+e.message);}
 finally{preferencesReady=true;controls.forEach(el=>el.disabled=false);ui.querySelector('#start').disabled=false;ui.querySelector('#detectsettings').disabled=false;syncDetection();bindModelPresets();for(const id of ['gptmodel','model'])ui.querySelector('#'+id+'preset').disabled=false;}
 const save=()=>{if(!preferencesReady)return;const values={expanded:details.open,panelPosition:{...panelPosition}};for(const el of controls)values[el.id]=el.type==='checkbox'?el.checked:el.value;preferenceRequest({type:"set-reader-preferences",values}).catch(e=>status('保存设置失败：'+e.message));};
 for(const el of controls){el.addEventListener('change',save);if(el.tagName==='INPUT'&&el.type==='text')el.addEventListener('input',save);}
 details.addEventListener('toggle',save);
 details.querySelector('summary').addEventListener('cn-position-change',save);
}
function mount(){if(host)return;host=document.createElement('div');host.style.cssText='position:fixed;right:8px;top:8px;z-index:2147483647;display:block;width:max-content;margin:0;padding:0;border:0';ui=host.attachShadow({mode:'closed'});ui.innerHTML=`<style>
:host{font:13px system-ui;color:#fff;box-sizing:border-box;max-width:calc(100% - 16px)}
*,*::before,*::after{box-sizing:border-box}
:host > details{background:#20242af5;border:1px solid #777;border-radius:9px;padding:8px;width:min(258px,calc(100vw - 16px));max-width:100%;box-shadow:0 2px 8px #0004;max-height:var(--cn-height,calc(100vh - 24px));overflow:hidden}
:host > details[open]{display:flex;flex-direction:column}:host > details::details-content{display:flex;flex-direction:column;min-height:0;flex:1 1 auto}:host > details:not([open])::details-content{display:none}
summary{cursor:pointer;flex:none;padding:4px 2px;touch-action:manipulation}
:host > details > summary{display:flex;align-items:center;justify-content:space-between;gap:6px;list-style:none;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;min-height:30px}
:host > details > summary:active{cursor:grabbing}
:host > details > summary::-webkit-details-marker{display:none}
#bubble-icon{display:none;width:19px;height:19px;flex:none}
#panel-title{font-weight:600;flex:1;white-space:nowrap}
#panel-minimize{font-size:19px;line-height:1}
:host > details:not([open]){width:36px;height:36px;max-height:none;padding:0;border-radius:50%;background:#263748ed;border:1px solid #91b9ef;box-shadow:0 2px 7px #0005}
:host > details:not([open]) > summary{height:100%;width:100%;padding:0;min-height:0;justify-content:center;border-radius:50%}
:host > details:not([open]) #bubble-icon{display:block}
:host > details:not([open]) #panel-title,:host > details:not([open]) #panel-minimize{display:none}
:host > details:not([open]) > summary:hover{background:#405d82}
:host > details > summary:focus-visible{outline:2px solid #91b9ef;outline-offset:-3px}
#actions{flex:none;display:flex;flex-wrap:wrap;gap:4px;padding-bottom:5px;align-items:center}#uilang{margin-left:auto;max-width:120px}#panel-title{min-width:0;overflow-wrap:anywhere;line-height:1.2}
#settings-scroll{max-height:calc(var(--cn-height, 80vh) - 110px);flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;scrollbar-width:auto;scrollbar-color:#aab2bf #343a43;padding:2px 8px 4px 0;scrollbar-gutter:stable}
#detectsettings{border:0;padding:3px 0 5px;margin:3px 0 5px;min-width:0}#detectsettings legend{padding:0;font-size:13px}#detectsettings .detect-options{display:flex;flex-wrap:wrap;gap:5px 14px;align-items:center}#detectsettings label{display:inline-flex;align-items:center;gap:5px;cursor:pointer;min-height:28px}#detectsettings input[type=radio]{margin:0;accent-color:#70a9f5;flex:none}#pick{margin-top:3px} @media(pointer:coarse){#detectsettings label{min-height:44px}#detectsettings input[type=radio]{width:18px;height:18px}}
#settings-scroll::-webkit-scrollbar{width:9px}#settings-scroll::-webkit-scrollbar-track{background:#343a43;border-radius:6px}#settings-scroll::-webkit-scrollbar-thumb{background:#aab2bf;border-radius:6px;border:1px solid #343a43}
.keys{border:1px solid #777;border-radius:5px;padding:4px;margin-bottom:6px}.keys input{display:block}button,select,input{font:inherit;max-width:100%;margin:3px 0;padding:5px}button{cursor:pointer}label{display:block;overflow-wrap:anywhere}small{display:block;line-height:1.4;overflow-wrap:anywhere}#status{flex:none;font-size:12px;max-height:48px;overflow:auto;overflow-wrap:anywhere;border-top:1px solid #555;padding-top:5px;margin-top:4px} [hidden]{display:none!important}
@media(pointer:coarse){button,select,input:not([type=checkbox]){font-size:16px;min-height:38px}summary{min-height:34px}#actions button{min-height:40px}#settings-scroll{padding-right:6px}}
@media(max-height:220px){:host > details[open]{overflow-y:auto;display:block;overscroll-behavior:contain}#settings-scroll{overflow:visible}#status{max-height:none}}
</style><details><summary title="单击展开或收起，按住拖动" aria-label="字幕朗读：单击展开或收起，按住拖动"><svg id="bubble-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M6 10h5m3 0h4M6 14h3m3 0h6"/></svg><span id="panel-title">字幕朗读 · Edge 4.7.4</span><span id="panel-minimize" aria-hidden="true">−</span></summary><div id="actions"><button id="start">开始</button><select id="uilang" title="界面语言" aria-label="界面语言"><option value="zh-CN">中文</option><option value="ja-JP">日本語</option><option value="en-US">English</option></select></div><div id="settings-scroll" tabindex="0" aria-label="滚动设置"><details class="keys"><summary>API Key 设置</summary><button id="keysettings" type="button">打开 API Key 设置</button><small id="openstatus"></small><small id="gemstatus"></small></details><label>字幕来源 <select id="inputmode"><option value="external">已有翻译字幕</option><option value="gpt">GPT 预翻译原始字幕</option></select></label><fieldset id="detectsettings"><legend>字幕识别方式</legend><select id="detectmode" hidden aria-hidden="true" tabindex="-1"><option value="auto" selected>自动识别</option><option value="manual">手动选字幕</option></select><div class="detect-options"><label><input type="radio" name="detectchoice" id="detectauto" checked>自动识别</label><label><input type="radio" name="detectchoice" id="detectmanual">手动选字幕</label></div><button id="pick" type="button" hidden>重新选字幕</button></fieldset><div id="gptsettings" hidden><label>GPT 模型 <select id="gptmodelpreset" aria-label="选择模型" style="width:245px"><option value="gpt-6-luna">gpt-6-luna</option><option value="gpt-6.1-terra">gpt-6.1-terra</option><option value="gpt-6.2-sol">gpt-6.2-sol</option><option value="gpt-6.3-astra">gpt-6.3-astra</option><option value="gpt-4.1-mini">gpt-4.1-mini</option><option value="gpt-4.1">gpt-4.1</option><option value="">自定义（手动输入）</option></select><input id="gptmodel" value="gpt-6.1-terra" aria-label="手动输入模型名称" style="width:235px" spellcheck="false"></label><label>预读时间 <select id="lookahead"><option value="15">15秒</option><option value="30">30秒</option><option value="60" selected>60秒</option><option value="120">120秒</option><option value="180">3分钟</option><option value="all">视频全部字幕缓存</option></select></label><label>导入原字幕 VTT/SRT <input type="file" id="cuefile" accept=".vtt,.srt" style="width:245px"></label><label><input type="checkbox" id="showcaption" checked>显示 GPT 翻译字幕</label><small>先在扩展 API Key 设置中保存 OpenAI Key；可暂停视频等待预翻译。全片模式分批翻译已取得的全部字幕，可能产生更多 API 费用；缓存仅在当前网页有效，不缓存语音。</small></div><label>语音引擎 <select id="engine"><option value="local">系统语音（免费）</option><option value="gemini">Google Gemini Live</option></select></label><div id="cloudsettings" hidden><label>模型 <select id="modelpreset" aria-label="选择模型" style="width:245px"><option value="gemini-live-1">gemini-live-1</option><option value="gemini-4-live">gemini-4-live</option><option value="">自定义（手动输入）</option></select><input id="model" value="gemini-live-1" aria-label="手动输入模型名称" style="width:235px" spellcheck="false"></label><label>音色 <select id="voice"><option>Kore</option><option>Puck</option><option>Aoede</option><option>Charon</option><option>Fenrir</option><option>Zephyr</option><option>Leda</option><option>Orus</option><option>Achernar</option><option>Autonoe</option><option>Callirrhoe</option><option>Enceladus</option><option>Iapetus</option><option>Umbriel</option><option>Algieba</option><option>Despina</option><option>Erinome</option><option>Gacrux</option><option>Laomedeia</option><option>Schedar</option><option>Alnilam</option><option>Achird</option><option>Zubenelgenubi</option><option>Vindemiatrix</option><option>Sadachbia</option><option>Sadaltager</option><option>Sulafat</option><option>Pulcherrima</option><option>Rasalgethi</option><option>Algenib</option></select></label><small>在扩展 API Key 设置中保存 API Key；字幕发送至 Google，可能收费。</small></div><label>字幕及朗读语言 <select id="lang"><option value="ja-JP">日本語</option><option value="zh-CN" selected>中文</option><option value="en-US">English</option></select></label><label>速度 <select id="rate"><option>0.75</option><option selected>1</option><option>1.25</option><option>1.5</option><option>2</option></select></label><label style="margin:6px 0"><input type="checkbox" id="waitspeech">等待当前字幕朗读完成再播放</label><small>开启后，下一句到来而上一句尚未读完时自动暂停视频；音频播放结束后自动继续。</small><label>原声音量 <select id="volume"><option value="0">静音</option><option value="0.2">20%</option><option value="0.5">50%</option><option value="1">原音量</option></select></label></div><div id="status">已检测到视频 · 正在初始化</div></details>`;document.documentElement.append(host);const refreshKeys=async()=>{keyState=await sendMessage({type:'key-status'});renderKeys();};refreshKeys();ui.querySelector('#keysettings').onclick=async()=>{const r=await sendMessage({type:'open-options'});if(r?.error)status(r.error);};window.addEventListener('focus',refreshKeys);ui.querySelector('.keys').addEventListener('toggle',refreshKeys);installFloatingPanel();applyInterfaceLanguage(interfaceLanguage);initInterfaceLanguage();const scroller=ui.querySelector('#settings-scroll');scroller.addEventListener('wheel',e=>e.stopPropagation(),{passive:true});ui.querySelector('#inputmode').onchange=()=>{stop();ui.querySelector('#gptsettings').hidden=!gptMode();syncDetection();};ui.querySelector('#gptmodel').onchange=()=>{stop();resetTimeline(true);};ui.querySelector('#cuefile').onchange=async e=>{const f=e.target.files[0];if(!f)return;stop();imported=parseSubtitle(await f.text());resetTimeline(true);status('已导入 '+imported.length+' 条字幕，点击开始');};ui.querySelector('#start').onclick=()=>{if(running){stop();return;}if(!cloud()&&!synth){status('浏览器不支持语音');return;}running=true;shown='';last='';pending='';wasPaused=false;if(cloud()){try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();ctx.resume().catch(e=>{stop();status('音频解锁失败：'+e.message);});connect();}catch(e){stop();status(e.message);return;}}audio();ui.querySelector('#start').textContent=I.t('停止',interfaceLanguage);status('等待字幕');if(!gptMode()&&manualMode()&&!anchor)beginPick();if(!cloud()){speak(I.t('朗读已开启',ui.querySelector('#lang').value));}};ui.querySelector('#pick').onclick=beginPick;ui.querySelector('#detectauto').onchange=()=>{if(ui.querySelector('#detectauto').checked)setDetection('auto');};ui.querySelector('#detectmanual').onchange=()=>{if(ui.querySelector('#detectmanual').checked)setDetection('manual');};ui.querySelector('#volume').onchange=()=>{if(running)audio();};ui.querySelector('#waitspeech').onchange=()=>{if(!waitForSpeech())releaseHold();};ui.querySelector('#lang').onchange=()=>{stop();resetTimeline(true);last='';};ui.querySelector('#engine').onchange=()=>{stop();ui.querySelector('#cloudsettings').hidden=!cloud();};for(const id of ['model','voice'])ui.querySelector('#'+id).onchange=()=>{stop();};initPreferences();}
document.addEventListener('click',pick,true);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&picking){picking=false;status(anchor?'已取消重新选择，继续追踪原字幕':'已取消选择，请点击重新选字幕');}},true);document.addEventListener('fullscreenchange',()=>{if(host)(document.fullscreenElement||document.documentElement).append(host);if(captionBox)(document.fullscreenElement||document.documentElement).append(captionBox);});document.addEventListener('seeking',e=>{if(running&&e.target===activeVideo){releaseHold();cancel();last='';pending='';shown='';}},true);window.addEventListener('pagehide',()=>stop(false));const safeTick=()=>{try{tick();}catch(e){console.error('[CastNote]',e);status('运行错误：'+e.message);}};setInterval(safeTick,150);document.addEventListener('loadedmetadata',()=>{videoScan=0;safeTick();},true);document.addEventListener('play',()=>{videoScan=0;safeTick();},true);console.info('[CastNote] 4.7.4 initialized',location.origin,window===window.top?'top':'frame');safeTick();
})();
