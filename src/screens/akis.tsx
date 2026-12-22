import { useMemo, useState } from 'react';
import { DC, GOLD, GOLDD, INK, P as PEOPLE, S, bust, hex, hexP, hexTile, ic, man, person, T } from '../art/art';
import { BADGE, FULL } from '../art/icons';
import { characterBg, confetti, mapPos, mapSvg, nightRays, roadPos, roadSvg, shellLight, shopBg, splashSvg, starRow, story1, story2, story3 } from '../art/scenes';
import { DECOR as DECOR_ART, clockArt, cookieArt, coinArt, flags, fruit, pieIcon } from '../art/bench';
import { LZ, seaBg } from '../art/ui';
import { head } from '../art/art';
import { Bg, Btn, Bub, Fit, Frac, H1, Hx, Lnk, PALE, P, Pill, Raw, Shade, Sheet, WH, coinSvg, starSvg } from '../components/ui';
import { s } from '../components/css';
import { rtlNow } from '../components/tahta';
import { levelId, level } from '../engine/data';
import { friend, greeter } from '../game/people';
import { Ders, playLevel } from './oyun';
import { LANGUAGES, deviceLang, loadLang, t } from '../i18n';
import { D } from '../i18n/digits';
import type { Lang } from '../i18n';
import { play } from '../platform/sound';
import { buzz } from '../platform/haptics';
import { useSay } from '../platform/voice';
import { hold } from '../state/bekle';
import { go } from '../state/nav';
import type { Screen } from '../state/nav';
import { DECOR_PRICE, canPlay, getSave, limitLeft, needsPay, nextIn, reached, regionDone, regionStars, resumeLevel, setSave, starsOf, totalStars, useSave } from '../state/save';
import type { Decor, Hero } from '../state/save';
import { levelNo, regionOf } from '../engine/data';

