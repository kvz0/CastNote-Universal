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
/* CastNote portable cache archives, v1. Local-only, no credentials or media files. */
const CNBackup=(()=>{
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


 const MiB=1048576, PART=24*MiB, MAX_RECORD=4*MiB, MAGIC='castnote-cache-v1';
 let opening;
 function db(){if(!opening)opening=new Promise((resolve,reject)=>{const r=indexedDB.open('CastNote-media-cache-v1',1);r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore('entries',{keyPath:'key'}).createIndex('written','written');d.createObjectStore('meta');};r.onsuccess=()=>{const d=r.result;d.onversionchange=()=>{d.close();opening=null;};resolve(d);};r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Database blocked'));}).catch(e=>{opening=null;throw e;});return opening;}
 async function tx(stores,mode,fn){const d=await db();return new Promise((resolve,reject)=>{const t=d.transaction(stores,mode);let result;t.oncomplete=()=>resolve(result);t.onabort=()=>reject(t.error||Error('Database transaction aborted'));t.onerror=()=>{};try{fn(t,v=>{result=v;});}catch(e){try{t.abort();}catch{}reject(e);}});}
 function keyInfo(key){try{if(typeof key!=='string'||!key.length||key.length>32768)return null;const a=JSON.parse(key);if(!Array.isArray(a)||a.length!==5||a[0]!=='cn-v1'||!['text','audio'].includes(a[1])||typeof a[2]!=='string'||!Array.isArray(a[3])||!(a[1]==='text'?a[3].length===2||a[3].length===3&&['auto','en','ja','zh'].includes(a[3][2]):a[3].length===3||a[3].length===4&&['gemini','tts'].includes(a[3][3]))||!['zh-CN','ja-JP','en-US'].includes(a[3][0])||a[3].some(s=>typeof s!=='string')||typeof a[4]!=='string')return null;const b=JSON.parse(a[2]);if(!Array.isArray(b)||b.length!==2||typeof b[0]!=='string')return null;const url=new URL(b[0]);return {kind:a[1],scope:a[2],url:url.href,origin:url.origin,lang:a[3][0]};}catch{return null;}}
 function bytes(key,value){return CNHybrid.bytes(key,value);}
 function validB64(s){return typeof s==='string'&&s.length>0&&s.length<=2000000&&s.length%4===0&&/^[A-Za-z0-9+/]*={0,2}$/.test(s);}
 function b64len(s){return s.length/4*3-(s.endsWith('==')?2:s.endsWith('=')?1:0);}
 function validValue(info,v){if(info.kind==='text')return typeof v==='string'&&v.trim().length>0||v?.verified==='text-v1'&&typeof v.text==='string'&&v.text.trim().length>0;
  if(Array.isArray(v))return v.length>0&&v.length<=2048&&v.every(m=>m&&validB64(m.data)&&typeof m.mime==='string'&&/^audio\//.test(m.mime)&&m.mime.length<200&&b64len(m.data)%2===0&&(!/rate=(\d+)/.test(m.mime)||(+/rate=(\d+)/.exec(m.mime)[1]>=8000&&+/rate=(\d+)/.exec(m.mime)[1]<=96000)));
  if(!CNHybrid.shape(v))return false;
  return CNHybrid.binary(v.data)||(v.data===''&&v.codec==='ima-adpcm'&&v.samples===1)||validB64(v.data);
 }
 function validate(pair){if(!Array.isArray(pair)||pair.length!==2)throw Error('Invalid cache entry');const [key,value]=pair,info=keyInfo(key);if(!info||!validValue(info,value)||bytes(key,value)>MAX_RECORD)throw Error('Invalid cache entry');return {key,value,info};}
 async function list(){return tx(['entries'],'readonly',(t,done)=>{const groups=new Map(),r=t.objectStore('entries').openKeyCursor();done(groups);r.onsuccess=()=>{const c=r.result;if(!c)return;const info=keyInfo(c.primaryKey);if(info){const g=groups.get(info.scope)||{...info,count:0};g.count++;groups.set(info.scope,g);}c.continue();};});}
 async function page(after,scope){return tx(['entries'],'readonly',(t,done)=>{const rows=[];const out={rows,last:after,more:false};let size=0,scanned=0;done(out);const r=t.objectStore('entries').openCursor(after===null?null:IDBKeyRange.lowerBound(after,true));r.onsuccess=()=>{const c=r.result;if(!c)return;if(scanned>=512||rows.length>=16||size>=2*MiB){out.more=true;return;}out.last=c.primaryKey;scanned++;const i=keyInfo(c.primaryKey);if(i&&(!scope||scope===i.scope)){const value=c.value.value;rows.push([c.primaryKey,i.kind==='text'&&value?.verified==='text-v1'?value.text:value]);size+=c.value.bytes||MAX_RECORD;}c.continue();};});}
 function session(scope){return {scope:scope||'',last:null,pending:[],more:true,part:0,id:new Date().toISOString().replace(/[:.]/g,'-')+'-'+Math.random().toString(36).slice(2,8)};}
 const BIN_MAGIC='CNBIN01\n';
 const crcTable=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
 function crc(meta,payload){let c=0xffffffff;for(const a of [meta,payload])for(let i=0;i<a.length;i++)c=crcTable[(c^a[i])&255]^(c>>>8);return (c^0xffffffff)>>>0;}
 function frame(meta,payload=new Uint8Array(0)){const data=new TextEncoder().encode(JSON.stringify(meta)),head=new Uint8Array(12),v=new DataView(head.buffer);v.setUint32(0,data.length,true);v.setUint32(4,payload.length,true);v.setUint32(8,crc(data,payload),true);return {parts:[head,data,payload],size:12+data.length+payload.length};}
 function packedRow(pair){const [key,input]=pair,v=CNHybrid.toBinary(input);if(v?.codec==='ima-adpcm'&&CNHybrid.binary(v.data))return frame([key,{...v,data:null}],new Uint8Array(v.data));return frame([key,v]);}
 function filename(s,label){const name=String(label||'all-cache').replace(/[<>:"/\\|?*\x00-\x1f]/g,'_').replace(/^[. ]+|[. ]+$/g,'').slice(0,60)||'cache';return 'CastNote-'+name+'-'+s.id+'-part'+String(s.part).padStart(3,'0')+(s.binary?'.castnote':'.castnote.jsonl');}
 // Each part is independent. Mixed parts store PCM/text as JSON metadata and ADPCM as raw bytes.
 async function nextPart(s,progress=()=>{}){const enc=new TextEncoder(),rows=[];let size=64,hasBinary=false;
  while(s.pending.length||s.more){if(!s.pending.length){const p=await page(s.last,s.scope);s.last=p.last;s.more=p.more;s.pending=p.rows;if(!s.pending.length){progress(rows.length);continue;}}
   const pair=s.pending[0],v=CNHybrid.toBinary(pair[1]),bin=v?.codec==='ima-adpcm'&&CNHybrid.binary(v.data),row=[pair[0],v];
   // Framing size is a conservative bound for JSONL as well.
   const meta=bin?[row[0],{...v,data:null}]:row,n=12+enc.encode(JSON.stringify(meta)).length+(bin?v.data.byteLength:0);
   if(rows.length&&size+n>PART)break;s.pending.shift();rows.push(row);size+=n;hasBinary=hasBinary||bin;if(rows.length%16===0)progress(rows.length);
  }
  if(!rows.length)return null;const count=rows.length;let parts,type;
  if(hasBinary){parts=[BIN_MAGIC];for(const row of rows)parts.push(...packedRow(row).parts);parts.push(...frame({end:true,count}).parts);type='application/octet-stream';}
  else{parts=[JSON.stringify({format:MAGIC})+'\n',...rows.map(row=>JSON.stringify(row)+'\n'),JSON.stringify({end:true,count})+'\n'];type='application/x-ndjson';}
  s.binary=hasBinary;s.part++;return {blob:new Blob(parts,{type}),count,more:s.pending.length>0||s.more};
 }
 async function scanBinary(file,consume){let offset=8,count=0,ended=false;const decoder=new TextDecoder('utf-8',{fatal:true});
  while(offset<file.size){if(ended||offset+12>file.size)throw Error('Incomplete binary backup');const head=new DataView(await file.slice(offset,offset+12).arrayBuffer());offset+=12;const n=head.getUint32(0,true),p=head.getUint32(4,true),sum=head.getUint32(8,true);if(!n||n>MAX_RECORD||p>MAX_RECORD||n+p>MAX_RECORD||offset+n+p>file.size)throw Error('Invalid binary backup frame');const meta=new Uint8Array(await file.slice(offset,offset+n).arrayBuffer());offset+=n;const payload=new Uint8Array(await file.slice(offset,offset+p).arrayBuffer());offset+=p;if(crc(meta,payload)!==sum)throw Error('Binary backup checksum failed');const x=JSON.parse(decoder.decode(meta));
   if(x?.end===true){if(p||x.count!==count||offset!==file.size)throw Error('Incomplete binary backup');ended=true;break;}
   if(!Array.isArray(x)||x.length!==2)throw Error('Invalid binary cache entry');if(x[1]?.codec==='ima-adpcm'){if(x[1].data!==null)throw Error('Invalid binary audio metadata');x[1].data=payload.buffer;}else if(p)throw Error('Unexpected audio payload');const row=validate(x);count++;if(consume)await consume(row);
  }if(!ended)throw Error('Incomplete binary backup');return count;
 }
 async function* lines(file){const decoder=new TextDecoder('utf-8',{fatal:true});let pending='';for(let offset=0;offset<file.size;offset+=512*1024){pending+=decoder.decode(await file.slice(offset,offset+512*1024).arrayBuffer(),{stream:true});let n;while((n=pending.indexOf('\n'))>=0){const line=pending.slice(0,n);pending=pending.slice(n+1);if(line.length>MAX_RECORD)throw Error('Cache entry too large');if(line.trim())yield line;}if(pending.length>MAX_RECORD)throw Error('Cache entry too large');}pending+=decoder.decode();if(pending.trim())yield pending;}
 async function scan(file,consume){if(file.size>32*MiB||!file.size)throw Error('Invalid backup size (use original split files)');if(new TextDecoder().decode(await file.slice(0,8).arrayBuffer())===BIN_MAGIC)return scanBinary(file,consume);let header=false,ended=false,count=0;for await(const line of lines(file)){const x=JSON.parse(line);if(!header){if(x?.format!==MAGIC)throw Error('Not a CastNote cache backup');header=true;continue;}if(ended)throw Error('Unexpected data after backup footer');if(x?.end===true){if(x.count!==count)throw Error('Incomplete backup');ended=true;continue;}const row=validate(x);count++;if(consume)await consume(row);}if(!header||!ended)throw Error('Incomplete backup');return count;}
 async function merge(rows,limit){if(Number.isNaN(limit))throw Error('Invalid custom cache capacity');await CNCapacity.check(rows.reduce((n,r)=>n+bytes(r.key,r.value),0));return tx(['entries','meta'],'readwrite',(t,done)=>{const e=t.objectStore('entries'),m=t.objectStore('meta');const a=m.get('bytes');let added=0,duplicate=0,full=0; a.onsuccess=()=>{let total=Number(a.result)||0,i=0;function step(){if(i===rows.length){m.put(total,'bytes');done({added,duplicate,full});return;}const row=rows[i++],r=e.get(row.key);r.onsuccess=()=>{const old=r.result;const upgrade=old&&((row.info.kind==='audio'&&['transcript-v1','live-response-v2','tts-response-v1'].includes(row.value?.verified)&&!['transcript-v1','live-response-v2','tts-response-v1'].includes(old.value?.verified))||(row.info.kind==='text'&&row.value?.verified==='text-v1'&&old.value?.verified!=='text-v1'));if(old&&!upgrade){duplicate++;step();return;}const n=bytes(row.key,row.value),delta=n-(old?.bytes||0);if(total+delta>limit){full++;step();return;}e.put({key:row.key,value:row.value,bytes:n,written:Date.now()});total+=delta;added++;step();};}step();};});}
 async function restore(file,{limit=128*MiB,origin='',progress=()=>{}}={}){await scan(file);let rows=[],size=0;const result={added:0,duplicate:0,full:0,other:0,invalid:0};async function flush(){if(!rows.length)return;const r=await merge(rows,limit);for(const k of ['added','duplicate','full'])result[k]+=r[k];rows=[];size=0;progress(result);}
  try{await scan(file,async row=>{if(origin&&row.info.origin!==origin){result.other++;return;}if(row.info.kind==='text'){const text=typeof row.value==='string'?row.value:row.value.text;if(cnErrorText(text)){result.invalid++;return;}row.value={verified:'text-v1',text};}else if(['transcript-v1','live-response-v2','tts-response-v1'].includes(row.value?.verified)&&typeof row.value.transcript==='string'&&row.value.transcript.trim()&&cnErrorText(row.value.transcript)){result.invalid++;return;}row.value=CNHybrid.toBinary(row.value);rows.push(row);size+=bytes(row.key,row.value);if(rows.length>=16||size>=2*MiB)await flush();});await flush();return result;}catch(e){e.partial=result;throw e;}
 }
 function label(scope){const info=(()=>{try{const a=JSON.parse(scope);return new URL(a[0]);}catch{return null;}})();if(!info)return 'video';return (info.hostname+info.pathname+(info.searchParams.has('v')?' '+info.searchParams.get('v'):'')).slice(0,140);}
 return {list,session,nextPart,filename,restore,label,MiB,keyInfo};
})();
