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
if (globalThis.__castnote476) return;
globalThis.__castnote476 = true;
// Hybrid cache: PCM retains Base64; IMA ADPCM is an ArrayBuffer at rest.
const CNHybrid=(()=>{
 const binary=v=>Object.prototype.toString.call(v)==='[object ArrayBuffer]';
 function length(v){if(binary(v))return v.byteLength;if(typeof v!=='string'||v.length>2000000||v.length%4)return -1;return v.length/4*3-(v.endsWith('==')?2:v.endsWith('=')?1:0);}
 function raw(s){if(typeof s!=='string'||s.length>2000000||s.length%4||!/^[A-Za-z0-9+/]*={0,2}$/.test(s))throw Error('Invalid Base64 audio');const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a.buffer;}
 function base64(b){const a=new Uint8Array(b);let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s);}
 function shape(v){if(!v||Array.isArray(v)||!['pcm16','ima-adpcm'].includes(v.codec)||!Number.isInteger(v.samples)||v.samples<1||v.samples>1500000||!Number.isInteger(v.rate)||v.rate<8000||v.rate>96000)return false;const n=length(v.data);if(v.codec==='pcm16')return typeof v.data==='string'&&n===v.samples*2;if(n<0||n!==Math.ceil((v.samples-1)/2))return false;return Number.isInteger(v.predictor)&&v.predictor>=-32768&&v.predictor<=32767&&Number.isInteger(v.index)&&v.index>=0&&v.index<=88;}
 function toBinary(v){if(v?.codec==='ima-adpcm'&&typeof v.data==='string'&&shape(v)){try{return {...v,data:raw(v.data)};}catch{}}return v;}
 function wire(v){return v?.codec==='ima-adpcm'&&binary(v.data)?{...v,data:base64(v.data)}:v;}
 function bytes(key,v){return binary(v?.data)?2*(key.length+JSON.stringify({...v,data:null}).length)+v.data.byteLength+256:2*(key.length+JSON.stringify(v).length)+256;}
 return {binary,length,raw,base64,shape,toBinary,wire,bytes};
})();

async function sendMessage(m){try{return await chrome.runtime.sendMessage(m);}catch(e){return {error:'Edge 扩展通信失败，请刷新网页：'+e.message};}}
function makePort(){const port=chrome.runtime.connect({name:'castnote-live'});const keep=setInterval(()=>{try{port.postMessage({type:'ping'});}catch{clearInterval(keep);}},20000);port.onDisconnect.addListener(()=>clearInterval(keep));return {postMessage:m=>port.postMessage(m),onMessage:port.onMessage,onDisconnect:port.onDisconnect,disconnect(){clearInterval(keep);port.disconnect();}};}

let host, ui, selected, picking=false, running=false, last='', pending='', changedAt=0, activeVideo, snapshot, wasPaused=false, speaking=false, generation=0;
const synth=window.speechSynthesis;
const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
let videoCache=null, videoScan=0;
const video=()=>{const now=Date.now();if(videoCache?.isConnected && now-videoScan<800)return videoCache;if(now-videoScan<800)return null;videoScan=now;videoCache=roots().flatMap(r=>Array.from(r.querySelectorAll('video'))).filter(v=>v.getBoundingClientRect().width>50&&v.getBoundingClientRect().height>20).sort((a,b)=>Number(a.paused)-Number(b.paused)||b.clientWidth*b.clientHeight-a.clientWidth*a.clientHeight)[0]||null;return videoCache;};
const visible=e=>{if(!e?.isConnected)return false;const r=e.getBoundingClientRect();if(r.width<=0||r.height<=0)return false;for(let n=e;n;n=n.parentElement||n.getRootNode()?.host){const s=getComputedStyle(n);if(n.hidden||s.visibility==='hidden'||s.visibility==='collapse'||s.display==='none'||Number(s.opacity)===0)return false;}return true;};
// Discover open shadow roots periodically rather than walking the entire page every tick.
let subtitleRoots=[],subtitleRootsAt=0;
function roots(root=document){const now=Date.now();if(root===document&&subtitleRoots.length&&now-subtitleRootsAt<700)return subtitleRoots.filter(r=>r===document||r.host?.isConnected);const out=[root];for(const e of root.querySelectorAll('*'))if(e.shadowRoot)out.push(...roots(e.shadowRoot));if(root===document){subtitleRoots=out;subtitleRootsAt=now;}return out;}
// Prefer explicitly translated subtitles, then a matching native subtitle track,
// then known player caption elements. Never scan arbitrary page text in auto mode.
let anchor=null;
const targetSelector='.target-cue, .immersive-translate-target-cue, [class*="immersive-translate"][class*="target-cue"], [class*="immersive-translate"][class*="subtitle"][class*="target"], [class*="immersive-translate"][class*="caption"][class*="target"], [class*="immersive-translate"][class*="subtitle"][class*="translation"], [class*="immersive-translate"][class*="caption"][class*="translation"], [data-cue-type="target"], [data-subtitle-type="translation"]';
const playerCaptionSelector='.caption-visual-line, .atvwebplayersdk-captions-text, .atvwebplayersdk-captions-overlay, .ytp-caption-segment, .vjs-text-track-cue, .vjs-text-track-display, .jw-text-track-cue, .jw-captions-text, .plyr__caption, .shaka-text-container, .player-timedtext-text-container, .player-timedtext, .vp-captions-text, .caption-text, .subtitle-text, .subtitle-cue, .caption-cue, [data-testid="subtitle-text"], [data-testid="caption-text"], [data-testid="subtitle"], [data-testid="caption"], [class*="subtitle"][class*="text"], [class*="caption"][class*="text"], [class*="subtitle"][class*="line"], [class*="caption"][class*="line"]';
const sourceSelector='.source-cue, .original-cue, .immersive-translate-source-cue, .immersive-translate-original-cue, [class*="immersive-translate"][class*="subtitle"][class*="source"], [class*="immersive-translate"][class*="subtitle"][class*="original"], [class*="immersive-translate"][class*="caption"][class*="source"], [class*="immersive-translate"][class*="caption"][class*="original"], [data-cue-type="source"], [data-cue-type="original"], [data-subtitle-type="original"], [data-subtitle-type="source"]';
const overlaySelector='#immersive-translate-caption-window, .imt-caption-container, .imt-caption-window, .imt-captions-text, #ytp-caption-window-container, .atvwebplayersdk-captions-overlay, .captions-text, .player-timedtext, [class*="immersive-translate"][class*="subtitle"], [class*="immersive-translate"][class*="caption"], [class*="immersive-translate"][class*="video"], .vjs-text-track-display, .jw-captions, .ytp-caption-window-container, .shaka-text-container, .subtitle-container, .caption-container, .subtitle-overlay, .caption-overlay, [data-testid="subtitle-container"], [data-testid="caption-container"]';
const forbidden='[data-immersive-subtitle-error], button, [role="button"], input, select, textarea, [role="slider"], script, style, [contenteditable="true"]';
function subtitleParent(n){return n.parentElement||n.getRootNode()?.host||null;}
function subtitleClosest(e,selector){for(let n=e;n;n=subtitleParent(n))if(n.matches?.(selector))return n;return null;}
function usable(e,known=false){if(!visible(e)||cnCaptionError(e)||subtitleClosest(e,forbidden))return false;for(let n=e;n;n=subtitleParent(n)){if(n===host||n===captionBox)return false;if(!known&&n.getAttribute?.('aria-hidden')==='true')return false;}return true;}
function subtitleLang(){return (ui?outputLanguage():'zh-CN').split('-')[0].toLowerCase();}
function langMatch(value){return !!value&&String(value).toLowerCase().split(/[-_]/)[0]===subtitleLang();}
function rectAnchor(e,v=video()){const r=e.getBoundingClientRect(),b=v?.getBoundingClientRect();return b&&b.width&&b.height?{x:(r.left+r.width/2-b.left)/b.width,y:(r.top+r.height/2-b.top)/b.height}:null;}
function distance(e){const q=rectAnchor(e);return q&&anchor?Math.abs(q.y-anchor.y)*4+Math.abs(q.x-anchor.x):0;}
function nearVideo(e,v,known=false){const r=e.getBoundingClientRect(),b=v.getBoundingClientRect();const x=r.left+r.width/2,y=r.top+r.height/2;return x>=b.left-b.width*(known?.25:.12)&&x<=b.right+b.width*(known?.25:.12)&&y>=b.top-b.height*(known?.20:.08)&&y<=b.bottom+(known?Math.min(240,Math.max(90,b.height*.60)):Math.min(140,b.height*.35))&&r.width<=b.width*(known?1.7:1.45)&&r.height<=b.height*(known?1:.8);}
const autoLanguageHints=new WeakMap();
const explicitSelector=targetSelector+','+sourceSelector;
function cueRole(n){for(let x=n;x;x=subtitleParent(x)){if(x.matches?.(sourceSelector))return 'source';if(x.matches?.(targetSelector))return 'target';}return '';}
function taggedSubtitleLanguage(e){const role=cueRole(e);for(let n=e;n&&n!==document.body&&n!==document.documentElement;n=subtitleParent(n)){
 // Never apply the language of a common bilingual wrapper to its source and target children.
 if(n!==e&&((role&&cueRole(n)!==role)||(!role&&n.querySelector?.(explicitSelector))))break;
 if(n!==e&&!n.matches?.(explicitSelector+','+playerCaptionSelector+','+overlaySelector))continue;
 const value=n.getAttribute?.('lang')||n.getAttribute?.('data-language')||n.getAttribute?.('data-lang');if(value)return value;
 }return '';}
