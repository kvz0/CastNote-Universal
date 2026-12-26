/* Shared cache-capacity policy. Browser quota is an estimate, not free disk space. */
const CNCapacity=(()=>{
 const MiB=1048576, rates={adpcm:12000,adpcm16:8000,adpcm12:6000,adpcm8:4000,pcm:128000};
 const rate=mode=>Object.prototype.hasOwnProperty.call(rates,mode)?rates[mode]:rates.adpcm16;
 // Normalize saved hour presets from versions 4.9.2–4.9.29.
 function normalize(p={}){const out={...p};const legacy={h3:'3072',h5:'5120',h10:'10240'};
  if(Object.prototype.hasOwnProperty.call(legacy,out.cachelimitmb))out.cachelimitmb=legacy[out.cachelimitmb];
  if(out.cachecustomunit==='hours'){const n=Number(out.cachecustomvalue);const b=n*3600*rate(out.audiocodec);out.cachecustomvalue=Number.isFinite(b)&&b>=MiB&&b<=Number.MAX_SAFE_INTEGER?String(Math.ceil(b)/MiB):'';out.cachecustomunit='mib';}
  return out;
 }
 function bytes(p={}){p=normalize(p);const mode=p.cachelimitmb; if(mode==='unlimited')return Infinity;
  if(mode==='custom'){const n=Number(p.cachecustomvalue);const scale=p.cachecustomunit==='gib'?1024*MiB:MiB;const b=n*scale;return Number.isFinite(b)&&b>=MiB&&b<=Number.MAX_SAFE_INTEGER?Math.ceil(b):NaN;}
  return ['128','256','512','1024','2048','3072','5120','10240'].includes(String(mode))?Number(mode)*MiB:128*MiB;
 }
 async function estimate(){try{const s=await globalThis.navigator?.storage?.estimate?.();if(s&&Number.isFinite(s.quota)&&s.quota>0&&Number.isFinite(s.usage)&&s.usage>=0)return {quota:s.quota,usage:s.usage};}catch{}return {quota:null,usage:null};}
 async function check(extra){const {quota,usage}=await estimate();if(quota!==null){const reserve=Math.min(64*MiB,Math.max(2*MiB,quota*.01));if(extra+reserve>quota-usage){const e=Error('Storage quota insufficient');e.name='QuotaExceededError';throw e;}}}
 const isQuota=e=>e?.name==='QuotaExceededError'||/quotaexceedederror|storage quota|disk (?:full|space)|storage (?:full|insufficient)|no space left/i.test(String(e?.message||e||''));
 return {MiB,rate,normalize,bytes,estimate,check,isQuota};
})();

// Shared by the worker and content script. A mode is not part of a speech variant.
const CNProfile=(()=>{
 const languages=['zh-CN','ja-JP','en-US'];
 function settings(c){return [c.lang,c.speechModel,c.voice,c.engine];}
 function stamp(c){return JSON.stringify(settings(c));}
 function validAudio(k,v){
  if(!v)return false;
  try{
   const [schema,kind,,fields]=JSON.parse(k);
   const [lang,model,voice,engine]=fields;
   if(schema!=='cn-v1'||kind!=='audio'||!languages.includes(lang)||!model||!voice)return false;
   const tts=v.verified==='tts-response-v1';
   if(!tts&&!['transcript-v1','live-response-v2'].includes(v.verified))return false;
   if(engine!==(tts?'tts':'gemini'))return false;
   if(v.variant!==undefined&&v.variant!==JSON.stringify(fields))return false;
   if(typeof v.data==='string'&&!/^[A-Za-z0-9+/]*={0,2}$/.test(v.data))return false;
   return true;
  }catch{return false;}
 }
 function legacy(k){
  try{
   const a=JSON.parse(k),fields=a[3];
   if(a[0]!=='cn-v1')return null;
   // Old translations did not identify the source language.
   if(a[1]==='audio'&&fields.length===4||a[1]==='text'&&fields.length===3&&fields[2]==='auto'){
    fields.pop();return JSON.stringify(a);
   }
  }catch{}
  return null;
 }
 return {settings,stamp,validAudio,legacy};
})();
