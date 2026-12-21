// Uygulama ikonu, logo, simge seti, rozetler. Çizimler pano ve dosya çıktısı için ortak.
const A=require('./art.js');const {G,g,T,S,hexP,hex,head,star,coin,egg,cookie,pizza,lock,B,hexTile,F,P,person,tosbi,I,mix,lt,dk,INK,GOLD,GOLDD,CORAL,DC}=A;
const LOGO=require('./logo.json');
// ---------------- arayüz simgeleri (48 birim, 5 kalınlık) ----------------
const cog=(()=>{const n=8,p=[];for(let i=0;i<n;i++){const a=i*2*Math.PI/n;for(const [d,r] of [[-.25,13.2],[-.15,18.5],[.15,18.5],[.25,13.2]])p.push([24+r*Math.sin(a+d),24-r*Math.cos(a+d)].map(v=>v.toFixed(1)).join(' '))}return `<path d="M${p.join('L')}z"/>`})();
const stP=(r1,r2,cx=24,cy=25)=>'M'+Array.from({length:10},(_,i)=>{const a=i*Math.PI/5,r=i%2?r2:r1;return [(cx+r*Math.sin(a)).toFixed(1),(cy-r*Math.cos(a)).toFixed(1)].join(' ')}).join('L')+'z';
Object.assign(I,{
 gear:cog+'<circle cx="24" cy="24" r="5"/>',
 next:'<path d="M19 11l13 13-13 13"/>',undo:'<path d="M18 11l-9 9 9 9M10 20h18a10 10 0 010 20h-8"/>',retry:'<path d="M38 25a14 14 0 11-4-10M35 6v10H25"/>',
 hint:'<path d="M18 33q0-5-3-8a12 12 0 1118 0q-3 3-3 8zM20 41h8"/>',ask:'<path d="M16 17a8 8 0 1112.500 6.500Q24 26 24 31M24 40v.1"/>',
 plus:'<path d="M24 10v28M10 24h28"/>',minus:'<path d="M10 24h28"/>',time:'<circle cx="24" cy="24" r="16"/><path d="M24 14v10l7 4"/>',
 lock:'<rect x="10" y="21" width="28" height="20" rx="6"/><path d="M16 21v-5a8 8 0 0116 0v5M24 30v2"/>',unlock:'<rect x="10" y="21" width="28" height="20" rx="6"/><path d="M16 21v-6a8 8 0 0115-4M24 30v2"/>',
 sndoff:'<path d="M7 19h7l9-8v26l-9-8H7zM32 19l10 10M42 19L32 29"/>',musoff:'<path d="M17 36V12l12-3"/><circle cx="12" cy="36" r="5"/><path d="M31 23l10 10M41 23L31 33"/>',
 chart:'<path d="M8 40h32M14 31v-6M24 31V11M34 31V18"/>',cal:'<rect x="8" y="11" width="32" height="29" rx="6"/><path d="M8 21h32M17 7v6M31 7v6"/>',
 fam:'<circle cx="13" cy="14" r="5"/><circle cx="35" cy="14" r="5"/><circle cx="24" cy="25" r="4"/><path d="M5 36q0-10 8-11M43 36q0-10-8-11M15 41q1-7 9-7t9 7"/>',
 restore:'<path d="M10 25a14 14 0 104-10M13 6v10h10M18 26l5 5 8-9"/>',bag:'<path d="M10 17h28l-2 23H12zM17 17a7 7 0 0114 0"/>',shield:'<path d="M24 7l14 5v11q0 12-14 18-14-6-14-18V12zM17 24l5 5 9-10"/>',
 mail:'<rect x="7" y="11" width="34" height="26" rx="6"/><path d="M10 16l14 11 14-11"/>',doc:'<path d="M12 7h16l8 8v26H12zM19 24h10M19 32h10"/>',info:'<circle cx="24" cy="24" r="16"/><path d="M24 23v9M24 15.500v.1"/>',warn:'<path d="M24 8l18 32H6zM24 20v8M24 33.500v.1"/>',
 off:'<path d="M7 19q17-14 34 0M15 28q4-3.500 9-3.500M24 37v.1M31 28l8 8M39 28l-8 8"/>',dl:'<path d="M24 8v19M15 19l9 9 9-9M9 31v9h30v-9"/>',share:'<path d="M24 29V8M16 15l8-8 8 8M14 23h-4v18h28V23h-4"/>',
 trash:'<path d="M8 14h32M19 14V8h10v6M13 15l2 26h18l2-26"/>',edit:'<path d="M31 9l8 8-21 21-10 2 2-10z"/>',star:`<path d="${stP(18,8.5)}"/>`,crown:'<path d="M10 37L7 16l10 7 7-13 7 13 10-7-3 21z"/>',user:'<circle cx="24" cy="16" r="8"/><path d="M9 41q0-14 15-14t15 14"/>'});
