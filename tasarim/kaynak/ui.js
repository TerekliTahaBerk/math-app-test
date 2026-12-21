const A=require('./art.js');require('./icons.js');const {mix,lt,dk,INK,GOLD,GOLDD,CORAL,TEAL,DC,T,S,hexP}=A;
const FN="'Baloo Bhaijaan 2', system-ui, sans-serif",LZ="Lalezar, 'Baloo Bhaijaan 2', sans-serif";
const css=`body{margin:0}a{color:${INK}}a:hover{color:${INK}}
@keyframes yuz{50%{transform:translateY(7px)}}@keyframes kirp{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.08)}}@keyframes dalga{50%{transform:translateX(-14px)}}@keyframes nab{50%{stroke-opacity:.35}}
.yuz{animation:yuz 4.6s ease-in-out infinite}.kirp{animation:kirp 5s infinite}.dalga{animation:dalga 6s ease-in-out infinite}.nab{animation:nab 1.4s infinite}`;
const page=(name,title,body,{w=390,h=844,bg=TEAL,lang='tr',xcss='',logic='return {};',cls='',state=''}={})=>{const d=A.flush();return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<title>${title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+Bhaijaan+2:wght@500;700;800&family=Lalezar&display=swap">
<style>
${css}
${xcss}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
</helmet>
<div dir="${lang=='ar'?'rtl':'ltr'}" style="position: relative; width: ${w}px; height: ${h}px; box-sizing: border-box; overflow: hidden; background: ${bg}; font-family: ${FN}; font-weight: 700; color: ${INK}">
<svg width="0" height="0" aria-hidden="true" style="position: absolute"><defs>${d}</defs></svg>
${body}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${w},"height":${h}}}'>
class Component extends DCLogic {
${state}
renderVals() { ${logic} }
}
</script>
</body>
</html>
`};
const bg=(inner,w=390,h=844,label='')=>`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" ${label?`role="img" aria-label="${label}"`:'aria-hidden="true"'} style="position: absolute; left: 0; top: 0">${inner}</svg>`;
// uzatılmış altıgen düğme
const btn=(w,h,label,{c=GOLD,e=GOLDD,hi='#ffe58a',fg=INK,href,fs=26,sub='',st='',tag}={})=>{const H=h-8,i=Math.round(H*.3),r=9,p=y=>`M${i+r} ${y+r}H${w-i-r}L${w-r-2} ${y+H/2}L${w-i-r} ${y+H-r}H${i+r}L${r+2} ${y+H/2}z`;tag=tag||(href?'a':'button');
 return `<${tag} ${href?`href="${href}.dc.html"`:'type="button"'} style="position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; flex: none; width: ${w}px; height: ${h}px; padding: 0 ${i}px 8px; box-sizing: border-box; border: 0; background: none; text-decoration: none; text-align: center; font-family: ${FN}; font-weight: 800; font-size: ${fs}px; line-height: 1.1; color: ${fg}; cursor: pointer; ${st}"><svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true" style="position: absolute; left: 0; top: 0"><path d="${p(8)}" fill="${e}" stroke="${e}" stroke-width="${r*2}" stroke-linejoin="round"/><path d="${p(0)}" fill="${c}" stroke="${c}" stroke-width="${r*2}" stroke-linejoin="round"/>${hi?`<path d="M${i+r+6} 9H${w-i-r-6}" stroke="${hi}" stroke-width="6" stroke-linecap="round"/>`:''}</svg><span style="position: relative">${label}</span>${sub?`<span style="position: relative; font-size: ${Math.round(fs*.62)}px; font-weight: 700">${sub}</span>`:''}</${tag}>`};