// ---------- hikâye ----------
export function Hikaye() {
  const [i, setI] = useState(0), art = useMemo(() => [story1(), story2(), story3()], []);
  useSay(i === 2 ? 'metin.story.wake' : null);
  const next = () => { play('ruzgar'); hold(); if (i < 2) setI(i + 1); else { setSave({ storySeen: true }); go({ n: 'acilis' }); } };
  return (
    <button type="button" className="dugme hikaye" data-ekran="hikaye" data-id="hikaye" data-kare={i + 1} aria-label={t('story.next')} onClick={next} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      <Bg key={i} html={art[i]} className="kare" />
      {i === 2 && <span style={s('position: absolute; left: 0; right: 0; top: 74px; display: flex; justify-content: center')}><Bub fs={26}><Fit fs={26}>{t('story.wake')}</Fit></Bub></span>}
    </button>
  );
}
// ---------- açılış ----------
export function Acilis() {
  const art = useMemo(() => splashSvg(), []);
  const play1 = () => { const v = getSave(); go(!v.langChosen ? { n: 'dil' } : !v.whoChosen ? { n: 'karakter' } : { n: 'harita' }); };
  return (
    <div data-ekran="acilis"><Bg html={art} />
      <div style={s('position: absolute; left: 12px; right: 12px; top: 30px; text-align: center')}><H1 fs={rtlNow() ? 98 : 118} style={{ color: '#ffffff', textShadow: `0 7px 0 ${INK}` }}>{t('app.name')}</H1><Fit as="p" fs={21} style={{ fontWeight: 800, marginTop: rtlNow() ? 16 : 2 }}>{t('app.tag')}</Fit></div>
      <Btn id="oyna" w={300} h={78} fs={32} label={t('ui.play')} onClick={play1} style={{ position: 'absolute', left: 45, bottom: 26 }} />
    </div>
  );
}
// ---------- dil ----------
export function Dil({ from }: { from?: 'ayarlar' }) {
  const save = useSave(), [k, setK] = useState<Lang>(() => (save.langChosen ? save.lang : deviceLang())), l = LANGUAGES.find((x) => x.k === k)!, bg = useMemo(() => seaBg(), []);
  const done = async () => { const digits = save.langChosen && k === save.lang ? save.arabDigits : k === 'ar'; await loadLang(k, digits); setSave({ lang: k, langChosen: true, arabDigits: digits }); go(from ? { n: 'ayarlar' } : getSave().whoChosen ? { n: 'harita' } : { n: 'karakter' }); };
  return (
    <div data-ekran="dil" lang={k} dir={k === 'ar' ? 'rtl' : 'ltr'}><Bg html={bg} />
      <div className="nefes" style={s('position: absolute; x: 108px; top: 130px')}><Raw className="canli-yuz" html={S('-110 -96 220 200', 174, 158, head('h'))} /></div>
      <div style={s('position: absolute; left: 0; right: 0; top: 24px; display: flex; justify-content: center')}><Bub style={{ padding: '16px 30px 12px' }}><H1 fs={44} as="p">{l.hello}</H1></Bub></div>
      <div style={{ ...s('position: absolute; top: min(272px, calc(536px - 228px / var(--s))); background: #ffffff; border-radius: 34px 34px 0 0; box-sizing: border-box; display: flex; flex-direction: column; align-items: center'), insetInline: 'calc(var(--ex) * -1px)', bottom: 'calc(var(--eb) * -1px)', padding: '20px calc(18px + var(--ex) * 1px) calc(20px + var(--eb) * 1px)' }}>
        <H1 fs={30} style={{ textAlign: 'center', marginBottom: 12, width: '100%' }}>{l.pick}</H1>
        <div style={s('display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: max(10px, calc(57px / var(--s) - 56px)) 10px; width: 354px')}>
          {LANGUAGES.map((x) => <button key={x.k} type="button" lang={x.k} data-id={`dil-${x.k}`} className="dugme" aria-pressed={x.k === k} onClick={() => { play('tik'); buzz.light(); setK(x.k); }} style={{ height: 56, borderRadius: 19, fontWeight: 800, fontSize: 20, background: x.k === k ? GOLD : '#e6f5f2', boxShadow: `0 5px 0 ${x.k === k ? GOLDD : '#b7d9d3'}` }}>{x.n}</button>)}
        </div>
        <Btn id="dil-tamam" w={300} h={72} fs={28} label={l.ok} onClick={() => void done()} style={{ marginTop: 'auto' }} />
      </div>
    </div>
  );
}
// ---------- karakter ----------
/** İlk açılışta geri düğmesi dile, haritadan gelince haritaya döner: dil ilk seçimden sonra yalnız veli kapısının arkasındadır. */
export function Karakter() {
  const save = useSave(), [who, setWho] = useState<Hero>(save.who), bg = useMemo(() => characterBg(), []);
  const order: Hero[] = who === 'deniz' ? ['kaan', 'deniz', 'ada'] : who === 'kaan' ? ['deniz', 'kaan', 'ada'] : ['kaan', 'ada', 'deniz'];
  return (
    <div data-ekran="karakter"><Bg html={bg} />
      <div style={s('position: absolute; left: 16px; top: 20px')}><Hx id="geri" size={52} icon="back" flip label={t('ui.back')} onClick={() => go({ n: save.whoChosen ? 'harita' : 'dil' })} /></div>
      <div style={s('position: absolute; left: 24px; right: 24px; top: 86px; text-align: center')}><H1 fs={40} lines={2}>{t('char.title')}</H1></div>
      {order.map((k, i) => { const on = k === who, w = on ? 196 : 122; return <button key={k} type="button" className="dugme nesne" data-id={`kim-${k}`} aria-label={t(`who.${k}`)} aria-pressed={on} onClick={() => { play('tik'); buzz.light(); setWho(k); }} style={{ position: 'absolute', left: i === 0 ? 2 : i === 1 ? 98 : 266, bottom: on ? 262 : 276, width: w, zIndex: on ? 1 : 0 }}><Raw className={on ? 'nefes' : ''} html={man(k, w, on ? 'h' : 's', on ? 'wave' : 'idle')} /></button>; })}
      <div style={s('position: absolute; left: 0; right: 0; bottom: 172px; display: flex; justify-content: center')}><span data-metin="" style={{ background: '#ffffff', borderRadius: 20, padding: '6px 26px 2px', fontFamily: LZ, fontWeight: 400, fontSize: 34, lineHeight: 1.2 }}>{t(`who.${who}`)}</span></div>
      <Btn id="kim-tamam" w={300} h={78} fs={25} label={t(`char.iam.${who}`)} onClick={() => { setSave({ who, whoChosen: true }); go({ n: 'harita' }); }} style={{ position: 'absolute', left: 45, bottom: 34 }} />
    </div>
  );
}
// ---------- dünya haritası ----------
/** Bölgeye gir: ilk girişte dükkân sahnesi, sonra yol. */
export const enterLevel = (id: string) => {
  const v = getSave(), r = regionOf(id);
  if (!v.visited.includes(r) && limitLeft(v) > 0) go({ n: 'dukkan', r, id }); else playLevel(id);
};
const roadOf = (r: number): Screen => ({ n: 'yol', r });
export function Harita() {
  const v = useSave(), rtl = rtlNow(), id = resumeLevel(v), now = regionOf(id), all = v.lit.length === 7;
  const art = useMemo(() => mapSvg({ rtl, who: v.who, now, done: [0, 1, 2, 3, 4, 5, 6].map((r) => regionDone(v, r)), paid: [0, 1, 2, 3, 4, 5, 6].map((r) => v.full || r === 0) }), [rtl, v, now]);
  const locked = needsPay(v, id), side = (icon: string, key: 'ui.myShop' | 'ui.parents', did: string, to: Screen) => <div style={s('width: 76px; display: flex; flex-direction: column; align-items: center; gap: 2px')}><Hx id={did} size={62} label={t(key)} onClick={() => go(to)}><Raw html={ic(icon, 32)} /></Hx><Fit fs={14} style={{ color: '#ffffff', width: 76, textAlign: 'center' }}>{t(key)}</Fit></div>;
  return (
    <div data-ekran="harita"><Bg html={art} />
      {mapPos(rtl).map(([x, y], r) => <button key={r} type="button" className="dugme nesne" data-id={`bolge-${r + 1}`} aria-label={t('ui.levelStars', { name: t(`region.${r + 1}.name`), n: regionStars(v, r) })} onClick={() => { play('tik'); buzz.light(); go(roadOf(r)); }} style={{ position: 'absolute', left: x - 54, top: y - 52, width: 108, height: 104, borderRadius: 40 }} />)}
      <div style={s('position: absolute; left: 16px; right: 16px; top: 18px; display: flex; justify-content: space-between; align-items: center')}>
        <button type="button" className="dugme" data-id="kim" aria-label={t(`who.${v.who}`)} onClick={() => go({ n: 'karakter' })} style={{ display: 'block', width: 56, height: 56 }}><span style={s('display: block; width: 56px; height: 56px; border-radius: 28px; overflow: hidden; background: #ffd9ae; border: 4px solid #ffffff; box-sizing: border-box')}><Raw html={bust(v.who, 48, 's')} /></span></button>
        <span style={{ display: 'flex', gap: 8 }}><Pill icon={starSvg()} label={t('ui.stars', { n: totalStars(v) })} id="yildizlar">{D(totalStars(v))}</Pill><Pill icon={coinSvg()} label={t('ui.coins', { n: v.coins })} id="altin">{D(v.coins)}</Pill></span>
      </div>
      {all && <div aria-hidden="true" style={s('position: absolute; x: 165px; top: 66px')}><Raw html={S('-100 -100 200 200', 60, 60, FULL())} /></div>}
      <div style={s('position: absolute; left: 10px; right: 10px; bottom: 24px; display: flex; justify-content: space-between; align-items: flex-end')}>
        {side('shop', 'ui.myShop', 'dukkanim', { n: 'dukkanim' })}
        <Btn id="devam" w={210} h={86} fs={27} pad={16} label={t('ui.continue')} sub={t('ui.where', { region: t(`region.${now + 1}.name`), n: levelNo(id) })} onClick={() => go(locked ? { n: 'yol', r: now, lock: true } : { n: 'yol', r: now, card: levelNo(id) })} />
        {side('par', 'ui.parents', 'veli', { n: 'kapi', to: 'veli' })}
      </div>
    </div>
  );
}
// ---------- bölge yolu ----------
/** Seviye kartındaki küçük konu resmi. */
function CardArt({ id }: { id: string }) {
  const o = level(id).ilk_oyun[0], r = regionOf(id), fk = { elma: 'a', armut: 'p', muz: 'b' } as const, num = (x: string) => <span style={{ fontFamily: LZ, fontWeight: 400, fontSize: 50, lineHeight: 1 }}>{D(x)}</span>;
  const art = (() => {
    switch (o.tip) {
      case 'say_ver': return <><Raw html={fruit(fk[o.nesne], 62)} />{num(String(o.adet))}</>;
      case 'topla': case 'topla_sor': return <>{o.parcalar.map((p, i) => <span key={i} style={s('display: flex; align-items: center; gap: 4px')}>{i > 0 && num('+')}{num(String(p.adet))}<Raw html={fruit(fk[p.nesne], o.parcalar.length > 2 ? 34 : 46)} /></span>)}</>;
      case 'ona_tamamla': return <>{num(String(o.var))}{num('+')}{num(t('ui.q'))}{num('=')}{num('10')}</>;
      case 'para_ustu': case 'para_ustu_sor': return <><Raw html={coinArt(10, 60)} /><Raw html={coinArt(5, 54)} /><Raw html={coinArt(1, 48)} /></>;
      case 'koli_diz': case 'koli_sor': return <>{num(`${o.sira}`)}{num('×')}{num(`${o.sirada}`)}</>;
      case 'paylastir': case 'tabakta_kac': case 'artan': return <><Raw html={cookieArt(58)} />{num(`${o.toplam}`)}{num('÷')}{num(`${o.tabak}`)}</>;
      case 'dilim_ver': return <><Raw html={pieIcon(o.payda, Array.from({ length: o.pay }, (_, i) => i), 72)} /><Frac a={o.pay} b={o.payda} fs={58} c={DC[4]} /></>;
      case 'kalan_kesir': return <><Raw html={pieIcon(o.payda, Array.from({ length: o.payda - o.yenen }, (_, i) => i + o.yenen), 72)} />{num(t('ui.q'))}</>;
      case 'buyuk_kesir': return <>{o.kesirler.map((k) => <Raw key={k} html={pieIcon(+k.split('/')[1], [0], 72)} />)}</>;
      case 'denk_ver': case 'denk_sor': return <><Raw html={pieIcon(2, [0], 72)} />{num('=')}<Raw html={pieIcon(4, [0, 1], 72)} /></>;
      case 'saat_kur': { const [h, m] = o.cevap.split(':').map(Number); return <><Raw html={clockArt({ short: h + m / 60, min: m }, 74)} />{num(o.cevap)}</>; }
      case 'saat_sonra_kur': case 'saat_sonra_sor': return <><Raw html={clockArt({ short: o.saat + o.dakika / 60, min: o.dakika, arc: [o.dakika, o.dakika + o.ekle] }, 74)} />{num(`+${o.ekle}`)}</>;
      case 'oruntu': return <>{o.gosterilen.slice(0, 4).map((k, i) => <Raw key={i} html={fruit(fk[k], 44)} />)}{num(t('ui.q'))}</>;
      case 'sayi_dizisi': return <>{o.gosterilen.slice(0, 3).map((k, i) => <span key={i}>{num(String(k))}</span>)}{num(t('ui.q'))}</>;
      case 'kose_say': return <>{[3, 4, 6].map((k) => <Raw key={k} html={S('-34 -34 68 68', 58, 58, `<path d="M${Array.from({ length: k }, (_, i) => { const a = ((i + (k % 2 ? 0 : 0.5)) * 2 * Math.PI) / k; return `${(24 * Math.sin(a)).toFixed(1)} ${(-24 * Math.cos(a)).toFixed(1)}`; }).join('L')}z" fill="#f5c07c" stroke="#d98f45" stroke-width="7" stroke-linejoin="round"/>`)} />)}</>;
    }
  })();
  return <div aria-hidden="true" data-konu={r} style={s('display: flex; align-items: center; justify-content: center; gap: 16px; background: #e6f5f2; border-radius: 26px; padding: 10px 26px; min-height: 72px; min-width: 200px; box-sizing: border-box')}>{art}</div>;
}
export function Yol({ r, card, lock }: { r: number; card?: number; lock?: boolean }) {
  const v = useSave(), rtl = rtlNow(), ids = [1, 2, 3, 4, 5, 6, 7].map((n) => levelId(r, n)), nx = nextIn(v, r), open = ids.map((id) => canPlay(v, id)), pay = ids.map((id) => needsPay(v, id));
  // Duran karakter: sıradaki seviyede; o seviye ödemeyle açılacaksa oynanabilen son seviyede.
  const now = pay[nx - 1] ? 0 : nx - 1, [sel, setSel] = useState<number | null>(card ?? null), [shut, setShut] = useState(!!lock);
  const art = useMemo(() => roadSvg(r, { rtl, who: v.who, now, stars: ids.map((id) => starsOf(v, id)), open, paidLock: pay }), [r, rtl, v, now]); // eslint-disable-line react-hooks/exhaustive-deps
  const tap = (i: number) => { buzz.light(); if (pay[i]) { play('tik'); setShut(true); } else if (reached(v, ids[i])) { play('tik'); setSel(i + 1); } else { play('himm'); setSel(nx); } };
  const id = sel ? ids[sel - 1] : '', got = sel ? starsOf(v, id) : 0, exam = sel === 7, ed = `color-mix(in srgb, ${DC[r]} 70%, #06262f)`;
  useSay(shut ? `metin.road.${starsOf(v, ids[0]) ? 'textFirst' : 'text'}` : null);
  return (
    <div data-ekran="yol" data-bolge={r + 1}><Bg html={art} />
      {roadPos(r, rtl).map(([x, y], i) => <button key={i} type="button" className="dugme nesne" data-id={`seviye-${ids[i]}`} data-kilit={pay[i] ? 'odeme' : open[i] ? 'acik' : 'sira'} aria-label={`${t('ui.levelN', { n: i + 1 })}, ${pay[i] ? t('ui.locked') : t('ui.stars', { n: starsOf(v, ids[i]) })}`} onClick={() => tap(i)} style={{ position: 'absolute', left: x - (i === 6 ? 46 : 38), top: y - (i === 6 ? 42 : 36), width: i === 6 ? 92 : 76, height: i === 6 ? 90 : 78, borderRadius: 30 }} />)}
      <div style={s('position: absolute; left: 16px; right: 16px; top: 18px; display: flex; align-items: center; gap: 12px')}>
        <Hx id="geri" size={52} icon="back" flip label={t('ui.backToMap')} onClick={() => go({ n: 'harita' })} />
        <div style={{ flex: 1, minWidth: 0 }}><H1 fs={t(`region.${r + 1}.name`).length > 12 ? 28 : 34}>{t(`region.${r + 1}.name`)}</H1><Fit fs={18} lh={1.05}>{t(`region.${r + 1}.topic`)}</Fit></div>
        <Pill icon={starSvg()} label={t('ui.stars', { n: regionStars(v, r) })}><bdi dir="ltr">{t('ui.starsOf', { n: regionStars(v, r), m: 21 })}</bdi></Pill>
      </div>
      {pay[nx - 1] ? <Btn id="yol-kapali" w={310} h={74} fs={24} label={t('road.call')} onClick={() => setShut(true)} style={{ position: 'absolute', left: 40, bottom: 20 }} /> : <Btn id="yol-oyna" w={310} h={74} fs={24} label={t('ui.roadGo', { n: nx, name: t(`lv.${ids[nx - 1]}.name`) })} onClick={() => setSel(nx)} style={{ position: 'absolute', left: 40, bottom: 20 }} />}
      {sel !== null && (
        <><Shade />
          <Sheet style={{ paddingTop: 88, gap: 12 }}>
            <div aria-hidden="true" data-rozet="" style={s('position: absolute; left: 50%; top: -92px; width: 158px; height: 170px; margin-left: -79px')}><Raw html={S('-80 -82 160 172', 158, 170, `${hex(0, 12, 78, 78, ed, 16)}${hex(0, 0, 78, 78, DC[r], 16)}<path d="${hexP(0, 0, 62)}" fill="none" stroke="#ffffff" stroke-opacity=".5" stroke-width="5" stroke-linejoin="round"/>${exam ? T(0, 6, 1.5, '<path d="M-30-14l14 12L0-26l16 24 14-12-5 38h-50z" fill="#ffd25a" stroke="#ffd25a" stroke-width="8" stroke-linejoin="round"/>') : ''}`)} />{!exam && <span style={{ ...s('position: absolute; left: 0; right: 0; top: 36px; text-align: center; font-size: 92px; line-height: 1; color: #ffffff'), fontFamily: LZ, fontWeight: 400 }}>{D(sel)}</span>}</div>
            <div style={{ position: 'absolute', insetInlineEnd: 'calc(18px + var(--ex) * 1px)', top: 18 }}><Hx id="kart-kapat" size={50} icon="x" label={t('ui.close')} c="#e6f5f2" onClick={() => setSel(null)} /></div>
            <H1 fs={46} lines={2} h={78} style={{ width: 342 }}>{t(`lv.${id}.name`)}</H1><P fs={20} lines={3} style={{ width: 342 }}>{t(`lv.${id}.desc`)}</P>
            <CardArt id={id} />
            <div style={s('display: flex; align-items: center; justify-content: center; gap: 4px; max-width: 346px')}>{[0, 1, 2].map((k) => <Raw key={k} html={starSvg(38, k < got)} />)}<Fit fs={18} lines={2} style={{ marginInlineStart: 8, textAlign: 'start' }}>{t(got ? 'card.best' : exam ? 'card.exam' : 'card.perfect')}</Fit></div>
            <Btn id="gir" w={320} h={80} fs={30} label={t('ui.enter')} onClick={() => enterLevel(id)} style={{ marginTop: 4 }} />
          </Sheet></>
      )}
      {shut && (
        <><Shade a="66" />
          <Sheet style={{ gap: 12 }}>
            <div style={{ marginTop: -92 }}><Raw className="canli-yuz" html={S('-110 -100 220 210', 126, 120, head('l'))} /></div>
            <H1 fs={33} lines={2} style={{ width: 342 }}>{t('road.title')}</H1><P fs={19} lines={5} style={{ width: 342 }}>{t(starsOf(v, ids[0]) ? 'road.textFirst' : 'road.text')}</P>
            <Btn id="buyuk-cagir" w={330} h={76} fs={26} label={t('road.call')} onClick={() => go({ n: 'buyuk', r, no: Math.max(2, nx) })} />
            <Lnk id="baska-bolge" onClick={() => go({ n: 'harita' })}>{t('road.other')}</Lnk>
          </Sheet></>
      )}
    </div>
  );
}
// ---------- dükkân ----------
export function Dukkan({ r, id }: { r: number; id: string }) {
  const v = useSave(), cu = greeter[r], rtl = rtlNow();
  const art = useMemo(() => shopBg(r) + `<g transform="translate(${rtl ? 206 : 18} 286) scale(1.04)">${person(PEOPLE[v.who], 's', 'idle')}</g><g transform="translate(${rtl ? 10 : 208} 276) scale(1.080)">${person(PEOPLE[cu], 'h', 'wave')}</g>`, [r, rtl, v.who, cu]);
  const enter = () => { setSave((x) => ({ visited: [...x.visited, r] })); playLevel(id); }, [how, setHow] = useState(false), [step, setStep] = useState(0);
  if (how) return <div data-ekran="dukkan"><Ders o={level(levelId(r, 1)).ilk_oyun[0]} r={r} sesli={`${levelId(r, 1)}.1`} step={step} setStep={setStep} onDone={enter} /></div>;
  return (
    <div data-ekran="dukkan"><Bg html={art} />
      <div style={s('position: absolute; left: 16px; right: 16px; top: 18px; display: flex; align-items: center; justify-content: space-between; gap: 10px')}><Hx id="geri" size={52} icon="back" flip label={t('ui.back')} onClick={() => go({ n: 'yol', r })} /><Pill icon={coinSvg()} label={t('ui.coins', { n: v.coins })}>{D(v.coins)}</Pill></div>
      <div style={s('position: absolute; left: 14px; right: 14px; bottom: 20px; display: flex; flex-direction: column; gap: 12px')}>
        <div style={s('position: relative; background: #ffffff; border-radius: 28px; padding: 16px 20px 14px')}><svg className="kuyruk" width="34" height="26" viewBox="0 0 34 26" aria-hidden="true" style={s('position: absolute; right: 86px; top: -22px')}><path d="M4 26h28Q26 12 22 2 18-2 16 6 12 20 4 26z" fill="#ffffff" /></svg><span data-metin="" style={s('display: inline-block; background: #e8662b; color: #1d0d04; border-radius: 13px; padding: 0 12px; font-weight: 800; font-size: 16px')}>{t(`who.${cu}`)}</span><P fs={20} lines={4} style={{ marginTop: 6 }}>{t(`region.${r + 1}.intro`)}</P></div>
        <Btn id="hazirla" w={362} h={66} fs={23} label={t('region.accept')} onClick={enter} />
        <Btn id="nedir" w={362} h={60} fs={20} tone={WH} label={t(`region.${r + 1}.ask`)} onClick={() => setHow(true)} />
      </div>
    </div>
  );
}
// ---------- bölge bitti ----------
export function Kabuk({ r }: { r: number }) {
  const v = useSave(), free = !v.full && r === 0, y0 = free ? 268 : 318, f = friend[r], n = v.lit.length;
  const art = useMemo(() => nightRays(free ? 250 : 300) + shellLight(r, y0, free ? 1.6 : 1.75, `${DC[r]}`) + starRow(195, y0 - (free ? 154 : 172), free ? 82 : 86, free ? 1.25 : 1.35, free ? 1.55 : 1.7) + confetti(20, free ? 380 : 440), [r, free, y0]);
  useState(() => { play('akor', 500); setTimeout(() => buzz.strong(), 900); return 0; });
  useSay(`kabuk.${r + 1}`);
  const title = t('shell.lit', { region: t(`region.${r + 1}.name`) });
  if (free) return (
    <div data-ekran="kabuk" data-tur="ucretsiz"><Bg html={art} />
      <div style={s('position: absolute; left: 0; right: 0; top: 384px')}>{/* uzun dillerde yazı büyürse altındaki düğmeleri aşağı iter */}
      <div style={s('box-sizing: border-box; min-height: 132px; padding: 0 20px 8px; text-align: center; color: #ffffff')}><H1 fs={44} lines={2} h={54}>{title}</H1><P fs={20} lines={3} style={{ marginTop: 6 }}>{t('shell.freeText')}</P></div>
      <div style={s('margin: 0 14px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px 4px; justify-items: center')}>
        {[1, 2, 3, 4, 5, 6].map((i) => <button key={i} type="button" className="dugme nesne" data-id={`dene-${i + 1}`} aria-label={t(`region.${i + 1}.name`)} onClick={() => { play('tik'); go({ n: 'yol', r: i, card: 1 }); }} style={s('display: flex; flex-direction: column; align-items: center; color: #ffffff; width: 116px')}><Raw html={S('-60 -92 120 156', 70, 91, hexTile(0, 0, 56, i, 'done'))} /><Fit fs={16} lines={1} style={{ width: '100%' }}>{t(`region.${i + 1}.short`)}</Fit></button>)}
      </div></div>
      <div style={s('position: absolute; left: 0; right: 0; bottom: 14px; display: flex; justify-content: center')}><Lnk id="haritaya" color="#ffffff" onClick={() => go({ n: 'harita' })}>{t('ui.backToMap')}</Lnk></div>
    </div>
  );
  return (
    <div data-ekran="kabuk"><Bg html={art} />
      <div style={s('position: absolute; left: 20px; right: 20px; top: 470px; text-align: center; color: #ffffff')}><H1 fs={36} lines={2} h={52}>{title}</H1><P fs={19} lines={2} style={{ marginTop: 6 }}>{t('shell.text', { done: n })}</P></div>
      <div style={s('position: absolute; left: 20px; right: 20px; top: 588px; background: #ffffff; border-radius: 30px; padding: 12px 18px; box-sizing: border-box; display: flex; align-items: center; gap: 14px; min-height: 118px')}>
        <span style={s('display: block; flex: none; width: 92px; height: 92px; border-radius: 26px; background: #ffe7c0; overflow: hidden')}><Raw html={f ? bust(f, 92, 's') : S('-104 -112 208 216', 92, 92, FULL())} /></span>
        <div style={{ flex: 1, minWidth: 0 }}><Fit fs={17} style={{ color: '#0a6570' }}>{t(f ? 'shell.friend' : 'shell.badge')}</Fit><H1 fs={30}>{f ? t(`who.${f}`) : t('shell.fullName')}</H1><P fs={17} lines={2}>{f ? t('shell.friendText') : t(`badge.${r + 1}`)}</P></div>
      </div>
      <div aria-hidden="true" style={s('position: absolute; right: 22px; top: 336px')}><Raw html={S('-76 -92 152 200', 62, 82, BADGE(r))} /></div>
      <Btn id="haritaya" w={320} h={80} fs={29} label={t('ui.backToMap')} onClick={() => go({ n: 'harita' })} style={{ position: 'absolute', left: 35, bottom: 26 }} />
    </div>
  );
}
// ---------- dükkânım ----------
const PAGE = 6;
const ITEMS: Decor[] = ['kedi', 'saksi', 'balon', 'lamba', 'tabela', 'hali', 'kaktus', 'top', 'ucurtma', 'ayicik', 'akvaryum', 'bayrak'];
/** Süsün dükkândaki yeri: x, y, büyüklük, varsa ayrı dikey büyüklük. Panel y 412'de başlar; hiçbir süs onun altına inmez. */
const PLACE: Record<Decor, [number, number, number, number?]> = { kedi: [306, 366, 1.15], saksi: [222, 350, 1.2], balon: [70, 142, 1.25], lamba: [286, 116, 1.1], tabela: [180, 82, 1.35], hali: [262, 394, 2.7, 0.55], kaktus: [262, 162, 0.72], top: [112, 384, 0.72], ucurtma: [140, 162, 0.95], ayicik: [48, 370, 1.05], akvaryum: [166, 380, 0.78], bayrak: [0, 0, 1] };
/** Alınmamış süsün yerini gösteren kesik çizgi. Verilmeyenlerde 52'lik çember. */
const RING: Partial<Record<Decor, string>> = { hali: '<ellipse cx="0" cy="2" rx="100" ry="14"/>', kaktus: '<circle cy="-2" r="36"/>', top: '<circle cy="4" r="28"/>', ucurtma: '<circle cy="-4" r="46"/>', ayicik: '<circle cy="-2" r="46"/>', akvaryum: '<circle cy="3" r="32"/>', bayrak: '<rect x="6" y="74" width="378" height="68" rx="26"/>' };
/** Arkadan öne. */
const ORDER: Decor[] = ['bayrak', 'hali', 'tabela', 'lamba', 'kaktus', 'ucurtma', 'balon', 'ayicik', 'akvaryum', 'top', 'saksi', 'kedi'];
export function Dukkanim() {
  const first = (xs: Decor[]) => xs.find((k) => !getSave().owned.includes(k)) ?? xs[0];
  const v = useSave(), [sel, setSel] = useState<Decor>(() => first(ITEMS)), page = Math.floor(ITEMS.indexOf(sel) / PAGE), have = v.owned.includes(sel), on = v.placed.includes(sel), price = DECOR_PRICE[sel], short = price - v.coins;
  const show = ITEMS.filter((k) => v.placed.includes(k)), prev = !have ? sel : null;
  const art = useMemo(() => { const last = v.visited[v.visited.length - 1] ?? 0; return `<g transform="translate(0 -40)">${shopBg(last)}</g>`; }, [v.visited]);
  const decor = ORDER.filter((k) => show.includes(k) || k === prev).map((k) => { const [x, y, z, zy = z] = PLACE[k], g = k === 'bayrak' ? flags(14, 376, 86, 52, 13, 22) : `<g transform="scale(${z} ${zy})">${DECOR_ART[k]()}</g>`; return `<g data-sus="${k}" transform="translate(${x} ${y})">${k === prev ? `<g fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="3 12" stroke-linecap="round">${RING[k] ?? '<circle cy="-4" r="52"/>'}</g><g class="yuz" opacity=".85">${g}</g>` : g}</g>`; }).join('');
  const act = () => {
    if (have) { setSave({ placed: on ? v.placed.filter((k) => k !== sel) : [...v.placed, sel] }); return; }
    if (short > 0) return;
    play('altin'); buzz.success(); hold(); setSave({ coins: v.coins - price, owned: [...v.owned, sel], placed: [...v.placed, sel] });
  };
  return (
    <div data-ekran="dukkanim"><Bg html={art} /><Bg html={decor} />
      <div style={s('position: absolute; left: 16px; right: 16px; top: 18px; display: flex; align-items: center; justify-content: space-between')}><Hx id="geri" size={52} icon="back" flip label={t('ui.backToMap')} onClick={() => go({ n: 'harita' })} /><Pill icon={coinSvg()} label={t('ui.coins', { n: v.coins })} id="altin">{D(v.coins)}</Pill></div>
      <div data-id="sus-panel" style={{ ...s('position: absolute; background: #ffffff; border-radius: 36px 36px 0 0; box-sizing: border-box'), top: 412, insetInline: 'calc(var(--ex) * -1px)', bottom: 'calc(var(--eb) * -1px)', padding: '22px calc(18px + var(--ex) * 1px) 0' }}>
        <H1 fs={34} style={{ paddingInlineEnd: 64 }}>{t('ui.myShop')}</H1>
        <div style={{ position: 'absolute', top: 10, insetInlineEnd: 'calc(18px + var(--ex) * 1px)' }}><Hx id="sus-sayfa" size={52} label={t('decor.more')} c="#cfeae5" e="#8dbdb6" onClick={() => setSel(first(ITEMS.slice(page ? 0 : PAGE, page ? PAGE : undefined)))}><span style={{ display: 'flex', transform: page ? undefined : 'scaleX(-1)' }}><Raw className="ayna" html={ic('back', 26)} /></span></Hx></div>
        <div style={s('display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin-top: 14px; width: 354px')}>
          {ITEMS.slice(page * PAGE, (page + 1) * PAGE).map((k) => { const own = v.owned.includes(k), cur = k === sel; return <button key={k} type="button" className="dugme nesne" data-id={`sus-${k}`} aria-pressed={cur} aria-label={own ? `${t(`decor.${k}`)}, ${t('decor.have')}` : t('decor.price', { name: t(`decor.${k}`), n: DECOR_PRICE[k] })} onClick={() => { play('tik'); buzz.light(); setSel(k); }} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, height: 116, padding: '8px 4px 0', boxSizing: 'border-box', border: `4px solid ${cur ? GOLDD : 'transparent'}`, borderRadius: 24, background: cur ? '#fff0c2' : '#e6f5f2', fontWeight: 800, fontSize: 17, lineHeight: 1 }}><Raw html={S('-50 -46 100 92', 66, 60, DECOR_ART[k]())} /><span style={s('display: flex; align-items: center; gap: 5px; max-width: 100%')}>{own ? <Raw html={ic('ok', 20, '#1d7a4a', 7)} /> : <Raw html={coinSvg(20)} />}<Fit fs={17}>{own ? t('decor.have') : D(DECOR_PRICE[k])}</Fit></span></button>; })}
        </div>
        {/* Sayı ile para adı arasındaki boşluk ayrılmaz: düğme iki satıra inerse fiyat bütün kalır. */}
        <Btn id="sus-al" w={320} h={72} fs={24} disabled={!have && short > 0} label={have ? t(on ? 'decor.hide' : 'decor.place') : short > 0 ? t('decor.need', { n: short }) : t(`decor.buy.${sel}`, { n: price }).replace(/(\p{Nd}) /u, '$1\u00a0')} onClick={act} tone={have ? PALE : undefined} style={{ margin: '16px auto 0' }} />
      </div>
    </div>
  );
}