const NAMES=[['home','Ana ekran'],['map','Harita'],['shop','Dükkânım'],['par','Veli'],['fam','Aile'],['user','Profil'],['gear','Ayarlar'],['glb','Dil'],['back','Geri'],['next','İleri'],['x','Kapat'],['ok','Tamam'],
 ['play','Oyna'],['pause','Durdur'],['retry','Tekrar dene'],['undo','Geri al'],['hint','İpucu'],['ask','Tosbi’ye sor'],['plus','Artır'],['minus','Azalt'],['time','Süre'],['star','Yıldız'],['crown','Usta sınavı'],['talk','Konuşma'],
 ['snd','Ses açık'],['sndoff','Ses kapalı'],['mus','Müzik açık'],['musoff','Müzik kapalı'],['vib','Titreşim'],['eye','Göster'],['bell','Hatırlatma'],['cal','Takvim'],['chart','Rapor'],['lock','Kilitli'],['unlock','Açıldı'],['bag','Satın al'],
 ['restore','Geri yükle'],['dl','İndir'],['off','İnternet yok'],['share','Paylaş'],['mail','Destek'],['shield','Gizlilik'],['doc','Şartlar'],['info','Bilgi'],['warn','Uyarı'],['edit','Düzenle'],['trash','Sil']];