function cleanCaption(t){t=cnSpeechText(t);return t&&t.length<=1200?t:'';}
function scriptType(t){const kana=/[\p{Script=Hiragana}\p{Script=Katakana}]/u.test(t),han=/\p{Script=Han}/u.test(t),latin=/\p{Script=Latin}/u.test(t);return kana?'ja':han?'han':latin?'latin':'neutral';}
function technicalText(t){return t.length<=80&&/^[\p{Script=Latin}\d\s.,%+\-−:/()×=°$¥€#&<>]+$/u.test(t)&&!/[a-z]{2,}/.test(t.replace(/\b(?:pips?|lots?|bps?|ms|sec|kg|km|usd|jpy|eur|gbp|hz|khz)\b/g,''))&&(/[0-9]/.test(t)||!/[a-z]/.test(t));}
function languageText(t,relaxed=false){t=cleanCaption(t);if(!t||relaxed)return t;if(/^(play|pause|mute|unmute|settings|fullscreen|exit fullscreen|captions|subtitles|播放|暂停|静音|设置|全屏|再生|一時停止)$/i.test(t))return '';const type=scriptType(t),lang=subtitleLang();return (lang==='zh'&&type==='han'||lang==='ja'&&(type==='han'||type==='ja')||lang==='en'&&type==='latin')?t:'';}
function textOf(e,known=false,relaxed=false){return usable(e,known)?languageText(e.innerText??e.textContent,relaxed):'';}
function cueText(n,explicit=false){if(!usable(n,true))return '';const tag=taggedSubtitleLanguage(n);if(tag&&!langMatch(tag))return '';const raw=n.innerText??n.textContent??'';if(!cleanCaption(raw))return '';if(tag&&explicit)return cleanCaption(raw);
 // Preserve visual line breaks until after language selection. Untagged mixed bilingual wrappers are split by line.
 let lines=raw.split(/\n+/).map(cleanCaption).filter(Boolean);
 if(!explicit&&lines.length===1&&n.children.length>=2&&n.children.length<=12){const childLines=Array.from(n.children).filter(c=>usable(c,true)).map(c=>cleanCaption(c.innerText??c.textContent)).filter(Boolean);const types=new Set(childLines.map(scriptType));if(childLines.length>=2&&types.has('latin')&&(types.has('han')||types.has('ja'))&&cleanCaption(childLines.join(' ')).replace(/\s/g,'')===cleanCaption(raw).replace(/\s/g,''))lines=childLines;}
 const lang=subtitleLang();const parent=subtitleParent(n);const hint=autoLanguageHints.get(n)===lang||autoLanguageHints.get(parent)===lang;
 const strong=lines.map(t=>languageText(t));const hasStrong=strong.some(Boolean);
 if(hasStrong||tag){autoLanguageHints.set(n,lang);if(parent&&!parent.querySelector?.(explicitSelector))autoLanguageHints.set(parent,lang);}
 const selected=lines.filter((t,i)=>{const type=scriptType(t);if(strong[i])return true;
  if(lang==='en'&&(type==='ja'||type==='han')||lang==='zh'&&type==='ja')return false;
  if(tag||type==='neutral'&&/\d/.test(t))return true; // Explicit language metadata and language-neutral numeric cues.
  return (explicit||hasStrong||hint||lang==='en')&&(technicalText(t)||((explicit||hint)&&/^(?:ok(?:ay)?|yes|no|right|wow|oh|ah|hmm|bye|hello|thanks|thank you)[.!?…]*$/i.test(t))); 
 });return cleanCaption(selected.join(' '));}
function captionGroup(n){return subtitleClosest(n,overlaySelector)||null;}
function commonCueParent(a,b){let x=a;const seen=new Set();for(let k=0;x&&k<5;k++,x=subtitleParent(x))seen.add(x);x=b;for(let k=0;x&&k<5;k++,x=subtitleParent(x)){if(seen.has(x)&&x!==document.body&&x!==document.documentElement)return x;}return null;}
function chooseCaption(nodes,v,manual=false){if(!nodes.length)return '';
 // A parent wrapper and its nested cue should never be read twice.
 const leaves=nodes.filter(a=>!nodes.some(b=>a!==b&&a.n.contains(b.n)));if(!leaves.length)return '';
 const vr=v.getBoundingClientRect();for(const c of leaves){const q=rectAnchor(c.n,v);c.score=manual?distance(c.n):Math.abs(q.x-.5)+Math.abs(q.y-.85)*.55;}
 leaves.sort((a,b)=>a.score-b.score);const first=leaves[0],r=first.n.getBoundingClientRect(),role=cueRole(first.n),group=captionGroup(first.n);
 const lines=leaves.filter(c=>{if(c===first)return true;const otherRole=cueRole(c.n);if(role!==otherRole)return false;const b=c.n.getBoundingClientRect();const gap=Math.max(0,b.top-r.bottom,r.top-b.bottom);const center=Math.abs((b.left+b.width/2)-(r.left+r.width/2));const sameGroup=group&&captionGroup(c.n)===group;const common=commonCueParent(first.n,c.n);const sameParent=subtitleParent(first.n)===subtitleParent(c.n)&&subtitleParent(first.n)!==document.body;
  // Same caption group / common nested wrapper; explicit cues may be separately positioned by the translator.
  if(!(sameGroup||sameParent||common||(!manual&&role&&center<=vr.width*.16)))return false;
  const maxGap=Math.max(48,Math.min(180,vr.height*.24),Math.max(b.height,r.height)*2.5);
  if(gap>maxGap||center>vr.width*.48)return false;
  // Avoid including an overlapping duplicate overlay from a different renderer.
  if(!sameGroup&&!sameParent&&Math.min(b.bottom,r.bottom)-Math.max(b.top,r.top)>Math.min(b.height,r.height)*.75&&Math.min(b.right,r.right)-Math.max(b.left,r.left)>Math.min(b.width,r.width)*.75)return false;
  return true;});
 lines.sort((a,b)=>{const x=a.n.getBoundingClientRect(),y=b.n.getBoundingClientRect();return Math.abs(x.top-y.top)>5?x.top-y.top:x.left-y.left;});return cleanCaption([...new Set(lines.map(c=>c.t))].join(' '))||first.t;}
function nativeCaption(v,allowHidden=false){for(const track of Array.from(v.textTracks||[])){if(!['captions','subtitles'].includes(track.kind)||!(track.mode==='showing'||allowHidden&&track.mode==='hidden')||!langMatch(track.language))continue;const text=cleanCaption(Array.from(track.activeCues||[]).map(c=>{try{return c.getCueAsHTML().textContent;}catch{return String(c.text||'').replace(/<[^>]*>/g,'');}}).join(' '));if(text)return text;}return '';}

// Shared timed-subtitle acquisition. Source selection is policy; transport, parsing and lifetime are common.
// Source language is independent of the user's translation/speech destination.
let cnOriginalInfo=null;
const cnSourceNames={'en':'English','zh':'中文','ja':'日本語'};
function cnSourceTag(value){const t=String(value||'').trim().toLowerCase().split(/[-_]/)[0];return ({en:'en',eng:'en',zh:'zh',zho:'zh',chi:'zh',ja:'ja',jpn:'ja'})[t]||'';}
function cnSourceLabel(value){const s=String(value||'');if(/\b(?:english|eng)\b|英语|英文|英語/i.test(s))return 'en';if(/\b(?:japanese|jpn)\b|日本語|日语|日文/i.test(s))return 'ja';if(/\b(?:chinese|mandarin|cantonese|zho|chi)\b|中文|汉语|漢語|中国語|普通话|普通話/i.test(s))return 'zh';return '';}
function cnGuessSource(cues){let sample='';const count=Math.min(64,cues.length);for(let i=0;i<count;i++)sample+=' '+String(cues[Math.floor(i*cues.length/count)]?.text||'').slice(0,300);const kana=(sample.match(/[\p{Script=Hiragana}\p{Script=Katakana}]/gu)||[]).length,han=(sample.match(/\p{Script=Han}/gu)||[]).length,latin=(sample.match(/\p{Script=Latin}/gu)||[]).length;if(kana>=2)return 'ja';if(kana===1&&han>=2)return 'ja';if(han>=4&&/[这這们們没沒吗嗎呢吧吗让讓给給从從对對]/u.test(sample))return 'zh';if(han>=4&&/[的了是在有我你他她它不和也就都]/u.test(sample)&&!kana)return 'zh';if(!han&&!kana&&latin>=8&&/\b(?:the|a|an|is|are|was|were|this|that|it|we|you|of|to|in|and|for|with|have|can|will|not|i|he|she|they|do|as|on|but|if|at)\b/i.test(sample))return 'en';return '';}

const cnLocale={en:'en-US',zh:'zh-CN',ja:'ja-JP'};
let cnDirectLanguageInfo=null,cnDirectLanguageAt=0;
const cnSourceChoice=()=>ui?.querySelector('#sourcelang')?.value||'auto';
const cnDirectChoice=()=>ui?.querySelector('#directlang')?.value||'auto';
function cnTrackLanguage(t,el){const tag=t?.language||el?.srclang||'';return cnSourceTag(tag)||(!tag?cnSourceLabel(t?.label||el?.label):'')||(!tag?cnGuessSource(Array.from({length:Math.min(64,t?.cues?.length||0)},(_,i)=>({text:cleanCue(t.cues[Math.floor(i*t.cues.length/Math.min(64,t.cues.length))]?.text)}))):'');}
function cnDirectResolved(v=video()){const s=cnDirectLanguageInfo;return s&&v&&s.v===v&&s.scope===videoScope(v)&&s.src===(v.currentSrc||'')?s.lang:'';}
function cnDirectSelected(v=video()){const choice=cnDirectChoice();return choice==='auto'?cnDirectResolved(v):cnSourceTag(choice);}
function cnSetDirectLanguage(v,lang,method,origin='track'){if(!v||!lang||!cnLocale[lang]||cnDirectChoice()!=='auto')return;const old=cnDirectResolved(v);
 if(old&&old!==lang){
  fullStop();fullCheckSerial++;releaseHold();cancel();resetTimeline();cnLoadedDOMCache=null;
  last='';pending='';cnClearSpeechNotices();if(startup)startup.domText='';
 }
 cnDirectLanguageInfo={v,scope:videoScope(v),src:v.currentSrc||'',lang,method,origin};renderDirectLanguage();renderCache();fullRefresh();}
function renderDirectLanguage(){const el=ui?.querySelector('#direct-language-status');if(!el)return;const auto=cnDirectChoice()==='auto',lang=cnDirectSelected();el.hidden=!auto||gptMode();const t=x=>I.t(x,interfaceLanguage),s=cnDirectLanguageInfo;const text=lang?t('字幕语言')+'：'+cnSourceNames[lang]+' · '+t(s?.method==='label'?'字幕语言标签':'根据文字估计'):t('正在识别字幕语言')+' · '+t('字幕语言未确定，请手动选择');if(el.textContent!==text)el.textContent=text;}
function cnGuessDirectText(text){const t=cleanCaption(text);if(!t)return '';const lines=t.split(/\n+/);return cnGuessSource(lines.map(text=>({text})))||(/^(?:你好|谢谢|謝謝|没错|沒錯|对不起|對不起|是的|好的|请看|請看)[。！？!?.]*$/u.test(t)?'zh':'')||(/\p{Script=Hiragana}|\p{Script=Katakana}/u.test(t)?'ja':!/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(t)&&/^[\p{Script=Latin}\d\s.,!?;:'"%()\-–—]+$/u.test(t)&&/[a-z]{2,}\s+[a-z]{2,}/i.test(t)?'en':'');}
function cnDetectDirectDOM(v){if(!v||fileMode())return null;const rs=roots();const find=q=>rs.flatMap(r=>Array.from(r.querySelectorAll(q)));const choose=(nodes,role)=>{const candidates=nodes.filter(n=>usable(n,true)&&nearVideo(n,v,true)&&cnCurrentNode(n,v)&&(!manualMode()||distance(n)<=.48)&&(!role||cueRole(n)===role)&&!Array.from(n.querySelectorAll?.(explicitSelector)||[]).some(c=>usable(c,true)&&nearVideo(c,v,true))).map(n=>({n,text:cleanCaption(n.innerText??n.textContent)})).filter(c=>c.text);const leaves=candidates.filter(a=>!candidates.some(b=>a!==b&&a.n.contains(b.n)));leaves.sort((a,b)=>{const score=c=>{const q=rectAnchor(c.n,v);return manualMode()?distance(c.n):Math.abs(q.x-.5)+Math.abs(q.y-.85)*.55;};return score(a)-score(b);});for(const c of leaves){const tag=taggedSubtitleLanguage(c.n);const meta=cnSourceTag(tag);if(!role&&!meta&&!manualMode()){const lines=String(c.n.innerText??c.n.textContent??'').split(/\n+/).map(scriptType);if(lines.includes('latin')&&(lines.includes('han')||lines.includes('ja')))continue;}if(tag&&!meta)continue;const lang=meta||cnGuessDirectText(c.text);if(lang)return {lang,method:meta?'label':'estimate',imt:role==='target'&&cnIsImt(c.n)};}return leaves.length?{lang:''}:null;};
 if(manualMode()){if(!anchor)return null;return choose(find(anchor.selector||'span,div,p'),'');}
 const target=choose(find(targetSelector),'target');if(target)return target;const source=choose(find(sourceSelector),'source');if(source)return source;
 return choose(find(playerCaptionSelector+','+overlaySelector).filter(n=>!cueRole(n)&&!n.querySelector?.(explicitSelector)),'');}
function cnResolveDirect(v,preferVisible=false){if(!v||gptMode()||cnDirectChoice()!=='auto')return cnDirectSelected(v);const previous=cnDirectResolved(v);
 // A player can switch its showing track without changing the media URL.
 if(previous&&cnDirectLanguageInfo.origin==='track'&&!fileMode()&&!manualMode()){
  if(Date.now()-cnDirectLanguageAt>=750){
   cnDirectLanguageAt=Date.now();
   const n=cnVisibleImt(v),tag=n&&taggedSubtitleLanguage(n);
   const lang=n&&(tag?cnSourceTag(tag):cnGuessDirectText(n.innerText));
   if(lang){cnSetDirectLanguage(v,lang,tag?'label':'estimate','imt');return lang;}
  }
  const visible=Array.from(v.textTracks||[]).filter(t=>t.mode==='showing'&&['subtitles','captions'].includes(t.kind));
  const selected=visible.length===1?cnSourceTag(visible[0].language):'';
  if(selected&&selected!==previous){cnSetDirectLanguage(v,selected,'label');return selected;}
 }
 // Re-evaluate explicit language labels without guessing again on short dialogue.
 if(previous&&['dom','imt'].includes(cnDirectLanguageInfo.origin)&&Date.now()-cnDirectLanguageAt>=750){
  cnDirectLanguageAt=Date.now();const visible=cnDetectDirectDOM(v);
  if(visible?.lang&&visible.lang!==previous&&(visible.imt&&visible.method==='label'||cnDirectLanguageInfo.origin!=='imt'&&(visible.method==='label'||visible.imt))){
   cnSetDirectLanguage(v,visible.lang,visible.method,visible.imt?'imt':'dom');return visible.lang;
  }
 }
 if(previous&&(!preferVisible||cnDirectLanguageInfo?.origin!=='track'))return previous;if(fileMode()&&externalFile?.scope===videoScope(v)){const lang=cnSourceTag(externalFile.lang)||cnGuessSource(externalFile.cues);if(lang)cnSetDirectLanguage(v,lang,'estimate','file');return cnDirectSelected(v);}const now=Date.now();if(now-cnDirectLanguageAt<400)return previous;cnDirectLanguageAt=now;const dom=cnDetectDirectDOM(v);if(dom?.lang){cnSetDirectLanguage(v,dom.lang,dom.method,dom.imt?'imt':'dom');return dom.lang;}if(previous)return previous;if(dom||manualMode())return '';const elements=Array.from(v.querySelectorAll('track')),tracks=Array.from(v.textTracks||[]).filter(t=>['subtitles','captions'].includes(t.kind));const track=tracks.find(t=>t.mode==='showing')||tracks.find(t=>elements.some(e=>e.track===t&&e.default))||tracks.find(t=>t.cues?.length)||tracks[0];if(track){const el=elements.find(e=>e.track===track),lang=cnTrackLanguage(track,el);if(lang)cnSetDirectLanguage(v,lang,cnSourceTag(track.language||el?.srclang)||cnSourceLabel(track.label||el?.label)?'label':'estimate');}return cnDirectSelected(v);}
function cnResetDirectLanguage(){cnLoadedDOMCache=null;cnTranscriptCache=null;cnManualCache=null;cnDirectLanguageInfo=null;cnDirectLanguageAt=0;renderDirectLanguage();}
function cnChangeLanguageSelection(){stop();fullStop();cnOriginalInfo=null;cnResetDirectLanguage();if(fileMode()&&cnDirectChoice()==='auto')cnResolveDirect(video());if(fileMode()&&!externalFileAvailable(video()))setDetection('auto');renderOriginalLanguage();renderExternalFile();renderCache();fullRefresh();}

function cnOriginalTrack(tracks,elements){const el=t=>elements.find(e=>e.track===t);const label=t=>String(t.label||el(t)?.label||'');const translated=t=>/\b(?:translated|translation|auto-translated)\b|译文|翻译字幕|翻訳字幕/i.test(label(t));const source=t=>/\b(?:original|source)\b|原文|原始字幕|元字幕/i.test(label(t));const originals=tracks.filter(t=>!translated(t));let list=originals.length?originals:tracks;const choice=cnSourceTag(cnSourceChoice());if(choice){const matches=list.filter(t=>cnTrackLanguage(t,el(t))===choice);list=matches.length?matches:list.filter(t=>!cnTrackLanguage(t,el(t))&&!t.language&&!el(t)?.srclang);}return list.find(source)||list.find(t=>t.mode==='showing')||list.find(t=>el(t)?.default)||list.find(t=>t.cues?.length)||list[0]||null;}
function cnSetOriginalInfo(v,cues,track=null,element=null){const tag=track?.language||element?.srclang||'';const meta=cnSourceTag(tag)||(!tag?cnSourceLabel(track?.label||element?.label):'');const lang=meta||(!tag?cnGuessSource(cues):'');cnOriginalInfo={v,scope:videoScope(v),src:v.currentSrc||'',lang,method:meta?'label':lang?'estimate':cues.length?'unknown':'waiting'};renderOriginalLanguage();}
function cnOriginalHint(v){const manual=cnSourceTag(cnSourceChoice());if(manual)return manual;const s=cnOriginalInfo;return s&&s.v===v&&s.scope===videoScope(v)&&s.src===(v.currentSrc||'')&&(s.method==='label'||s.method==='estimate')?s.lang:'';}
function renderOriginalLanguage(){const el=ui?.querySelector('#original-language-status');if(!el)return;const v=video(),s=cnOriginalInfo,valid=v&&s&&s.v===v&&s.scope===videoScope(v)&&s.src===(v.currentSrc||'');const state=valid?s.method:'waiting';const t=x=>I.t(x,interfaceLanguage);const value=valid&&s.lang?cnSourceNames[s.lang]+' · '+t(state==='label'?'字幕语言标签':'根据文字估计'):t(state==='unknown'?'语言未确定，GPT 自动判断':'正在自动识别原文语言');const manual=cnSourceTag(cnSourceChoice());const text=t('原字幕语言')+'：'+(manual?cnSourceNames[manual]+' · '+t('手动指定')+(cnDirect?.purpose==='gpt'&&!cnDirect.track&&!cnOriginalInfo?.partial&&!imported.length?' · '+t('未找到指定原文语言的字幕轨'):''):value);if(el.textContent!==text)el.textContent=text;}

let cnDirect=null;
function cnDirectValid(s,v){return !!s&&s.v===v&&s.scope===videoScope(v)&&s.src===(v.currentSrc||'')&&s.lang===outputLanguage()&&s.purpose===(gptMode()?'gpt':'direct')&&(s.purpose==='gpt'||!manualMode()&&!fileMode());}
function cnDirectNormalize(cues,purpose='direct'){
 const seen=new Set(),out=[];for(const c of cues){const start=Number(c.start),end=Number(c.end),text=cleanCue(c.text);if(!Number.isFinite(start)||!Number.isFinite(end)||start<0||end<=start||!text||text.length>1500||(purpose==='direct'&&cnErrorText(text)))continue;const k=JSON.stringify([start,end,text]);if(!seen.has(k)){seen.add(k);out.push({start,end,text});}}
 return out.sort((a,b)=>a.start-b.start||a.end-b.end);
}
function cnDirectGroups(cues){
 // Speech follows onsets, not every change in the set of visible lines.
 // A trailing line disappearing must not trigger a second reading of the next line.
 const out=[],ends=new Map();
 for(let i=0;i<cues.length;){
  const start=cues[i].start,lines=new Set();let end=start;
  while(i<cues.length&&cues[i].start===start){
   const c=cues[i++],until=ends.get(c.text)??-1;
   ends.set(c.text,Math.max(until,c.end));
   if((until>start||until===start&&out.at(-1)?.text===c.text)&&!lines.has(c.text)){
    const previous=out.at(-1);
    if(previous?.text===c.text)previous.end=Math.max(previous.end,c.end);
    continue;
   }
   lines.add(c.text);end=Math.max(end,c.end);
  }
  const text=norm([...lines].join(' '));if(!text||text.length>1500)continue;
  const previous=out.at(-1);
  if(previous&&previous.end>start)previous.end=start;
  out.push({start,end,text});
 }
 return out;
}
function cnDirectRestore(s){if(s?.controller)s.controller.abort();if(s?.track&&s.originalMode==='disabled'&&s.track.mode==='hidden'){try{s.track.mode='disabled';}catch{}}}
async function cnDirectFetch(s,el){
 let url;try{url=new URL(el.src||el.getAttribute('src'),document.baseURI);if(!['http:','https:'].includes(url.protocol)||!el.getAttribute('src'))return;}catch{return;}
 const controller=new AbortController();s.controller=controller;const timer=setTimeout(()=>controller.abort(),8000);
 try{const response=await fetch(url.href,{signal:controller.signal,credentials:'same-origin',cache:'default',redirect:'follow'});if(!response.ok)return;const limit=8*1024*1024;if(Number(response.headers.get('content-length'))>limit)return;let content='';if(response.body?.getReader){const reader=response.body.getReader(),decoder=new TextDecoder();let size=0;try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>limit){await reader.cancel();return;}content+=decoder.decode(value,{stream:true});}content+=decoder.decode();}finally{reader.releaseLock();}}else{content=await response.text();if(content.length>limit)return;}
 // Do not interpret media, HTML, HLS playlists or timestamp-mapped segmented VTT as a whole-file timeline.
 if(!/^\s*(?:\uFEFF)?(?:WEBVTT\b|\d+\s*\r?\n\s*\d{1,3}:\d\d:|(?:<\?xml[^>]*\?>\s*)?<(?:[\w-]+:)?tt(?:\s|>))/i.test(content)||/X-TIMESTAMP-MAP/i.test(content))return;
 const parsed=parseSubtitle(content),tag=parsed.language,choice=s.purpose==='direct'?cnDirectSelected(s.v):cnSourceTag(cnSourceChoice());if(tag&&(!cnSourceTag(tag)||choice&&cnSourceTag(tag)!==choice||el.srclang&&cnSourceTag(el.srclang)!==cnSourceTag(tag)))return;const cues=cnDirectNormalize(parsed,s.purpose);if(cues.length&&cnDirect===s&&s.controller===controller&&!controller.signal.aborted&&cnDirectValid(s,s.v)){s.file=cues;s.fileLanguage=tag||'';s.raw=null;s.grouped=null;fullRefresh();}
 }catch{}finally{clearTimeout(timer);if(s.controller===controller)s.controller=null;}
}
function cnNativeText(cue){
 if(typeof cue?.text==='string'&&cue.text.trim())return cleanCue(cue.text);
 try{return cleanCue(cue.getCueAsHTML().textContent);}catch{return '';}
}
function cnDirectTrack(v,purpose=gptMode()?'gpt':'direct'){
 if(v&&purpose==='direct')cnResolveDirect(v);
 if(!v||purpose!==(gptMode()?'gpt':'direct')||purpose==='direct'&&(manualMode()||fileMode())){if(cnDirect){cnDirectRestore(cnDirect);cnDirect=null;}return null;}
 if(!cnDirectValid(cnDirect,v)){cnDirectRestore(cnDirect);cnDirect={v,scope:videoScope(v),src:v.currentSrc||'',lang:outputLanguage(),purpose,at:-Infinity,track:null,originalMode:null,file:null,raw:null,grouped:null,attempted:new Set()};}
 const s=cnDirect,now=Date.now();if(now-s.at<750)return s;s.at=now;
 const accepted=(kind,lang)=>['subtitles','captions'].includes(kind);
 const elements=Array.from(v.querySelectorAll('track')).filter(el=>accepted(el.kind,el.srclang||el.track?.language));
 const tracks=Array.from(v.textTracks||[]).filter(t=>accepted(t.kind,t.language));for(const el of elements)if(el.track&&!tracks.includes(el.track))tracks.push(el.track);
 // Prefer the actual original or selected track; never assume the source is English.
 const choice=cnDirectSelected(v),meta=t=>cnTrackLanguage(t,elements.find(e=>e.track===t));let directTracks=tracks;if(purpose==='direct'&&choice){const matches=tracks.filter(t=>meta(t)===choice);directTracks=matches.length?matches:tracks.filter(t=>!meta(t)&&!t.language&&!elements.find(e=>e.track===t)?.srclang);}const track=purpose==='gpt'?cnOriginalTrack(tracks,elements):directTracks.find(t=>t.mode==='showing')||directTracks.find(t=>t.cues?.length)||directTracks[0]||null;
 if(track!==s.track){cnDirectRestore(s);s.track=track;s.fileURL=null;s.element=null;s.originalMode=track?.mode;s.file=null;s.raw=null;s.grouped=null;s.attempted.clear();if(purpose==='gpt'){cnOriginalInfo=null;renderOriginalLanguage();}}
 if(track?.mode==='disabled'){try{track.mode='hidden';}catch{}}
 const el=elements.find(e=>e.track===track)||(!track?elements.find(e=>{const choice=purpose==='gpt'?cnSourceTag(cnSourceChoice()):cnDirectSelected(v);const lang=cnTrackLanguage(e.track,e);return !e.track&&(!choice||lang===choice||(!lang&&!e.srclang));}):null);
 if(el&&s.fileURL!==el.src){s.controller?.abort();s.fileURL=el.src;s.file=null;s.raw=null;s.grouped=null;s.attempted.clear();}s.element=el;if(el&&!s.attempted.has(el.src)){s.attempted.add(el.src);if(purpose==='direct'||!track?.cues?.length)void cnDirectFetch(s,el);}
 return s;
}
// One reader for both timed modes, including HTML-declared VTT/SRT fallback.
// Raw GPT cue boundaries stay intact so existing translation cache keys remain compatible.
function cnReadTimedCues(v,purpose){
 const s=cnDirectTrack(v,purpose);if(!s)return [];if(purpose==='gpt'&&cnSourceChoice()!=='auto'&&!s.track&&!s.file){renderOriginalLanguage();}const now=Date.now();if(s.grouped&&now-(s.groupAt||0)<750)return s.grouped;
 const cues=s.file||cnDirectNormalize(Array.from(s.track?.cues||[]).map(c=>({start:c.startTime,end:c.endTime,text:cnNativeText(c)})),purpose);
 const el=s.element||Array.from(v.querySelectorAll('track')).find(e=>e.track===s.track);const declaredTag=s.track?.language||el?.srclang||(s.file?s.fileLanguage:'')||'';const trackLang=purpose==='direct'&&s.file?(cnSourceTag(declaredTag)||(!declaredTag?cnSourceLabel(s.track?.label||el?.label)||cnGuessSource(cues):'')):(cnTrackLanguage(s.track,el)||(!declaredTag?cnGuessSource(cues):''));if(purpose==='direct'&&declaredTag&&!cnSourceTag(declaredTag))return [];if(purpose==='direct'){if(!cnDirectSelected(v)&&trackLang){const visible=cnDetectDirectDOM(v);if(!visible){cnSetDirectLanguage(v,trackLang,'estimate');s.lang=outputLanguage();}}if(!cnDirectSelected(v)||trackLang&&trackLang!==cnDirectSelected(v))return [];}else{const choice=cnSourceTag(cnSourceChoice());if(choice&&trackLang&&choice!==trackLang)return [];}
 const signature=JSON.stringify(cues.map(c=>[c.start,c.end,c.text]));if(s.raw!==signature||!s.grouped){s.raw=signature;s.grouped=purpose==='direct'?cnDirectGroups(cues):cues;if(purpose==='gpt')cnSetOriginalInfo(v,cues,s.track,Array.from(v.querySelectorAll('track')).find(e=>e.track===s.track));fullRefresh();}s.groupAt=now;return s.grouped;
}
// Read only public captions in this player. Timed DOM and transcript windows
// are transient and must never be used for a full-video cache job.
const cnImtHost='#immersive-translate-caption-window,.imt-caption-container,.imt-caption-window';
const cnPlayerRoot='#movie_player,.html5-video-player,.watch-video--player-view,.watch-video,#dv-web-player,.atvwebplayersdk-video-surface,.video-js,.plyr,.jwplayer,.shaka-video-container';
const cnRenderer=cnImtHost+',.player-timedtext,#ytp-caption-window-container,.ytp-caption-window-container,.atvwebplayersdk-captions-overlay,.vjs-text-track-display,.shaka-text-container';
const cnPartialInfo=new WeakMap();
let cnLoadedDOMCache=null,cnTranscriptCache=null;
function cnSite(){
 const h=new URL(location.href).hostname;
 if(/(^|\.)youtube\.com$/i.test(h))return 'YouTube';
 if(/(^|\.)netflix\.com$/i.test(h))return 'Netflix';
 if(/(^|\.)primevideo\.com$/i.test(h)||/(^|\.)amazon\.(?:com\.|co\.)?[a-z]{2,3}$/i.test(h)&&document.querySelector?.('#dv-web-player'))return 'Prime Video';
 return '';
}
function cnCaptionOwner(n,v){
 const player=subtitleClosest(n,cnPlayerRoot);
 if(!player)return true;
 for(let a=v;a;a=subtitleParent(a))if(a===player)return true;
 // Some players mount their overlay in a sibling of the video surface.
 return !player.querySelector?.('video')&&!!subtitleClosest(v,'#dv-web-player')&&subtitleClosest(n,'#dv-web-player')===subtitleClosest(v,'#dv-web-player');
}
function cnCaptionError(n){
 return !!(n.matches?.('[data-immersive-subtitle-error]')||n.querySelector?.('[data-immersive-subtitle-error]'));
}
function cnDOMMediaTime(value,ms=false){
 const s=String(value??'').trim();
 const m=s.match(/^(\d+(?:\.\d+)?)(ms|s)?$/i);
 if(m)return Number(m[1])/((m[2]?m[2].toLowerCase()==='ms':ms)?1000:1);
 if(!ms&&/^\d{1,3}(?::[0-5]\d){1,2}(?:[.,]\d+)?$/.test(s))return s.replace(',','.').split(':').reduce((a,b)=>a*60+Number(b),0);
 return NaN;
}
const cnTimeFields=[
 ['data-start','data-end','data-duration'],['data-start-time','data-end-time','data-duration'],
 ['data-begin','data-end','data-dur'],['begin','end','dur'],
 ['data-start-ms','data-end-ms','data-duration-ms'],['data-start-time-ms','data-end-time-ms','data-duration-ms']
];
function cnDOMCueTimes(n){
 for(let e=n,i=0;e&&i<5;i++,e=subtitleParent(e)){
  for(const [a,b,d] of cnTimeFields){
   if(!e.hasAttribute?.(a))continue;
   const ms=a.endsWith('-ms'),start=cnDOMMediaTime(e.getAttribute(a),ms);
   const end=e.hasAttribute(b)?cnDOMMediaTime(e.getAttribute(b),ms):start+cnDOMMediaTime(e.getAttribute(d),ms);
   if(Number.isFinite(start)&&Number.isFinite(end)&&start>=0&&end>start)return {start,end,node:e};
  }
  if(e.matches?.(cnPlayerRoot))break;
 }
 return null;
}
function cnCurrentNode(n,v){
 if(!cnCaptionOwner(n,v)||cnCaptionError(n))return false;
 const timing=cnDOMCueTimes(n);
 if(timing)return timing.start<=v.currentTime&&v.currentTime<timing.end;
 // A wrapper around timed rows is never a live caption in its own right.
 return !n.querySelector?.('[data-start],[data-start-ms],[data-start-time],[data-start-time-ms],[data-begin],[begin]');
}
function cnIsImt(n){return !!subtitleClosest(n,cnImtHost+',.imt-cue,.imt-captions-text,[class*="immersive-translate"]');}
function cnPartialKey(v,lang){return JSON.stringify([videoScope(v),v.currentSrc||'',gptMode(),lang]);}
// Some renderers keep the live line outside their pool of upcoming timed
// rows. A same-role, same-language live anchor permits prefetch only.
function cnLiveAnchor(group,role,lang,v){
 if(!group?.matches?.(cnRenderer)||!role)return '';
 const found=[];
 for(const n of group.querySelectorAll(role==='target'?targetSelector:sourceSelector)){
  if(cueRole(n)!==role||cnDOMCueTimes(n)||!usable(n,true)||!nearVideo(n,v,true)||!cnCurrentNode(n,v))continue;
  const text=cueText(n,true),tag=taggedSubtitleLanguage(n);
  if(!text||(tag?cnSourceTag(tag):cnGuessDirectText(text))!==lang)continue;
  found.push(cnSpeechText(text));
 }
 return found.length===1?found[0]:'';
}
function cnLoadedDOMCues(v){
 const gpt=gptMode();
 if(!v||!gpt&&(manualMode()||fileMode()))return [];
 const now=Date.now(),pos=v.currentTime,lang=gpt?cnSourceTag(cnSourceChoice()):cnDirectSelected(v),key=cnPartialKey(v,lang);
 const old=cnLoadedDOMCache;
 if(old?.v===v&&old.key===key&&now-old.at<750&&!(old.cues.length&&!cnPartialInfo.get(old.cues)?.active&&old.cues[0].start>old.pos&&old.cues[0].start<=pos)&&pos>=old.pos-.1&&pos-old.pos<3&&old.group?.isConnected!==false)return old.cues;
 const result={v,key,at:now,pos,cues:[]};cnLoadedDOMCache=result;
 const rs=roots(),selector=explicitSelector+','+playerCaptionSelector;
 const chain=e=>{const a=[];for(let n=e;n&&n!==document.body&&n!==document.documentElement;n=subtitleParent(n))a.push(n);return a;};
 const videoAncestors=new Set(chain(v)),others=rs.flatMap(r=>Array.from(r.querySelectorAll('video'))).filter(x=>x!==v);
 const otherAncestors=others.map(x=>new Set(chain(x)));
 const groups=new Map();let examined=0;
 for(const r of rs)for(const n of r.querySelectorAll(selector)){
  if(++examined>2000)break;
  const timing=cnDOMCueTimes(n);if(!timing||timing.end<=pos-2||timing.start>=pos+180||Number.isFinite(v.duration)&&timing.end>v.duration+1)continue;
  if(subtitleClosest(n,forbidden)||n===host||n===captionBox||cnCaptionError(n)||n.querySelector?.(explicitSelector)||!cnCaptionOwner(n,v))continue;
  const path=chain(n),owner=path.find(e=>videoAncestors.has(e)),imt=cnIsImt(n);
  // An Immersive overlay can be a sibling of the entire player. Require
  // a unique visible video AND a current visible anchor for that case.
  const detached=!owner&&imt&&!others.some(x=>visible(x));
  if((!owner&&!detached)||otherAncestors.some(a=>a.has(owner))||!path.includes(timing.node)||timing.node===owner)continue;
  const role=cueRole(n);
  if(gpt&&(role==='target'||!role&&!n.matches('.ytp-caption-segment,.player-timedtext-text-container,.atvwebplayersdk-captions-text,.vjs-text-track-cue,.jw-text-track-cue,.plyr__caption')))continue;
  if(n.querySelector?.(forbidden)||!role&&n.querySelector?.(playerCaptionSelector))continue;
  const text=cleanCaption(n.textContent);if(!text||cnErrorText(text))continue;
  if(!role&&!taggedSubtitleLanguage(n)){
   const scripts=new Set(String(n.textContent).split(/\n+/).map(scriptType));
   if(scripts.has('latin')&&(scripts.has('han')||scripts.has('ja')))continue;
  }
  const tag=taggedSubtitleLanguage(n),meta=cnSourceTag(tag),guess=cnGuessDirectText(text);
  if(tag&&!meta||lang&&meta&&lang!==meta||lang&&!meta&&guess&&guess!==lang)continue;
  const group=subtitleClosest(n,cnRenderer)||subtitleClosest(subtitleParent(timing.node),overlaySelector)||subtitleParent(timing.node)||owner;
  const active=timing.start<=pos&&pos<timing.end&&usable(n,true)&&nearVideo(n,v,true);
  if(!groups.has(group))groups.set(group,[]);
  groups.get(group).push({start:timing.start,end:timing.end,text,role,meta,guess,imt,detached,active});
 }
 const choices=[];
 for(const [group,rows] of groups)for(const role of ['target','source','']){
  const same=rows.filter(c=>c.role===role);if(!same.length)continue;
  const langs=[...new Set(same.map(c=>c.meta||c.guess).filter(Boolean))];
  const detected=lang||(langs.length===1?langs[0]:'');if(!detected||!langs.includes(detected))continue;
  const accepted=same.filter(c=>!(c.meta||c.guess)||(c.meta||c.guess)===detected);
  const active=accepted.some(c=>c.active);
  const live=!active&&!gpt&&cnLiveAnchor(group,role,detected,v);
  if(!active&&!live&&(gpt||accepted.some(c=>c.detached||c.start<=pos&&pos<c.end)))continue;
  const cues=cnDirectGroups(cnDirectNormalize(live?accepted.filter(c=>c.start>pos):accepted));if(!cues.length)continue;
  choices.push({group,cues,lang:detected,role,imt:accepted.some(c=>c.imt),tagged:accepted.some(c=>c.meta===detected),active,live,
   score:(role==='target'?4:role==='source'?2:0)+(active||live?8:0)+Math.min(cues.length,100)/1000});
 }
 choices.sort((a,b)=>b.score-a.score);const choice=choices[0];if(!choice)return result.cues;
 if(!lang&&!gpt){cnSetDirectLanguage(v,choice.lang,choice.tagged?'label':'estimate',choice.imt&&choice.role==='target'?'imt':'dom');result.key=cnPartialKey(v,choice.lang);}
 result.group=choice.group;result.cues=choice.cues;
 cnPartialInfo.set(result.cues,{v,kind:'dom',role:choice.role,lang:choice.lang,imt:choice.imt,tagged:choice.tagged,active:choice.active,live:choice.live});
 return result.cues;
}
function cnLoadedDOMTimeline(v,cues){return !!v&&cnPartialInfo.get(cues)?.v===v;}
function cnTranscriptEnabled(){return cnSite()==='YouTube'&&!!ui?.querySelector('#use-transcript')?.checked;}
function cnTranscriptMatch(t){return cnSpeechText(t).normalize('NFKC').replace(/\s+/gu,'');}
function cnTranscriptCues(v,base){
 if(!cnTranscriptEnabled())return [];
 const url=new URL(location.href),player=v.closest?.('#movie_player,.html5-video-player');
 if(!player||url.pathname!=='/watch'||!url.searchParams.get('v')||player.matches('.ad-showing,.ad-interrupting')||player.querySelectorAll('video').length!==1||!Number.isFinite(v.duration))return [];
 const parent=player.closest('ytd-watch-flexy[video-id]');
 if(parent&&parent.getAttribute('video-id')!==url.searchParams.get('v'))return [];
 const panel=Array.from(document.querySelectorAll('ytd-transcript-renderer,ytd-engagement-panel-section-list-renderer[target-id="engagement-panel-searchable-transcript"]'))
  .find(n=>visible(n)&&!n.closest('[hidden],[aria-hidden="true"],[visibility="ENGAGEMENT_PANEL_VISIBILITY_HIDDEN"]'));
 if(!panel||panel.querySelector('input')?.value?.trim())return [];
 const gpt=gptMode(),lang=gpt?cnSourceTag(cnSourceChoice()):cnDirectSelected(v);
 const now=Date.now(),key=cnPartialKey(v,lang),pos=v.currentTime;
 let state=cnTranscriptCache;
 if(!state||state.v!==v||state.panel!==panel||state.key!==key||now-state.at>=1000||pos<state.pos-.1||pos-state.pos>=3){
  // Read only timestamp/text pairs already rendered in the open panel.
  // A short upper bound on inferred ends avoids speaking across a long gap.
  const rows=[];let last=-1;
  const nodes=panel.querySelectorAll('ytd-transcript-segment-renderer,transcript-segment-view-model,yt-transcript-segment-view-model');
  for(const row of nodes){
   if(row.closest('[hidden],[aria-hidden="true"]')||!row.getClientRects().length)continue;
   const stamp=row.querySelector('.segment-timestamp,.ytTranscriptSegmentViewModelTimestamp')?.textContent.trim();
   const el=row.querySelector('.segment-text,.ytTranscriptSegmentViewModelText');
   if(!el||!/^\d{1,3}(?::[0-5]\d){1,2}$/.test(stamp||''))continue;
   const start=cnDOMMediaTime(stamp);if(start<=last||start>v.duration)return [];last=start;
   if(start<pos-9)continue;
   if(start>pos+190)break;
   const text=cleanCaption(el.innerText);if(!text||cnErrorText(text))return [];
   rows.push({start,text,tag:el.getAttribute('lang')||row.getAttribute('lang')||''});
  }
  if(rows.length<2)return [];
  const tags=[...new Set(rows.map(c=>c.tag).filter(Boolean))];
  if(tags.length>1)return [];
  const detected=tags.length?cnSourceTag(tags[0]):cnGuessSource(rows);
  if(!detected||lang&&lang!==detected)return [];
  const cues=rows.slice(0,-1).map((r,i)=>({start:r.start,end:Math.min(r.start+8,rows[i+1].start),text:r.text})).filter(c=>c.end>pos-1&&c.start<pos+180);
  state=cnTranscriptCache={v,panel,key,pos,at:now,cues,lang:detected};
  cnPartialInfo.set(cues,{v,kind:'transcript',lang:detected,tagged:!!tags.length});
 }
 const current=cnDirectCurrent(v,state.cues);if(!current)return [];
 const match=cnTranscriptMatch(current.text);if(match.length<3)return [];
 const lines=Array.from(player.querySelectorAll('.ytp-caption-segment')).filter(n=>usable(n,true)&&cnCurrentNode(n,v)).map(n=>n.innerText);
 const anchor=cnDirectCurrent(v,base)?.text||(gpt?lines.join(' '):cnDomText(v));
 if(!anchor||cnTranscriptMatch(anchor)!==match)return [];
 if(!gpt&&!lang)cnSetDirectLanguage(v,state.lang,'estimate','dom');
 return state.cues;
}
function cnExtendsTimeline(known,candidate,pos,end){
 // Do not trade the next few known lines for a sparse, later timestamp.
 let j=0;
 for(const c of known){
  if(c.start>=end)break;
  if(c.start<=pos)continue;
  while(j<candidate.length&&candidate[j].start<c.start-.75)j++;
  let k=j;
  while(k<candidate.length&&candidate[k].start<=c.start+.75&&cnTranscriptMatch(candidate[k].text)!==cnTranscriptMatch(c.text))k++;
  if(k===candidate.length||candidate[k].start>c.start+.75)return false;
  j=k+1;
 }
 return true;
}
function cnBestTimeline(v,base,gpt=false){
 const pos=v.currentTime,current=cnDirectCurrent(v,base),end=pos+cnAudioHorizon();
 const limit=cues=>{let last=pos;for(const c of cues){if(c.start>=end)break;if(c.start>pos)last=c.start;}return last;};
 let best=base,reach=limit(base);
 const dom=cnLoadedDOMCues(v);
 for(const candidate of [dom,cnTranscriptCues(v,base)]){
  if(!candidate.length)continue;
  const here=cnDirectCurrent(v,candidate),info=cnPartialInfo.get(candidate);
  if(gpt&&base.length&&cnOriginalHint(v)&&cnOriginalHint(v)!==info.lang)continue;
  if(current&&(!here||cnTranscriptMatch(current.text)!==cnTranscriptMatch(here.text)))continue;
  if(!here&&base.length&&reach>pos)continue;
  if(!here&&!gpt&&!base.length){
   const text=cnSpeechText(cnDomText(v));
   if(text!==(info.live||''))continue;
  }
  const next=limit(candidate);
  if(!best.length||next>reach&&cnExtendsTimeline(best,candidate,pos,end)||here&&!cnDirectCurrent(v,best)&&reach===pos){
   best=candidate;reach=next;
  }
 }
 return best;
}

function cnDirectCues(v,allowPartial=true){
 if(!v||gptMode()||manualMode())return [];
 if(fileMode()){cnResolveDirect(v);if(!cnDirectSelected(v)||!externalFileAvailable(v))return [];const f=externalFile;if(!f.grouped)f.grouped=cnDirectGroups(cnDirectNormalize(f.cues));return f.grouped;}
 const cues=cnReadTimedCues(v,'direct');
 if(!allowPartial||cnDirect?.file)return cues;
 return cnBestTimeline(v,cnUsableDirectTimeline(v,cues)?cues:[]);
}
function cnDirectCurrent(v,cues=cnDirectCues(v)){const t=v.currentTime;return cues.find(c=>c.start<=t&&t<c.end)||null;}
// Manual selection still controls playback. Never enable or fetch another track here.
let cnManualCache=null;
function cnManualTimeline(v,text){
 if(!manualMode()||!anchor||!text||!cloud()||!cnDirectSelected(v))return [];
 const tracks=Array.from(v.textTracks||[]).filter(t=>t.mode==='showing'&&
  ['subtitles','captions'].includes(t.kind)&&cnSourceTag(t.language)===cnDirectSelected(v));
 if(tracks.length!==1)return [];
 const track=tracks[0],now=Date.now(),list=track.cues;
 if(!list?.length)return [];
 const old=cnManualCache,scope=videoScope(v);
 if(!old||old.v!==v||old.scope!==scope||old.src!==v.currentSrc||old.track!==track||old.count!==list.length||now-old.at>=750){
  const cues=cnDirectGroups(cnDirectNormalize(Array.from(list,c=>({start:c.startTime,end:c.endTime,text:cnNativeText(c)}))));
  cnManualCache={v,scope,src:v.currentSrc,track,count:list.length,at:now,cues};
 }
 const cues=cnManualCache.cues;
 return cnSpeechText(cnDirectCurrent(v,cues)?.text)===text?cues:[];
}
// The furthest cue start describes available text. It does not promise
// continuous speech, or mean the corresponding audio has been generated.
function cnWindowStatus(v,cues){
 const el=ui?.querySelector('#window-info');if(!el||!v)return;
 const t=x=>I.t(x,interfaceLanguage),site=cnSite(),gpt=gptMode();
 const info=cnPartialInfo.get(cues),pos=v.currentTime;
 const future=cnAudioAhead(cues,pos).filter(c=>c.start>pos);
 const file=gpt?imported===cues:fileMode();
 const imt=info?.imt||(!cues.length&&cnVisibleImt(v));
 const type=info?.kind==='transcript'?'文字记录（估算时间）':info?'网页时间轴（部分）':
  !cues.length?(gpt?'未找到可预读的原文':'未发现后续时间轴'):file?'已导入字幕文件':cnDirect?.file?'网页字幕文件':'播放器字幕轨';
 const parts=[site,imt?'Immersive':'',t(type),t('后续字幕')+' '+future.length];
 if(future.length)parts.push(t('最远')+' +'+Math.floor(future.at(-1).start-pos)+' '+t('秒'));
 if(gpt&&future.length){
  const context=translationContext(v);
  parts.push(t('译文就绪')+' '+future.filter(c=>cache.has(translationKey(c,context))).length+'/'+future.length);
 }
 if(running&&cloud()&&future.length){
  const context=cnAudioContext(v),tr=gpt?translationContext(v):null;
  const ready=future.filter(c=>{
   const text=gpt?cache.get(translationKey(c,tr)):c.text;
   return text&&preparedSpeech.get(fullAudioKey(context,text))?.state==='ready';
  }).length;
  parts.push(t('后续音频就绪')+' '+ready+'/'+future.length);
 }
 const text=parts.filter(Boolean).join(' · ');
 if(el.textContent!==text)el.textContent=text;el.hidden=false;
}
function cnDirectStatus(v,cues){
 const el=ui?.querySelector('#direct-track-info');if(!el)return;
 const t=x=>I.t(x,interfaceLanguage);
 const message=cues.length?(manualMode()?'手选字幕匹配显示中的字幕轨':cnLoadedDOMTimeline(v,cues)?'网页时间轴（部分）':'已取得字幕时间轴'):
  cnDirect?.controller?'正在读取字幕文件':cnDirect?.track&&!cnDirect?.track?.cues?.length?'正在读取视频字幕轨':'实时识别，暂无后续时间轴';
 let text=t(message)+(cues.length?' · '+cues.length:'');
 if(running&&speechEnabled()&&!cloud())text+=' · '+t('系统语音按句朗读');
 if(el.textContent!==text)el.textContent=text;el.hidden=gptMode();
 if(!gptMode())cnWindowStatus(v,cues);
}
function cnVisibleImt(v){
 for(const r of roots())for(const n of r.querySelectorAll(targetSelector)){
  if(cnIsImt(n)&&usable(n,true)&&nearVideo(n,v,true)&&cnCurrentNode(n,v)&&cleanCaption(n.innerText))return n;
 }
 return null;
}

function cnDomText(v=video()){if(!v||fileMode())return '';if(!gptMode()&&!cnDirectSelected(v)){cnResolveDirect(v);if(!cnDirectSelected(v))return '';}const manual=manualMode();if(manual&&!anchor)return '';const rs=roots();const find=selector=>rs.flatMap(r=>Array.from(r.querySelectorAll(selector)));const candidates=(selector,read,near)=>find(selector).filter(n=>near(n)).map(n=>({n,t:read(n)})).filter(c=>c.t);
 if(!manual){const near=n=>nearVideo(n,v,true)&&cnCurrentNode(n,v), visibleExplicit=n=>Array.from(n.querySelectorAll?.(explicitSelector)||[]).some(c=>usable(c,true)&&near(c)&&cleanCaption(c.innerText??c.textContent));const roleCandidates=role=>candidates(role==='target'?targetSelector:sourceSelector,n=>{
   if(cueRole(n)!==role||visibleExplicit(n))return '';return cueText(n,true);},near);
  const translated=chooseCaption(roleCandidates('target'),v);if(translated)return translated;
  const original=chooseCaption(roleCandidates('source'),v);if(original)return original;
  const hasOverlay=find(explicitSelector).some(n=>near(n)&&usable(n,true));
  if(hasOverlay){const adjacent=new Set();for(const cue of find(explicitSelector)){if(!near(cue)||!usable(cue,true))continue;let branch=cue;for(let k=0;k<3;k++){const parent=subtitleParent(branch);if(!parent||parent===document.body||parent===document.documentElement||parent.contains(v))break;for(const sibling of parent.children){if(sibling===branch||cueRole(sibling)||sibling.querySelector?.(explicitSelector)||!near(sibling)||!usable(sibling,true))continue;if(!captionGroup(cue)&&!parent.matches?.(playerCaptionSelector+','+overlaySelector))continue;adjacent.add(sibling);}if(parent===captionGroup(cue))break;branch=parent;}}const matched=chooseCaption([...adjacent].map(n=>({n,t:cueText(n)})).filter(c=>c.t),v);if(matched)return matched;}
  // Generic wrappers with explicit cue descendants must not reintroduce a rejected foreign line.
  const generic=candidates(playerCaptionSelector+','+overlaySelector,n=>{if(cueRole(n)||n.querySelector?.(explicitSelector)||n.matches?.('#immersive-translate-caption-window')||n.querySelector?.(forbidden)||Array.from(n.querySelectorAll?.(playerCaptionSelector)||[]).some(c=>usable(c,true)&&near(c)&&cueText(c)))return '';return cueText(n);},near);
  return chooseCaption(generic,v);
 }
 const near=n=>distance(n)<=.48&&nearVideo(n,v);
 const exact=candidates(anchor.selector||'span,div,p',n=>textOf(n,true,true),near);if(exact.length)return chooseCaption(exact,v,true);
 const explicit=candidates(explicitSelector,n=>cueText(n,true),near);if(explicit.length)return chooseCaption(explicit,v,true);
 return chooseCaption(candidates('span,div,p',n=>textOf(n,false,true),n=>distance(n)<=.24&&nearVideo(n,v)),v,true);}
// Timed subtitles are authoritative once acquired in the selected language.
// DOM captions are a fallback, not a per-cue validation of the timeline.
function cnUsableDirectTimeline(v,cues){if(cnLoadedDOMTimeline(v,cues))return !!(cnPartialInfo.get(cues).active!==false&&cues.length&&cues.some(c=>c.start<=v.currentTime&&v.currentTime<c.end));return !!(cues.length&&(fileMode()||cnDirect?.file||v.currentTime<cues[cues.length-1].end+1.25));}
function cnPlaybackSource(v){
 if(!v)return {cues:[],text:''};
 if(manualMode()){cnResolveDirect(v,true);return {cues:[],text:cnSpeechText(cnDomText(v))};}
 const cues=cnDirectCues(v);
 if(fileMode()||cnUsableDirectTimeline(v,cues))return {cues,text:cnSpeechText(cnDirectCurrent(v,cues)?.text)};
 // No future timed cues are available. A dynamic track can extend later.
 // Resolve visible language only in fallback, never invalidate an available timeline.
 cnResolveDirect(v,true);
 return {cues:[],text:cnDirectSelected(v)?cnSpeechText(cnDomText(v))||cnSpeechText(nativeCaption(v)):''};
}
function cnDirectSnapshot(v){return cnDirectCues(v,false);}




const I=globalThis.CastNoteI18n;
let interfaceLanguage='zh-CN', lastStatus='已检测到视频 · 正在初始化', keyState=null, languageRevision=0;
// Important messages have independent dwell times; playback ticks cannot replace them.
const cnNotices={shown:[],pending:[],seen:new Map(),timer:null,fullTag:'',fullPhase:''};
const cnNoticePrefixes=['优先重试：','请求失败，未保存：','GPT 翻译失败：','语音错误：','音频播放失败：','音频解锁失败：','运行错误：','读取设置失败：','保存设置失败：','请手动恢复播放：','OpenAI 网络请求或响应失败：','Edge 扩展通信失败，请刷新网页：','Gemini 连接关闭 '];
function cnNoticeKind(s){if(cnNoticePrefixes.some(p=>s.startsWith(p)))return /^优先重试/.test(s)?'info':'warning';if(/^(启动缓冲失败|启动缓冲超时|已跳过异常|本地缓存清除失败|存储空间不足|Gemini 连接断开|Gemini 连接失败|Gemini 语音响应失败|系统语音超时|自动恢复播放被浏览器阻止|未取得原始字幕轨|浏览器不支持语音)/.test(s))return 'warning';if(s==='本地缓存已清除')return 'info';return '';}
function cnNoticeText(s){const p=cnNoticePrefixes.find(x=>s.startsWith(x));return p&&s.length>p.length?I.message(p,interfaceLanguage).trim()+'\n'+I.message(s.slice(p.length),interfaceLanguage):I.message(s,interfaceLanguage);}
function renderImportantNotices(){const el=ui?.querySelector('#important-status');if(!el)return;el.hidden=!cnNotices.shown.length;el.replaceChildren();for(const item of cnNotices.shown){const n=document.createElement('div');n.className='cn-notice '+item.kind;n.textContent=cnNoticeText(item.text);el.append(n);}}
function cnNoticeTick(){const n=cnNotices,now=Date.now();if(n.timer!==null){clearTimeout(n.timer);n.timer=null;}n.shown=n.shown.filter(x=>x.until>now);while(n.shown.length<2&&n.pending.length){const item=n.pending.shift();item.until=now+(item.kind==='warning'?5000:3000);n.shown.push(item);}renderImportantNotices();if(n.shown.length)n.timer=setTimeout(cnNoticeTick,Math.max(1,Math.min(...n.shown.map(x=>x.until))-now));}
function notifyImportant(s,kind=cnNoticeKind(s)){if(!kind||!ui?.querySelector('#important-status'))return false;const n=cnNotices,now=Date.now(),key=s;const seen=n.seen.get(key);n.seen.delete(key);n.seen.set(key,now);while(n.seen.size>64)n.seen.delete(n.seen.keys().next().value);if(n.shown.some(x=>x.key===key)||n.pending.some(x=>x.key===key)||(seen!==undefined&&now-seen<3000))return true;
 // Limit memory and prioritize new warnings over queued informational messages; never evict visible notices.
 if(n.pending.length>=8){const i=n.pending.findIndex(x=>x.kind==='info');if(kind==='warning'&&i>=0)n.pending.splice(i,1);else return true;}
 n.pending.push({key,text:s,kind});if(n.shown.length<2)cnNoticeTick();return true;}
function cnReportFullNotice(s,job){const n=cnNotices,prev=n.fullPhase;n.fullPhase=s.phase;let text='',kind='warning';if(s.phase==='working'&&s.detail){if(s.detail==='异常记录优先重试'&&job?.lastFailure){text='优先重试：'+job.lastFailure;kind='info';}else if(s.detail==='云端限流，已切换为单路生成')text=job?.lastFailure||s.detail;else if(/^异常/.test(s.detail))text='请求失败，未保存：'+s.detail;}else if(s.phase==='error')text=s.detail||'全片缓存未完成';else if(s.phase==='partial'&&s.detail)text=s.detail;else if(s.phase==='complete'&&prev==='working'){text='全片缓存完成';kind='info';}if(!text){n.fullTag='';return;}const tag=s.phase+'|'+text;if(tag===n.fullTag)return;n.fullTag=tag;notifyImportant(text,kind);}
function renderNormalStatus(){if(ui){const el=ui.querySelector('#status');if(el)el.textContent=I.message(lastStatus,interfaceLanguage);}else console.info('[CastNote]',lastStatus);}
function status(s){s=String(s??'');if(notifyImportant(s))return;lastStatus=s;renderNormalStatus();}

function renderKeys(){if(!ui||!keyState)return;for(const [name,key,id] of [['OpenAI','openKey','openstatus'],['Gemini','apiKey','gemstatus']])ui.querySelector('#'+id).textContent=keyState.error?I.message(keyState.error,interfaceLanguage):name+'：'+I.t(keyState[key]?'已保存 Key':'尚未设置 Key',interfaceLanguage);}
function applyInterfaceLanguage(value){interfaceLanguage=I.normalize(value);if(!ui)return;host.lang=interfaceLanguage;ui.querySelector('#uilang').value=interfaceLanguage;I.staticUI(ui,interfaceLanguage);renderOriginalLanguage();renderDirectLanguage();ui.querySelector('#start').textContent=I.t(running?'停止':'开始',interfaceLanguage);renderNormalStatus();renderImportantNotices();renderExternalFile();renderKeys();cnRenderModels();fitFloatingPanel();renderCache();updateAudioCacheSettingsUI();renderDeleteResult();fullRender();}
chrome.runtime.onMessage?.addListener(m=>{if(m.type==='interface-language-changed'){languageRevision++;applyInterfaceLanguage(m.value);}});
async function initInterfaceLanguage(){const rev=languageRevision;const r=await sendMessage({type:'get-interface-language'});if(rev===languageRevision&&r&&!r.error)applyInterfaceLanguage(r.value);const select=ui.querySelector('#uilang');select.addEventListener('change',async()=>{const previous=interfaceLanguage,rev=++languageRevision;applyInterfaceLanguage(select.value);const result=await sendMessage({type:'set-interface-language',value:interfaceLanguage});if(result?.error&&rev===languageRevision){applyInterfaceLanguage(previous);status('保存设置失败：'+result.error);}});}

async function cacheBackend(op,args){if(op==='write')await cachePreferenceSave;const payload=op==='write'?args.map(([k,v])=>[k,CNHybrid.wire(v)]):args;const r=await sendMessage({type:'cache-'+op,args:payload});if(!r||r.error)throw Error(r?.error||'Cache error');return op==='read'?r.value.map(CNHybrid.toBinary):r.value;}
/* Reuse completed translations and cached speech; keys include the video and generation settings. */
const cacheEnabled=()=>!!ui?.querySelector('#persistcache')?.checked;
let cacheWarning=false,mediaIdentity='',cacheRevision=0;
const languageHits=new Map();
function recordCacheHit(lang,kind,variant){
 const k=kind==='audio'?variant:lang;
 languageHits.set(k,(languageHits.get(k)||0)+1);
}
const cacheMemory=new Map();let cacheMemoryBytes=0;const cacheWrites=new Set();
function videoScope(v){if(!v)return '';const p=new URL(location.href);if(/(^|\.)youtube\.com$|^youtu\.be$/.test(p.hostname)){for(const k of ['t','start','time_continue'])p.searchParams.delete(k);}if(/^#t=/.test(p.hash))p.hash='';const src=v.currentSrc||v.getAttribute('src')||'';const stable=/^(blob:|data:)/i.test(src)||!src?['dynamic',v.id||Array.from(v.getRootNode().querySelectorAll('video')).indexOf(v),Number.isFinite(v.duration)?Math.round(v.duration):null]:src;return JSON.stringify([p.href,stable]);}
function mediaKey(kind,scope,settings,text){return JSON.stringify(['cn-v1',kind,scope,settings,text]);}
function renderCache(){
 const el=ui?.querySelector('#cacheinfo');if(!el)return;
 const c=cnAudioContext(video()),lang=c.lang;
 const label=({'zh-CN':'中文','ja-JP':'日本語','en-US':'English'}[lang]||I.t('正在识别字幕语言',interfaceLanguage));
 const parts=[label];
 if(gptMode())parts.push(I.t('翻译缓存命中',interfaceLanguage)+': '+(languageHits.get(lang)||0));
 if(cloud()&&lang){
  parts.push((c.engine==='tts'?'TTS':'Live')+' · '+c.voice);
  parts.push(I.t('语音缓存命中',interfaceLanguage)+': '+(languageHits.get(CNProfile.stamp(c))||0));
 }else if(speechEnabled()&&!cloud())parts.push(I.t('系统语音按句朗读',interfaceLanguage));
 if(cacheWarning)parts.push(I.t('本地存储不可用，仅临时缓存',interfaceLanguage));
 el.textContent=parts.join(' · ');
}
function memoryPut(key,value){const bytes=CNHybrid.bytes(key,value);if(bytes>4*1024*1024)return;const old=cacheMemory.get(key);if(old){cacheMemoryBytes-=old.bytes;cacheMemory.delete(key);}cacheMemory.set(key,{value,bytes});cacheMemoryBytes+=bytes;while(cacheMemoryBytes>8*1024*1024){const k=cacheMemory.keys().next().value;cacheMemoryBytes-=cacheMemory.get(k).bytes;cacheMemory.delete(k);}}
function cacheFailure(e){cacheWarning=true;if(CNCapacity.isQuota(e)){cacheQuotaBlocked=true;refreshQuota(true);renderQuota();}renderCache();}
async function readSaved(keys){const revision=cacheRevision;const values=keys.map(k=>cacheMemory.get(k)?.value??null);if(!cacheEnabled())return keys.map(()=>null);const indices=keys.map((_,i)=>i).filter(i=>values[i]===null);if(!indices.length)return values;let timer;try{const data=await Promise.race([cacheBackend('read',indices.map(i=>keys[i])),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Cache timeout')),2500);})]);if(!Array.isArray(data)||data.length!==indices.length)throw Error('Cache read failed');indices.forEach((i,j)=>{values[i]=data[j]??null;if(values[i]!==null&&revision===cacheRevision&&cacheEnabled())memoryPut(keys[i],values[i]);});}catch(e){cacheFailure(e);}finally{clearTimeout(timer);}return values;}
function purgeInvalidText(records){if(!records.length)return;for(const [k,v] of records){const old=cacheMemory.get(k);if(old?.value===v){cacheMemoryBytes-=old.bytes;cacheMemory.delete(k);}}const p=Promise.resolve().then(()=>cacheBackend('removeText',records)).catch(cacheFailure);cacheWrites.add(p);p.finally(()=>cacheWrites.delete(p));}
function writeSaved(records){records=records.filter(([k,v])=>{try{const a=JSON.parse(k);return a[1]==='text'?cnTrustedText(v):a[1]==='audio'&&cnVerifiedAudio(v,k);}catch{return false;}});if(!cacheEnabled()||!records.length)return;for(const [k,v] of records)memoryPut(k,v);const revision=cacheRevision;const p=Promise.resolve().then(()=>{if(!cacheEnabled()||revision!==cacheRevision)return;return cacheBackend('write',records).then(()=>{cacheQuotaBlocked=false;fullRefresh();refreshQuota();});}).catch(cacheFailure);cacheWrites.add(p);p.finally(()=>cacheWrites.delete(p));return p;}
let cacheDeleting=false,cacheDeleteResult=null;
function renderDeleteResult(){const el=ui?.querySelector('#cachedeleteresult');if(!el||!cacheDeleteResult)return;const r=cacheDeleteResult;el.textContent=I.t('已删除缓存',interfaceLanguage)+' · '+I.t('字幕记录',interfaceLanguage)+': '+r.text+' · '+I.t('音频记录',interfaceLanguage)+': '+r.audio+(r.other?' · '+I.t('其他记录',interfaceLanguage)+': '+r.other:'')+' · '+(r.bytes/1048576).toFixed(2)+' MiB';}
function bindCacheUI(){
 const persist=ui.querySelector('#persistcache'),clear=ui.querySelector('#clearcache'),select=ui.querySelector('#cachedeletescope'),codec=ui.querySelector('#audiocodec'),limit=ui.querySelector('#cachelimitmb');
 persist.addEventListener('change',()=>{cacheRevision++;fullStop();stop();resetTimeline(true);cacheMemory.clear();cacheMemoryBytes=0;pendingTranslations.clear();renderCache();updateAudioCacheSettingsUI();if(cacheEnabled())refreshQuota(true);});
 codec?.addEventListener('change',()=>{updateAudioCacheSettingsUI();});limit?.addEventListener('change',()=>{updateAudioCacheSettingsUI();renderCache();refreshQuota(true);});for(const id of ['cachecustomvalue','cachecustomunit'])ui.querySelector('#'+id).addEventListener('change',()=>{updateAudioCacheSettingsUI();refreshQuota(true);});ui.querySelector('#audiocachesettings').addEventListener('toggle',()=>{if(ui.querySelector('#audiocachesettings').open)refreshQuota(true);});
 select.addEventListener('change',()=>{cacheDeleteResult=null;ui.querySelector('#cachedeleteresult').textContent='';});
 clear.onclick=async()=>{
  if(!preferencesReady||cacheDeleting)return;
  const mode=select.value,lang=outputLanguage(),v=video();if(!gptMode()&&cnDirectChoice()==='auto'&&!cnDirectSelected(v)&&mode.endsWith('-lang')){status('字幕语言未确定，请手动选择');return;}
  const byVideo=mode==='video-lang'||mode==='video-all',byLang=mode==='video-lang'||mode==='all-lang';
  if(byVideo&&(!v||!v.isConnected)){status('当前视频不可用');return;}
  const scope=byVideo?videoScope(v):'';
  const labels={'video-lang':'当前视频 · 当前语言','video-all':'当前视频 · 全部语言','all-lang':'全部视频 · 当前语言','all':'全部视频 · 全部语言'};
  if(!labels[mode])return;
  const langLabel={'zh-CN':'中文','ja-JP':'日本語','en-US':'English'}[lang]||lang;
  const confirmation=I.t('确认删除以下字幕和音频缓存？',interfaceLanguage)+'\n'+I.t(labels[mode],interfaceLanguage)+(byLang?' ('+langLabel+')':'')+(byVideo?'\n'+location.href:'')+'\n'+I.t('包括对应语言的所有模型和音色。不会删除外部备份或 API Key。',interfaceLanguage)+'\n'+I.t('请先停止其他页面的朗读，避免缓存被重新写入。',interfaceLanguage);
  if(!window.confirm(confirmation))return;
  fullStop();fullCheckSerial++;fullRefresh();cacheDeleting=true;const controls=[clear,select,ui.querySelector('#start'),persist,ui.querySelector('#lang')];const disabled=controls.map(el=>el.disabled);controls.forEach(el=>el.disabled=true);
  cacheDeleteResult=null;ui.querySelector('#cachedeleteresult').textContent=I.t('正在删除缓存',interfaceLanguage);
  cacheRevision++;stop();resetTimeline(true);cacheMemory.clear();cacheMemoryBytes=0;pendingTranslations.clear();languageHits.clear();
  try{await Promise.allSettled([...cacheWrites]);const result=await cacheBackend('deleteScoped',{mode,scope,lang});if(!result||!Number.isInteger(result.text)||!Number.isInteger(result.audio)||!Number.isFinite(result.bytes))throw Error('Invalid deletion result');cacheDeleteResult=result;cacheWarning=false;cacheQuotaBlocked=false;refreshQuota(true);renderDeleteResult();status('本地缓存已清除');}
  catch{cacheFailure();ui.querySelector('#cachedeleteresult').textContent=I.t('本地缓存清除失败',interfaceLanguage);status('本地缓存清除失败');}
  finally{cacheDeleting=false;fullSignature='';fullRefresh();controls.forEach((el,i)=>el.disabled=disabled[i]);renderCache();updateAudioCacheSettingsUI();}
 };renderCache();updateAudioCacheSettingsUI();
}
// Translation and speech use independent cache settings.
// Unknown direct language is not the last GPT target.
const outputLanguage=(v=video())=>gptMode()?ui.querySelector('#lang').value:(cnLocale[cnDirectSelected(v)]||'');
const translationContext=v=>({lang:outputLanguage(v),sourceLang:gptMode()?cnOriginalHint(v):'',model:ui.querySelector('#gptmodel').value.trim()||'gpt-6.1-terra',scope:videoScope(v)});
const translationKey=(c,context)=>mediaKey('text',context.scope,[context.lang,context.model,context.sourceLang||'auto'],cueKey(c));
/* Reject model meta-responses, not ordinary dialogue or trading terminology. */
function cnErrorText(value){
 if(typeof value!=='string'||!value.trim())return true;
 const t=value.normalize('NFKC').replace(/[‘’]/g,"'").replace(/\s+/g,' ').trim();
 if(/^(?:\[?error\]?\s*[:：]|(?:HTTP\s*)?(?:401|403|429|500|502|503|504)\s*[:：-]|\{\s*"(?:error|refusal)"\s*:)/i.test(t))return true;
 if(/^(?:error|internal server error|service unavailable|rate limit exceeded|quota exceeded|invalid api key|content blocked|network error|request timed out|no subtitle (?:text|provided)|エラー|翻訳エラー|音声生成エラー|字幕がありません|字幕が提供されていません|翻译失败|语音生成失败|请求失败|网络错误|字幕为空|没有字幕)[.!。！ ]*$/i.test(t))return true;
 if(/^(?:(?:申し訳(?:ありません|ございません)|すみません|ごめんなさい|恐れ入ります)[、。,.\s]*(?:が[、,.\s]*)?)?(?:(?:翻訳|読み上げ|朗読)(?:する|したい|対象の)?\s*(?:ための)?\s*)?(?:元の|原文の|読み上げる|翻訳する|対象の)?(?:字幕(?:テキスト|のテキスト|の内容|文)?|テキスト|原文|文章)(?:を|の)?\s*(?:ご|お)?(?:提示|提供|入力|送信|送付|送って|貼り付け|教えて)(?:して|し|いただけますか|いただけませんか|ください|下さい|願います|いただければ|お願いします|願えますか|もらえますか)*/u.test(t))return true;
 if(/^(?:(?:申し訳(?:ありません|ございません)|すみません)[、。,.\s]*(?:が[、,.\s]*)?)?(?:字幕|テキスト|原文)(?:が|は)(?:ない|ありません|見当たりません|入力されていません|提供されていません|提供されていない|入力されていない|必要です)/u.test(t))return true;
 if(/^(?:(?:抱歉|对不起|很抱歉|不好意思|请原谅)[，,。.!！\s]*(?:但[是，,\s]*)?)?(?:请|麻烦|需要您|您需要|你需要)(?:先|重新|再次|您|你|先行)?\s*(?:提供|发送|上传|输入|粘贴|给出|告诉我)(?:您|你)?(?:要|需要|想要|用于)?(?:翻译|朗读|阅读|原始|原文|的)*\s*(?:字幕|文本|原文|文字|内容)/u.test(t))return true;
 if(/^(?:(?:抱歉|对不起|很抱歉)[，,。.!！\s]*(?:但[是，,\s]*)?)?(?:没有收到|未收到|无法获取|未提供|缺少)(?:任何|需要的|要翻译的|要朗读的)?(?:字幕|原文|文本)/u.test(t))return true;
 if(/^(?:(?:i(?:'m| am) sorry|sorry|i apologize|unfortunately)[,.:!\s]*(?:but\s+)?)?(?:please\s+|(?:could|can|would) you\s+(?:please\s+)?|(?:i|we) (?:need|require) (?:you to\s+)?)(?:provide|send|paste|enter|supply|share|upload|give me)\s+(?:(?:me|us|the|your|some|a|original|actual|source)\s+)*(?:subtitle(?:s| text)?|caption(?:s| text)?|text(?: to (?:translate|read))?|transcript|source text)\b/i.test(t))return true;
 if(/^(?:(?:i(?:'m| am) sorry|sorry|unfortunately)[,.:!\s]*(?:but\s+)?)?(?:no (?:subtitle|caption|source text)|(?:i|we) (?:did not|didn't|haven't|have not) receive (?:any |the )?(?:subtitle|text|caption)|(?:i|we) (?:cannot|can't|am unable to) (?:translate|read|generate) (?:without|because (?:no|the)))/i.test(t))return true;
 if(/^(?:申し訳(?:ありません|ございません)|すみません).{0,80}(?:翻訳|読み上げ|生成)(?:が|を)?(?:できません|することができません)|^(?:抱歉|对不起|很抱歉).{0,60}(?:无法|不能)(?:翻译|朗读|生成)|^(?:sorry|i(?:'m| am) sorry|unfortunately).{0,80}(?:unable to|cannot|can't) (?:translate|read|generate)/iu.test(t))return true;
 if(/^(?:エラーが発生しました|翻訳に失敗しました|音声の生成に失敗しました|翻译出错|发生错误|An error occurred|Something went wrong)(?:[.!。！ ]*|[.!。！ ]+.*(?:retry|try again|再試行|重试).*)$/iu.test(t))return true;
 return false;
}

// Content validation happens before writing. Playback trusts the marker and checks only format/key/time.
function cnVerifiedAudio(value,key){return CNProfile.validAudio(key,value)&&CNHybrid.shape(value);}
function cnTrustedText(value){return value?.verified==='text-v1'&&typeof value.text==='string'&&value.text.length>0;}
function cnTextRecord(text){return {verified:'text-v1',text};}

// A failed validation is never a cache record. Keep a bounded retry budget per task.
const CN_RETRIES=2;
function cnFailure(reason){const e=Error(reason);e.cnReason=reason;return e;}
// API metadata is sent separately from user-facing text. Never infer a retry from localized labels.
function cnCloudError(reply,provider){
 const e=Error(reply?.error||provider+' request failed');e.provider=provider;
 if(reply?.api)e.api=reply.api;
 return e;
}
function cnApiReason(a){
 const names={rate:'请求限流',busy:'服务繁忙',quota:'可用额度不足，请检查用量和账单',auth:'密钥无效或未认证',permission:'没有访问权限，请检查项目和模型权限',model:'模型或接口不可用',invalid:'请求参数不被接受',error:'云端请求失败或超时'};
 const wait=['rate','busy'].includes(a.kind)?Math.max(0,Math.ceil((a.until-Date.now())/1000)):0;
 return [a.provider,a.status?a.protocol+' '+a.status:'',I.t(names[a.kind]||names.error,interfaceLanguage),wait?I.t('冷却',interfaceLanguage)+' '+wait+'s':''].filter(Boolean).join(' · ');
}
function cnRetryDelay(e,attempt,normal){
 if(e?.api?.until)return Math.max(0,e.api.until-Date.now());
 return fullRateLimited(e)?Math.min(60000,5000*2**(attempt-1)):normal;
}
let speechUntil=0,speechBlocked='',translationBlocked=null;
function cnSchedulePump(job){
 const delay=Math.max(0,job.retryAt-Date.now());
 setTimeout(()=>{
  if(!validPreparation(job)||preparedSpeech.get(job.key)!==job)return;
  if(Date.now()<job.retryAt)cnSchedulePump(job);else pump();
 },Math.min(delay,2147483647));
}
function cnPermanent(e){if(e?.api)return ['quota','auth','permission','model','invalid'].includes(e.api.kind);return /(?:\b(?:401|403|404)\b|invalid api key|permission.denied|unauthenticated|not found|请先在|unsupported model)/i.test(String(e?.message||e||''))||CNCapacity.isQuota(e);}
function cnReason(e){const m=String(e?.message||e||'');if(e?.api)return cnApiReason(e.api);if(e?.cnReason)return e.cnReason;if(/请先在/.test(m))return m;if(/^(?:异常语音：无音频或格式错误|异常语音：静音或采样率不符|异常语音：错误回复|异常语音：响应过长)$/.test(m))return m;if(/Gemini TTS empty audio|Gemini 未返回音频/.test(m))return 'Gemini 未返回音频';
 if(/Gemini TTS audio too large/.test(m))return '异常语音：响应过长';
 if(/Gemini TTS response incomplete/.test(m))return 'Gemini TTS 响应不完整';
 if(/Gemini TTS (?:silent audio|invalid sample rate)/i.test(m))return '异常语音：静音或采样率不符';if(/Gemini TTS (?:response incomplete or failed|invalid audio response|invalid audio data|empty audio|unsupported audio format|invalid WAV|truncated WAV|unsupported WAV format|multiple WAV data chunks|missing WAV data|invalid PCM)/i.test(m))return 'Gemini 音频格式无效';if(CNCapacity.isQuota(e))return '存储空间不足，请释放空间或备份后清理缓存';
 if(fullRateLimited(e)||cnPermanent(e))return cnApiReason({provider:e?.provider||(/Gemini/.test(m)?'Gemini':'OpenAI GPT'),kind:fullRateLimited(e)?'rate':/403|permission/i.test(m)?'permission':/404|not found|unsupported model/i.test(m)?'model':'auth',protocol:'HTTP',status:Number(m.match(/\b(401|403|404|429)\b/)?.[1])});if(/timeout|timed out|超时/i.test(m))return '云端请求超时';if(/断开|连接关闭|连接失败|disconnected|network|网络|socket/i.test(m))return '云端连接或网络失败';if(/已丢弃|interrupted/i.test(m))return '云端语音响应中断';if(/字幕数量或编号|Invalid translation batch|翻译响应失败或不完整|JSON|Unexpected token/i.test(m))return '异常翻译：返回格式不符';return '云端请求失败或超时';}
function cnAudioCheck(text,transcript,chunks,oversize){
 if(oversize)throw cnFailure('异常语音：响应过长');
 if(!chunks?.length)throw cnFailure('Gemini 未返回音频');
 if(!validChunks(chunks))throw cnFailure('Gemini 音频格式无效');
 // Optional Live transcription is only an explicit error signal; never compare wording.
 if(typeof transcript==='string'&&transcript.trim()&&cnErrorText(transcript))throw cnFailure('异常语音：错误回复');
 let pcm;try{pcm=chunksToPCM(chunks);}catch{throw cnFailure('异常语音：无音频或格式错误');}
 if(!pcm.samples.length||!pcm.samples.some(n=>Math.abs(n)>8)||chunks.some(m=>parseRate(m.mime)!==pcm.rate))throw cnFailure('异常语音：静音或采样率不符');
 return pcm;
}

const pendingTranslations=new Map();
const rejectedCues=new Set(),cueFailures=new Map();
function cueFailed(key,reason,permanent=false){const previous=cueFailures.get(key);const count=(previous?.count||0)+1;cueFailures.set(key,{count,reason,at:Date.now()+Math.min(3000,250*count)});if(permanent||count>CN_RETRIES)rejectedCues.add(key);}
function cueRecovered(key){cueFailures.delete(key);rejectedCues.delete(key);}

async function translateSaved(batch,v,epoch){
 const context=translationContext(v),{lang,model,scope}=context,revision=cacheRevision;
 const keys=batch.map(c=>translationKey(c,context));
 const valid=()=>epoch===timelineEpoch&&revision===cacheRevision&&lang===outputLanguage()&&model===translationContext(v).model&&context.sourceLang===cnOriginalHint(v)&&scope===videoScope(v);
 const values=await readSaved(keys);if(!valid())return;
 const missing=[],badSaved=[],upgrades=[];for(let i=0;i<batch.length;i++){
  if(cache.has(keys[i]))continue;
  const value=cacheEnabled()?(cacheMemory.get(keys[i])?.value??values[i]):values[i];
  let record=cnTrustedText(value)?value:null;
  // One-time migration of older, unmarked text. Persist the validation result.
  if(!record&&typeof value==='string'){if(cnErrorText(value))badSaved.push([keys[i],value]);else{record=cnTextRecord(value);upgrades.push([keys[i],record]);}}
  if(record){cueRecovered(keys[i]);cache.set(keys[i],record.text);cacheSource.set(keys[i],'cache');recordCacheHit(lang,'text');}else missing.push(i);
 }
 purgeInvalidText(badSaved);writeSaved(upgrades);renderCache();if(!missing.length){preError='';return;}
 // Reuse in-flight requests for the same language/video/model, including rapid switch-back.
 const jobs=new Map(), fresh=[], seen=new Set();
 for(const i of missing){const job=pendingTranslations.get(keys[i]);if(job?.revision===revision)jobs.set(keys[i],job);else if(!seen.has(keys[i])){seen.add(keys[i]);fresh.push(i);}}
 if(fresh.length){
  const job={revision,promise:null};
  job.promise=(async()=>{
   if(translationBlocked)throw translationBlocked;
   const r=await sendMessage({type:'translate-cues',lang,model,sourceLang:context.sourceLang,sourceManual:cnSourceChoice()!=='auto',cues:fresh.map((i,id)=>({id,text:batch[i].text}))});
   if(!r||r.error)throw cnCloudError(r,'OpenAI GPT');
   if(!Array.isArray(r.items)||r.items.length!==fresh.length||fresh.some((_,id)=>r.items.filter(x=>x.id===id&&typeof x.text==='string').length!==1))throw Error('GPT 返回字幕数量或编号不匹配');
   const records=r.items.filter(x=>!cnErrorText(x.text)).map(x=>[keys[fresh[x.id]],x.text]);
   // Completed old-language responses may be saved under their original keys, but
   // a clear/disable action invalidates earlier writes. Never render a stale response.
   if(revision===cacheRevision)writeSaved(records.map(([k,text])=>[k,cnTextRecord(text)]));
   return new Map(records);
  })().finally(()=>{for(const i of fresh){if(pendingTranslations.get(keys[i])===job)pendingTranslations.delete(keys[i]);}});
  for(const i of fresh){pendingTranslations.set(keys[i],job);jobs.set(keys[i],job);}
 }
 const results=await Promise.all(missing.map(async i=>[keys[i],(await jobs.get(keys[i]).promise).get(keys[i])]));
 if(!valid())return;
 for(const [key,text] of results){if(typeof text!=='string'||!text){cueFailed(key,'异常翻译：空白或错误回复');continue;}cueRecovered(key);cache.set(key,text);cacheSource.set(key,'fresh');}
 preError='';
}
function changeOutputLanguage(){if(!gptMode()&&fileMode()&&!externalFileAvailable(video())){externalFileNote='';setDetection('auto');}
 // GPT mode switches in place; external subtitles must be switched on their own provider.
 if(gptMode()){const starting=startup?.v;startup=null;releaseHold();resetTimeline();cancel();last='';pending='';wasPaused=false;if(running){status('等待字幕');if(starting)beginStartup(starting);}}
 else stop();
 renderCache();updateAudioCacheSettingsUI();
}


// PCM: Base64 accounting; ADPCM: raw binary bytes plus metadata.
const CACHE_SAMPLE_RATE=24000;
const ADPCM_CACHE_RATES=Object.freeze({adpcm:24000,adpcm16:16000,adpcm12:12000,adpcm8:8000});
function cacheEstimateRate(mode){return ADPCM_CACHE_RATES[mode]||CACHE_SAMPLE_RATE;}
function cacheSecondsPerMiB(mode){return 1048576/(cacheEstimateRate(mode)*(mode==='pcm'?2*8/3:0.5));}
const ADPCM_INDEX_TABLE=[-1,-1,-1,-1,2,4,6,8,-1,-1,-1,-1,2,4,6,8];
const ADPCM_STEP_TABLE=[7,8,9,10,11,12,13,14,16,17,19,21,23,25,28,31,34,37,41,45,50,55,60,66,73,80,88,97,107,118,130,143,157,173,190,209,230,253,279,307,337,371,408,449,494,544,598,658,724,796,876,963,1060,1166,1282,1411,1552,1707,1878,2066,2272,2499,2749,3024,3327,3660,4026,4428,4871,5358,5894,6484,7132,7845,8630,9493,10442,11487,12635,13899,15289,16818,18500,20350,22385,24623,27086,29794,32767];
function bytesFromBase64(s){const raw=atob(String(s||'')),a=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)a[i]=raw.charCodeAt(i);return a;}
function base64FromBytes(a){let out='';const step=0x8000;for(let i=0;i<a.length;i+=step)out+=String.fromCharCode(...a.subarray(i,i+step));return btoa(out);}
function int16FromBytes(bytes){const samples=new Int16Array(Math.floor(bytes.length/2));const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);for(let i=0;i<samples.length;i++)samples[i]=v.getInt16(i*2,true);return samples;}
function bytesFromInt16(samples){const bytes=new Uint8Array(samples.length*2),v=new DataView(bytes.buffer);for(let i=0;i<samples.length;i++)v.setInt16(i*2,samples[i],true);return bytes;}
function concatInt16(list,total){const out=new Int16Array(total);let offset=0;for(const part of list){out.set(part,offset);offset+=part.length;}return out;}
function parseRate(mime){return Number(/rate=(\d+)/.exec(String(mime||''))?.[1]||24000)||24000;}
function chunksToPCM(chunks){if(!Array.isArray(chunks)||!chunks.length)return {rate:24000,samples:new Int16Array(0)};const parts=[];let total=0,rate=24000;for(const m of chunks){if(!m||typeof m.data!=='string')continue;rate=parseRate(m.mime)||rate;const part=int16FromBytes(bytesFromBase64(m.data));parts.push(part);total+=part.length;}return {rate,samples:concatInt16(parts,total)};}
function clamp16(n){return n>32767?32767:n<-32768?-32768:n|0;}
function encodeADPCM(samples){if(!samples?.length)return {predictor:0,index:0,samples:0,data:new ArrayBuffer(0)};let predictor=samples[0]|0,index=0,step=ADPCM_STEP_TABLE[index],out=new Uint8Array(Math.ceil(Math.max(0,samples.length-1)/2)),oi=0,half=0,byte=0;for(let i=1;i<samples.length;i++){let diff=(samples[i]|0)-predictor,sign=0;if(diff<0){sign=8;diff=-diff;}let delta=0,vpdiff=step>>3;if(diff>=step){delta|=4;diff-=step;vpdiff+=step;}if(diff>=step>>1){delta|=2;diff-=step>>1;vpdiff+=step>>1;}if(diff>=step>>2){delta|=1;vpdiff+=step>>2;}const nib=delta|sign;predictor=clamp16(predictor+(sign?-vpdiff:vpdiff));index=Math.max(0,Math.min(88,index+ADPCM_INDEX_TABLE[nib]));step=ADPCM_STEP_TABLE[index];if(!half){byte=nib&15;half=1;}else{out[oi++]=byte|((nib&15)<<4);half=0;byte=0;}}if(half)out[oi]=byte;return {predictor:samples[0]|0,index:0,samples:samples.length,data:out.buffer};}
function decodeADPCM(record){const total=Math.max(0,Number(record?.samples)||0),out=new Int16Array(total);if(!total)return out;let predictor=clamp16(Number(record?.predictor)||0),index=Math.max(0,Math.min(88,Number(record?.index)||0));out[0]=predictor;const bytes=CNHybrid.binary(record.data)?new Uint8Array(record.data):bytesFromBase64(record.data||'');let pos=1;for(let bi=0;bi<bytes.length&&pos<total;bi++){for(const nib of [bytes[bi]&15,(bytes[bi]>>4)&15]){if(pos>=total)break;const step=ADPCM_STEP_TABLE[index];let diff=step>>3;if(nib&4)diff+=step;if(nib&2)diff+=step>>1;if(nib&1)diff+=step>>2;predictor=clamp16(predictor+((nib&8)?-diff:diff));index=Math.max(0,Math.min(88,index+ADPCM_INDEX_TABLE[nib]));out[pos++]=predictor;}}return out;}
function requestedAudioCodec(){return resolvedAudioCodec(ui?.querySelector('#audiocodec')?.value||'adpcm16');}
function capacityPreferences(){const field=id=>ui?.querySelector('#'+id)?.value;return {cachelimitmb:field('cachelimitmb'),audiocodec:requestedAudioCodec(),cachecustomvalue:field('cachecustomvalue'),cachecustomunit:field('cachecustomunit')};}
function requestedCacheLimitMB(){return CNCapacity.bytes(capacityPreferences())/CNCapacity.MiB;}
let cacheQuotaInfo=null,cacheQuotaBusy=false,cacheQuotaLast=0,cacheQuotaBlocked=false,cachePreferenceSave=Promise.resolve();
function capacityLabel(n){return n>=1024*CNCapacity.MiB?(n/(1024*CNCapacity.MiB)).toFixed(2)+' GiB':(n/CNCapacity.MiB).toFixed(2)+' MiB';}
function renderQuota(){const el=ui?.querySelector('#cachequota');if(!el)return;const t=s=>I.t(s,interfaceLanguage),q=cacheQuotaInfo;const lines=[];if(q&&Number.isFinite(q.cached))lines.push(t('已存缓存（估算）')+': '+capacityLabel(q.cached));if(q&&Number.isFinite(q.quota)&&Number.isFinite(q.usage)){lines.push(t('浏览器总配额（估算）')+': '+capacityLabel(q.quota));}else lines.push(t('浏览器未提供配额信息'));if(cacheQuotaBlocked)lines.push(t('存储空间不足，本次未保存缓存'));el.textContent=lines.join('\n');}
async function refreshQuota(force=false){if(!ui||!preferencesReady||!cacheEnabled()||cacheQuotaBusy||(!force&&Date.now()-cacheQuotaLast<15000))return;cacheQuotaBusy=true;cacheQuotaLast=Date.now();try{cacheQuotaInfo=await cacheBackend('storageInfo');}catch{cacheQuotaInfo=null;}finally{cacheQuotaBusy=false;renderQuota();}}

function resolvedAudioCodec(mode='adpcm16'){if(mode==='pcm')return 'pcm';return Object.prototype.hasOwnProperty.call(ADPCM_CACHE_RATES,mode)?mode:'adpcm16';}
function formatHours(hours){return hours<1?(hours*60).toFixed(1)+' '+I.t('分钟',interfaceLanguage):hours.toFixed(2)+' '+I.t('小时',interfaceLanguage);}
function syncCacheControls(){const controls=ui?.querySelector('#cache-controls');if(controls)controls.hidden=!preferencesReady||!cacheEnabled();}
function updateAudioCacheSettingsUI(){
 syncCacheControls();
 const estimate=ui?.querySelector('#cacheestimate'),info=ui?.querySelector('#cachecodecinfo');if(!estimate||!info)return;ui.querySelector('#audio-codec-label').hidden=!speechEnabled();
 const mode=resolvedAudioCodec(requestedAudioCodec()),limit=requestedCacheLimitMB(),rate=cacheEstimateRate(mode),t=s=>I.t(s,interfaceLanguage);const custom=ui.querySelector('#cachecustomsettings');if(custom)custom.hidden=capacityPreferences().cachelimitmb!=='custom';
 if(!speechEnabled()){estimate.textContent=t('插件容量上限')+': '+(Number.isNaN(limit)?t('自定义容量无效，暂停写入'):Number.isFinite(limit)?capacityLabel(limit*CNCapacity.MiB):t('不设固定上限'));info.textContent=t('有限模式超限会淘汰旧记录；无限模式不主动按容量淘汰。')+' '+t('浏览器可能清理缓存；存储不足时停止写入。');renderQuota();return;}
 estimate.textContent=I.t('新音频缓存格式',interfaceLanguage)+': '+(mode==='pcm'?'PCM 16-bit':'ADPCM 4-bit')+' '+(rate/1000)+' kHz · '+(mode==='pcm'?'Base64':I.t('二进制',interfaceLanguage))+'\n'+t('插件容量上限')+': '+(Number.isNaN(limit)?t('自定义容量无效，暂停写入'):Number.isFinite(limit)?capacityLabel(limit*CNCapacity.MiB):t('不设固定上限'))+'\n'+t('预计纯语音缓存上限')+': '+(Number.isNaN(limit)?'—':Number.isFinite(limit)?formatHours(limit*cacheSecondsPerMiB(mode)/3600):t('受设备可用存储限制'));renderQuota();
 info.textContent=I.t('按所示采样率及单声道估算：PCM 使用 Base64，ADPCM 使用二进制；字幕和记录开销会缩短实际时长。',interfaceLanguage)+' '+I.t(mode==='pcm'?'PCM 保留源采样率（通常 24 kHz）。':'16 kHz 兼顾清晰度和容量；12 kHz 更省空间；8 kHz 接近电话音质。',interfaceLanguage)+' '+I.t('旧 ADPCM 缓存读取时自动迁移为二进制，不重新编码；已有音频按原采样率播放。',interfaceLanguage)+' '+t('容量上限适用于字幕和音频的合计大小；预计语音时长随压缩方式变化。')+' '+t('有限模式超限会淘汰旧记录；无限模式不主动按容量淘汰。')+' '+t('浏览器可能清理缓存；存储不足时停止写入。');
}
// Fixed-rate ADPCM modes use a fourth-order Butterworth anti-alias filter
// before resampling. Only cache copies are filtered; live PCM is untouched.
function resampleCachePCM(samples,fromRate,toRate){
 if(fromRate===toRate||!samples.length)return samples;
 const length=Math.max(1,Math.round(samples.length*toRate/fromRate));
 let input=samples;
 if(toRate<fromRate){
  const w=2*Math.PI*(toRate*0.43)/fromRate,co=Math.cos(w),si=Math.sin(w);
  const filtered=new Float32Array(samples.length);
  // Two biquads, each normalized for unity DC gain.
  const stages=[0.541196100146197,1.306562964876377].map(q=>{
   const a=si/(2*q),d=1+a,b=(1-co)/(2*d),first=samples[0];
   return {b,b1:2*b,a1:-2*co/d,a2:(1-a)/d,x1:first,x2:first,y1:first,y2:first};
  });
  const a=stages[0],b=stages[1];
  for(let i=0;i<samples.length;i++){
   const x=samples[i],y=a.b*x+a.b1*a.x1+a.b*a.x2-a.a1*a.y1-a.a2*a.y2;
   a.x2=a.x1;a.x1=x;a.y2=a.y1;a.y1=y;
   const z=b.b*y+b.b1*b.x1+b.b*b.x2-b.a1*b.y1-b.a2*b.y2;
   b.x2=b.x1;b.x1=y;b.y2=b.y1;b.y1=z;filtered[i]=z;
  }
  input=filtered;
 }
 const out=new Int16Array(length),ratio=fromRate/toRate;
 for(let i=0;i<length;i++){const at=Math.min(input.length-1,i*ratio),j=Math.floor(at),f=at-j;out[i]=clamp16(Math.round(input[j]+(input[Math.min(j+1,input.length-1)]-input[j])*f));}
 return out;
}
function packCachedAudio(chunks,pcm){
 if(!cacheEnabled())return null;
 const {rate,samples}=pcm||chunksToPCM(chunks);if(!samples.length)return null;
 const requested=requestedAudioCodec(),resolved=resolvedAudioCodec(requested);
 if(resolved==='pcm')return {codec:'pcm16',requested,resolved,rate,samples:samples.length,data:base64FromBytes(bytesFromInt16(samples))};
 const target=ADPCM_CACHE_RATES[resolved],converted=resampleCachePCM(samples,rate,target);
 const encoded=encodeADPCM(converted);
 return {codec:'ima-adpcm',requested,resolved,rate:target,samples:encoded.samples,predictor:encoded.predictor,index:encoded.index,data:encoded.data};
}
function decodeSavedAudio(saved){if(Array.isArray(saved)&&saved.length){const decoded=chunksToPCM(saved);return decoded.samples.length?decoded:null;}if(saved&&saved.codec==='pcm16'&&typeof saved.data==='string'){return {rate:Number(saved.rate)||24000,samples:int16FromBytes(bytesFromBase64(saved.data))};}if(saved&&saved.codec==='ima-adpcm'&&(typeof saved.data==='string'||CNHybrid.binary(saved.data))){return {rate:Number(saved.rate)||24000,samples:decodeADPCM(saved)};}return null;}
function playPCM(rate,samples){const b=ctx.createBuffer(1,samples.length,rate),d=b.getChannelData(0);for(let i=0;i<samples.length;i++)d[i]=samples[i]/32768;const src=ctx.createBufferSource();src.buffer=b;src.playbackRate.value=Number(ui.querySelector('#rate').value);src.connect(ctx.destination);next=Math.max(next,ctx.currentTime+0.06);src.start(next);next+=b.duration/src.playbackRate.value;sources.add(src);src.onended=()=>sources.delete(src);}

let port=null,ready=false,request=false,queue=[],ctx=null,next=0,sources=new Set();
const speechEnabled=()=>ui?.querySelector('#speechenabled')?.checked!==false;
const cloud=()=>speechEnabled()&&['gemini','tts'].includes(ui.querySelector('#engine').value);
const ttsMode=()=>ui?.querySelector('#engine')?.value==='tts';
function selectedSpeechModel(){return ui.querySelector(ttsMode()?'#ttsmodel':'#model').value.trim();}
function syncSpeechEngine(){ui.querySelector('#speech-options').hidden=!speechEnabled();ui.querySelector('#cloudsettings').hidden=!cloud();ui.querySelector('#live-model-settings').hidden=ttsMode();ui.querySelector('#tts-model-settings').hidden=!ttsMode();ui.querySelector('#speech-off-note').hidden=speechEnabled()||!gptMode();ui.querySelector('#showcaption-label').hidden=!speechEnabled();syncInputModeRadios();}
// Own only pauses initiated by the reader. Never treat them as a user pause.
let heldVideo=null, heldCaption='', releasing=false, translationHold=null;
// DOM subtitles are only available at the current playback position. Pin the exact accepted cue while cloud audio is prepared.
let externalBuffer=null,externalNext=null;const EXTERNAL_BUFFER_TIMEOUT=45000;
// Startup is an explicit one-shot request, distinct from boundary holds and user pauses.
let startup=null;
const STARTUP_TIMEOUT=45000, STARTUP_TRACK_WAIT=5000;
function startupResume(v,message='',pinned=''){
 startup=null;wasPaused=false;
 if(message)status(message);
 if(!running||!v?.isConnected||v.ended||!v.paused)return;
 if(pinned&&cloud()){pending=cnSpeechText(pinned);last=pending;externalTextValid=true;changedAt=Date.now();syncSpeechWindow(v,pending);cloudSpeak(pending);}
 const startupJob=pinned?preparedSpeech.get(speechWindow?.audioKey):null;
 releasing=true;
 try{Promise.resolve(v.play()).then(()=>{if(startupJob)deliverSpeech(startupJob);}).catch(()=>status('自动恢复播放被浏览器阻止，请手动播放')).finally(()=>{releasing=false;});}
 catch(e){releasing=false;status('请手动恢复播放：'+e.message);}
}
function beginStartup(v){
 if(!v||v.ended)return;
 if(!speechEnabled()){startupResume(v);return;}
 // DOM-only captions may not exist until playback starts. Never wait on a nonexistent cue.
 const source=!gptMode()&&!picking?cnPlaybackSource(v):{cues:[],text:''};const timed=source.cues,text=source.text;
 if(picking||(!gptMode()&&!fileMode()&&!timed.length&&!cnDirect?.track&&!cnDirect?.controller&&(!text||cnErrorText(text)))){startupResume(v);return;}
 startup={v,deadline:Date.now()+STARTUP_TIMEOUT,trackDeadline:Date.now()+STARTUP_TRACK_WAIT,domText:!timed.length?text:''};
 wasPaused=false;
 if(!v.paused)v.pause();
 status('启动缓冲 · 正在准备最近一句字幕及语音');
}
function startupTick(v){
 const s=startup;if(!s)return false;
 if(s.v!==v||v.ended||!running){startup=null;return false;}
 if(!v.paused){startup=null;return false;}
 if(v.seeking)return true;
 if(Date.now()>=s.deadline){startupResume(v,'启动缓冲超时，继续播放');return true;}
 let text='',cue=null;
 if(gptMode()){
  timelineTick(v,true);
  cue=timeline.find(c=>c.end>v.currentTime);
  if(!cue){if(Date.now()>=s.trackDeadline)startupResume(v);return true;}
  const k=translationKey(cue,translationContext(v));
  if(rejectedCues.has(k)){startupResume(v,'启动缓冲失败，继续播放');return true;}
  text=cache.get(k)||'';
 }else {const source=cnPlaybackSource(v);
  if(source.cues.length){s.domText='';timelineTick(v,true,source.cues);cue=source.cues.find(c=>c.end>v.currentTime);if(!cue){startupResume(v);return true;}text=cue.text;}
  else {if(!manualMode()&&(cnDirect?.controller||cnDirect?.track)&&Date.now()<s.trackDeadline)return true;text=source.text||s.domText;if(text)s.domText=text;}
 }
 if(!text||cnErrorText(text)){
  if(!gptMode())startupResume(v);
  else status('启动缓冲 · 正在准备最近一句字幕及语音');
  return true;
 }
 if(!cloud()){startupResume(v);return true;}
 const key=audioKey(text,v);if(!gptMode()&&!cue)cnPrepareDirectAhead(v,text);else preparationOrder=[key,...preparationOrder.filter(k=>k!==key)];
 const job=prepareSpeech(text,v);pump();
 if(job?.state==='ready'&&!job.savePending){
  if(s.speechThrottled&&cue&&waitForSpeech()){
   // After a throttle, use a small reserve for closely spaced timed cues only.
   const upcoming=cnAudioAhead(gptMode()?timeline:cnDirectCues(v),v.currentTime);
   const reserve=upcoming.slice(1,3).filter(c=>c.start-v.currentTime<=3*(v.playbackRate||1));
   const context=gptMode()?translationContext(v):null;
   const pending=reserve.some(c=>{
    const t=context?cache.get(translationKey(c,context)):c.text;
    const next=t&&preparedSpeech.get(audioKey(t,v));
    return next&&['queued','loading','generating'].includes(next.state);
   });
   s.extraUntil??=Math.min(s.deadline-150,Date.now()+3500);
   if(pending&&Date.now()<s.extraUntil){status('启动缓冲 · 正在预读下一句语音');return true;}
  }else if(!gptMode()&&cue&&waitForSpeech()&&!job.fromCache){
   const following=preparedSpeech.get(preparationOrder[1]);
   if(following&&['loading','queued','generating'].includes(following.state)){
    const nextCue=cnDirectCues(v).find(c=>c.start>cue.start&&cnSpeechText(c.text)===following.text);
    const lead=nextCue?(nextCue.start-v.currentTime)*1000/(v.playbackRate||1):Infinity;
    if(lead<=(job.readyAt-job.createdAt)+300){
     s.extraUntil??=Math.min(s.deadline-150,Date.now()+2500);
     if(Date.now()<s.extraUntil){status('启动缓冲 · 正在预读下一句语音');return true;}
    }
   }
  }
  startupResume(v,'',!gptMode()&&!cue?s.domText:'');return true;
 }
 if(job?.state==='failed'){startupResume(v,'启动缓冲失败，继续播放');return true;}
 status('启动缓冲 · 正在准备最近一句字幕及语音');return true;
}

const waitForSpeech=()=>speechEnabled()&&!!ui?.querySelector('#waitspeech')?.checked;
// Only actual scheduled/playing audio can hold the video at a normal boundary.
const speechBusy=()=>speechEnabled()&&(cloud()?(sources.size>0||speaking):speaking);
function releaseHold(resume=true){
 const v=heldVideo;heldVideo=null;heldCaption='';translationHold=null;externalBuffer=null;externalNext=null;
 if(!v||!resume||!v.isConnected||v.ended||!v.paused)return;
 releasing=true;
 try{Promise.resolve(v.play()).catch(()=>status('自动恢复播放被浏览器阻止，请手动播放')).finally(()=>{releasing=false;});}
 catch(e){releasing=false;status('请手动恢复播放：'+e.message);}
}
function holdAtBoundary(v){
 if(!waitForSpeech()||!speechBusy()||v.paused||v.ended)return false;
 heldVideo=v;heldCaption=captionText;
 v.pause();status('等待当前字幕朗读结束 · 视频自动暂停');return true;
}
function serviceHold(v){
 if(!heldVideo)return false;
 if(heldVideo!==v){releaseHold(false);return false;}
 if(v.ended){releaseHold(false);return false;}
 if(externalBuffer){
  const hold=externalBuffer,job=hold.job;
  if(!v.paused||v.seeking||!waitForSpeech()||!cloud()||!jobCurrent(job)||!validPreparation(job)){releaseHold(v.paused&&!v.seeking);return true;}
  if(job.state==='ready'){
   // Read the pinned cue, not a DOM node which may disappear while paused.
   deliverSpeech(job,true);releaseHold();return true;
  }
  if(job.state==='failed'||Date.now()>=hold.deadline){
   // Same cloud failure policy for both subtitle sources: never switch voice engines.
   if(job.state==='failed')status('请求失败，未保存：'+(job.failure||'云端请求失败或超时'));
   else {job.window.holdExpired=true;status('启动缓冲超时，继续播放');}
   releaseHold();return true;
  }
  status(job.failure?'优先重试：'+job.failure:'等待当前句音频就绪 · 视频自动暂停');pump();return true;
 }
 if(translationHold){
  const h=translationHold;
  if(!v.paused||v.seeking){releaseHold(false);return false;}
  if(!waitForSpeech()||!gptMode()||speechWindow!==h.window||rejectedCues.has(h.key)){releaseHold();return true;}
  if(Date.now()>=h.deadline){status('启动缓冲超时，继续播放');releaseHold();return true;}
  const text=cnSpeechText(cache.get(h.key));
  if(text){
   if(!cloud()){releaseHold();return true;}
   // Keep the same pause across translation and synthesis; use the ordinary audio job.
   shown=h.key;speak(text);const job=preparedSpeech.get(speechWindow?.audioKey);
   if(!jobCurrent(job)){releaseHold();return true;}
   translationHold=null;externalBuffer={job,deadline:h.deadline};return serviceHold(v);
  }
  status(cueFailures.has(h.key)?'优先重试：'+cueFailures.get(h.key).reason:'预翻译 · 当前字幕尚未就绪');return true;
 }
 if(!waitForSpeech()){releaseHold();return true;}
 if(!speechBusy()){
  // A new DOM cue may vanish when we pause for the preceding cue. Promote the pinned text rather than scanning again.
  const nextCue=externalNext;externalNext=null;
  if(nextCue?.v===v&&v.paused&&!v.seeking&&cloud()&&!gptMode()){
   const text=nextCue.text;syncSpeechWindow(v,text);last=text;pending=text;speak(text);
   const job=preparedSpeech.get(speechWindow?.audioKey);
   if(jobCurrent(job)){externalBuffer={job,deadline:Date.now()+EXTERNAL_BUFFER_TIMEOUT};return true;}
  }
  releaseHold();return true;
 }
 if(!v.paused)v.pause();
 displayCaption(heldCaption,v);
 status('等待当前字幕朗读结束 · 视频自动暂停');return true;
}
let activeSpeech=null,speechRejectedText='',speechWindow=null,lookupSpeech=null,externalTextValid=false;
// Separate preparation from playback. One cloud request at a time, with a bounded rolling lookahead.
const preparedSpeech=new Map();let preparationOrder=[], preparationEpoch=0;
const AUDIO_SECONDS=60;
function cnAudioJobLimit(){return fullMobile()?64:128;}
// Shared speech input: preserve words, digits, punctuation and language.
function cnSpeechText(text){return norm(String(text??'').replace(/[\u200B\uFEFF\u202A-\u202E\u2066-\u2069]/g,''));}
// A blob-backed video scope may require a document query. Compute it once per batch.
function cnAudioContext(v){
 // Full-cache generation while the local reader is selected uses the configured Live voice.
 return {scope:videoScope(v),lang:outputLanguage(v),engine:ttsMode()?'tts':'gemini',
  speechModel:selectedSpeechModel(),voice:ui.querySelector('#voice').value};
}
function cnSpeechSetup(c){return {type:'setup',lang:c.lang,engine:c.engine,model:c.speechModel,voice:c.voice};}
function audioKey(text,v){return fullAudioKey(cnAudioContext(v),text);}
function validPreparation(job,current){
 if(!job||!running||!cloud()||job.v!==activeVideo||job.epoch!==preparationEpoch||job.revision!==cacheRevision)return false;
 const c=current||cnAudioContext(job.v),old=job.context;
 return !!c.lang&&c.lang===old.lang&&c.scope===old.scope&&c.engine===old.engine&&c.speechModel===old.speechModel&&c.voice===old.voice;
}
function prunePreparation(keys){const keep=new Set(keys);if(speechWindow?.audioKey)keep.add(speechWindow.audioKey);for(const [key,job] of preparedSpeech){if(!keep.has(key)&&job!==activeSpeech)preparedSpeech.delete(key);}}
function prepareSpeech(text,v,window=null,context=cnAudioContext(v)){
 if(!cloud()||!context.lang)return null;
 text=cnSpeechText(text);if(!text)return null;
 const key=fullAudioKey(context,text);let job=preparedSpeech.get(key);
 if(job&&validPreparation(job,context)){if(window)job.window=window;return job;}
 job={text,key,v,context,createdAt:Date.now(),lang:context.lang,window,revision:cacheRevision,epoch:preparationEpoch,state:'loading',chunks:[],transcript:'',bytes:0,oversize:false,sent:false,needsCloud:false,fromCache:false};
 preparedSpeech.set(key,job);
 (async()=>{const [saved]=await readSaved([key]);if(!validPreparation(job)||preparedSpeech.get(key)!==job)return;
  if(cnVerifiedAudio(saved,key)){job.record=saved;job.fromCache=true;job.state='ready';deliverSpeech(job);}
  else {job.state='queued';if(jobPlayable(job))cnHoldPendingAudio(job.window.v);}
  pump();
 })().catch(()=>{if(validPreparation(job)&&preparedSpeech.get(key)===job){job.state='queued';pump();}});
 return job;
}
function prepareAhead(v,candidates,keyFor,textFor=c=>cache.get(keyFor(c))){
 const entries=candidates.map(c=>({c,text:textFor(c)})).filter(x=>x.text&&!rejectedCues.has(keyFor(x.c)));
 cnQueueAhead(v,entries.map(x=>x.text));
}
function cnQueueAhead(v,texts){
 const context=cnAudioContext(v),keys=new Set(),limit=cnAudioJobLimit();
 for(const text of texts){
  const job=prepareSpeech(text,v,null,context);
  if(job)keys.add(job.key);
  if(keys.size>=limit)break;
 }
 preparationOrder=[...keys];prunePreparation(preparationOrder);pump();
}
// The same bounded audio lookahead is used by both subtitle sources.
function cnAudioHorizon(){const lookahead=ui.querySelector('#lookahead').value;return lookahead==='all'?180:Math.max(15,Math.min(180,Number(lookahead)||AUDIO_SECONDS));}
function cnAudioAhead(cues,pos){const end=pos+cnAudioHorizon();return cues.filter(c=>c.end>pos&&c.start<end).slice(0,cnAudioJobLimit());}
// For timed playback, the anchor is already authoritative. For a DOM-only cue,
// prefetch related timed cues only when a nearby cue matches the pinned text.
function cnPrepareDirectAhead(v,text,cues=null,anchorCue=null){
 if(!running||gptMode()||!cloud()||!v||v.ended||v.seeking||!cnDirectSelected(v))return;
 text=cnSpeechText(text);if(!text||cnErrorText(text))return;
 cues=cues===null?(manualMode()?cnManualTimeline(v,text):cnDirectCues(v)):cues;const pos=v.currentTime;
 const nearby=cues.filter(c=>c.end>pos-1.25&&c.start<=pos+1.25&&cnSpeechText(c.text)===text);
 const distance=c=>Math.max(0,c.start-pos,pos-c.end);
 const match=anchorCue&&!manualMode()&&cnSpeechText(anchorCue.text)===text&&cues.some(c=>c.start===anchorCue.start&&c.end===anchorCue.end&&cnSpeechText(c.text)===text)?anchorCue:nearby.reduce((best,c)=>!best||distance(c)<distance(best)?c:best,null);
 const live=cnPartialInfo.get(cues)?.live;
 const ahead=match?cnAudioAhead(cues,Math.max(pos,match.start)).filter(c=>c.start>=match.start):
  live===text?cnAudioAhead(cues,pos).filter(c=>c.start>pos):[];
 const texts=[text,...ahead.map(c=>cnSpeechText(c.text))].filter(t=>t&&!cnErrorText(t));
 cnQueueAhead(v,texts);
}
function cnPrepareDirectHold(v){
 if(!v.paused||!waitForSpeech()||!cloud()||v.seeking||v.ended)return;
 const w=speechWindow,queued=externalNext?.v===v?externalNext.text:'';
 const text=queued||externalBuffer?.job?.text||w?.cue?.text||(w?.v===v&&!w.cue?w.key:'');
 if(text)cnPrepareDirectAhead(v,text,null,queued?null:w?.cue);
}
function deliverSpeech(job,allowHeld=false){
 if(!jobPlayable(job,allowHeld)||job.state!=='ready'||job.window.played)return;
 try{
  const decoded=job.audio||decodeSavedAudio(job.record);
  if(!decoded?.samples?.length||(job.record&&decoded.samples.length!==job.record.samples))throw Error('Invalid audio cache');
  job.window.played=true;playPCM(decoded.rate,decoded.samples);
  if(job.fromCache||job.used){recordCacheHit(job.lang,'audio',CNProfile.stamp(job.context));renderCache();status('Gemini 读缓存：'+job.text);}else status('Gemini 朗读：'+job.text);
  job.used=true;
 }catch(e){job.state='failed';speechRejectedText=job.text;status('音频播放失败：'+e.message);}
}

function stopOutput(){generation++;speaking=false;synth?.cancel();for(const src of sources){try{src.stop()}catch{}}sources.clear();next=0;}
function cancel(){speechBlocked='';cnManualCache=null;externalBuffer=null;externalNext=null;speechRejectedText='';speechWindow=null;lookupSpeech=null;activeSpeech=null;queue=[];request=false;ready=false;preparationEpoch++;preparedSpeech.clear();preparationOrder=[];translationHold=null;if(port){const old=port;port=null;old.disconnect();}stopOutput();}
// Playback windows are unique per visit (including seeks/replays), not just text.
function syncSpeechWindow(v,key,cue=null){
 if((!key&&!speechWindow)||(speechWindow?.v===v&&speechWindow.key===key))return;
 speechWindow=key?{v,key,cue,lang:outputLanguage()}:null;
 lookupSpeech=null;queue=[];speechRejectedText='';stopOutput();
}
function jobCurrent(job){return !!job&&!!speechWindow&&job.window===speechWindow&&job.window.v===activeVideo&&validPreparation(job);}
function jobPlayable(job,allowHeld=false){
 if(!jobCurrent(job))return false;
 const w=job.window,v=w.v;if(!v.isConnected||v.ended||v.seeking)return false;
 // A hold lets already playing audio finish, but must not start late audio for an old cue.
 if(w.cue&&(v.currentTime<w.cue.start||v.currentTime>=w.cue.end))return false;
 if(v.paused)return !!(allowHeld&&externalBuffer?.job===job&&heldVideo===v);
 if(w.cue)return true;
 return waitForSpeech()||pending===w.key; // use the accepted cue; never rescan the page inside an audio callback
}
function playChunk(m){const raw=atob(m.data),a=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)a[i]=raw.charCodeAt(i);const hz=Number(/rate=(\d+)/.exec(m.mime)?.[1]||24000);const b=ctx.createBuffer(1,Math.floor(a.length/2),hz),d=b.getChannelData(0),v=new DataView(a.buffer);for(let i=0;i<d.length;i++)d[i]=v.getInt16(i*2,true)/32768;const src=ctx.createBufferSource();src.buffer=b;src.playbackRate.value=Number(ui.querySelector('#rate').value);src.connect(ctx.destination);next=Math.max(next,ctx.currentTime+0.06);src.start(next);next+=b.duration/src.playbackRate.value;sources.add(src);src.onended=()=>sources.delete(src);}
function validChunks(a){return Array.isArray(a)&&a.length>0&&a.length<=2048&&a.every(m=>m&&typeof m.data==='string'&&m.data.length>0&&m.data.length%4===0&&/^[A-Za-z0-9+/]*={0,2}$/.test(m.data)&&typeof m.mime==='string'&&/^audio\/pcm(?:;|$)/i.test(m.mime)&&((m.data.length/4*3-(m.data.endsWith('==')?2:m.data.endsWith('=')?1:0))%2===0)&&parseRate(m.mime)>=8000&&parseRate(m.mime)<=96000);}
function finishSpeech(){activeSpeech=null;request=false;pump();}
function sendCurrent(){if(!port||!ready||!activeSpeech||!validPreparation(activeSpeech)||activeSpeech.sent||!activeSpeech.needsCloud)return;activeSpeech.sent=true;port.postMessage({type:'read',text:activeSpeech.text});}
function retrySpeech(job,e){if(!validPreparation(job))return;job.chunks=[];job.transcript='';job.bytes=0;job.oversize=false;job.sent=false;job.needsCloud=false;job.failure=cnReason(e);job.failures=(job.failures||0)+(e?.api?.deferred?0:1);
 const delay=cnRetryDelay(e,Math.max(job.failures,1),300*job.failures);
 if(fullRateLimited(e)){
  speechUntil=Math.max(speechUntil,Date.now()+delay);
  if(startup)startup.speechThrottled=true;
 }
 if(cnPermanent(e)&&!CNCapacity.isQuota(e))speechBlocked=job.failure;
 if(!cnPermanent(e)&&job.failures<=CN_RETRIES){
  job.state='queued';job.retryAt=Date.now()+delay;
  if(jobCurrent(job)||e.api)status('优先重试：'+job.failure);
  cnSchedulePump(job);
 }else{job.state='failed';if(jobCurrent(job)||e.api)status('请求失败，未保存：'+job.failure);}
}
function rejectSpeech(job,e=cnFailure('异常语音：无音频或格式错误')){const p=port;port=null;ready=false;try{p?.disconnect();}catch{}retrySpeech(job,e);finishSpeech();}
function cloudFailed(p,message){if(port!==p)return;const job=activeSpeech;port=null;ready=false;try{p.disconnect();}catch{}retrySpeech(job,typeof message==='string'?Error(message):message);finishSpeech();}
let portVariant='';
function connect(){
 const config=activeSpeech.context,variant=CNProfile.stamp(config);
 if(port&&portVariant===variant)return;
 if(port){const stale=port;port=null;ready=false;stale.disconnect();}
 const p=makePort();port=p;portVariant=variant;p.onDisconnect.addListener(()=>cloudFailed(p,'Gemini 连接断开，请重新开始'));p.onMessage.addListener(m=>{
 if(port!==p)return;
 const job=activeSpeech;
 if(job&&!validPreparation(job)){port=null;ready=false;p.disconnect();finishSpeech();return;}
 if(m.type==='ready'){ready=true;sendCurrent();return;}
 if(m.type==='transcript'&&job?.sent){if(typeof m.text==='string')job.transcript=(job.transcript+m.text).slice(0,6000);return;}
 if(m.type==='audio'&&job?.sent){job.bytes+=typeof m.data==='string'?m.data.length:1900001;if(job.bytes<=1900000&&job.chunks.length<2048)job.chunks.push({data:m.data,mime:m.mime});else job.oversize=true;return;}
 if(m.type==='done'&&job?.sent){
  let audio;try{if(!!m.tts!==(job.context.engine==='tts'))throw cnFailure('语音引擎与请求不符');audio=cnAudioCheck(job.text,job.transcript,job.chunks,job.oversize);}catch(e){rejectSpeech(job,e);return;}
  // A late valid response remains useful as a cache, but may never play in a different window.
  if(cacheEnabled()&&job.revision===cacheRevision){try{const packed=packCachedAudio(job.chunks,audio);if(packed){const saved=writeSaved([[job.key,{...packed,variant:CNProfile.stamp(job.context),verified:m.tts?'tts-response-v1':'live-response-v2',transcript:job.transcript}]]);if(saved){job.savePending=true;saved.finally(()=>{job.savePending=false;});}}}catch{cacheFailure();}}
  job.chunks=[];if(validPreparation(job)){job.audio=audio;job.readyAt=Date.now();job.state='ready';deliverSpeech(job);}else job.state='failed';
  finishSpeech();return;
 }
 if(m.type==='error')cloudFailed(p,cnCloudError(m,ttsMode()?'Gemini TTS':'Gemini Live'));
 });p.postMessage(cnSpeechSetup(config));}
// Network generation is serial, but cache lookup and verified playback are independent.
function pump(){
 if(request||!running||!cloud())return;
 const current=preparedSpeech.get(speechWindow?.audioKey);const keys=[...new Set([jobCurrent(current)?current.key:null,...preparationOrder].filter(Boolean))];
 const context=cnAudioContext(activeVideo);
 for(const key of keys){const job=preparedSpeech.get(key);if(!validPreparation(job,context))continue;
  if(job.state==='loading')return; // Prefer the closest cue over later cues.
  if(job.state!=='queued')continue;if(Date.now()<(job.retryAt||0)){if(jobCurrent(job))return;continue;}if(shareFullAudio(job))return;
  if(speechBlocked){job.state='failed';job.failure=speechBlocked;continue;}
  if(Date.now()<speechUntil)return;
  activeSpeech=job;request=true;job.needsCloud=true;job.state='generating';
  try{connect();sendCurrent();}catch(e){if(port)cloudFailed(port,e.message);else rejectSpeech(job);}return;
 }
}
function cloudSpeak(text){
 const w=speechWindow;if(!w||!running)return;w.audioKey=audioKey(text,w.v);
 if(!gptMode()&&!w.cue)cnPrepareDirectAhead(w.v,text);
 const job=prepareSpeech(text,w.v,w);if(!job)return;
 if(job.state==='failed'){status('请求失败，未保存：'+(job.failure||'云端请求失败或超时'));return;}
 deliverSpeech(job);pump();
}


function restore(){if(snapshot){snapshot.v.muted=snapshot.muted;try{snapshot.v.volume=snapshot.volume;}catch{}snapshot=null;}}
function audio(){restore();const v=video();if(!v)return;activeVideo=v;if(!speechEnabled())return;snapshot={v,muted:v.muted,volume:v.volume};const level=Number(ui.querySelector('#volume').value);if(level===0)v.muted=true;else{v.muted=false;try{v.volume=snapshot.volume*level;if(Math.abs(v.volume-snapshot.volume*level)>0.05)status("浏览器限制网页音量调节，请手动调整");}catch{}}}
function stop(resume=true){cnLoadedDOMCache=null;cnTranscriptCache=null;const win=ui?.querySelector('#window-info');if(win)win.hidden=true;cnDirectRestore(cnDirect);cnDirect=null;startup=null;externalImportSerial++;resetExternalProbe();running=false;picking=false;releaseHold(resume!==false);resetTimeline();cancel();restore();last='';pending='';status('已停止');if(ui)ui.querySelector('#start').textContent=I.t('开始',interfaceLanguage);}
function speak(text){if(!speechEnabled()||!text)return;speechRejectedText='';if(cloud()){cloudSpeak(text);return;}localSpeak(text);}
function localSpeak(text){const lang=outputLanguage();const u=new SpeechSynthesisUtterance(text);u.lang=lang;u.rate=Number(ui.querySelector('#rate').value);const voices=synth.getVoices();const voice=voices.find(v=>v.lang.toLowerCase()===lang.toLowerCase())||voices.find(v=>v.lang.startsWith(lang.split('-')[0]));if(voice)u.voice=voice;const g=++generation;speaking=true;const watchdog=setTimeout(()=>{if(g===generation&&speaking){speaking=false;synth.cancel();status("系统语音超时，请重新点击开始");}},Math.max(15000,text.length*550));u.onend=()=>{clearTimeout(watchdog);if(g===generation)speaking=false;};u.onerror=e=>{clearTimeout(watchdog);if(g===generation){speaking=false;status('语音错误：'+e.error);}};synth.speak(u);status('朗读：'+text);}
// Timed subtitle pretranslation. No network interception or media downloading.
let imported=[], importedScope='', cache=new Map(), cacheSource=new Map(), batchBusy=false, retryAt=0, timelineEpoch=0, shown='', sourceVideo=null, scanAt=0, timeline=[], preError='';
const gptMode=()=>ui.querySelector('#inputmode').value==='gpt';
function syncInputModeRadios(){if(!ui)return;renderOriginalLanguage();const field=ui.querySelector('#inputmode'),external=field?.value!=='gpt';const ext=ui.querySelector('#modeexternal'),gpt=ui.querySelector('#modegpt');if(ext)ext.checked=external;if(gpt)gpt.checked=!external;const language=ui.querySelector('#output-language-settings');if(language){language.hidden=external;ui.querySelector('#direct-language-settings').hidden=!external;renderDirectLanguage();}const note=ui.querySelector('#speech-off-note');if(note)note.hidden=speechEnabled()||external;}
function setInputMode(mode){const field=ui?.querySelector('#inputmode');if(!field)return;if(field.value===mode){syncInputModeRadios();return;}field.value=mode;syncInputModeRadios();field.dispatchEvent(new Event('change',{bubbles:true}));}
function cleanCue(t){return norm(String(t||'').replace(/<[^>]*>/g,''));}
// Plain, self-contained TTML/DFXP/IMSC text with explicit paragraph times. No image subtitles,
// segmented manifests, external entities, or inherited/animated timing.
function cnTTMLTime(value,tickRate=0){const s=String(value||'').trim();let m=s.match(/^(\d+):(\d{2}):(\d{2})(?:\.(\d+))?$/);if(m&&Number(m[2])<60&&Number(m[3])<60)return Number(m[1])*3600+Number(m[2])*60+Number(m[3])+Number('0.'+(m[4]||'0'));m=s.match(/^(\d+(?:\.\d+)?)(ms|s|m|h|t)$/);return m?Number(m[1])*({ms:.001,s:1,m:60,h:3600,t:tickRate>0?1/tickRate:NaN}[m[2]]):NaN;}
function cnImportLines(raw,part,xml=false){
 const body=xml?raw:String(raw).replace(/<br\s*\/?\s*>/gi,'\n');
 const lines=body.split(/\n+/).map(xml?norm:cleanCue).filter(Boolean);
 return part==='first'?lines[0]:part==='last'?lines.at(-1):norm(lines.join(' '));
}
function cnParseTTML(s,part){
 if(s.length>8*1024*1024||/<!DOCTYPE|<!ENTITY/i.test(s))return [];
 const doc=new DOMParser().parseFromString(s,'application/xml'),root=doc.documentElement;
 if(root?.localName!=='tt'||doc.getElementsByTagName('parsererror').length)return [];
 const ns='http://www.w3.org/XML/1998/namespace',language=root.getAttributeNS(ns,'lang')||root.getAttribute('xml:lang')||'';
 const tickRate=Number(root.getAttributeNS('http://www.w3.org/ns/ttml#parameter','tickRate')||root.getAttribute('ttp:tickRate')||0);
 const out=[];Object.defineProperty(out,'language',{value:language});
 const textOf=n=>n.nodeType===3||n.nodeType===4?n.nodeValue:n.localName==='br'?'\n':Array.from(n.childNodes).map(textOf).join('');
 for(const p of doc.getElementsByTagNameNS('*','p')){
  let unsafe=false;for(let n=p.parentElement;n;n=n.parentElement)if(['begin','end','dur'].some(a=>n.hasAttribute(a))||n.getAttribute('timeContainer')==='seq'){unsafe=true;break;}
  if(unsafe||p.getAttribute('timeContainer')==='seq'||Array.from(p.getElementsByTagName('*')).some(n=>['begin','end','dur'].some(a=>n.hasAttribute(a))||n.localName==='image'))continue;
  const ownLang=p.getAttributeNS(ns,'lang');if(ownLang&&language&&cnSourceTag(ownLang)!==cnSourceTag(language))continue;
  const start=cnTTMLTime(p.getAttribute('begin'),tickRate),endAttr=p.getAttribute('end'),end=endAttr?cnTTMLTime(endAttr,tickRate):start+cnTTMLTime(p.getAttribute('dur'),tickRate),text=cnImportLines(textOf(p),part,true);
  if(Number.isFinite(start)&&Number.isFinite(end)&&start>=0&&end>start&&text)out.push({start,end,text});
 }
 return out.sort((a,b)=>a.start-b.start);
}

function parseSubtitle(s,part='both'){if(/^\s*(?:\uFEFF)?(?:<\?xml[^>]*\?>\s*)?<(?:[\w-]+:)?tt(?:\s|>)/i.test(s))return cnParseTTML(s,part);const time=x=>{const a=x.replace(',','.').split(':').map(Number);return a.reduce((n,v)=>n*60+v,0);};return s.replace(/^\uFEFF/,'').replace(/\r/g,'').split(/\n\s*\n/).flatMap(block=>{const lines=block.split('\n');const i=lines.findIndex(x=>x.includes('-->'));if(i<0)return [];const m=lines[i].match(/([\d:. ,]+)\s*-->\s*([\d:.,]+)/);if(!m)return [];const start=time(m[1].trim()),end=time(m[2]);const text=cnImportLines(lines.slice(i+1).join('\n'),part);return Number.isFinite(start)&&end>start&&text?[{start,end,text}]:[];}).sort((a,b)=>a.start-b.start);}
function collect(v,allowPartial=true){if(!v){cnOriginalInfo=null;renderOriginalLanguage();return [];}if(imported.length&&importedScope===videoScope(v)){if(cnDirect){cnDirectRestore(cnDirect);cnDirect=null;}if(cnOriginalInfo?.imported!==imported||cnOriginalInfo.v!==v||cnOriginalInfo.src!==(v.currentSrc||'')){cnSetOriginalInfo(v,imported);cnOriginalInfo.imported=imported;}return imported;}
 const cues=cnReadTimedCues(v,'gpt');
 if(!allowPartial||cnDirect?.file)return cues;
 const selected=cnBestTimeline(v,cues,true),info=cnPartialInfo.get(selected);
 if(info){
  cnOriginalInfo={v,scope:videoScope(v),src:v.currentSrc||'',lang:info.lang,partial:true,method:info.tagged?'label':'estimate'};
  renderOriginalLanguage();
 }else if(cnOriginalInfo?.partial)cnSetOriginalInfo(v,cues,cnDirect?.track,cnDirect?.element);
 return selected;
}
const cueKey=c=>JSON.stringify([c.start,c.end,c.text]);
function resetTimeline(clear=false){translationBlocked=null;rejectedCues.clear();cueFailures.clear();speechRejectedText='';timelineEpoch++;batchBusy=false;retryAt=0;preError='';shown='';scanAt=0;timeline=[];if(clear){cache.clear();cacheSource.clear();}hideCaption();}
let captionBox=null,captionNode=null,captionText='',captionVideo=null;
function hideCaption(){captionText='';captionVideo=null;if(captionBox){captionBox.hidden=true;captionBox.style.display='none';}if(captionNode)captionNode.textContent='';}
function displayCaption(text,v){
 if(!gptMode()||!text||!v||v.ended){hideCaption();return;}
 captionText=text;captionVideo=v;
 if(speechEnabled()&&!ui.querySelector('#showcaption').checked){if(captionBox){captionBox.hidden=true;captionBox.style.display='none';}return;}
 if(!captionBox){
  captionBox=document.createElement('div');captionBox.setAttribute('aria-hidden','true');
  captionBox.style.cssText='position:fixed;z-index:2147483646;pointer-events:none;box-sizing:border-box;margin:0;padding:0;border:0;transform:translateY(-100%);';
  const shadow=captionBox.attachShadow({mode:'closed'});captionNode=document.createElement('div');
  captionNode.style.cssText='box-sizing:border-box;text-align:center;color:white;background:#000c;border-radius:5px;padding:5px 10px;font:600 20px/1.4 system-ui;white-space:pre-wrap;overflow-wrap:anywhere;';shadow.append(captionNode);
 }
 const parent=document.fullscreenElement||document.documentElement;
 if(captionBox.parentNode!==parent)parent.append(captionBox);
 const r=v.getBoundingClientRect();
 if(r.width<=0||r.height<=0){captionBox.hidden=true;captionBox.style.display='none';return;}
 captionBox.style.left=(r.left+r.width*.1)+'px';captionBox.style.width=(r.width*.8)+'px';captionBox.style.top=(r.bottom-Math.min(55,r.height*.15))+'px';
 captionNode.style.fontSize=Math.max(12,Math.min(20,r.width/28))+'px';captionNode.style.maxHeight=Math.max(16,r.height*.65)+'px';captionNode.style.overflow='hidden';
 if(captionNode.textContent!==text)captionNode.textContent=text;
 captionBox.hidden=false;captionBox.style.display='block';
}
// Full-video cache: independent bounded pipeline, persistent checks.
let fullJob=null,fullState={phase:'checking',total:0,text:0,audio:0},fullCheckSerial=0,fullChecking=false,fullDirty=true,fullLastCheck=0,fullLastPoll=0,fullSignature='',fullAudioPending=new Map();
const fullDelay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function fullContext(v){return {...translationContext(v),direct:!gptMode(),sourceChoice:cnSourceChoice(),speech:speechEnabled(),mediaSrc:v.currentSrc||'',detection:ui.querySelector('#detectmode').value,...cnAudioContext(v)};}
function fullContextId(c){return JSON.stringify([c.scope,c.lang,c.model,c.sourceLang,c.engine,c.speechModel,c.voice,c.mediaSrc,c.direct,c.speech,c.direct?c.detection:c.sourceChoice]);}
function fullAudioKey(c,text){return mediaKey('audio',c.scope,CNProfile.settings(c),cnSpeechText(text));}
function fullOrdered(cues,pos){return [...cues.filter(c=>c.end>pos),...cues.filter(c=>c.end<=pos)];}
function fullSnapshot(v){const cues=(!gptMode()?cnDirectSnapshot(v):collect(v,false)).filter(c=>Number.isFinite(c.start)&&Number.isFinite(c.end)&&c.end>c.start),context=fullContext(v),importedTrack=context.direct?fileMode():imported.length>0&&importedScope===context.scope;if(!context.direct)context.sourceLang=cnOriginalHint(v);return {v,cues,context,importedTrack,signature:JSON.stringify([fullContextId(context),importedTrack,cues.map(cueKey)])};}
function fullRefresh(){fullDirty=true;}
function fullValid(job){return fullJob===job&&!job.cancelled&&job.revision===cacheRevision&&cacheEnabled()&&!cacheDeleting&&job.v.isConnected&&video()===job.v&&fullContextId(fullContext(job.v))===fullContextId(job.context);}
function fullAssert(job){if(!fullValid(job)||job.pipelineFailed)throw Error('Full cache cancelled');}
function fullRender(){const out=ui?.querySelector('#fullcachestatus'),btn=ui?.querySelector('#fullcachebtn');if(!out||!btn)return;const s=fullState,t=x=>I.t(x,interfaceLanguage),label={'zh-CN':'中文','ja-JP':'日本語','en-US':'English'}[outputLanguage()]||outputLanguage();
 const names={checking:'正在检查全片缓存',missing:'尚未取得完整字幕轨',empty:'无已验证缓存',partial:'部分缓存',complete:s.importedTrack?'完整缓存（导入字幕）':'已取得字幕全部缓存',working:'正在全片缓存',cancelled:'已停止全片缓存',error:'全片缓存未完成',disabled:'缓存已关闭',notneeded:'无需生成缓存'};
 const counts=s.total?' · '+t(gptMode()?'字幕记录':'已取得字幕')+' '+s.text+'/'+s.total+(speechEnabled()?' · '+t('音频记录')+' '+s.audio+'/'+s.total:''):'';
 out.textContent=label+' · '+t(names[s.phase]||names.checking)+counts+(fullJob&&s.phase==='working'&&speechEnabled()?' · '+t('音频并发')+' '+(fullJob.activeCount||0)+'/'+fullJob.speechLimit+' · '+t('前方连续缓存')+' '+Math.floor(fullJob.buffer||0)+' '+t('秒'):'')+(s.detail?' · '+t(s.detail):'')+(fullJob&&s.phase==='working'&&fullJob.lastFailure?' · '+t(fullJob.lastFailure):'');out.style.color=s.phase==='complete'?'#a6d8aa':s.phase==='error'?'#ffb486':'';cnReportFullNotice(s,fullJob);
 btn.textContent=t(fullJob?'停止全片缓存':speechEnabled()?'一键缓存全片字幕＋音频':'一键缓存全片译文');btn.disabled=!preferencesReady||cacheDeleting||(!fullJob&&(!cacheEnabled()||(!speechEnabled()&&!gptMode())));
 ui.querySelector('#full-cloud-note').hidden=!speechEnabled();const note=ui.querySelector('#fullcachenote');if(note)note.textContent=!speechEnabled()?t(gptMode()?'仅缓存译文，不生成音频。':'已有字幕且语音关闭，无需生成缓存。'):gptMode()?t('全片缓存独立于播放预读。批量翻译，按连续缓存、生成速度和设备负载动态调整音频并发（最多2路，限流后1路），逐句验证后保存。仅处理已取得的字幕；动态字幕可能不完整。按当前语言、模型和音色检查；系统语音不能保存音频。'):t('全片缓存：已有字幕直接生成音频，GPT 模式先翻译。仅处理已取得的字幕；动态字幕可能不完整。');
}
// Inspect persistent storage directly, not the transient playback map. Audio flags are returned without transferring audio payloads.
async function fullInspect(keys){if(!keys.length)return [];const result=await cacheBackend('inspect',keys);if(!Array.isArray(result)||result.length!==keys.length)throw Error('Cache inspection failed');return result;}
async function fullAudioFlags(keys){const flags=[];for(let i=0;i<keys.length;i+=6)flags.push(...await fullInspect(keys.slice(i,i+6)));return flags;}
async function fullScan(snapshot,valid=()=>true,onCue=null){let text=0,audio=0;const {cues,context}=snapshot;for(let i=0;i<cues.length;i+=24){if(!valid())return null;const part=cues.slice(i,i+24),values=context.direct?part.map(c=>c.text):await fullInspect(part.map(c=>translationKey(c,context)));if(!valid())return null;const keys=[];for(const value of values){if(typeof value==='string'&&value){text++;keys.push(fullAudioKey(context,value));}}const flags=context.speech===false?[]:await fullAudioFlags(keys);audio+=flags.filter(x=>x===true).length;if(!valid())return null;if(onCue){let j=0;for(let k=0;k<part.length;k++){const hasText=typeof values[k]==='string'&&!!values[k];onCue(part[k],hasText,hasText&&flags[j++]===true);}}await fullDelay(0);}return {total:cues.length,text,audio,textOnly:context.speech===false,importedTrack:snapshot.importedTrack};}
function fullResult(counts,detail=''){const {total,text,audio}=counts;return {...counts,phase:!total?'missing':text===total&&(counts.textOnly||audio===total)?'complete':text||audio?'partial':'empty',detail};}
// Full-cache-only pipeline. Ordinary playback keeps its own lookahead and connection.
const FULL_BATCH_SIZE=24,FULL_BATCH_CHARS=10000;
function fullBatches(cues){const out=[];let batch=[],chars=0;for(const cue of cues){const n=cue.text.length;if(batch.length&&(batch.length>=FULL_BATCH_SIZE||chars+n>FULL_BATCH_CHARS)){out.push(batch);batch=[];chars=0;}batch.push(cue);chars+=n;}if(batch.length)out.push(batch);return out;}
// Adaptive full-cache concurrency. The playback pipeline is deliberately separate.
function fullMobile(){const n=globalThis.navigator;return /iPhone|iPad|iPod|Android|Mobile/i.test(n?.userAgent||'')||((n?.maxTouchPoints||0)>1&&/Mac/i.test(n?.platform||''));}
function fullConcurrency(){return 1;}
function fullMaxConcurrency(){return 2;}
function fullBuffer(job){const pos=Number(job.v.currentTime)||0;let end=pos;for(const cue of job.cues){if(cue.end<=pos)continue;if(!job.audioReady.has(cue))return Math.max(0,Math.min(600,cue.start-pos));end=Math.max(end,cue.end);}return Math.max(0,Math.min(600,end-pos));}
function fullBufferCap(job){return job.rateLocked?1:fullMaxConcurrency();}
function fullResetSample(job,now=Date.now()){job.sample={level:job.speechLimit,start:now,done:0,ok:0};}
function fullTarget(job,now=Date.now()){const cap=fullBufferCap(job);if(job.speechLimit>cap){job.speechLimit=cap;job.baseline=null;fullResetSample(job,now);}return job.speechLimit;}
function fullTune(job,result,now=Date.now()){
 const cap=fullBufferCap(job);fullTarget(job,now);if(job.rateLocked)return;
 const lag=Math.max(result.lag||0,job.codecLag||0);job.codecLag=0;
 if(lag>(fullMobile()?80:120)){job.speechLimit=Math.max(1,job.speechLimit-1);job.cooldown=now+15000;job.baseline=null;fullResetSample(job,now);return;}
 if(!result.generated)return;
 if(!result.saturated){fullResetSample(job,now);return;}
 if(!job.sample||job.sample.level!==job.speechLimit)fullResetSample(job,now);
 const s=job.sample;s.done++;if(result.ok)s.ok++;const elapsed=now-s.start;
 if(elapsed<2500||s.done<4)return;
 const rate=s.ok*60000/Math.max(1,elapsed);const failed=s.done-s.ok;
 if(failed>=2&&failed/s.done>=.25){job.speechLimit=Math.max(1,job.speechLimit-1);job.baseline=null;job.cooldown=now+15000;fullResetSample(job,now);return;}
 if(job.baseline&&job.speechLimit>job.baseline.level&&rate<job.baseline.rate*.90){job.speechLimit=Math.min(cap,job.baseline.level);job.baseline=null;job.cooldown=now+30000;fullResetSample(job,now);return;}
 if(s.ok>=4&&failed===0&&now>=(job.cooldown||0)&&job.speechLimit<cap){job.baseline={level:job.speechLimit,rate};job.speechLimit=Math.min(cap,job.speechLimit+(fullMobile()?1:2));}
 else if(!job.baseline||job.baseline.level!==job.speechLimit)job.baseline={level:job.speechLimit,rate};
 fullResetSample(job,now);
}
function fullMark(job,cue,hasText,hasAudio){if(hasText)job.textReady.add(cue);else job.textReady.delete(cue);if(hasAudio)job.audioReady.add(cue);else job.audioReady.delete(cue);fullState.text=job.textReady.size;fullState.audio=job.audioReady.size;}
function fullPriority(cue,pos){return cue.end>pos?Math.max(0,cue.start-pos):1e12+cue.start;}
function fullItemPriority(item,pos){return item.cues.reduce((best,c)=>Math.min(best,fullPriority(c,pos)),Infinity);}
function fullJobStatus(job){job.buffer=fullBuffer(job);job.cap=fullBufferCap(job);fullRender();}
function fullCloseLane(lane){if(lane.closeSpeech)lane.closeSpeech();if(lane.speechPort){const p=lane.speechPort;lane.speechPort=null;try{p.disconnect();}catch{}}}
function fullCloseLanes(job){for(const lane of job.lanes||[])fullCloseLane(lane);}
function fullReleasePending(job){for(const [key,task] of pendingTranslations)if(task.owner===job)pendingTranslations.delete(key);for(const [key,task] of job.audioTasks||[])if(fullAudioPending.get(key)===task)fullAudioPending.delete(key);}
function fullRateLimited(e){if(e?.api)return ['rate','busy'].includes(e.api.kind);return /\b(?:429|1013)\b|resource.exhausted|rate.limit|too many requests|too many (?:concurrent )?(?:sessions|connections)|concurren(?:t|cy).*limit|quota exceeded/i.test(String(e?.message||e||''))&&!CNCapacity.isQuota(e);}
// Sleep outside the worker. Cancellation must not leave a long-running API request.
async function fullWaitUntil(job,until){
 while(until>Date.now()){fullAssert(job);await fullDelay(Math.min(1000,until-Date.now()));}
 fullAssert(job);
}
// Split malformed batches only. Permanent failures do not consume retries.
async function fullTranslateBatch(job,batch,retried=false){try{return await fullTranslate(job,batch);}catch(e){fullAssert(job);if(cnPermanent(e))throw e;const malformed=cnReason(e)==='异常翻译：返回格式不符';if(malformed&&batch.length>1){const mid=Math.ceil(batch.length/2);return [...await fullTranslateBatch(job,batch.slice(0,mid)),...await fullTranslateBatch(job,batch.slice(mid))];}if(!retried){job.lastFailure=cnReason(e);fullState.detail='异常记录优先重试';fullJobStatus(job);await fullWaitUntil(job,Date.now()+cnRetryDelay(e,1,500));fullAssert(job);return fullTranslateBatch(job,batch,true);}if(malformed)return batch.map(()=> '');throw e;}}
function fullStop(){const job=fullJob;if(!job)return;job.cancelled=true;fullJob=null;fullCheckSerial++;fullReleasePending(job);fullCloseLanes(job);fullState={...fullState,phase:'cancelled'};fullRefresh();fullRender();}
function fullPoll(force=false){if(!ui||!preferencesReady||cacheDeleting)return;const now=Date.now();if(!force&&now-fullLastPoll<3000)return;fullLastPoll=now;const v=video();
 if(fullJob){if(!fullValid(fullJob))fullStop();else return;}
 if(!running&&v&&!picking){
  if(gptMode())cnWindowStatus(v,collect(v));
  else cnDirectStatus(v,cnDirectCues(v));
 }
 if(!cacheEnabled()){if(!v||!gptMode())renderOriginalLanguage();fullCheckSerial++;fullState={phase:'disabled',total:0,text:0,audio:0};fullRender();return;}
 if(!speechEnabled()&&!gptMode()){fullCheckSerial++;fullSignature='';fullState={phase:'notneeded',total:0,text:0,audio:0};fullRender();return;}
 if(!v){const report=ui.querySelector('#window-info');if(report)report.hidden=true;fullCheckSerial++;fullSignature='';fullState={phase:'missing',total:0,text:0,audio:0};fullRender();return;}
 let snapshot;try{snapshot=fullSnapshot(v);}catch{fullState={phase:'missing',total:0,text:0,audio:0};fullRender();return;}
 const changed=snapshot.signature!==fullSignature;if(changed){fullSignature=snapshot.signature;fullCheckSerial++;fullDirty=true;fullState={phase:'checking',total:snapshot.cues.length,text:0,audio:0};fullRender();}
 if(!snapshot.cues.length){fullState={phase:'missing',total:0,text:0,audio:0};fullRender();return;}
 if(fullChecking||(!changed&&!force&&now-fullLastCheck<(fullDirty?6000:30000)))return;
 fullChecking=true;fullDirty=false;fullLastCheck=now;const serial=++fullCheckSerial,valid=()=>serial===fullCheckSerial&&!fullJob&&!cacheDeleting&&cacheEnabled()&&video()===v&&fullContextId(fullContext(v))===fullContextId(snapshot.context);
 fullScan(snapshot,valid).then(counts=>{if(counts&&valid()){fullState=fullResult(counts);fullRender();}}).catch(()=>{if(valid()){fullState={phase:'error',total:snapshot.cues.length,text:0,audio:0,detail:'缓存检查失败'};fullRender();}}).finally(()=>{fullChecking=false;});
}
// Writes are tracked so deletion cannot race a cancelled full-cache write.
async function fullWrite(job,records){fullAssert(job);if(!records.length)return;const p=cacheBackend('write',records);cacheWrites.add(p);try{await p;}finally{cacheWrites.delete(p);}fullAssert(job);for(const [k,v] of records)memoryPut(k,v);fullRefresh();}
async function fullTranslate(job,batch){const c=job.context;if(c.direct){fullAssert(job);return batch.map(x=>cnErrorText(x.text)?"":x.text);}const keys=batch.map(x=>translationKey(x,c));const values=await cacheBackend('read',keys);fullAssert(job);const texts=new Map(),upgrades=[],missing=[];
 for(let i=0;i<keys.length;i++){const v=values[i];if(cnTrustedText(v))texts.set(keys[i],v.text);else if(typeof v==='string'&&!cnErrorText(v)){texts.set(keys[i],v);upgrades.push([keys[i],cnTextRecord(v)]);}else missing.push(i);}
 await fullWrite(job,upgrades);const fresh=[],seen=new Set(),jobs=new Map();for(const i of missing){const k=keys[i],existing=pendingTranslations.get(k);if(existing?.revision===job.revision)jobs.set(k,existing);else if(!seen.has(k)){seen.add(k);fresh.push(i);}}
 if(fresh.length){const task={revision:job.revision,owner:job,promise:null};task.promise=(async()=>{const r=await sendMessage({type:'translate-cues',lang:c.lang,model:c.model,sourceLang:job.context.sourceLang,sourceManual:cnSourceChoice()!=='auto',cues:fresh.map((i,id)=>({id,text:batch[i].text}))});fullAssert(job);if(!r||r.error)throw cnCloudError(r,'OpenAI GPT');if(!Array.isArray(r.items)||r.items.length!==fresh.length||fresh.some((_,id)=>r.items.filter(x=>x.id===id&&typeof x.text==='string').length!==1))throw Error('Invalid translation batch');const records=r.items.filter(x=>!cnErrorText(x.text)).map(x=>[keys[fresh[x.id]],x.text]);await fullWrite(job,records.map(([k,t])=>[k,cnTextRecord(t)]));return new Map(records);})().finally(()=>{for(const i of fresh)if(pendingTranslations.get(keys[i])===task)pendingTranslations.delete(keys[i]);});task.promise.catch(()=>{});for(const i of fresh){pendingTranslations.set(keys[i],task);jobs.set(keys[i],task);}}
 for(const i of missing){const task=jobs.get(keys[i]);if(!task)continue;const result=await task.promise;const text=result.get(keys[i]);if(text)texts.set(keys[i],text);}fullAssert(job);await Promise.allSettled([...cacheWrites]);fullAssert(job);return batch.map((_,i)=>texts.get(keys[i])||'');
}
// Independent Gemini Live session: no playback, only verified audio is committed.
function fullSpeak(job,text,lane){text=cnSpeechText(text);fullAssert(job);return new Promise((resolve,reject)=>{let p=lane.speechPort,settled=false,chunks=[],transcript='',bytes=0,oversize=false;const finish=(err,value)=>{if(settled)return;settled=true;clearTimeout(timer);lane.speechReceiver=null;lane.closeSpeech=null;if(err){if(lane.speechPort===p)lane.speechPort=null;try{p?.disconnect();}catch{}reject(err);}else resolve(value);};const timer=setTimeout(()=>finish(Error('Gemini timeout')),47000);lane.closeSpeech=()=>finish(Error('Full cache cancelled'));
 const receive=m=>{if(settled)return;if(!fullValid(job)){finish(Error('Full cache cancelled'));return;}if(m.type==='ready'){try{p.postMessage({type:'read',text});}catch(e){finish(e);}return;}if(m.type==='error'){finish(cnCloudError(m,ttsMode()?'Gemini TTS':'Gemini Live'));return;}if(m.type==='transcript'){if(typeof m.text==='string')transcript=(transcript+m.text).slice(0,6000);return;}if(m.type==='audio'){bytes+=typeof m.data==='string'?m.data.length:1900001;if(bytes<=1900000&&chunks.length<2048)chunks.push({data:m.data,mime:m.mime});else oversize=true;return;}if(m.type==='done'){try{if(!!m.tts!==(job.context.engine==='tts'))throw cnFailure('语音引擎与请求不符');const codecStart=Date.now();const pcm=cnAudioCheck(text,transcript,chunks,oversize);const packed=packCachedAudio(chunks,pcm);const record=packed&&{...packed,variant:CNProfile.stamp(job.context),verified:m.tts?'tts-response-v1':'live-response-v2',transcript};job.codecLag=Math.max(job.codecLag||0,Date.now()-codecStart);if(!cnVerifiedAudio(record,fullAudioKey(job.context,text)))throw cnFailure('异常语音：编码失败');finish(null,record);}catch(e){finish(e.cnReason?e:cnFailure('异常语音：编码失败'));}}};
 try{lane.speechReceiver=receive;if(!p){p=makePort();lane.speechPort=p;const own=p;p.onMessage.addListener(m=>{if(lane.speechPort===own)lane.speechReceiver?.(m);});p.onDisconnect.addListener(()=>{if(lane.speechPort===own){lane.speechPort=null;lane.speechReceiver?.({type:'error',error:'Gemini disconnected'});}});p.postMessage(cnSpeechSetup(job.context));}else p.postMessage({type:'read',text});}catch(e){finish(e);}
 });}
async function fullPrepareAudio(job,text,lane){const key=fullAudioKey(job.context,text);fullAssert(job);if((await fullInspect([key]))[0]===true)return true;fullAssert(job);
 // Do not duplicate a currently playing request or another full-cache worker.
 let existing=fullAudioPending.get(key);if(existing)return !!(await existing);
 if(activeSpeech?.key===key){const current=activeSpeech;for(let i=0;i<450&&activeSpeech===current;i++){await fullDelay(100);fullAssert(job);}await Promise.allSettled([...cacheWrites]);fullAssert(job);if((await fullInspect([key]))[0]===true)return true;}
 fullAssert(job);existing=fullAudioPending.get(key);if(existing)return !!(await existing);
 const task=Promise.resolve().then(async()=>{fullAssert(job);lane.generated=true;const record=await fullSpeak(job,text,lane);fullAssert(job);if(!record)return null;await fullWrite(job,[[key,record]]);return record;});fullAudioPending.set(key,task);job.audioTasks.set(key,task);try{const record=await task;fullAssert(job);return !!record&&(await fullInspect([key]))[0]===true;}finally{if(fullAudioPending.get(key)===task)fullAudioPending.delete(key);if(job.audioTasks.get(key)===task)job.audioTasks.delete(key);}}
// Rolling workers: a completed request immediately frees its lane; no batch-wide audio barrier.
async function fullRunPipeline(job){
 if(job.context.speech===false){
  job.textReady=new Set();job.audioReady=new Set();
  await fullScan(job,()=>fullValid(job),(c,t)=>fullMark(job,c,t,false));fullAssert(job);
  let remaining=fullOrdered(job.cues.filter(c=>!job.textReady.has(c)),job.v.currentTime);
  for(let attempt=0;attempt<=CN_RETRIES&&remaining.length;attempt++){
   const failed=[];for(const batch of fullBatches(remaining)){fullAssert(job);const texts=await fullTranslateBatch(job,batch);fullAssert(job);for(let i=0;i<batch.length;i++){const ok=!!texts[i];fullMark(job,batch[i],ok,false);if(!ok)failed.push(batch[i]);}fullRender();}remaining=failed;if(remaining.length&&attempt<CN_RETRIES){job.lastFailure='异常翻译：空白或错误回复';fullState.detail='异常记录优先重试';fullRender();await fullDelay(500);}
  }return;
 }

 const queue=new Map(),active=new Map(),pending=new Set(),textRetries=new Map(),audioRetries=new Map();let next=null,nextCues=[],seekEpoch=0,limited=false,problem=null;
 job.textReady=new Set();job.audioReady=new Set();job.activeCount=0;job.codecLag=0;job.rateLocked=false;job.cooldown=0;job.baseline=null;fullResetSample(job);
 const mark=(cue,hasText,hasAudio)=>fullMark(job,cue,hasText,hasAudio);
 await fullScan({...job,cues:fullOrdered(job.cues,job.v.currentTime)},()=>fullValid(job),mark);fullAssert(job);
 for(const c of job.cues)if(!job.audioReady.has(c))pending.add(c);
 let lastPos=Number(job.v.currentTime)||0,lastTime=Date.now(),lastVerify=lastTime;
 const requeue=()=>{for(const item of queue.values())for(const c of item.cues)if(!job.audioReady.has(c))pending.add(c);queue.clear();};
 function addItem(c,text){const key=fullAudioKey(job.context,text);const item=queue.get(key);if(item){if(!item.cues.includes(c))item.cues.push(c);}else queue.set(key,{key,text,cues:[c],rateTries:0});}
 function launchTranslation(){if(next||!pending.size||queue.size>=24||limited||problem)return;const pos=Number(job.v.currentTime)||0;const ordered=[...pending].sort((a,b)=>fullPriority(a,pos)-fullPriority(b,pos));const batch=fullBatches(ordered)[0];for(const c of batch)pending.delete(c);const epoch=seekEpoch;nextCues=batch;
  const promise=fullTranslateBatch(job,batch).then(async texts=>{fullAssert(job);const keys=texts.map(t=>t?fullAudioKey(job.context,t):null),unique=[...new Set(keys.filter(Boolean))];const flags=await fullAudioFlags(unique);return {type:'translation',batch,texts,flags:new Map(unique.map((k,i)=>[k,flags[i]===true])),epoch};}).catch(error=>({type:'translation',error}));next=promise;
 }
 function closeIdle(){for(let i=0;i<job.lanes.length;i++){const lane=job.lanes[i];if(i>=job.speechLimit&&!active.has(lane))fullCloseLane(lane);}}
 function launchAudio(){if(limited||problem)return;fullTarget(job);closeIdle();if(!active.size&&queue.size)fullResetSample(job);while(active.size<job.speechLimit&&queue.size){const lane=job.lanes.slice(0,job.speechLimit).find(x=>!active.has(x));if(!lane)break;const pos=Number(job.v.currentTime)||0;let item;for(const x of queue.values())if(!item||fullItemPriority(x,pos)<fullItemPriority(item,pos))item=x;if(next&&fullBuffer(job)<60&&fullItemPriority({cues:nextCues},pos)+10<fullItemPriority(item,pos)&&active.size>=Math.max(0,job.speechLimit-1))break;queue.delete(item.key);const saturated=active.size+1+queue.size>=job.speechLimit;lane.generated=false;
   const promise=(async()=>{try{const ok=await fullPrepareAudio(job,item.text,lane);const before=Date.now();await fullDelay(0);return {type:'audio',lane,item,ok,generated:lane.generated,saturated,lag:Math.max(0,Date.now()-before-4)};}catch(error){return {type:'audio',lane,item,error,generated:lane.generated,saturated};}})();active.set(lane,promise);}
  job.activeCount=active.size;
 }
 try{while(pending.size||queue.size||active.size||next||limited){fullAssert(job);const now=Date.now(),pos=Number(job.v.currentTime)||0,advance=(now-lastTime)/1000*Math.max(1,Number(job.v.playbackRate)||1);const jumped=job.seekRequested||pos<lastPos-2||pos-lastPos>advance+5;job.seekRequested=false;
  if(jumped){seekEpoch++;requeue();job.baseline=null;fullResetSample(job,now);}
  lastPos=pos;lastTime=now;
  // Periodically verify the near-playhead buffer against persistent storage. Evicted records must not inflate the concurrency target.
  if(jumped||now-lastVerify>15000){lastVerify=now;const near=job.cues.filter(c=>c.end>pos&&c.start<=pos+300).slice(0,48);if(near.length)await fullScan({...job,cues:near},()=>fullValid(job),mark);fullAssert(job);}
  if(limited&&!active.size){job.speechLimit=1;job.rateLocked=true;closeIdle();fullState.detail='云端限流，已切换为单路生成';fullJobStatus(job);await fullWaitUntil(job,job.rateUntil);limited=false;fullState.detail='';job.lastFailure='';}
  // When the buffer is short, do not fill a newly free lane with distant cues while a nearer translation is pending.
  launchTranslation();launchAudio();fullJobStatus(job);
  const waits=[...active.values()];if(next)waits.push(next);if(!waits.length){if(pending.size||queue.size)continue;break;}
  const result=await Promise.race(waits);fullAssert(job);
  if(result.type==='translation'){next=null;nextCues=[];if(result.error)throw result.error;for(let i=0;i<result.batch.length;i++){const cue=result.batch[i],text=result.texts[i],hasAudio=!!text&&result.flags.get(fullAudioKey(job.context,text))===true;mark(cue,!!text,hasAudio);if(!text){const count=(textRetries.get(cue)||0)+1;textRetries.set(cue,count);job.lastFailure='异常翻译：空白或错误回复';fullState.detail='异常记录优先重试';if(count<=CN_RETRIES)pending.add(cue);}if(text&&!hasAudio){if(result.epoch!==seekEpoch)pending.add(cue);else addItem(cue,text);}}}
  else{active.delete(result.lane);job.activeCount=active.size;const {item}=result;if(result.error){if(fullRateLimited(result.error)&&(item.rateTries||0)<CN_RETRIES){
     item.rateTries=(item.rateTries||0)+(result.error.api?.deferred?0:1);
     job.lastFailure=cnReason(result.error);
     job.rateUntil=Math.max(job.rateUntil||0,Date.now()+cnRetryDelay(result.error,Math.max(1,item.rateTries),5000));
     const duplicate=queue.get(item.key);if(duplicate)item.cues.push(...duplicate.cues.filter(c=>!item.cues.includes(c)));queue.set(item.key,item);limited=true;job.rateLocked=true;job.speechLimit=1;fullState.detail='云端限流，已切换为单路生成';}else if(!fullRateLimited(result.error)&&!cnPermanent(result.error)&&result.error.cnReason!=='异常语音：编码失败'){
    const count=(audioRetries.get(item.key)||0)+1;audioRetries.set(item.key,count);job.lastFailure=cnReason(result.error);fullState.detail='异常记录优先重试';fullTune(job,{...result,ok:false});
    if(count<=CN_RETRIES){const duplicate=queue.get(item.key);if(duplicate)item.cues.push(...duplicate.cues.filter(c=>!item.cues.includes(c)));queue.set(item.key,item);}else fullState.detail=job.lastFailure;
   }else throw result.error;}
   else{if(result.ok){for(const c of item.cues)mark(c,true,true);const duplicate=queue.get(item.key);if(duplicate){for(const c of duplicate.cues)mark(c,true,true);queue.delete(item.key);}}fullTune(job,result);}}
  closeIdle();fullJobStatus(job);
 }}catch(e){problem=e;job.pipelineFailed=true;throw e;}finally{if(problem||!fullValid(job)){fullCloseLanes(job);}await Promise.allSettled([...active.values(),...(next?[next]:[])]);job.activeCount=0;}
}
function shareFullAudio(job){const task=fullAudioPending.get(job.key);if(!task)return false;job.state='loading';task.then(record=>{if(!validPreparation(job)||preparedSpeech.get(job.key)!==job)return;if(cnVerifiedAudio(record,job.key)){job.record=record;job.fromCache=true;job.state='ready';deliverSpeech(job);}else retrySpeech(job,cnFailure('异常语音：无音频或格式错误'));pump();},e=>{if(fullAudioPending.get(job.key)===task)fullAudioPending.delete(job.key);if(validPreparation(job)&&preparedSpeech.get(job.key)===job){if(e.message==='Full cache cancelled')job.state='queued';else retrySpeech(job,e);pump();}});return true;}
async function fullStart(){if(fullJob){fullStop();return;}if(!preferencesReady||cacheDeleting||!cacheEnabled()||(!speechEnabled()&&!gptMode()))return;const v=video();if(!v)return;let snapshot;try{snapshot=fullSnapshot(v);}catch{return;}if(!snapshot.cues.length){fullState={phase:'missing',total:0,text:0,audio:0};fullRender();return;}
 const prompt=I.t(speechEnabled()?'缓存当前视频已取得的所有字幕及 Gemini 音频？已有字幕直接生成音频，GPT 模式先翻译；缺少的记录会调用 API，可能产生费用。':'缓存当前视频已取得的所有字幕译文？缺少的译文会调用 GPT，可能产生费用；不生成音频。',interfaceLanguage);if(!window.confirm(prompt))return;
 const job={...snapshot,revision:cacheRevision,cancelled:false,speechLimit:fullConcurrency(),lanes:Array.from({length:fullMaxConcurrency()},()=>({})),audioTasks:new Map()};const onSeek=()=>{job.seekRequested=true;};v.addEventListener?.('seeking',onSeek);fullJob=job;fullCheckSerial++;fullState={phase:'working',total:job.cues.length,text:0,audio:0};fullRender();let problem='';
 try{await fullRunPipeline(job);}catch(e){if(fullValid(job)){if(CNCapacity.isQuota(e)){cacheFailure(e);problem='存储空间不足，请释放空间或备份后清理缓存';}else problem=e.api||cnPermanent(e)?cnReason(e):'请求或存储失败，可再次点击继续';}}finally{v.removeEventListener?.('seeking',onSeek);fullCloseLanes(job);fullReleasePending(job);if(fullJob===job){try{job.pipelineFailed=false;fullAssert(job);const current=fullSnapshot(v);const counts=await fullScan(current,()=>fullValid(job));if(counts&&fullValid(job)){fullState=fullResult(counts,problem||(current.signature!==job.signature?'字幕轨已更新，请再次缓存':counts.text<counts.total||(!counts.textOnly&&counts.audio<counts.total)?(job.lastFailure||'部分记录未保存或已被淘汰，可重试'):'') );if(problem&&fullState.phase!=='complete')fullState.phase='error';fullSignature=current.signature;fullLastCheck=Date.now();}}catch{if(fullValid(job))fullState={...fullState,phase:'error',detail:'缓存检查失败'};}if(fullJob===job){if(fullState.phase==='working')fullState={...fullState,phase:'cancelled'};fullJob=null;fullRefresh();fullRender();}}}
}
function cnClearSpeechNotices(){
 if(cnNotices.timer!==null)clearTimeout(cnNotices.timer);
 cnNotices.timer=null;cnNotices.pending=[];cnNotices.shown=[];cnNotices.seen.clear();cnNotices.fullTag='';
 renderImportantNotices();
}
function bindFullCache(){ui.querySelector('#fullcachebtn').onclick=fullStart;for(const id of ['lang','directlang','sourcelang','gptmodel','speechenabled','engine','model','ttsmodel','voice','inputmode','cuefile','detectmode','externalcuefile','persistcache','audiocodec','cachelimitmb','cachecustomvalue','cachecustomunit'])ui.querySelector('#'+id)?.addEventListener('change',()=>{
 if(['lang','directlang','sourcelang','engine','model','ttsmodel','voice','inputmode'].includes(id)){
  cnClearSpeechNotices();renderCache();
 }
 fullStop();fullCheckSerial++;fullSignature='';fullRefresh();fullPoll(true);
 });fullRender();}

function refreshCaption(){if(running&&!picking&&captionText&&captionVideo)displayCaption(captionText,captionVideo);else hideCaption();}
function timelineTick(v,prepareOnly=false,directCues=null){const direct=directCues!==null;if(sourceVideo!==v){sourceVideo=v;resetTimeline(true);}const now=Date.now(),pos=v.currentTime;if(!direct&&(now-scanAt>1000||!scanAt||cnLoadedDOMTimeline(v,timeline)&&Math.abs(pos-(cnLoadedDOMCache?.pos??pos))>=3)){timeline=collect(v);scanAt=now;}
 const cues=direct?directCues:timeline;
 if(!direct)cnWindowStatus(v,cues);else if(prepareOnly)cnDirectStatus(v,cues);
 if(!cues.length){if(prepareOnly)return;if(!waitForSpeech()){syncSpeechWindow(v,'');shown='';}hideCaption();status('未取得原始字幕轨：请开启原文字幕，或导入 VTT/SRT 文件');return;}
 const context=direct?null:translationContext(v),keyFor=c=>direct?'direct:'+cueKey(c):translationKey(c,context);const textFor=c=>direct?c.text:cache.get(keyFor(c));
 const lookahead=ui.querySelector('#lookahead').value;const fullCache=lookahead==='all'&&!cnLoadedDOMTimeline(v,cues),horizon=cnAudioHorizon();const upcoming=fullCache?cues:cues.filter(c=>c.end>pos&&c.start<pos+horizon);const prioritized=fullCache?[...upcoming.filter(c=>c.end>pos),...upcoming.filter(c=>c.end<=pos)]:upcoming;const startupCue=startup?.v===v?cues.find(c=>c.end>pos):null;const urgentCue=!direct&&waitForSpeech()?cues.find(c=>c.start<=pos&&c.end>pos&&!cache.has(keyFor(c))&&!rejectedCues.has(keyFor(c))):null;// Coalesce nearby urgent cues into one translation request within the selected lookahead.
 const first=startupCue||urgentCue;
 const candidates=direct?[]:!first?prioritized:cache.has(keyFor(first))?[]:
  [first,...prioritized.filter(c=>c!==first&&c.end>pos).slice(0,5)];
 const missing=candidates.filter(c=>!cache.has(keyFor(c))&&!rejectedCues.has(keyFor(c))&&now>=(cueFailures.get(keyFor(c))?.at||0)).slice(0,24);
 if(!batchBusy&&missing.length&&now>=retryAt){batchBusy=true;const epoch=timelineEpoch;translateSaved(missing,v,epoch).catch(e=>{if(epoch!==timelineEpoch||e.message==='Full cache cancelled')return;
  const reason=cnReason(e),permanent=cnPermanent(e);
  preError=e.api?reason:e.message;
  if(permanent&&e.api)translationBlocked=e;
  for(const c of missing){
   const k=keyFor(c);if(cache.has(k))continue;
   if(e.api?.deferred&&!permanent)cueFailures.set(k,{reason,count:cueFailures.get(k)?.count||0,at:e.api.until});
   else cueFailed(k,reason,permanent);
  }
  if(e.api)status((fullRateLimited(e)?'优先重试：':'GPT 翻译失败：')+reason);
  retryAt=Date.now()+(permanent?750:cnRetryDelay(e,1,750));}).finally(()=>{if(epoch===timelineEpoch)batchBusy=false;});}
 const current=cues.find(c=>c.start<=pos&&c.end>pos);const key=current?keyFor(current):'';const text=current?cnSpeechText(textFor(current)):'';const currentSource=direct?'direct':current?cacheSource.get(key):'';
 // Use the selected horizon for either subtitle source and either Gemini engine.
 if(cloud()&&(!v.paused||heldVideo===v||startup?.v===v)&&!v.ended&&!v.seeking){
  const nearby=cnAudioAhead(cues,pos);const ahead=startupCue&&!nearby.includes(startupCue)?[startupCue,...nearby].slice(0,cnAudioJobLimit()):nearby;
  prepareAhead(v,ahead,keyFor,textFor);

 }
 if(prepareOnly)return;
 // Pause before starting the next cue, while the previous audio is still playing.
 if(direct&&current&&text&&speechWindow?.v===v&&!speechWindow.cue&&speechWindow.key===text){speechWindow.key=key;speechWindow.cue=current;shown=key;}
 if(current&&speechWindow&&speechWindow.key!==key&&holdAtBoundary(v))return;
 if(!waitForSpeech()||current||!speechBusy())syncSpeechWindow(v,key,current);
 if(!current&&!waitForSpeech())shown='';
 displayCaption(current&&!rejectedCues.has(key)?text||'':'',v);
 const progress=(fullCache?'全片字幕 ':'')+upcoming.filter(c=>!!textFor(c)).length+'/'+upcoming.length;
 const readingLabel=direct?'':currentSource==='cache'?'读缓存 ':'预翻译 ';
 if(current&&rejectedCues.has(key)){status('请求失败，未保存：'+(cueFailures.get(key)?.reason||'异常翻译：空白或错误回复'));return;}
 if(!direct&&current&&!text&&waitForSpeech()&&!v.paused&&!v.ended&&!v.seeking&&speechWindow&&!speechWindow.translationWaited){
  speechWindow.translationWaited=true;translationHold={key,window:speechWindow,deadline:Date.now()+STARTUP_TIMEOUT};heldVideo=v;heldCaption=captionText;v.pause();status(cueFailures.has(key)?'优先重试：'+cueFailures.get(key).reason:'预翻译 · 当前字幕尚未就绪');return;
 }
 if(current&&!text&&cueFailures.has(key)){status('优先重试：'+cueFailures.get(key).reason);return;}
 if(!direct&&preError&&!text){status('GPT 翻译失败：'+preError);return;}
 if(v.paused||v.ended||v.seeking){status('视频暂停 · '+readingLabel+progress);return;}
 if(!current){status(direct?'等待导入字幕的时间点':'预翻译 '+progress+' · 等待字幕时间点');return;}
 if(!text){status('预翻译 '+progress+' · 当前字幕尚未就绪');return;}
 if(shown!==key||speechWindow?.key!==key){shown=key;speak(text);}if(cnHoldPendingAudio(v))return;if(cloud()&&speechRejectedText===text){status('已跳过异常语音，未保存缓存');return;}if(cloud()&&speechWindow?.audioKey){const job=preparedSpeech.get(speechWindow.audioKey);if(job?.state==='ready'&&!speechWindow.played)deliverSpeech(job);if(job?.failure&&job.state!=='ready'){status((job.state==='failed'?'请求失败，未保存：':'优先重试：')+job.failure);return;}if(job&&['loading','queued','generating'].includes(job.state)){status('正在后台准备语音');return;}}status(readingLabel+progress+' · '+text);
}

function tick(){if(!ui){if(video()){mount();console.info('[CastNote] video detected',location.origin);}return;}if(host&&!host.isConnected)document.documentElement.append(host);fullPoll();if(ui.querySelector('#audiocachesettings')?.open&&ui.querySelector('details')?.open)refreshQuota();if(!running||picking){hideCaption();return;}const v=video();if(!v){const report=ui.querySelector('#window-info');if(report)report.hidden=true;if(heldVideo){releaseHold(false);cancel();}resetExternalProbe();hideCaption();status('等待视频');return;}const identity=videoScope(v)+'|'+(v.currentSrc||'');if(v!==activeVideo||mediaIdentity!==identity){const restartStartup=startup?.v===v;startup=null;resetExternalProbe();externalFileNote='';if(fileMode()&&!externalFileAvailable(v))setDetection('auto');renderExternalFile();releaseHold(false);cancel();if(v!==activeVideo)audio();mediaIdentity=identity;renderDirectLanguage();resetTimeline(true);last='';pending='';if(restartStartup)beginStartup(v);}if(startupTick(v)||releasing)return;if(heldVideo===v){if(gptMode())timelineTick(v,true);else {const cues=cnDirectCues(v);if(cnUsableDirectTimeline(v,cues))timelineTick(v,true,cues);else cnPrepareDirectHold(v);}}if(serviceHold(v)||releasing)return;if(gptMode()){if(v.paused||v.ended){if(!wasPaused){cancel();wasPaused=true;shown='';}}else if(wasPaused){wasPaused=false;shown='';}timelineTick(v);return;}if(v.paused||v.ended||v.seeking){if(externalProbe)externalProbe.last=v.currentTime;if(!wasPaused){cancel();wasPaused=true;}hideCaption();status('视频暂停');return;}if(wasPaused){wasPaused=false;last='';pending='';}const source=cnPlaybackSource(v),direct=source.cues;const partial=!direct.length&&!manualMode()&&!fileMode()?cnDirectCues(v):[];const loaded=cnLoadedDOMTimeline(v,partial)?partial:[];cnDirectStatus(v,manualMode()?cnManualTimeline(v,source.text):direct.length?direct:loaded);if(!direct.length&&!source.text&&loaded.length&&cloud())prepareAhead(v,cnAudioAhead(loaded,v.currentTime),c=>'direct:'+cueKey(c),c=>c.text);if(direct.length){subtitleAssistTick(v,'timeline available');last='';pending='';timelineTick(v,false,direct);return;}if(speechWindow?.key?.startsWith('direct:')){const dom=cnSpeechText(source.text);if(dom&&dom===cnSpeechText(speechWindow.cue?.text)){speechWindow.key=dom;speechWindow.cue=null;last=dom;pending=dom;externalTextValid=true;}else{if(speechBusy()&&holdAtBoundary(v))return;syncSpeechWindow(v,'');shown='';last='';pending='';}}const text=cnSpeechText(source.text);subtitleAssistTick(v,text);if(text!==pending){pending=text;changedAt=Date.now();externalTextValid=!!text&&!cnErrorText(text);}
 if(!waitForSpeech()){if(speechWindow?.key!==(externalTextValid?text:''))last='';syncSpeechWindow(v,externalTextValid?text:'');}
 if(!text){if(Date.now()-changedAt>=300&&!speechBusy()){last='';syncSpeechWindow(v,'');}hideCaption();status(fileMode()?'等待导入字幕的时间点':manualMode()&&!anchor?'请点击重新选字幕，选择翻译文字':'等待翻译字幕');return;}
 if(!externalTextValid){hideCaption();status('已跳过异常翻译，未保存缓存');return;}
 externalSpeechTick(v,text);}
// A real-time subtitle must not expire while its audio is still being generated.
// The non-waiting mode deliberately preserves strict playback-time behavior.
function cnHoldPendingAudio(v){
 if(!cloud()||!waitForSpeech()||v.paused||v.ended||v.seeking||heldVideo)return false;
 const job=preparedSpeech.get(speechWindow?.audioKey);
 if(!jobCurrent(job)||job.window?.played||job.window?.holdExpired||!['loading','queued','generating'].includes(job.state))return false;
 // A cache lookup is asynchronous even on a memory hit. Give it one tick
 // to finish, unless the current timed cue could expire during that tick.
 const cue=job.window.cue;
 if(job.state==='loading'&&cacheEnabled()&&Date.now()-job.createdAt<150&&
    (!cue||cue.end-v.currentTime>0.3*(v.playbackRate||1)))return false;
 heldVideo=v;heldCaption=captionText;externalBuffer={job,deadline:Date.now()+EXTERNAL_BUFFER_TIMEOUT};v.pause();status('等待当前句音频就绪 · 视频自动暂停');pump();return true;
}
function externalSpeechTick(v,text){
 if(text===last&&speechWindow?.key===text){
  if(cloud()){cnPrepareDirectAhead(v,text);const job=preparedSpeech.get(speechWindow.audioKey);if(job?.state==='ready')deliverSpeech(job);else if(job?.failure){status((job.state==='failed'?'请求失败，未保存：':'优先重试：')+job.failure);}cnHoldPendingAudio(v);}
  return;
 }
 if(Date.now()-changedAt<75)return;
 if(holdAtBoundary(v)){
  if(cloud()){externalNext={v,text};cnPrepareDirectAhead(v,text);}
  return;
 }
 syncSpeechWindow(v,text);last=text;speak(text);cnHoldPendingAudio(v);
}
function pick(e){if(!picking||gptMode()||!manualMode()||e.composedPath().includes(host))return;e.preventDefault();e.stopImmediatePropagation();const path=e.composedPath().filter(x=>x instanceof Element);const el=path.find(x=>x.matches(targetSelector+','+sourceSelector)&&textOf(x,true,true))||path.find(x=>textOf(x,true,true));if(!el){status('未选中有效字幕，请点击字幕文字');return;}const pos=rectAnchor(el);if(!pos){status('未找到视频');return;}const classes=[...el.classList].filter(c=>!/^\d/.test(c));anchor={...pos,selector:classes.length?el.localName+classes.map(c=>'.'+CSS.escape(c)).join(''):el.localName};selected=null;picking=false;cnResetDirectLanguage();cnResolveDirect(video());last='';pending='';status('已锁定字幕区域，自动追踪：'+textOf(el,true,true));}
const preferenceKey='readerPreferences';
const preferenceIds=['persistcache','audiocodec','cachelimitmb','cachecustomvalue','cachecustomunit','inputmode','gptmodel','lookahead','showcaption','speechenabled','engine','model','ttsmodel','voice','lang','directlang','sourcelang','rate','volume','waitspeech','detectmode'];
let preferencesReady=false;
const manualMode=()=>ui?.querySelector('#detectmode')?.value==='manual';
// External subtitle assistance is scoped to one playback session and video.
const CN_NO_SUBTITLE_SECONDS=12;
let externalProbe=null,externalFile=null,externalFileNote='',externalImportSerial=0;
const fileMode=()=>ui?.querySelector('#detectmode')?.value==='file';
function externalFileAvailable(v){return !!(v&&externalFile&&externalFile.scope===videoScope(v)&&(cnDirectChoice()==='auto'||externalFile.lang===cnDirectChoice()));}
function externalFileText(v){if(!externalFileAvailable(v))return '';const t=v.currentTime;return norm(externalFile.cues.filter(c=>c.start<=t&&t<c.end).map(c=>c.text).join(' '));}
function renderExternalFile(){if(!ui)return;const available=externalFileAvailable(video());ui.querySelector('#externalfilechoice').hidden=!available||fileMode();const n=ui.querySelector('#externalfileinfo');n.textContent=externalFileNote?I.t(externalFileNote,interfaceLanguage):available?I.t('已导入字幕文件',interfaceLanguage)+' · '+externalFile.cues.length:'';n.hidden=!n.textContent;const e=ui.querySelector('#subtitleassist-error');e.textContent=externalFileNote&&externalFileNote!=='已导入字幕，按时间轴直接朗读'?I.t(externalFileNote,interfaceLanguage):'';e.hidden=!e.textContent;}
function closeSubtitleAssist(dismiss=false){if(dismiss&&externalProbe)externalProbe.dismissed=true;const el=ui?.querySelector('#subtitleassist');if(el)el.hidden=true;}
function resetExternalProbe(){externalProbe=null;closeSubtitleAssist();}
function subtitleAssistTick(v,text){if(!running||!preferencesReady||gptMode()||manualMode()||fileMode()||picking)return;
 if(!externalProbe||externalProbe.v!==v){closeSubtitleAssist();externalProbe={v,last:v.currentTime,seconds:0,found:false,dismissed:false};}
 const p=externalProbe,delta=v.currentTime-p.last;p.last=v.currentTime;
 if(text&&!cnErrorText(text)){p.found=true;closeSubtitleAssist();return;}
 if(p.found||p.dismissed||v.paused||v.ended||v.seeking)return;
 // Use advancing media time, not wall time; ignore jumps and time spent buffering.
 if(delta>0&&delta<=Math.max(2,Math.abs(v.playbackRate||1)*2))p.seconds+=delta/Math.max(.25,Math.abs(v.playbackRate||1));
 if(p.seconds>=CN_NO_SUBTITLE_SECONDS){const el=ui.querySelector('#subtitleassist');if(el.hidden){externalFileNote='';renderExternalFile();el.hidden=false;}}
}
async function importExternalFile(event){const input=event.target,f=input.files?.[0];input.value='';if(!f||gptMode()||!preferencesReady)return;const v=video();if(!v)return;const scope=videoScope(v),choice=cnDirectChoice(),serial=++externalImportSerial;let cues,declaredLanguage;
 try{const part=ui.querySelector('#external-lines').value;const parsed=parseSubtitle(await f.text(),part);declaredLanguage=parsed.language;cues=parsed.filter(c=>Number.isFinite(c.start)&&Number.isFinite(c.end)&&c.start>=0&&c.end>c.start&&c.text&&!cnErrorText(c.text));}catch{if(serial===externalImportSerial){externalFileNote='无法读取字幕文件，请重新选择。';renderExternalFile();status(externalFileNote);}return;}
 if(serial!==externalImportSerial||!preferencesReady||gptMode()||video()!==v||videoScope(v)!==scope||cnDirectChoice()!==choice)return;
 if(!cues.length){externalFileNote='字幕文件无有效时间轴，请选择 VTT、SRT 或 TTML 文件。';renderExternalFile();status(externalFileNote);return;}
 if(declaredLanguage&&(!cnSourceTag(declaredLanguage)||choice!=='auto'&&cnSourceTag(choice)!==cnSourceTag(declaredLanguage))){externalFileNote='字幕文件语言不符，请选择匹配的字幕。';renderExternalFile();status(externalFileNote);return;}const detected=choice==='auto'?cnSourceTag(declaredLanguage)||cnGuessSource(cues):cnSourceTag(choice);if(!detected){externalFileNote='字幕语言未确定，请手动选择';renderExternalFile();status(externalFileNote);return;}if(choice==='auto')cnSetDirectLanguage(v,detected,'estimate','file');const lang=cnLocale[detected];
 fullStop();fullCheckSerial++;fullSignature='';if(fileMode()){releaseHold();cancel();last='';pending='';resetExternalProbe();}externalFile={scope,lang,cues};externalFileNote='已导入字幕，按时间轴直接朗读';setDetection('file');closeSubtitleAssist();renderExternalFile();status(externalFileNote);
}
function bindSubtitleAssist(){const choose=()=>ui.querySelector('#externalcuefile').click();ui.querySelector('#assist-manual').onclick=requestManualSubtitle;ui.querySelector('#assist-upload').onclick=choose;ui.querySelector('#assist-continue').onclick=()=>closeSubtitleAssist(true);ui.querySelector('#externalupload').onclick=choose;ui.querySelector('#externalcuefile').onchange=importExternalFile;ui.querySelector('#externalfilechoice').onclick=()=>{if(externalFileAvailable(video()))setDetection('file');};}

function syncAPISettings(){
 const open=ui.querySelector('#open-key-settings'),gem=ui.querySelector('#gem-key-settings');
 open.hidden=!gptMode();gem.hidden=!cloud();
 if(open.hidden)open.open=false;if(gem.hidden)gem.open=false;
}
function syncDetection(){if(cnDirect&&!cnDirectValid(cnDirect,cnDirect.v)){cnDirectRestore(cnDirect);cnDirect=null;}
 syncAPISettings();
 const external=!gptMode();
 if(external)hideCaption();
 ui.querySelector('#detectsettings').hidden=!external;
 ui.querySelector('#detectauto').hidden=!external||(!manualMode()&&!fileMode());
 ui.querySelector('#pick').hidden=!external;
 if(!external){picking=false;closeSubtitleAssist();}renderExternalFile();
}
function requestManualSubtitle(){if(!preferencesReady||gptMode())return;if(manualMode())beginPick();else setDetection('manual');}
function beginPick(){
 if(!preferencesReady||gptMode()||!manualMode())return;
 picking=true;hideCaption();status('请点击视频中的字幕文字（Esc 取消）');
}
function setDetection(mode){
 if(gptMode()||!preferencesReady)return;
 const field=ui.querySelector('#detectmode');
 if(field.value===mode)return;
 if(mode==='file'&&!externalFileAvailable(video()))return;
 resetExternalProbe();
 releaseHold();cancel();selected=null;anchor=null;picking=false;last='';pending='';
 field.value=mode;if(mode!=='file')cnResetDirectLanguage();else if(cnDirectChoice()==='auto')cnSetDirectLanguage(video(),cnSourceTag(externalFile.lang),'estimate','file');syncDetection();field.dispatchEvent(new Event('change',{bubbles:true}));
 if(mode==='manual')beginPick();else if(mode==='file')status('已导入字幕，按时间轴直接朗读');else status('自动识别模式');if(startup){const v=startup.v;startup=null;beginStartup(v);}
}

// Model choices are candidates, not proof of generation endpoint compatibility.
let cnModelBound=false;
const cnModelProviders={openai:['gptmodel'],gemini:['model','ttsmodel']};
const cnModelGroups={gptmodel:'gpt',model:'live',ttsmodel:'tts'};
const cnModelFallback={},cnModelState={},cnModelBusy=new Set();
function cnModelText(id,r){
 const group=cnModelGroups[id],count=r?.groups?.[group]?.length||0;
 if(r?.loading)return I.t('正在获取模型列表…',interfaceLanguage);
 if(r?.missing)return I.t('保存 API Key 后自动获取',interfaceLanguage);
 if(r?.error)return I.t('模型列表刷新失败，保留可用选项',interfaceLanguage)+' · '+r.error;
 if(r?.groups)return I.t('已获取候选模型',interfaceLanguage)+' '+count+' · '+(r.at?new Date(r.at).toLocaleString(interfaceLanguage):'');
 return I.t('可手动输入模型名称',interfaceLanguage);
}
function cnRenderModels(){if(!cnModelBound)return;for(const ids of Object.values(cnModelProviders))for(const id of ids){const provider=id==='gptmodel'?'openai':'gemini';const field=ui.querySelector('#'+id),preset=ui.querySelector('#'+id+'preset'),r=cnModelState[provider];
  const listed=r?.groups?.[cnModelGroups[id]],ids=listed?[...new Set([...listed,...cnModelFallback[id]])]:cnModelFallback[id];
  const signature=JSON.stringify([ids,listed,interfaceLanguage]);if(preset.dataset.cnSignature!==signature){preset.replaceChildren();for(const name of ids){const o=document.createElement('option');o.value=name;o.textContent=name+(listed&&!listed.includes(name)?' · '+I.t('未列出的预设',interfaceLanguage):'');preset.append(o);}const custom=document.createElement('option');custom.value='';custom.textContent=I.t('自定义（手动输入）',interfaceLanguage);preset.append(custom);preset.dataset.cnSignature=signature;}
  preset.value=Array.from(preset.options).some(o=>o.value===field.value.trim())?field.value.trim():'';
  ui.querySelector('#'+id+'catalogstatus').textContent=cnModelText(id,r)+(listed&&field.value.trim()&&!listed.includes(field.value.trim())?' · '+I.t('当前模型未出现在接口列表中',interfaceLanguage):'');
  ui.querySelector('#'+id+'refresh').disabled=cnModelBusy.has(provider);
 }}
async function cnRefreshModels(provider,force=false){if(!cnModelBound||cnModelBusy.has(provider))return;
 const keyName=provider==='gemini'?'apiKey':'openKey';if(!force&&keyState&&!keyState.error&&!keyState[keyName]){cnModelState[provider]={missing:true};cnRenderModels();return;}
 cnModelBusy.add(provider);cnModelState[provider]={...cnModelState[provider],loading:true};cnRenderModels();
 try{const r=await sendMessage({type:'model-catalog',provider,force});if(r?.changed){cnModelState[provider]={};}else if(!r||!('groups' in r)&&!r.missing){cnModelState[provider]={...cnModelState[provider],loading:false,error:'Request failed'};}else cnModelState[provider]=r;}
 catch{cnModelState[provider]={...cnModelState[provider],loading:false,error:'Request failed'};}
 finally{cnModelBusy.delete(provider);cnRenderModels();}
}
function cnAutoModels(){if(!cnModelBound||!keyState||keyState.error)return;for(const p of Object.keys(cnModelProviders))cnRefreshModels(p);}
function bindModelPresets(){
 for(const id of ['gptmodel','model','ttsmodel']){
  const field=ui.querySelector('#'+id),preset=ui.querySelector('#'+id+'preset');
  cnModelFallback[id]=Array.from(preset.options).map(o=>o.value).filter(Boolean);
  const sync=()=>{const value=field.value.trim();preset.value=Array.from(preset.options).some(o=>o.value===value)?value:'';};
  field.addEventListener('input',()=>{if(running)stop();fullStop();sync();cnRenderModels();});field.addEventListener('change',()=>{sync();cnRenderModels();});
  preset.addEventListener('change',()=>{if(!preset.value){field.focus();field.select();return;}field.value=preset.value;field.dispatchEvent(new Event('change',{bubbles:true}));});
  ui.querySelector('#'+id+'refresh').onclick=()=>cnRefreshModels(id==='gptmodel'?'openai':'gemini',true);sync();
 }
 cnModelBound=true;cnRenderModels();cnAutoModels();
 ui.querySelector('details').addEventListener('toggle',()=>{if(ui.querySelector('details').open)cnAutoModels();});
 setInterval(()=>{if(!document.hidden&&ui.querySelector('details').open)cnAutoModels();},3600000);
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
 controls.forEach(el=>el.disabled=true);ui.querySelector('#start').disabled=true;ui.querySelector('#detectsettings').disabled=true;ui.querySelector('#inputmodesettings').disabled=true;for(const id of ['gptmodel','model','ttsmodel'])ui.querySelector('#'+id+'preset').disabled=true;
 try{
  const stored=CNCapacity.normalize(await preferenceRequest({type:"get-reader-preferences"})||{});
  if(!stored.directlang&&['zh-CN','ja-JP','en-US'].includes(stored.lang))stored.directlang=stored.lang;
  for(const el of controls){const value=el.id==='detectmode'?'auto':el.id==='audiocodec'?resolvedAudioCodec(stored[el.id]):stored[el.id];if(el.type==='checkbox'){if(typeof value==='boolean')el.checked=value;}else if(typeof value==='string'&&(el.tagName!=='SELECT'||Array.from(el.options).some(o=>o.value===value)))el.value=value;}
  if(stored.panelPosition&&Number.isFinite(stored.panelPosition.x)&&Number.isFinite(stored.panelPosition.y))panelPosition={x:Math.max(0,Math.min(1,stored.panelPosition.x)),y:Math.max(0,Math.min(1,stored.panelPosition.y))};
  if(typeof stored.expanded==='boolean')details.open=stored.expanded;
  fitFloatingPanel();
  syncInputModeRadios();
  ui.querySelector('#gptsettings').hidden=!gptMode();syncSpeechEngine();syncDetection();
  status('已检测到视频 · '+(window===window.top?'主页面':'嵌入播放器')+' · 设置已恢复，点击开始');
 }catch(e){status('读取设置失败：'+e.message);}
 finally{preferencesReady=true;fullRefresh();fullPoll(true);controls.forEach(el=>el.disabled=false);ui.querySelector('#start').disabled=false;ui.querySelector('#detectsettings').disabled=false;ui.querySelector('#inputmodesettings').disabled=false;syncInputModeRadios();syncDetection();bindModelPresets();updateAudioCacheSettingsUI();refreshQuota(true);for(const id of ['gptmodel','model','ttsmodel'])ui.querySelector('#'+id+'preset').disabled=false;}
 const save=()=>{if(!preferencesReady)return;const values={expanded:details.open,panelPosition:{...panelPosition}};for(const el of controls)values[el.id]=el.id==='detectmode'?'auto':el.type==='checkbox'?el.checked:el.value;cachePreferenceSave=cachePreferenceSave.then(()=>preferenceRequest({type:"set-reader-preferences",values})).catch(e=>status('保存设置失败：'+e.message));};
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
#detectsettings{border:0;padding:3px 0 5px;margin:3px 0 5px;min-width:0}#detectsettings .detect-options{display:flex;flex-wrap:wrap;gap:6px 8px;align-items:center;margin:6px 0 4px}#detectsettings .detect-options button{max-width:100%;white-space:normal;overflow-wrap:anywhere}#subtitletools{margin-top:2px}#subtitletools .cn-help-body{padding-top:6px}#subtitletools .manual-hint{display:block;line-height:1.55;margin-bottom:4px}#detectsettings #externalupload{margin-top:2px}#pick{margin-top:0} @media(pointer:coarse){#detectsettings button{min-height:44px}}
#settings-scroll::-webkit-scrollbar{width:9px}#settings-scroll::-webkit-scrollbar-track{background:#343a43;border-radius:6px}#settings-scroll::-webkit-scrollbar-thumb{background:#aab2bf;border-radius:6px;border:1px solid #343a43}
.keys{border:1px solid #777;border-radius:5px;padding:4px;margin-bottom:6px}.keys input{display:block}button,select,input{font:inherit;max-width:100%;margin:3px 0;padding:5px}button{cursor:pointer}label{display:block;overflow-wrap:anywhere}small{display:block;line-height:1.4;overflow-wrap:anywhere}#status{flex:none;font-size:12px;max-height:48px;overflow:auto;overflow-wrap:anywhere;border-top:1px solid #555;padding-top:5px;margin-top:4px} [hidden]{display:none!important}
@media(pointer:coarse){button,select,input:not([type=checkbox]){font-size:16px;min-height:38px}summary{min-height:34px}#actions button{min-height:40px}#settings-scroll{padding-right:6px}}
@media(max-height:220px){:host > details[open]{overflow-y:auto;display:block;overscroll-behavior:contain}#settings-scroll{overflow:visible}#status{max-height:none}}

/* Compact, responsive settings layout. Preserve touch targets and scroll behavior. */
:host{color-scheme:dark;color:#edf0f5;line-height:1.4}
:host > details{background:#20252d;border-color:#505966;padding:8px;border-radius:10px}
#settings-scroll{scrollbar-width:thin;padding-right:5px}
#settings-scroll::-webkit-scrollbar{width:6px}
#actions{gap:6px;padding-bottom:6px}
button,select,input:not([type=checkbox]):not([type=radio]){background:#303844;color:#edf0f5;border:1px solid #576170;border-radius:6px;padding:4px 7px;margin:2px 0;min-height:28px;max-width:100%}
button:hover:not(:disabled){background:#414d5c;border-color:#8b9bad}
button:disabled,select:disabled{opacity:.48;cursor:default}
button:focus-visible,select:focus-visible,input:focus-visible,summary:focus-visible,a:focus-visible{outline:2px solid #96bdf2;outline-offset:1px}
input[type=checkbox]{accent-color:#83b4ef;vertical-align:middle;margin:0 4px 0 0;padding:0}
#start{background:#334e70;border-color:#6b98ce;font-weight:600;min-width:56px}
#settings-scroll label{margin:2px 0;line-height:1.45}
#settings-scroll label select,#settings-scroll label input:not([type=checkbox]):not([type=radio]){max-width:100%;box-sizing:border-box}
small{font-size:11.5px;color:#bec7d3;line-height:1.45}
.section-divider{display:block;border:0;border-top:1px solid #576170;margin:6px 0;width:100%;height:0}
#cache-section{margin:0;padding:0}
.cache-heading{font-size:13px;font-weight:650;letter-spacing:.02em;margin:0 0 5px;color:#f2f5fa}
.cache-enable{padding:1px 0 5px}
.cache-group{border-top:1px solid #424b58;padding:6px 0;margin:0;min-width:0}
.cache-group-title,.cache-group > summary{font-size:12.5px;font-weight:600;color:#e2e8f0;line-height:1.45;margin:0 0 4px;padding:0}
.cache-group > summary{cursor:pointer;overflow-wrap:anywhere}
.cache-group > summary::marker{color:#9aa9ba}
.cache-num{font-size:10px;font-variant-numeric:tabular-nums;color:#a4b4c8;font-weight:600;margin-right:6px}
.cache-group button,.cache-group select{width:100%;margin:2px 0 3px}
.cache-group button{white-space:normal;text-align:center}
.cache-group label select,.cache-group label input:not([type=checkbox]){display:block;width:100%}
#fullcachebtn{background:#344d6b;border-color:#6484ae;font-weight:600}
#fullcachebtn:hover:not(:disabled){background:#405e82}
#fullcachestatus,#cacheinfo,#cachedeleteresult{font-variant-numeric:tabular-nums;margin:3px 0;line-height:1.45}
#cacheestimate{white-space:pre-line;color:#b1d8c0;margin:3px 0}
#clearcache{color:#efb9b9;border-color:#866064;background:#382f36}
#clearcache:hover:not(:disabled){background:#4a363b}
.cache-help{margin:3px 0;color:#aeb9c7;font-size:11.5px}
.cache-help summary{padding:1px 0;color:#aeb9c7;min-height:0}
.cache-help[open]{padding-bottom:2px}
#cachecodecinfo{margin:3px 0 2px;padding-left:8px;border-left:2px solid #4d5b6c;overflow-wrap:break-word}
#status{border-top-color:#485363;color:#dbe3ee}
@media(pointer:coarse){button,select,input:not([type=checkbox]):not([type=radio]){font-size:16px;min-height:40px;padding:6px 7px}.cache-group>summary{min-height:38px;padding:7px 0}.cache-help summary{min-height:32px;padding:5px 0}.cache-enable{min-height:30px}input[type=checkbox]{width:17px;height:17px}.cache-group{padding:6px 0}}


/* Keep explanatory text off the main control path. */
.cn-help{margin:4px 0 6px;padding:0;color:#aeb9c7;font-size:11.5px;border:0}
.cn-help>summary{min-height:0;padding:2px 0;line-height:1.4;color:#aeb9c7;cursor:pointer;font-weight:400}
.cn-help[open]>summary{color:#d7e1ee}
.cn-help-body{margin:3px 0 2px;padding:2px 0 2px 8px;border-left:2px solid #4d5b6c}
.cn-help-body>small{margin:2px 0 4px;line-height:1.5;overflow-wrap:break-word}
.cn-help-body>small:last-child{margin-bottom:0}
#cloudsettings{margin-bottom:5px}
@media(pointer:coarse){.cn-help>summary{min-height:32px;padding:6px 0}.cn-help-body{padding-left:8px}}

.keys{margin:4px 0 6px;padding:4px 6px;border-color:#505966}.keys>summary{font-weight:500}.keys>small{font-size:11.5px;color:#aeb9c7}

/* Keep alerts readable without displacing the entire settings area. */
#important-status{flex:none;max-height:min(120px,28vh);overflow-y:auto;overscroll-behavior:contain;margin:3px 0 0;scrollbar-width:thin;min-height:0;}
.cn-notice{font-size:12px;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere;padding:4px 6px;margin:0 0 3px;border-left:2px solid #d5ad75;background:#303038;color:#f0c995;border-radius:3px;}
.cn-notice.warning{border-left-color:#e39786;color:#ffd1c5;background:#382e34;}
.cn-notice:last-child{margin-bottom:0;}
#status{white-space:pre-line;}
@media(max-height:220px){#important-status{max-height:90px;}}

#subtitleassist[hidden],#externalfilechoice[hidden],#externalfileinfo[hidden],#subtitleassist-error[hidden]{display:none!important}
#subtitleassist{position:fixed;z-index:2147483647;left:50%;top:50%;transform:translate(-50%,-50%);width:min(340px,calc(100vw - 24px));max-height:calc(100vh - 24px);overflow:auto;overscroll-behavior:contain;background:#20252d;color:#edf0f5;border:1px solid #71839a;border-radius:12px;padding:14px;box-shadow:0 5px 30px #0009;line-height:1.5;touch-action:pan-y;box-sizing:border-box}
#subtitleassist h2{font-size:15px;margin:0 0 8px}#subtitleassist p{margin:0 0 8px;font-size:13px}#subtitleassist button{display:block;width:100%;min-height:40px;white-space:normal;margin:5px 0}#assist-manual{background:#334e70;border-color:#6b98ce}#subtitleassist-error{color:#ffd1c5}#externalfileinfo{overflow-wrap:anywhere}#externalupload{white-space:normal}
</style><details><summary title="单击展开或收起，按住拖动" aria-label="字幕朗读：单击展开或收起，按住拖动"><svg id="bubble-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M6 10h5m3 0h4M6 14h3m3 0h6"/></svg><span id="panel-title">字幕翻译与朗读 · Edge 4.9.48</span><span id="panel-minimize" aria-hidden="true">−</span></summary><div id="actions"><button id="start">开始</button><select id="uilang" title="界面语言" aria-label="界面语言"><option value="zh-CN">中文</option><option value="ja-JP">日本語</option><option value="en-US">English</option></select></div><div id="settings-scroll" tabindex="0" aria-label="滚动设置"><hr class="section-divider"><fieldset id="inputmodesettings"><legend>功能选择</legend><select id="inputmode" hidden aria-hidden="true" tabindex="-1"><option value="external">使用已有字幕生成音频</option><option value="gpt">添加GPT翻译字幕</option></select><div class="mode-options"><label><input type="radio" name="inputmodechoice" id="modeexternal" checked>使用已有字幕生成音频</label><label><input type="radio" name="inputmodechoice" id="modegpt">添加GPT翻译字幕</label></div></fieldset><div id="direct-language-settings"><label>已有字幕语言 <select id="directlang"><option value="auto" selected>自动识别语言</option><option value="en-US">English</option><option value="ja-JP">日本語</option><option value="zh-CN">中文</option></select></label><small id="direct-language-status" role="status"></small></div><div id="output-language-settings" hidden><label>原字幕语言选择 <select id="sourcelang"><option value="auto" selected>自动识别语言</option><option value="en-US">English</option><option value="ja-JP">日本語</option><option value="zh-CN">中文</option></select></label><label>目标翻译语言 <select id="lang"><option value="ja-JP">日本語</option><option value="zh-CN" selected>中文</option><option value="en-US">English</option></select></label></div><fieldset id="detectsettings" aria-label="字幕识别方式"><select id="detectmode" hidden aria-hidden="true" tabindex="-1"><option value="auto" selected>自动识别</option><option value="manual">手动选字幕</option><option value="file">已导入字幕文件</option></select><details id="subtitletools" class="cn-help"><summary>字幕位置识别失败？点击这里手动选择字幕位置 / 上传字幕文件</summary><div class="cn-help-body"><small class="manual-hint">建议顺序：① 先点“手动选择字幕位置”并点击视频中的字幕文字；② 如果仍然无法读取，再上传 VTT / SRT / TTML 字幕文件。</small><div class="detect-options"><button id="pick" type="button">手动选择字幕位置</button><button id="detectauto" type="button" hidden>恢复自动识别</button><button id="externalfilechoice" type="button" hidden>使用已导入字幕</button></div><label>下次导入的字幕行 <select id="external-lines"><option value="both">全部行</option><option value="first">仅首行</option><option value="last">仅末行</option></select></label><small>双语文件可按原文和译文顺序选择。单行字幕保留。</small><button id="externalupload" type="button">上传字幕文件（VTT/SRT/TTML）</button><input id="externalcuefile" type="file" accept=".vtt,.srt,.ttml,.ttml2,.dfxp,.xml,text/vtt,application/x-subrip,application/ttml+xml" hidden><small id="externalfileinfo" role="status" hidden></small><small>已有字幕无需 GPT。优先读取所选语言的字幕文件及字幕轨，按时间轴预读；无法取得可用时间轴时，才实时识别画面字幕。</small><small>手选字幕与唯一显示中的同语言字幕轨当前句一致时，Gemini 也会预读该轨后续字幕。</small></div></details><small id="direct-track-info" role="status" hidden></small></fieldset><div id="gptsettings" hidden><small id="original-language-status" role="status">正在自动识别原文语言</small><details id="open-key-settings" class="keys" hidden><summary>OpenAI Key 设置</summary><button id="keysettings" type="button">打开 OpenAI Key 设置</button><small id="openstatus"></small><small>GPT 翻译需要 OpenAI Key，使用 API 可能产生费用。</small></details><label id="showcaption-label"><input type="checkbox" id="showcaption" checked>视频播放时显示GPT翻译字幕</label><label>GPT 模型 <select id="gptmodelpreset" aria-label="选择模型" style="width:245px"><option value="gpt-6-luna">gpt-6-luna</option><option value="gpt-6.1-terra">gpt-6.1-terra</option><option value="gpt-6.2-sol">gpt-6.2-sol</option><option value="gpt-6.3-astra">gpt-6.3-astra</option><option value="gpt-4.1-mini">gpt-4.1-mini</option><option value="gpt-4.1">gpt-4.1</option><option value="">自定义（手动输入）</option></select><input id="gptmodel" value="gpt-6.1-terra" aria-label="手动输入模型名称" style="width:235px" spellcheck="false"></label><button type="button" id="gptmodelrefresh">刷新模型列表</button><small id="gptmodelcatalogstatus" role="status"></small><label>下次导入的字幕行 <select id="source-lines"><option value="both">全部行</option><option value="first">仅首行</option><option value="last">仅末行</option></select></label><label>导入原字幕 VTT/SRT/TTML <input type="file" id="cuefile" accept=".vtt,.srt,.ttml,.ttml2,.dfxp,.xml" style="width:245px"></label><details class="cn-help"><summary>翻译说明</summary><div class="cn-help-body"><small>关闭字幕显示后仍可朗读。</small><small>可暂停视频等待预翻译。全片预读会分批翻译已取得的全部字幕，可能增加 API 费用。</small><small>开启缓存后，重复播放优先使用已保存的翻译和云端语音。</small></div></details></div><div id="yt-transcript-options" hidden><label><input type="checkbox" id="use-transcript">读取已展开的 YouTube 文字记录</label><small>请打开文字记录并开启同语言字幕。核对当前句后预读，结束时间为估算。云端模式可能产生 API 费用。</small></div><small id="window-info" role="status" hidden></small><label>预读时间 <select id="lookahead"><option value="15">15秒</option><option value="30">30秒</option><option value="60" selected>60秒</option><option value="120">120秒</option><option value="180">3分钟</option><option value="all">视频全部字幕缓存</option></select></label><hr class="section-divider"><label><input type="checkbox" id="speechenabled" checked>启用语音输出</label><small id="speech-off-note" hidden>关闭语音时仅翻译字幕，不生成音频。</small><div id="speech-options"><label>语音引擎 <select id="engine"><option value="local">系统语音（免费）</option><option value="gemini">Google Gemini Live</option><option value="tts">Google Gemini TTS</option></select></label><div id="cloudsettings" hidden><details id="gem-key-settings" class="keys" hidden><summary>Gemini Key 设置</summary><button id="gemkeysettings" type="button">打开 Gemini Key 设置</button><small id="gemstatus"></small><small>Gemini 朗读需要 Gemini Key，字幕会发送至 Google，可能产生费用。</small></details><div id="live-model-settings"><label>模型 <select id="modelpreset" aria-label="选择模型" style="width:245px"><option value="gemini-live-1">gemini-live-1</option><option value="gemini-4-live">gemini-4-live</option><option value="">自定义（手动输入）</option></select><input id="model" value="gemini-live-1" aria-label="手动输入模型名称" style="width:235px" spellcheck="false"></label><button type="button" id="modelrefresh">刷新模型列表</button><small id="modelcatalogstatus" role="status"></small></div><div id="tts-model-settings" hidden><label>模型 <select id="ttsmodelpreset" aria-label="选择模型"><option value="gemini-3.8-flash-lite-tts">gemini-3.8-flash-lite-tts</option><option value="gemini-3.8-flash-tts">gemini-3.8-flash-tts</option><option value="">自定义（手动输入）</option></select><input id="ttsmodel" type="text" value="gemini-3.8-flash-lite-tts" aria-label="手动输入模型名称" style="width:235px" spellcheck="false"></label><button type="button" id="ttsmodelrefresh">刷新模型列表</button><small id="ttsmodelcatalogstatus" role="status"></small><small>专用文字朗读模型，使用同一个 Gemini Key。<br>模型列表不保证接口兼容；选中模型不会自动更换。</small></div><label>音色 <select id="voice"><option>Kore</option><option>Puck</option><option>Aoede</option><option>Charon</option><option>Fenrir</option><option>Zephyr</option><option>Leda</option><option>Orus</option><option>Achernar</option><option>Autonoe</option><option>Callirrhoe</option><option>Enceladus</option><option>Iapetus</option><option>Umbriel</option><option>Algieba</option><option>Despina</option><option>Erinome</option><option>Gacrux</option><option>Laomedeia</option><option>Schedar</option><option>Alnilam</option><option>Achird</option><option>Zubenelgenubi</option><option>Vindemiatrix</option><option>Sadachbia</option><option>Sadaltager</option><option>Sulafat</option><option>Pulcherrima</option><option>Rasalgethi</option><option>Algenib</option></select></label></div><label>速度 <select id="rate"><option>0.75</option><option selected>1</option><option>1.25</option><option>1.5</option><option>2</option></select></label><label style="margin:6px 0"><input type="checkbox" id="waitspeech" checked>等待当前字幕朗读完成再播放</label><label>原声音量 <select id="volume"><option value="0">静音</option><option value="0.2">20%</option><option value="0.5">50%</option><option value="1">原音量</option></select></label><details class="cn-help"><summary>播放说明</summary><div class="cn-help-body"><small>开启后，下一句到来而上一句尚未读完时自动暂停视频；音频播放结束后自动继续。</small></div></details></div><hr class="section-divider"><div id="cache-section"><h2 class="cache-heading">缓存管理</h2><div class="cache-enable"><label><input type="checkbox" id="persistcache" checked>保存翻译及云端语音缓存</label></div><div id="cache-controls" hidden><details id="audiocachesettings" class="cache-group"><summary><span class="cache-num" aria-hidden="true">01</span><span>缓存设置</span></summary><label id="audio-codec-label">音频压缩方式 <select id="audiocodec"><option value="adpcm">ADPCM 4-bit 24 kHz（较高音质）</option><option value="adpcm16" selected>ADPCM 4-bit 16 kHz（推荐）</option><option value="adpcm12">ADPCM 4-bit 12 kHz（节省空间）</option><option value="adpcm8">ADPCM 4-bit 8 kHz（电话音质）</option><option value="pcm">PCM（无损，不压缩）</option></select></label><label>最大缓存容量 <select id="cachelimitmb"><option value="128">128 MB</option><option value="256">256 MB</option><option value="512">512 MB</option><option value="1024">1 GB</option><option value="2048">2 GB</option><option value="3072">3 GB</option><option value="5120">5 GB</option><option value="10240">10 GB</option><option value="unlimited">无限（设备允许范围内）</option><option value="custom">自定义容量</option></select></label><div id="cachecustomsettings" hidden><label>自定义数值 <input id="cachecustomvalue" type="number" min="0.01" step="any" value="512" inputmode="decimal"></label><label>自定义单位 <select id="cachecustomunit"><option value="mib">MiB</option><option value="gib">GiB</option></select></label></div><small id="cacheestimate" role="status"></small><small id="cachequota" style="white-space:pre-line"></small><details class="cache-help"><summary>容量与存储说明</summary><small id="cachecodecinfo"></small></details></details><section class="cache-group"><h3 class="cache-group-title"><span class="cache-num" aria-hidden="true">02</span><span>全片缓存</span></h3><button id="fullcachebtn" type="button" disabled>一键缓存全片字幕＋音频</button><small id="fullcachestatus" role="status"></small><details class="cache-help"><summary>说明</summary><small id="fullcachenote"></small><small id="full-cloud-note">全片缓存：已有字幕无需 GPT，GPT 模式需要 OpenAI Key；云端音频使用 Gemini Key。</small></details></section><section class="cache-group"><h3 class="cache-group-title"><span class="cache-num" aria-hidden="true">03</span><span>备份恢复</span></h3><button id="openbackup" type="button">打开缓存备份管理</button></section><section class="cache-group"><h3 class="cache-group-title"><span class="cache-num" aria-hidden="true">04</span><span>删除缓存</span></h3><label>缓存删除范围 <select id="cachedeletescope"><option value="video-lang" selected>当前视频 · 当前语言</option><option value="video-all">当前视频 · 全部语言</option><option value="all-lang">全部视频 · 当前语言</option><option value="all">全部视频 · 全部语言</option></select></label><button id="clearcache" type="button">清除本地缓存</button><small id="cachedeleteresult" role="status" style="overflow-wrap:anywhere"></small><small id="cacheinfo"></small></section><details class="cache-help"><summary>说明</summary><small>重复播放优先使用缓存。超限自动淘汰最旧记录。全部视频范围：Edge 扩展；Safari 当前网站（播放器来源）。</small></details></div></div></div><div id="important-status" role="status" aria-live="polite" hidden></div><div id="status">已检测到视频 · 正在初始化</div></details><div id="subtitleassist" role="dialog" aria-modal="false" aria-labelledby="subtitleassist-title" hidden><h2 id="subtitleassist-title">未自动识别到字幕</h2><p>已连续播放约12秒，未检测到有效字幕。请选择其他方式，或继续自动识别。</p><button id="assist-manual" type="button">手动选择字幕位置</button><button id="assist-upload" type="button">上传字幕文件（VTT/SRT/TTML）</button><small>请上传与朗读语言一致的字幕。原文字幕请在 GPT 翻译模式导入。</small><small id="subtitleassist-error" role="status" hidden></small><button id="assist-continue" type="button">继续自动识别</button></div>`;document.documentElement.append(host);const refreshKeys=async()=>{keyState=await sendMessage({type:'key-status'});renderKeys();cnAutoModels();};refreshKeys();for(const [id,section] of [['keysettings','openKey'],['gemkeysettings','apiKey']])ui.querySelector('#'+id).onclick=async()=>{const r=await sendMessage({type:'open-options',section});if(r?.error)status(r.error);};window.addEventListener('focus',refreshKeys);for(const block of ui.querySelectorAll('.keys'))block.addEventListener('toggle',()=>{if(block.open)refreshKeys();});installFloatingPanel();applyInterfaceLanguage(interfaceLanguage);initInterfaceLanguage();const scroller=ui.querySelector('#settings-scroll');scroller.addEventListener('wheel',e=>e.stopPropagation(),{passive:true});const inputModeField=ui.querySelector('#inputmode');inputModeField.onchange=()=>{syncInputModeRadios();stop();cnResetDirectLanguage();ui.querySelector('#gptsettings').hidden=!gptMode();syncSpeechEngine();syncDetection();};ui.querySelector('#modeexternal').onchange=()=>{if(ui.querySelector('#modeexternal').checked)setInputMode('external');};ui.querySelector('#modegpt').onchange=()=>{if(ui.querySelector('#modegpt').checked)setInputMode('gpt');};syncInputModeRadios();ui.querySelector('#gptmodel').onchange=()=>{stop();resetTimeline(true);};ui.querySelector('#cuefile').onchange=async e=>{const f=e.target.files[0];if(!f)return;stop();const part=ui.querySelector('#source-lines').value,scope=videoScope(video()),serial=externalImportSerial;e.target.value='';const rows=parseSubtitle(await f.text(),part);if(serial!==externalImportSerial||!gptMode()||videoScope(video())!==scope)return;imported=rows;importedScope=scope;resetTimeline(true);status('已导入 '+imported.length+' 条字幕，点击开始');};ui.querySelector('#start').onclick=()=>{if(running){stop();return;}if(speechEnabled()&&!cloud()&&!synth){status('浏览器不支持语音');return;}resetExternalProbe();if(fileMode()&&!externalFileAvailable(video()))setDetection('auto');running=true;shown='';last='';pending='';wasPaused=false;if(cloud()){try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();ctx.resume().catch(e=>{stop();status('音频解锁失败：'+e.message);});}catch(e){stop();status(e.message);return;}}const v=video(),identity=videoScope(v)+'|'+(v?.currentSrc||'');if(mediaIdentity!==identity){mediaIdentity=identity;resetTimeline(true);}audio();ui.querySelector('#start').textContent=I.t('停止',interfaceLanguage);status('等待字幕');if(!gptMode()&&manualMode()&&!anchor)beginPick();beginStartup(v);};ui.querySelector('#showcaption').addEventListener('change',refreshCaption);ui.querySelector('#pick').onclick=requestManualSubtitle;bindSubtitleAssist();ui.querySelector('#yt-transcript-options').hidden=cnSite()!=='YouTube';ui.querySelector('#use-transcript').onchange=()=>{stop();cnOriginalInfo=null;cnResetDirectLanguage();fullRefresh();};ui.querySelector('#detectauto').onclick=()=>setDetection('auto');ui.querySelector('#volume').onchange=()=>{if(running)audio();};ui.querySelector('#waitspeech').onchange=()=>{if(!waitForSpeech())releaseHold();};ui.querySelector('#lang').onchange=changeOutputLanguage;ui.querySelector('#directlang').onchange=cnChangeLanguageSelection;ui.querySelector('#sourcelang').onchange=cnChangeLanguageSelection;ui.querySelector('#speechenabled').onchange=()=>{stop();syncSpeechEngine();syncAPISettings();updateAudioCacheSettingsUI();};ui.querySelector('#engine').onchange=()=>{stop();syncSpeechEngine();syncAPISettings();};for(const id of ['model','ttsmodel','voice'])ui.querySelector('#'+id).onchange=()=>{stop();};bindCacheUI();bindFullCache();ui.querySelector('#openbackup').onclick=async()=>{const r=await sendMessage({type:'open-backup'});if(r?.error)status(r.error);};initPreferences();}
document.addEventListener('click',pick,true);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&ui&&!ui.querySelector('#subtitleassist').hidden){closeSubtitleAssist(true);return;}if(e.key==='Escape'&&picking){picking=false;if(anchor)status('已取消重新选择，继续追踪原字幕');else setDetection('auto');}},true);document.addEventListener('fullscreenchange',()=>{if(host)(document.fullscreenElement||document.documentElement).append(host);if(captionBox)(document.fullscreenElement||document.documentElement).append(captionBox);});document.addEventListener('seeking',e=>{if(running&&e.target===activeVideo){if(externalProbe){externalProbe.last=e.target.currentTime;externalProbe.seconds=0;closeSubtitleAssist();}releaseHold(!startup);cancel();if(startup){startup.deadline=Date.now()+STARTUP_TIMEOUT;startup.trackDeadline=Date.now()+STARTUP_TRACK_WAIT;startup.domText='';startup.extraUntil=null;startup.speechThrottled=false;}hideCaption();last='';pending='';shown='';}},true);window.addEventListener('pagehide',()=>{fullStop();stop(false);});const safeTick=()=>{try{tick();}catch(e){console.error('[CastNote]',e);status('运行错误：'+e.message);}};setInterval(safeTick,150);document.addEventListener('timeupdate',e=>{if(!running||waitForSpeech()||e.target!==activeVideo||!speechWindow?.cue)return;const c=speechWindow.cue,t=activeVideo.currentTime;if(t<c.start||t>=c.end)safeTick();},true);document.addEventListener('loadedmetadata',()=>{videoScan=0;safeTick();},true);document.addEventListener('play',()=>{videoScan=0;safeTick();},true);console.info('[CastNote] 4.9.48 initialized',location.origin,window===window.top?'top':'frame');safeTick();
})();
