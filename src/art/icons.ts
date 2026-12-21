// tasarim/kaynak/icons.js dosyasından uygulamada kullanılan simge ve rozetler. Çizimler aynen taşındı.
import {T,hexP,hex,GOLD,GOLDD,CORAL,DC,I,lt,dk} from './art';
const cog=(()=>{const n=8,p:string[]=[];for(let i=0;i<n;i++){const a=i*2*Math.PI/n;for(const [d,r] of [[-.25,13.2],[-.15,18.5],[.15,18.5],[.25,13.2]])p.push([24+r*Math.sin(a+d),24-r*Math.cos(a+d)].map(v=>v.toFixed(1)).join(' '))}return `<path d="M${p.join('L')}z"/>`})();
const stP=(r1:number,r2:number,cx=24,cy=25)=>'M'+Array.from({length:10},(_,i)=>{const a=i*Math.PI/5,r=i%2?r2:r1;return [(cx+r*Math.sin(a)).toFixed(1),(cy-r*Math.cos(a)).toFixed(1)].join(' ')}).join('L')+'z';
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
const tri=(x:number,y:number,r:number,f:string)=>`<path d="M${x} ${y-r}L${x+r*.95} ${y+r*.68}H${x-r*.95}z" fill="${f}" stroke="${f}" stroke-width="5" stroke-linejoin="round"/>`;
const LN=(d:string,w=13)=>`<path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const TG:(()=>string)[]=[()=>LN('M0-24V24M-24 0H24'),()=>LN('M-24 0H24'),()=>LN('M-19-19L19 19M19-19L-19 19'),()=>LN('M-24 0H24')+'<circle cy="-20" r="7.500" fill="#fff"/><circle cy="20" r="7.500" fill="#fff"/>',
 ()=>`<circle r="28" fill="#fff" fill-opacity=".38"/><path d="M0 0V-28A28 28 0 11-28 0z" fill="#fff"/>`,()=>`<circle r="27" fill="#fff"/><path d="M0-15V0L10 7" fill="none" stroke="#0c7c88" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`,
 ()=>`<circle cx="-17" cy="12" r="13" fill="#fff"/>${tri(0,-16,15,'#fff')}<rect x="6" y="0" width="24" height="24" rx="4" fill="#fff"/>`];
export const TOPIC=(d:number)=>`${hex(0,7,54,54,dk(DC[d],.3),16)}${hex(0,0,54,54,DC[d],16)}<path d="M-34-22L0-42 14-34" fill="none" stroke="${lt(DC[d],.45)}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>${TG[d]()}`;
export const crownB=(s=1)=>T(0,-60,s,`<path d="M-26 14l-5-27 15 10L0-22l16 19 15-10-5 27z" transform="translate(0 5)" fill="${GOLDD}" stroke="${GOLDD}" stroke-width="7" stroke-linejoin="round"/><path d="M-26 14l-5-27 15 10L0-22l16 19 15-10-5 27z" fill="${GOLD}" stroke="${GOLD}" stroke-width="7" stroke-linejoin="round"/><circle cy="4" r="4.500" fill="${CORAL}"/>`);
export const BADGE=(d:number)=>`<path d="M-34 40l-12 46 22-10 14 20 10-42zM34 40l12 46-22-10-14 20-10-42z" fill="${dk(DC[d],.25)}" stroke="${dk(DC[d],.25)}" stroke-width="5" stroke-linejoin="round"/>${hex(0,7,62,62,GOLDD,16)}${hex(0,0,62,62,GOLD,16)}${hex(0,1,49,49,DC[d],14)}${T(0,3,.9,TG[d]())}${crownB(.92)}`;
export const FULL=()=>{const dx=26,dy=37.5,p=[[-dx,dy],[dx,dy],[2*dx,0],[dx,-dy],[-dx,-dy],[-2*dx,0],[0,0]];return `${hex(0,8,92,88,GOLDD,20)}${hex(0,0,92,88,GOLD,20)}<path d="${hexP(0,0,77,74)}" fill="#174f49" stroke="#174f49" stroke-width="10" stroke-linejoin="round"/>${p.map(([x,y],i)=>hex(x,y+3,24,22,dk(DC[i],.25),7)+hex(x,y,24,22,DC[i],7)+T(x,y,.36,TG[i]())).join('')}${T(0,-26,1,crownB(1))}`};