const EN={home:'home',map:'map',shop:'shop',par:'parents',fam:'family',user:'profile',gear:'settings',glb:'language',back:'back',next:'next',x:'close',ok:'check',play:'play',pause:'pause',retry:'retry',undo:'undo',hint:'hint',ask:'ask',plus:'plus',minus:'minus',time:'time',star:'star',crown:'master_exam',talk:'speech',snd:'sound_on',sndoff:'sound_off',mus:'music_on',musoff:'music_off',vib:'vibration',eye:'show',bell:'reminder',cal:'calendar',chart:'report',lock:'locked',unlock:'unlocked',bag:'buy',restore:'restore',dl:'download',off:'offline',share:'share',mail:'support',shield:'privacy',doc:'terms',info:'info',warn:'warning',edit:'edit',trash:'delete'};
const FLIP=['back','next','undo'];
// ---------------- uygulama ikonu, katmanlı (1024) ----------------
const hd=(m,x,y,s)=>T(x,y,s,head(m).replace(/ class="kirp"[^>]*>/,'>').replace(/cx="-82" cy="42" rx="14"/,'cx="-76" cy="42" rx="13"').replace(/cx="82" cy="42" rx="14"/,'cx="76" cy="42" rx="13"'));
const PL='M0-26V26M-26 0H26';
const plus=(x,y,s,c,w=17)=>`<path d="${PL}" transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const SKIN={light:{bg:['#ff7448','#ffbf62'],sh:['#17564f','#2a7f68'],pl:'#8fe3a4',gd:GOLD,pi:INK},dark:{bg:['#0f4552','#04202a'],sh:['#175a50','#2c8a70'],pl:'#7fd49a',gd:'#ffbe2e',pi:INK}};
const LAY={
 bg:(k='light')=>`<rect width="1024" height="1024" fill="${G(...SKIN[k].bg)}"/>`,
 shell:(k='light')=>`${hex(512,484,434,430,SKIN[k].sh[0],90)}${hex(512,462,416,412,SKIN[k].sh[1],90)}${hex(268,322,112,112,SKIN[k].pl,34)}${hex(756,322,112,112,SKIN[k].pl,34)}`,
 plus:(k='light')=>`${hex(512,208,120,120,SKIN[k].gd,34)}${plus(512,208,2.05,SKIN[k].pi)}<g fill="none" stroke="${SKIN[k].pi}" stroke-width="32" stroke-linecap="round"><path d="M214 318H306"/><path d="M726 286l68 68M794 286l-68 68"/></g>`,
 head:()=>hd('h',512,652,3)};
const ICON=(k='light',o={})=>`${o.nobg?'':LAY.bg(k)}${LAY.shell(k)}${LAY.plus(k)}${LAY.head()}`;
// gri tonlu sürüm: iOS renkli görünüm
const luma=c=>{const [r,g2,b]=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));return .3*r+.59*g2+.11*b};
const GRAY={'#17564f':'#4a4a4a','#2a7f68':'#6e6e6e','#8fe3a4':'#b4b4b4','#ffc42e':'#f2f2f2','#0b3b47':'#1c1c1c','#b9ea74':'#f4f4f4','#63bf5b':'#c9c9c9','#e4ffb0':'#ffffff','#ff9a78':'#b4b4b4','#2d7a47':'#5a5a5a','#7a1f2b':'#2a2a2a','#ff7a6b':'#a8a8a8'};
const gray=s=>s.replace(/#[0-9a-f]{6}(?![0-9a-f])/gi,c=>{c=c.toLowerCase();if(GRAY[c])return GRAY[c];const v=Math.round(luma(c)).toString(16).padStart(2,'0');return '#'+v+v+v});
// tek renk işaret: kabuk, artı ve yüz kesik
const MONO=(c='#ffffff',id='m')=>`<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024"><rect width="1024" height="1024" fill="#000"/>${hex(512,470,430,426,'#fff',90)}<g fill="none" stroke="#000" stroke-width="44" stroke-linecap="round"><path d="M512 146v132M446 212h132"/><path d="M190 330H300"/><path d="M724 290l80 80M804 290l-80 80"/></g><g transform="translate(512 652) scale(3)"><path d="M0-90c66 0 104 40 104 96S60 104 0 104-104 62-104 6-66-90 0-90z" fill="#fff" stroke="#000" stroke-width="20" paint-order="stroke"/><g fill="none" stroke="#000" stroke-width="10"><circle cx="-43" r="33"/><circle cx="43" r="33"/><path d="M-10-4q10-8 20 0"/></g><ellipse cx="-39" cy="4" rx="14" ry="17" fill="#000"/><ellipse cx="39" cy="4" rx="14" ry="17" fill="#000"/><path d="M-40 52q40 8 80 0-4 34-40 34T-40 52z" fill="#000"/></g></mask><rect width="1024" height="1024" fill="${c}" mask="url(#${id})"/>`;
// bildirim çubuğu ve küçük işaret: altıgen içinde artı (24 birim)
const MARK=(c='#ffffff',id='k')=>`<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" fill="#000"/><path d="${hexP(12,12,9.2,9.6)}" fill="#fff" stroke="#fff" stroke-width="2.600" stroke-linejoin="round"/><path d="M12 7.600v8.800M7.600 12h8.800" stroke="#000" stroke-width="2.800" stroke-linecap="round"/></mask><rect width="24" height="24" fill="${c}" mask="url(#${id})"/>`;
// eskiz: elenen fikirler
const ALT={
 one:()=>`${LAY.bg()}${hex(512,484,434,430,'#17564f',90)}${hex(512,462,416,412,'#2a7f68',90)}${hex(276,326,106,106,'#62c08b',34)}${hex(748,326,106,106,'#62c08b',34)}${hex(512,208,120,120,GOLD,34)}${plus(512,208,2.05,INK)}${LAY.head()}`,
 plates:()=>`<rect width="1024" height="1024" fill="${G('#ffb93b','#ffe08a')}"/>${hex(512,484,434,430,'#17564f',90)}${hex(512,462,416,412,'#25796a',90)}${hex(276,326,110,110,'#3f7dfb',34)}<path d="M-24 0H24" transform="translate(262 316) scale(2)" stroke="#fff" stroke-width="15" stroke-linecap="round"/>${hex(748,326,110,110,'#8c62f2',34)}<path d="M-18-18L18 18M18-18L-18 18" transform="translate(762 316) scale(2)" stroke="#fff" stroke-width="15" stroke-linecap="round"/>${hex(512,208,120,120,CORAL,34)}${plus(512,208,2,'#ffffff')}${LAY.head()}`,
 gold:()=>`<rect width="1024" height="1024" fill="${G('#16a39f','#0a5f6d')}"/>${hex(512,500,430,430,GOLDD,90)}${hex(512,478,412,412,GOLD,90)}${hd('h',512,540,3.2)}`,
 shop:()=>`<rect width="1024" height="1024" fill="${G('#12817f','#08515f')}"/>${T(512,760,8.4,B[0]())}`};
