// Teslim paketi: SVG kaynakları, mağaza sayfaları (html) ve yazı dosyaları. PNG/JPG çevirisi export.py içinde.
const fs=require('fs'),path=require('path');const A=require('./art.js'),St=require('./store.js'),U=require('./ui.js'),{X}=require('./texts.js');const K=St.K;const {G,T,S,B,P,person,tosbi,head,INK}=A;
const O=process.argv[2],H=process.argv[3];const w=(f,s)=>{f=path.join(O,f);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,s)};
let n=0;const clean=s=>outl(s).replace(/ class="[^"]*"/g,'').replace(/ style="transform-origin:[^"]*"/g,'');
// yazı tipi gerekmesin: rakamlar çizgiye çevrilir
const DG=require('./digits.json');const outl=s=>s.replace(/<text x="([^"]*)" y="([^"]*)"[^>]*font-size="([^"]*)" fill="([^"]*)"[^>]*>([0-9]+)<\/text>/g,(m,x,y,fs,c,t)=>{const k=fs/DG.upm,W=[...t].reduce((a,d)=>a+DG.g[d][0],0);let X=-W/2,p='';for(const d of t){p+=`<path d="${DG.g[d][1]}" transform="translate(${X} 0)"/>`;X+=DG.g[d][0]}return `<g fill="${c}" transform="translate(${x} ${y}) scale(${k.toFixed(5)})">${p}</g>`});
const svg=(f,box,fn,o={})=>{A.start('t'+(n++).toString(36));let b=fn(),d=A.flush();if(o.gray){b=K.gray(b);d=K.gray(d)}const [x,y,W,Hh]=box.split(' ').map(Number),k=o.k||1;w(f+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="${W*k}" height="${Hh*k}">${d||o.defs?`<defs>${d}${o.defs||''}</defs>`:''}${clean(b)}</svg>\n`)};
const Q='0 0 1024 1024';
// ---- ikon ----
const I='1_Uygulama_ikonu/';
svg(I+'Kaynak_SVG/ikon_acik',Q,()=>K.ICON());svg(I+'Kaynak_SVG/ikon_koyu',Q,()=>K.ICON('dark'));
svg(I+'Kaynak_SVG/ikon_gri',Q,()=>`<rect width="1024" height="1024" fill="url(#zgri)"/>`+K.LAY.shell()+K.LAY.plus()+K.LAY.head(),{gray:1,defs:'<linearGradient id="zgri" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#313131"/><stop offset="1" stop-color="#141414"/></linearGradient>'});
svg(I+'Kaynak_SVG/ikon_tek_renk',Q,()=>K.MONO('#000000'));svg(I+'Kaynak_SVG/bildirim_isareti','0 0 24 24',()=>K.MARK('#ffffff'));
svg(I+'iPhone_iPad/Icon_Composer_katmanlari/1_zemin',Q,()=>K.LAY.bg());svg(I+'iPhone_iPad/Icon_Composer_katmanlari/2_kabuk',Q,()=>K.LAY.shell());svg(I+'iPhone_iPad/Icon_Composer_katmanlari/3_semboller',Q,()=>K.LAY.plus());svg(I+'iPhone_iPad/Icon_Composer_katmanlari/4_yuz',Q,()=>K.LAY.head());
w(I+'iPhone_iPad/AppIcon.appiconset/Contents.json',JSON.stringify({images:[{filename:'AppIcon.png',idiom:'universal',platform:'ios',size:'1024x1024'},{appearances:[{appearance:'luminosity',value:'dark'}],filename:'AppIcon-dark.png',idiom:'universal',platform:'ios',size:'1024x1024'},{appearances:[{appearance:'luminosity',value:'tinted'}],filename:'AppIcon-tinted.png',idiom:'universal',platform:'ios',size:'1024x1024'}],info:{author:'xcode',version:1}},null,2)+'\n');
// Android: 108 dp katman, içerik 72,7 dp
const ad=inner=>`<g transform="translate(54 54) scale(${(72.7/1024).toFixed(5)}) translate(-512 -512)">${inner}</g>`;
fs.mkdirSync(H,{recursive:true});const tmp=(f,box,fn,o)=>{const O0=n;A.start('t'+(n++).toString(36));let b=fn(),d=A.flush();fs.writeFileSync(path.join(H,f+'.svg'),`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${d?`<defs>${d}</defs>`:''}${clean(b)}</svg>`)};
tmp('and_fg','0 0 108 108',()=>ad(K.ICON('light',{nobg:1})));tmp('and_bg','0 0 108 108',()=>`<rect width="108" height="108" fill="${G('#ff7448','#ffbf62')}"/>`);tmp('and_mono','0 0 108 108',()=>ad(K.MONO('#000000')));
tmp('leg_sq','0 0 48 48',()=>`<clipPath id="c"><rect x="3" y="3" width="42" height="42" rx="9"/></clipPath><g clip-path="url(#c)"><g transform="translate(3 3) scale(${42/1024})">${K.ICON()}</g></g>`);
tmp('leg_rd','0 0 48 48',()=>`<clipPath id="c"><circle cx="24" cy="24" r="22"/></clipPath><g clip-path="url(#c)"><g transform="translate(2 2) scale(${44/1024})">${K.LAY.bg()}<g transform="translate(512 512) scale(.94) translate(-512 -512)">${K.ICON('light',{nobg:1})}</g></g></g>`);
tmp('splash','0 0 288 288',()=>`<g transform="translate(144 144) scale(${(184/1024).toFixed(4)}) translate(-512 -512)">${K.ICON('light',{nobg:1})}</g>`);
tmp('fav',Q,()=>`<clipPath id="c"><rect width="1024" height="1024" rx="230"/></clipPath><g clip-path="url(#c)">${K.ICON()}</g>`);
const ax=`<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n    <background android:drawable="@mipmap/ic_launcher_background" />\n    <foreground android:drawable="@mipmap/ic_launcher_foreground" />\n    <monochrome android:drawable="@mipmap/ic_launcher_monochrome" />\n</adaptive-icon>\n`;
for(const f of ['ic_launcher','ic_launcher_round'])w(I+`Android/res/mipmap-anydpi-v26/${f}.xml`,ax);
// ---- logo ----
for(const [k,nm] of [['tr','Tosbi'],['ar','Tosbi_Arapca']])for(const [c,e,t] of [['#ffffff',INK,'beyaz'],[INK,'','koyu']]){const o=(A.start('x'),K.LOCK(k,c,e));A.flush();svg(`2_Logo/${nm}_${t}`,`-10 -10 ${o.W+20} ${o.H+20}`,()=>K.LOCK(k,c,e).svg)}
// ---- simgeler ----
const Z='3_Simgeler/';
for(const [k] of K.NAMES)w(Z+`Arayuz_24/ic_${K.EN[k]}.svg`,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="24" height="24" fill="none" stroke="#0b3b47" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${K.I[k].replace(/currentColor/g,'#0b3b47')}</svg>\n`);
K.TE.forEach((f,d)=>{svg(Z+`Konular/topic_${f}`,'-64 -64 128 136',()=>K.TOPIC(d));svg(Z+`Bolgeler/shop_${K.SE[d]}`,'-52 -102 104 108',()=>B[d]());svg(Z+`Rozetler/badge_${f}`,'-72 -100 144 212',()=>K.BADGE(d))});
svg(Z+'Rozetler/badge_full_shell','-112 -122 224 232',()=>K.FULL());
const RE=['star','star_empty','coin','bell','node_done','node_current','node_next','node_locked'];A.start('q');const cnt=St.RW().length;A.flush();
RE.forEach((f,i)=>svg(Z+`Oduller/${f}`,'-52 -52 104 108',()=>i<cnt?St.RW()[i][0]:St.NODES()[i-cnt][0]));
A.start('q');const names=St.OBJ().map(o=>o[2]);A.flush();names.forEach((f,i)=>svg(Z+`Nesneler/${f}`,'-48 -50 96 100',()=>St.OBJ()[i][0]));
for(const [k,nm] of St.FC){for(const [m,p,t] of [['s','idle','sakin'],['h','wave','selam'],['h','cheer','sevinc'],['h','hold','tasiyor'],['s','point','gosteriyor'],['o','idle','saskin']])svg(Z+`Karakterler/${k}/${k}_${t}`,'-14 -28 188 278',()=>person(P[k],m,p));svg(Z+`Karakterler/${k}/${k}_yuz`,'-12 -28 184 172',()=>person(P[k],'h'))}
for(const [m,p,t] of [['s','idle','sakin'],['h','cheer','sevinc'],['s','point','gosteriyor'],['o','idle','saskin'],['l','idle','dusunuyor']])svg(Z+`Karakterler/tosbi/tosbi_${t}`,'-10 0 260 330',()=>tosbi(m,p));
for(const [m,t] of [['h','sevinc'],['s','sakin'],['l','dusunuyor'],['o','saskin']])svg(Z+`Karakterler/tosbi/tosbi_yuz_${t}`,'-112 -98 224 210',()=>head(m));
// ---- mağaza sayfaları ----
const pageOf=(f,l,W,Hh,fn)=>{A.start('v'+(n++));const b=fn();fs.writeFileSync(path.join(H,f+'.html'),U.page(f,f,b,{w:W,h:Hh,lang:l,xcss:St.still}))};const jobs=[];
const AF={tr:'tr',en:'en-US',es:'es-ES',ar:'ar-SA'},GF={tr:'tr-TR',en:'en-US',es:'es-ES',ar:'ar'};
for(const l of St.LS){for(let i=0;i<6;i++){for(const [t,W,Hh,dir] of [['a',402,874,`4_Magaza/App_Store/${AF[l]}/iPhone_1206x2622`],['b',440,956,`4_Magaza/App_Store/${AF[l]}/iPhone_1320x2868`],['p',360,640,`4_Magaza/Google_Play/${GF[l]}/Ekran_1080x1920`]]){const f=`s_${l}_${i}_${t}`;pageOf(f,l,W,Hh,()=>St.SHOT(l,i,W,Hh));jobs.push([f,W,Hh,3,`${dir}/${i+1}.jpg`])}}
 pageOf('f_'+l,l,1024,500,()=>St.FEAT(l));jobs.push(['f_'+l,1024,500,1,`4_Magaza/Google_Play/${GF[l]}/tanitim_1024x500.png`]);
 const x=X[l],a=`4_Magaza/App_Store/${AF[l]}/Yazilar/`,g=`4_Magaza/Google_Play/${GF[l]}/Yazilar/`;w(a+'name.txt',x.name+'\n');w(a+'subtitle.txt',x.sub+'\n');w(a+'keywords.txt',x.kw+'\n');w(a+'promotional_text.txt',x.promo+'\n');w(a+'description.txt',x.desc+'\n');w(g+'title.txt',x.name+'\n');w(g+'short_description.txt',x.short+'\n');w(g+'full_description.txt',x.desc+'\n')}
fs.writeFileSync(path.join(H,'iap.html'),St.out['Tamsurum-gorsel'].html);jobs.push(['iap',512,512,2,'4_Magaza/App_Store/tam_surum_1024.png']);
fs.writeFileSync(path.join(H,'jobs.json'),JSON.stringify(jobs));console.log(jobs.length,'sayfa');
