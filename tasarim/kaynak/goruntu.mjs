// Bütün tasarım ekranlarını tasarim/ekranlar altına PNG olarak çıkarır ve LISTE.md yazar.
// Kullanım (repo kökünde): npm i -D playwright && npx playwright install chromium && node tasarim/kaynak/goruntu.mjs
import {createRequire} from 'node:module';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),req=createRequire(import.meta.url),{out}=req('./store.js'),tuval=req('./tuval.json');
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.join(here,'..','ekranlar');const ad=Object.fromEntries(tuval.pages.map((p,i)=>[p.id,`${i+1}_${p.id}`]));let liste='# Ekran listesi\n\nDosya adı, kaynak/ içindeki pano adıdır.\n',son='';
// Dil ve Ayarlar panolarındaki {{...}} ve <sc-for> için küçük çözücü
const coz=()=>{const src=document.querySelector('script[data-dc-script]').textContent;class DCLogic{setState(){}}const C=new Function('DCLogic',src+';return Component')(DCLogic),v=new C().renderVals();const get=(e,s)=>e.trim().split('.').reduce((o,k)=>o==null?o:o[k],s),sub=(t,s)=>t.replace(/\{\{([^}]+)\}\}/g,(m,e)=>{const r=get(e,s);return typeof r==='function'?'':r});
 document.querySelectorAll('sc-for').forEach(f=>{const n=f.getAttribute('as'),L=get(f.getAttribute('list').replace(/[{}]/g,''),v),h=f.innerHTML;f.outerHTML=L.map(x=>sub(h,{...v,[n]:x})).join('')});const r=document.querySelector('x-dc');r.innerHTML=sub(r.innerHTML,v)};
const b=await chromium.launch();let n=0;
for(const f of tuval.order){const B=tuval.boards[f],k=f.replace('.dc.html','');if(!out[k])continue;const html=out[k].html.replace('<script src="./support.js"></script>','').replace('<helmet>','').replace('</helmet>','');
 const p=await b.newPage({viewport:{width:B.w,height:B.h},deviceScaleFactor:B.w<500?2:1,reducedMotion:'reduce'});await p.setContent(html,{waitUntil:'load'}).catch(()=>{});if(html.includes('{{'))await p.evaluate(coz);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(150);
 const d=path.join(root,ad[B.page]);fs.mkdirSync(d,{recursive:true});await p.screenshot({path:path.join(d,k+'.png')});await p.close();if(ad[B.page]!==son){son=ad[B.page];liste+=`\n## ${son}\n`}liste+=`- ${k}: ${B.title}\n`;n++}
fs.writeFileSync(path.join(root,'LISTE.md'),liste);await b.close();console.log(n+' ekran çıkarıldı');