// ---------------- logo ----------------
const word=(k,x,y,h,c)=>{const [a,b,d,e]=LOGO[k].box,s=h/(e-b);return {w:(d-a)*s,svg:`<path d="${LOGO[k].d}" transform="translate(${(x-a*s).toFixed(2)} ${(y-b*s).toFixed(2)}) scale(${s.toFixed(4)})" fill="${c}"/>`}};
const LOCK=(k,c,edge)=>{const h=k=='ar'?230:220,w0=word(k,0,0,h,c).w,rtl=k=='ar',iw=300,W=Math.round(iw+44+w0),ix=rtl?W-iw:0,wx=rtl?0:iw+44,wy=(320-h)/2+6;return {W,H:320,svg:`${T(ix-20,-12,.336,LAY.shell()+LAY.plus()+LAY.head())}${edge?word(k,wx,wy+9,h,edge).svg:''}${word(k,wx,wy,h,c).svg}`}};
// ---------------- konu işaretleri ----------------
const tri=(x,y,r,f)=>`<path d="M${x} ${y-r}L${x+r*.95} ${y+r*.68}H${x-r*.95}z" fill="${f}" stroke="${f}" stroke-width="5" stroke-linejoin="round"/>`;
const LN=(d,w=13)=>`<path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const TG=[()=>LN('M0-24V24M-24 0H24'),()=>LN('M-24 0H24'),()=>LN('M-19-19L19 19M19-19L-19 19'),()=>LN('M-24 0H24')+'<circle cy="-20" r="7.500" fill="#fff"/><circle cy="20" r="7.500" fill="#fff"/>',
 ()=>`<circle r="28" fill="#fff" fill-opacity=".38"/><path d="M0 0V-28A28 28 0 11-28 0z" fill="#fff"/>`,()=>`<circle r="27" fill="#fff"/><path d="M0-15V0L10 7" fill="none" stroke="#0c7c88" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`,
 ()=>`<circle cx="-17" cy="12" r="13" fill="#fff"/>${tri(0,-16,15,'#fff')}<rect x="6" y="0" width="24" height="24" rx="4" fill="#fff"/>`];
const TOPIC=d=>`${hex(0,7,54,54,dk(DC[d],.3),16)}${hex(0,0,54,54,DC[d],16)}<path d="M-34-22L0-42 14-34" fill="none" stroke="${lt(DC[d],.45)}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>${TG[d]()}`;
const TN=['Toplama','Çıkarma','Çarpma','Bölme','Kesirler','Saat okuma','Örüntü ve şekil'],TE=['addition','subtraction','multiplication','division','fractions','clock','patterns'],SE=['fruit_stall','cash_desk','egg_store','cookie_corner','pizza_oven','clock_tower','display_window'],SN=['Manav','Kasa','Yumurta deposu','Kurabiye köşesi','Pizza fırını','Saat kulesi','Vitrin'];
// ---------------- rozetler ----------------
const crownB=(s=1)=>T(0,-60,s,`<path d="M-26 14l-5-27 15 10L0-22l16 19 15-10-5 27z" transform="translate(0 5)" fill="${GOLDD}" stroke="${GOLDD}" stroke-width="7" stroke-linejoin="round"/><path d="M-26 14l-5-27 15 10L0-22l16 19 15-10-5 27z" fill="${GOLD}" stroke="${GOLD}" stroke-width="7" stroke-linejoin="round"/><circle cy="4" r="4.500" fill="${CORAL}"/>`);
const BADGE=d=>`<path d="M-34 40l-12 46 22-10 14 20 10-42zM34 40l12 46-22-10-14 20-10-42z" fill="${dk(DC[d],.25)}" stroke="${dk(DC[d],.25)}" stroke-width="5" stroke-linejoin="round"/>${hex(0,7,62,62,GOLDD,16)}${hex(0,0,62,62,GOLD,16)}${hex(0,1,49,49,DC[d],14)}${T(0,3,.9,TG[d]())}${crownB(.92)}`;
const FULL=()=>{const dx=26,dy=37.5,p=[[-dx,dy],[dx,dy],[2*dx,0],[dx,-dy],[-dx,-dy],[-2*dx,0],[0,0]];return `${hex(0,8,92,88,GOLDD,20)}${hex(0,0,92,88,GOLD,20)}<path d="${hexP(0,0,77,74)}" fill="#174f49" stroke="#174f49" stroke-width="10" stroke-linejoin="round"/>${p.map(([x,y],i)=>hex(x,y+3,24,22,dk(DC[i],.25),7)+hex(x,y,24,22,DC[i],7)+T(x,y,.36,TG[i]())).join('')}${T(0,-26,1,crownB(1))}`};
// ---------------- ödül ve nesne ----------------
const bell=`<ellipse cy="26" rx="30" ry="7" fill="#7a3a10"/><path d="M-27 20q0-38 27-38t27 38z" fill="${'@B'}"/><path d="M-15 8q2-16 13-18" stroke="#fff3b8" stroke-width="5" stroke-linecap="round" fill="none"/><rect x="-32" y="17" width="64" height="9" rx="4.500" fill="${GOLDD}"/><circle cy="-23" r="6.500" fill="${GOLDD}"/>`;
const node=(c,e,t,fc,on)=>`${on?`<path d="${hexP(0,3,46)}" fill="none" stroke="#fff" stroke-width="7" stroke-linejoin="round"/>`:''}${hex(0,9,37,37,e,12)}${hex(0,0,37,37,c,12)}${t}`;
module.exports={I,NAMES,EN,FLIP,ICON,LAY,gray,MONO,MARK,ALT,word,LOCK,LOGO,TOPIC,TN,TE,SE,SN,TG,BADGE,FULL,crownB,bell:()=>bell.replace('@B',G('#ffdc6b','#ffb01f')),node,hd};