const WH={c:'#ffffff',e:'#9fc9c6',hi:''},DKB={c:'#0b4a57',e:'#062f38',hi:'#2a7684',fg:'#ffffff'};
// altıgen simge düğmesi
const hx=(sz,inner,label,{c='#ffffff',e='#9fc9c6',fg=INK,href}={})=>{const t=href?'a':'button';return `<${t} ${href?`href="${href}.dc.html"`:'type="button"'} aria-label="${label}" style="position: relative; display: flex; align-items: center; justify-content: center; flex: none; width: ${sz}px; height: ${sz+6}px; padding: 0 0 6px; box-sizing: border-box; border: 0; background: none; color: ${fg}; cursor: pointer"><svg width="${sz}" height="${sz+6}" viewBox="0 0 ${sz} ${sz+6}" aria-hidden="true" style="position: absolute; left: 0; top: 0">${A.hex(sz/2,sz/2+5,sz/2-1,sz/2,e,12)}${A.hex(sz/2,sz/2,sz/2-1,sz/2,c,12)}</svg><span style="position: relative; display: block">${inner}</span></${t}>`};
const pill=(icon,t,st='')=>`<span style="display: inline-flex; align-items: center; gap: 7px; height: 44px; padding-block: 0; padding-inline: 8px 15px; box-sizing: border-box; border-radius: 22px; background: #07414c; color: #ffffff; font-weight: 800; font-size: 20px; ${st}">${icon}<span>${t}</span></span>`;
const co=(w=30)=>S('-26 -26 52 54',w,w,A.coin()),st=(w=30,on=1)=>S('-26 -26 52 54',w,w,on?A.star():A.star('#cfe0dd','#a9c3bf'));
const bub=(t,{st='',fs=20,tail='left',c='#ffffff',fg=INK}={})=>`<div style="position: relative; background: ${c}; color: ${fg}; border-radius: 26px; padding: 14px 18px; font-weight: 700; font-size: ${fs}px; line-height: 1.25; ${st}">${tail?`<svg width="30" height="24" viewBox="0 0 30 24" aria-hidden="true" style="position: absolute; ${tail=='left'?'left: 34px; bottom: -18px':tail=='right'?'right: 34px; bottom: -18px; transform: scaleX(-1)':tail=='up'?'left: 40px; top: -18px; transform: scaleY(-1)':'left: -16px; top: 26px; transform: rotate(90deg)'}"><path d="M2 0h26Q16 6 6 22 2 24 3 18 6 8 2 0z" fill="${c}"/></svg>`:''}${t}</div>`;
const abs=(s,inner)=>`<div style="position: absolute; ${s}">${inner}</div>`;
const row=(inner,s='')=>`<div style="display: flex; align-items: center; ${s}">${inner}</div>`;
const col=(inner,s='')=>`<div style="display: flex; flex-direction: column; ${s}">${inner}</div>`;
const H1=(t,fs=40,s='')=>`<h1 style="margin: 0; font-family: ${LZ}; font-weight: 400; font-size: ${fs}px; line-height: 1.05; ${s}">${t}</h1>`;
const pt=(t,fs=18,s='')=>`<p style="margin: 0; font-size: ${fs}px; line-height: 1.35; ${s}">${t}</p>`;
const frac=(a,b,fs=60,c=INK,s='')=>`<span style="display: inline-flex; flex-direction: column; align-items: center; font-family: ${LZ}; font-weight: 400; font-size: ${fs}px; line-height: .92; color: ${c}; ${s}"><span>${a}</span><span style="width: ${Math.round(fs*.72)}px; height: ${Math.max(4,Math.round(fs*.09))}px; border-radius: 9px; background: ${c}; margin: ${Math.round(fs*.06)}px 0 ${Math.round(fs*.1)}px"></span><span>${b}</span></span>`;
// deniz deseni
const waves=(n,c='#ffffff',o=.14,w=390,h=844)=>{let s='';for(let i=0;i<n;i++){const x=(i*137+40)%w,y=(i*211+30)%h;s+=`<path d="M${x-22} ${y}q11-11 22 0t22 0" />`}return `<g fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="5" stroke-linecap="round">${s}</g>`};
const seaBg=(a='#17a3a1',b='#0a5d6b',w=390,h=844)=>`<rect width="${w}" height="${h}" fill="${A.G(a,b)}"/>`+waves(22,'#ffffff',.13,w,h);
// büyük pizza
const slice=(cx,cy,R,k,i,on,pull=0)=>{const a=i*2*Math.PI/k,b=(i+1)*2*Math.PI/k,m=(a+b)/2,q=(r,t)=>`${(cx+pull*Math.sin(m)+r*Math.sin(t)).toFixed(1)} ${(cy-pull*Math.cos(m)-r*Math.cos(t)).toFixed(1)}`,big=k<3?1:0;
 const P=(r,c,f)=>`<path d="M${q(0,a)}L${q(r,a)}A${r} ${r} 0 ${big} 1 ${q(r,b)}z" fill="${f}" stroke="${f}" stroke-width="5" stroke-linejoin="round"/>`;const d=R*.62,sp=(b-a)*.24;
 let top='';if(on!==0){const u=[[m-sp,d],[m+sp,d*.98],[m,d*.48]];top=(k>6?u.slice(2).concat([[m,d*1.02]]):u).map(([t,r])=>`<circle cx="${q(r,t).split(' ')[0]}" cy="${q(r,t).split(' ')[1]}" r="${R*(k>6?.075:.09)}" fill="#d9352f"/>`).join('')+`<ellipse cx="${q(R*.7,m).split(' ')[0]}" cy="${q(R*.7,m).split(' ')[1]}" rx="${R*.055}" ry="${R*.03}" fill="#4f9a2a"/>`}
 return on===0?`<path d="M${q(0,a)}L${q(R-3,a)}A${R-3} ${R-3} 0 ${big} 1 ${q(R-3,b)}z" fill="#ffffff" fill-opacity=".25" stroke="#ffffff" stroke-opacity=".75" stroke-width="4" stroke-dasharray="9 9" stroke-linejoin="round"/>`:`<g>${pull?P(R+6,0,'#ffffff'):''}${P(R,0,'#d98338')}${P(R*.86,0,on==2?'#ffe27a':'#ffc845')}${top}</g>`};
module.exports={...A,FN,LZ,page,bg,btn,WH,DKB,hx,pill,co,st,bub,abs,row,col,H1,pt,frac,waves,seaBg,slice};
