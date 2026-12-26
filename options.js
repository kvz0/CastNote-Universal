"use strict";
const ids=['openKey','apiKey'];
const el=id=>document.getElementById(id), I=globalThis.CastNoteI18n;
let language='zh-CN', revision=0, messages={};
function render(){document.documentElement.lang=language;el('uilang').value=language;I.staticUI(document,language);for(const id of ids)el(id+'Status').textContent=I.message(messages[id]||'',language);}
function apply(value){language=I.normalize(value);render();}
async function call(m){const r=await chrome.runtime.sendMessage(m);if(!r||r.error)throw Error(r?.error||'扩展后台未响应');return r;}
async function refresh(){try{const r=await call({type:'key-status'});for(const id of ids)messages[id]=r[id]?'已保存 Key':'尚未设置 Key';}catch(e){for(const id of ids)messages[id]=e.message;}render();}
async function change(id,clear){try{const value=clear?'':el(id).value.trim();if(!clear&&!value){messages[id]='请输入 Key';render();return;}await call({type:'set-key',key:id,value});el(id).value='';await refresh();}catch(e){messages[id]=e.message;render();}}
for(const b of document.querySelectorAll('[data-save]'))b.addEventListener('click',()=>change(b.dataset.save,false));for(const b of document.querySelectorAll('[data-clear]'))b.addEventListener('click',()=>change(b.dataset.clear,true));
chrome.storage.onChanged.addListener((changes,area)=>{if(area==='local'&&changes.interfaceLanguage){revision++;apply(changes.interfaceLanguage.newValue);}});
el('uilang').addEventListener('change',async()=>{const previous=language,r=++revision;apply(el('uilang').value);try{await call({type:'set-interface-language',value:language});}catch(e){if(r===revision){apply(previous);messages.openKey='保存设置失败：'+e.message;render();}}});
(async()=>{const r=revision;try{const result=await call({type:'get-interface-language'});if(r===revision)apply(result.value);}catch(e){messages.openKey=e.message;render();}await refresh();})();

el('openbackup').onclick=()=>call({type:'open-backup'}).catch(e=>{messages.openKey=e.message;render();});
