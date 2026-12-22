import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { DC, GOLD, GOLDD, INK, S, head, hex, hexP, ic, lt } from '../art/art';
import { TOPIC } from '../art/icons';
import { callBg, cluster, confetti, dayRays, dots, flowerPos, flowerSvg } from '../art/scenes';
import { LZ, seaBg } from '../art/ui';
import { Bg, Btn, Fit, H1, Hx, Lnk, P, Paper, Raw, Shade, Sheet, WH } from '../components/ui';
import type { Tone } from '../components/ui';
import { s } from '../components/css';
import { rtlNow } from '../components/tahta';
import { useStage } from '../components/stage';
import { BUILD, VERSION, siteLink } from '../config';
import type { DiagId } from '../engine/types';
import { LANGUAGES, loadLang, t } from '../i18n';
import { D } from '../i18n/digits';
import { buzz } from '../platform/haptics';
import { buy, getPrice, openLink, restore } from '../platform/shop';
import { play } from '../platform/sound';
import { VOICE_ENABLED, useSay } from '../platform/voice';
import { go, stay } from '../state/nav';
import type { Screen } from '../state/nav';
import { LIMITS, dayKey, playedToday, regionPassed, resetProgress, setSave, useSave, week } from '../state/save';
import { pausedLevel } from './oyun';

const PALE: Tone = { c: '#dcefeb', e: '#b7d9d3' };
/** Büyüğe hangi yoldan gelindi: alım bitince çocuk oradan devam eder. */
let road: { r: number; no: number } | null = null;
const afterBuy = (): Screen => (road ? { n: 'yol', r: road.r, card: road.no } : { n: 'harita' });
const leaveBuy = (): Screen => (road ? { n: 'harita' } : { n: 'veli' });

// ---------- telefonu büyüğüne ver ----------
export function Buyuk({ r, no }: { r: number; no: number }) {
  const v = useSave(), { pad } = useStage(), art = useMemo(() => callBg(v.who), [v.who]);
  useState(() => { road = { r, no }; return 0; });
  useSay(`cagri.${r + 1}-${no}`);
  return (
    <div data-ekran="buyuk"><Bg html={art} />
      <div style={s('position: absolute; left: 22px; right: 22px; top: 46px; text-align: center; color: #ffffff')}><H1 fs={42} lines={3}>{t(pad ? 'call.titlePad' : 'call.title')}</H1></div>
      <div style={s('position: absolute; left: 26px; right: 26px; top: 514px; text-align: center; color: #ffffff')}><P fs={21} lines={5} h={158}>{t('call.text', { region: t(`region.${r + 1}.name`), n: no })}</P></div>
      <Btn id="yanimda" w={320} h={78} fs={27} label={t('call.here')} onClick={() => go({ n: 'kapi', to: 'satinal' })} style={{ position: 'absolute', left: 35, bottom: 82 }} />
      <div style={s('position: absolute; left: 0; right: 0; bottom: 22px; display: flex; justify-content: center')}><Lnk id="oynamaya-devam" color="#ffffff" onClick={() => go({ n: 'harita' })}>{t('call.keep')}</Lnk></div>
    </div>
  );
}
// ---------- veli kapısı ----------
const triple = (old: number[] = []): number[] => { for (;;) { const x = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => [Math.random(), n]).sort((a, b) => a[0] - b[0]).slice(0, 3).map((q) => q[1]); if (x.join() !== old.join()) return x; } };
/** 10 dakika daha: bugün kalan süre tam 10 dakika olacak kadar ek süre yazar. */
const addTen = () => setSave((v) => ({ extra: { d: dayKey(), m: Math.max(0, Math.ceil((playedToday(v) - v.limit * 60) / 60)) + 10 } }));
export function Kapi({ to }: { to: 'veli' | 'satinal' | 'sure' }) {
  const [want, setWant] = useState(() => triple()), [got, setGot] = useState<number[]>([]), [again, setAgain] = useState(false), bg = useMemo(() => seaBg('#0e6f78', '#073a45'), []), ok = got.length === 3;
  const tap = (n: number) => {
    if (ok) return;
    const g = [...got, n];
    if (g.length === 3 && g.join() !== want.join()) { play('himm'); setGot([]); setWant(triple(want)); setAgain(true); return; }
    setGot(g); setAgain(false);
  };
  const pass = () => { if (to === 'veli') { road = null; go({ n: 'veli' }); } else if (to === 'satinal') go({ n: 'satinal' }); else { addTen(); const id = pausedLevel(); go(id ? { n: 'oyun', id } : { n: 'harita' }); } };
  return (
    <div data-ekran="kapi" className="veli"><Bg html={bg} />
      <div style={s('position: absolute; left: 16px; top: 18px')}><Hx id="geri" size={52} icon="back" flip label={t('ui.back')} onClick={() => go(to === 'sure' ? { n: 'uyku' } : to === 'satinal' && road ? { n: 'buyuk', ...road } : { n: 'harita' })} /></div>
      <div style={s('position: absolute; left: 20px; right: 20px; top: 88px; height: 222px; display: flex; flex-direction: column; justify-content: center; text-align: center; color: #ffffff')}><H1 fs={40} lines={2} h={86} style={{ paddingInline: 20 }}>{t('gate.title')}</H1><P fs={20} lines={2} style={{ marginTop: 10 }}>{t(again ? 'gate.again' : 'gate.ask')}</P><p data-id="sayilar" data-uclu={want.join('')} data-metin="" style={{ ...s('margin: 4px 0 0; font-size: 30px; line-height: 1.3; font-weight: 800; color: #ffd25a') }}>{t('gate.list', { a: t(`num.${want[0]}`), b: t(`num.${want[1]}`), c: t(`num.${want[2]}`) })}</p></div>
      <div dir="ltr" style={{ position: 'absolute', left: 45, right: 45, top: 332, display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '10px 12px', justifyItems: 'center' }}>{[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <Hx key={n} id={`rakam-${n}`} size={92} label={D(n)} onClick={() => tap(n)} {...(got.includes(n) ? { c: GOLD, e: GOLDD } : {})}><span style={{ fontFamily: LZ, fontWeight: 400, fontSize: 46, lineHeight: 1 }}>{D(n)}</span></Hx>)}</div>
      <div aria-hidden="true" style={s('position: absolute; left: 0; right: 0; top: 664px; display: flex; justify-content: center; gap: 12px')}>{[0, 1, 2].map((k) => <Raw key={k} html={S('-14 -14 28 28', 30, 30, `<path d="${hexP(0, 0, 10)}" fill="${k < got.length ? GOLD : 'none'}" stroke="${k < got.length ? GOLD : '#5aa9ad'}" stroke-width="4" stroke-linejoin="round"/>`)} />)}</div>
      <Btn id="kapi-gec" w={300} h={72} fs={23} tone={ok ? undefined : WH} disabled={!ok} label={t('gate.enter')} onClick={pass} style={{ position: 'absolute', left: 45, bottom: 34 }} />
    </div>
  );
}
// ---------- veli paneli ----------
const ACT: [RegExp, string][] = [[/^(onlugu|bastan|bir_|toplami|birini|sayilar|baska_)/, 'topla'], [/^(iki_kez|genel_sayma)/, 'say'], [/^(fiyati|besligi|on_|ikinci|onlukta|genel_para)/, 'para'], [/^(carpma|sirayla|son_sirayi|yarisini|genel_koli)/, 'koli'], [/^(esit|disarida|bolme|yarida|tabak|genel_tabak|genel_artan)/, 'tabak'], [/^(alttaki|kalani|dilim|yeneni|buyuk|genel_dilim|genel_kesir)/, 'kesir'], [/^(kollar|bucukta|sayiyi|bir_saat|saat_|sureyi|kisa_|uzun_|genel_saat)/, 'saat'], [/^(son_gordugu|ikili|bir_artti|fazla|artiyor|genel_oruntu|genel_dizi)/, 'oruntu'], [/^(koseyi|genel_kose)/, 'kose']];
const ACT_BY: Partial<Record<DiagId, string>> = { bir_saat_ileri: 'saat', bir_artti_sandi: 'oruntu', on_fazla: 'para', on_lirayi_unuttu: 'para' };
export const actOf = (id: DiagId) => ACT_BY[id] ?? ACT.find(([re]) => re.test(id))![1];
const REGION_OF_ACT: Record<string, number> = { say: 0, topla: 0, para: 1, koli: 2, tabak: 3, kesir: 4, saat: 5, oruntu: 6, kose: 6 };
const Top = ({ title, sub, back, to, right }: { title: string; sub?: string; back: string; to: () => void; right?: ReactNode }) => <div style={s('position: absolute; left: 16px; right: 16px; top: 18px; display: flex; align-items: center; gap: 12px')}><Hx id="geri" size={52} icon="back" flip label={back} onClick={to} c={PALE.c} e={PALE.e} /><div style={{ flex: 1, minWidth: 0 }}><H1 fs={sub ? 32 : 34}>{title}</H1>{sub && <Fit fs={16} style={{ color: '#3c6670' }}>{sub}</Fit>}</div>{right}</div>;
export function Veli() {
  const v = useSave(), w = week(v), rtl = rtlNow(), vals = [0, 1, 2, 3, 4, 5, 6].map((r) => regionPassed(v, r)), { W, H, pos } = flowerPos(50), act = w.top ? actOf(w.top.id) : null, pay = !v.full;
  const nextAct = act ?? ['say', 'para', 'koli', 'tabak', 'kesir', 'saat', 'oruntu'][Math.max(0, vals.findIndex((x) => x < 7))];
  return (
    <div data-ekran="veli" className="veli"><Paper />
      <div className="kaydir" style={s('position: absolute; left: 0; right: 0; top: 86px; bottom: 108px')}>
        <div style={s('display: flex; justify-content: center; padding-top: 6px')}><div style={{ position: 'relative', width: W, height: H, flex: 'none' }}><Raw html={flowerSvg(50, vals.map((x) => x / 7), rtl)} />{pos.map(([x0, y], i) => { const x = rtl ? W - x0 : x0; return <span key={i} role="img" aria-label={t('parent.region', { topic: t(`region.${i + 1}.topic`), n: vals[i] })} style={{ position: 'absolute', left: x - 44, top: y - 11, width: 88 }}><Fit fs={15} lh={1.33} style={{ textAlign: 'center', fontWeight: 800 }}>{t(`region.${i + 1}.short`)}</Fit></span>; })}</div></div>
        <div style={s('padding: 8px 18px 14px; display: flex; flex-direction: column; gap: 12px')}>
          <P fs={18} lines={3} style={{ textAlign: 'center' }}>{w.days ? t('parent.summary', { d: w.days, m: w.min }) : t('parent.empty')}</P>
          {w.days > 0 && <div style={s('background: #ffffff; border-radius: 26px; padding: 14px 18px 16px; display: flex; gap: 16px; align-items: center')}><Raw html={act ? S('-62 -62 124 130', 74, 78, TOPIC(REGION_OF_ACT[act])) : S('-112 -100 224 212', 74, 70, head('h'))} /><div style={{ flex: 1, minWidth: 0 }}><H1 as="h2" fs={25} lines={2}>{t(w.top ? 'parent.stuck' : 'parent.noStuck')}</H1><P fs={17} lines={6} style={{ marginTop: 2 }}>{w.top ? t('parent.stuckText', { text: t(`diag.${w.top.id}.parent`), n: w.top.n }) : t('parent.noStuckText')}</P></div></div>}
          <div style={s('background: #ffe6a6; border-radius: 26px; padding: 14px 18px 16px')}><H1 as="h2" fs={25}>{t('parent.home')}</H1><P fs={17} lines={7} style={{ marginTop: 2 }}>{t(`act.${nextAct}`)}</P></div>
          {pay && <div style={s('background: #e6f5f2; border-radius: 26px; padding: 16px 18px; display: flex; align-items: center; gap: 16px')}><Raw html={dots(112, false, rtl)} /><div style={{ flex: 1, minWidth: 0 }}><H1 as="h2" fs={25} lines={2}>{t('parent.more')}</H1><P fs={17} lines={7} style={{ marginTop: 2 }}>{t('parent.moreText')}</P></div></div>}
        </div>
      </div>
      <Top title={t(`parent.week.${v.who}`)} sub={t('parent.report')} back={t('ui.backToMap')} to={() => go({ n: 'harita' })} right={<Hx id="ayarlar" size={52} icon="gear" label={t('ui.settings')} c={PALE.c} e={PALE.e} onClick={() => go({ n: 'ayarlar' })} />} />
      {pay ? <Btn id="tam-surum" w={340} h={74} fs={24} label={t('parent.seeFull')} onClick={() => { road = null; go({ n: 'satinal' }); }} style={{ position: 'absolute', left: 25, bottom: 26 }} /> : <Btn id="haritaya" w={340} h={74} fs={24} label={t('ui.backToMap')} onClick={() => go({ n: 'harita' })} style={{ position: 'absolute', left: 25, bottom: 26 }} />}
    </div>
  );
}
// ---------- ayarlar ----------
const card = s('background: #ffffff; border-radius: 24px; box-sizing: border-box');
const Row = ({ id, icon, label, value, onClick, danger }: { id: string; icon?: string; label: string; value?: string; onClick: () => void; danger?: boolean }) => <button type="button" className="dugme nesne" data-id={id} onClick={() => { play('tik'); buzz.light(); onClick(); }} style={{ ...s('display: flex; align-items: center; gap: 14px; width: 100%; min-height: 60px; padding: 6px 0; font-size: 19px; text-align: start'), color: danger ? '#b3352b' : INK }}>{icon && <Raw html={ic(icon, 30, '#0a6570')} />}<Fit fs={19} lines={2} lh={1.15} style={{ flex: 1, fontWeight: 700 }}>{label}</Fit>{value && <Fit fs={18} lines={2} lh={1.1} style={{ fontWeight: 800, color: '#0a6570', maxWidth: 150, textAlign: 'end' }}>{value}</Fit>}<Raw className="ayna" html={ic('back', 18, '#7d9ba0', 6)} style={{ transform: rtlNow() ? 'none' : 'scaleX(-1)' }} /></button>;
const Toggle = ({ id, label, on, set }: { id: string; label: string; on: boolean; set: (v: boolean) => void }) => <button type="button" role="switch" className="dugme nesne" data-id={id} aria-checked={on} onClick={() => { set(!on); play('tik'); buzz.light(); }} style={s('display: flex; align-items: center; justify-content: space-between; gap: 12px; width: 100%; min-height: 60px; padding: 0; font-size: 19px; text-align: start')}><Fit fs={19} lines={2} lh={1.15} style={{ flex: 1, fontWeight: 700 }}>{label}</Fit><span style={{ display: 'flex', flex: 'none', width: 62, height: 36, borderRadius: 18, padding: 4, boxSizing: 'border-box', justifyContent: on ? 'flex-end' : 'flex-start', background: on ? '#1d7a4a' : '#7d9ba0' }}><span style={{ width: 28, height: 28, borderRadius: 14, background: '#ffffff' }} /></span></button>;
export function Ayarlar() {
  const v = useSave(), [ask, setAsk] = useState(false), [busy, setBusy] = useState(false), digits = async (a: boolean) => { await loadLang(v.lang, a); setSave({ arabDigits: a }); };
  const doRestore = async () => { if (busy) return; const here = stay(); setBusy(true); const r = await restore(); setBusy(false); if (r === 'iptal' || !here()) return; road = null; go(r ? { n: 'oldu' } : { n: 'geriyukle', fail: r === null }); };
  const seg = (on: boolean) => ({ height: 52, borderRadius: 16, background: on ? GOLD : '#e6f5f2', fontFamily: LZ, fontWeight: 400, fontSize: 28 });
  return (
    <div data-ekran="ayarlar" className="veli"><Paper />
      <div className="kaydir" style={{ ...s('position: absolute; left: 0; right: 0; top: 88px'), bottom: 'calc(var(--eb) * -1px)' }}>
        <div style={s('padding: 6px 18px 40px; display: flex; flex-direction: column; gap: 12px')}>
          <div style={{ ...card, padding: '2px 18px' }}><Row id="dil" icon="glb" label={t('set.lang')} value={LANGUAGES.find((l) => l.k === v.lang)!.n} onClick={() => go({ n: 'dil', from: 'ayarlar' })} /></div>
          <div style={{ ...card, padding: '12px 18px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}><span data-metin="" style={{ fontSize: 19 }}>{t('set.digits')}</span><div dir="ltr" style={s('display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px')}><button type="button" className="dugme" data-id="rakam-lat" aria-pressed={!v.arabDigits} onClick={() => void digits(false)} style={seg(!v.arabDigits)}>1 2 3</button><button type="button" className="dugme" data-id="rakam-ar" aria-pressed={v.arabDigits} onClick={() => void digits(true)} style={seg(v.arabDigits)}>{'١٢٣'}</button></div></div>
          <div style={{ ...card, padding: '2px 18px' }}>{VOICE_ENABLED && <Toggle id="anlatim" label={t('set.voice')} on set={() => undefined} />}<Toggle id="ses" label={t('set.sfx')} on={v.sfx} set={(x) => setSave({ sfx: x })} /><Toggle id="titresim" label={t('set.haptics')} on={v.haptics} set={(x) => setSave({ haptics: x })} /><Toggle id="hareket" label={t('set.reduce')} on={v.reduce} set={(x) => setSave({ reduce: x })} /></div>
          <div style={{ ...card, padding: '12px 18px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}><Fit fs={19} lines={2}>{t('set.limit')}</Fit><div style={s('display: grid; grid-template-columns: minmax(0, 1.4fr) repeat(4, minmax(0, 1fr)); gap: 6px')}>{LIMITS.map((m) => <button key={m} type="button" className="dugme" data-id={`sure-${m}`} aria-pressed={v.limit === m} onClick={() => { play('tik'); setSave({ limit: m }); }} style={{ height: 48, borderRadius: 15, background: v.limit === m ? GOLD : '#e6f5f2', fontWeight: 800, padding: '0 3px' }}><Fit fs={16} lines={1}>{m ? t('set.limitMin', { n: m }) : t('set.limitOff')}</Fit></button>)}</div></div>
          <div style={{ ...card, padding: '2px 18px' }}>{!v.full && <Row id="tam-surum" label={t('set.fullClosed')} value={t('parent.seeFull')} onClick={() => { road = null; go({ n: 'satinal' }); }} />}<Row id="geri-yukle" label={v.full ? t('set.fullOpen') : t('buy.restore')} value={busy ? t('buy.working') : t('set.restore')} onClick={() => void doRestore()} /></div>
          <div style={{ ...card, padding: '2px 18px' }}><Row id="destek" label={t('set.support')} onClick={() => openLink(siteLink('support'))} /><Row id="gizlilik" label={t('set.privacy')} onClick={() => openLink(siteLink('privacy'))} /><Row id="sartlar" label={t('set.terms')} onClick={() => openLink(siteLink('terms'))} /></div>
          <div style={{ ...card, padding: '2px 18px' }}><Row id="sifirla" label={t('set.reset')} danger onClick={() => setAsk(true)} /></div>
          <p data-metin="" style={s('margin: 0; text-align: center; font-size: 15px; color: #3c6670')}>{t('set.version', { v: VERSION, b: BUILD })}</p>
        </div>
      </div>
      <Top title={t('ui.settings')} back={t('set.back')} to={() => go({ n: 'veli' })} />
      {ask && <><Shade /><Sheet><H1 fs={32} lines={2} style={{ width: 342 }}>{t('set.resetTitle')}</H1><P fs={19} lines={4} style={{ width: 342 }}>{t('set.resetText')}</P><Btn id="sifirla-hayir" w={320} h={72} fs={25} label={t('set.resetNo')} onClick={() => setAsk(false)} /><Lnk id="sifirla-evet" color="#b3352b" onClick={() => { resetProgress(); setAsk(false); }}>{t('set.resetYes')}</Lnk></Sheet></>}
    </div>
  );
}
// ---------- satın alma ----------
export function Satinal() {
  const v = useSave(), rtl = rtlNow(), [price, setPrice] = useState<string | null | undefined>(undefined), [busy, setBusy] = useState<'' | 'al' | 'yukle'>(''), art = useMemo(() => `${seaBg('#1cb0ab', '#0a5d6b')}<g fill="none" stroke="#bff3e6" stroke-opacity=".3" stroke-width="5"><ellipse cx="195" cy="150" rx="172" ry="150"/></g>${cluster(195, 138, 0.72)}`, []);
  const load = () => { setPrice(undefined); void getPrice().then(setPrice); };
  useEffect(() => { void getPrice().then(setPrice); }, []);
  useEffect(() => { if (v.full && !busy) go({ n: 'oldu' }, { quiet: true }); }, [v.full, busy]);
  const pay = async () => { if (busy) return; const here = stay(); setBusy('al'); const r = await buy(); if (!here()) return; if (r === 'tamam') go({ n: 'oldu' }); else { setBusy(''); if (r === 'bekliyor') go({ n: 'bekliyor' }); else if (r === 'olmadi') go({ n: 'olmadi' }); } };
  const again = async () => { if (busy) return; const here = stay(); setBusy('yukle'); const r = await restore(); if (!here()) return; if (r === 'iptal') setBusy(''); else if (r) go({ n: 'oldu' }); else { setBusy(''); go({ n: 'geriyukle', fail: r === null }); } };
  const lg = (f: string, e: string, x: string) => <div style={s('display: flex; align-items: center; gap: 8px; text-align: start')}><Raw html={S('-14 -14 28 28', 26, 26, `<path d="${hexP(0, 0, 9)}" fill="${f}" stroke="${e}" stroke-width="4" stroke-linejoin="round"/>`)} /><Fit fs={18} lines={3} lh={1.2} style={{ fontWeight: 800, flex: 1 }}>{x}</Fit></div>;
  return (
    <div data-ekran="satinal" data-fiyat={price ?? ''} className="veli"><Bg html={art} />
      <div style={s('position: absolute; right: 14px; top: 16px')}><Hx id="kapat" size={50} icon="x" label={t('ui.close')} onClick={() => go(leaveBuy())} /></div>
      <Sheet style={{ top: 262, justifyContent: 'space-between', gap: 6 }}>
        <H1 fs={33} lines={2} h={44} style={{ width: 342 }}>{t('buy.title')}</H1>
        <div style={s('display: flex; align-items: center; gap: 18px; width: 342px; background: #e6f5f2; border-radius: 28px; padding: 14px 16px; box-sizing: border-box')}><Raw html={dots(142, false, rtl)} /><div style={s('display: flex; flex-direction: column; gap: 16px; flex: 1; min-width: 0')}>{lg(DC[1], DC[1], t('buy.open'))}{lg(lt(DC[1], 0.82), lt(DC[1], 0.35), t('buy.more'))}</div></div>
        <div style={s('display: flex; flex-direction: column; gap: 9px; width: 342px')}>{['buy.b1', 'buy.b2', 'buy.b3'].map((k) => <div key={k} style={s('display: flex; align-items: center; gap: 11px')}><Raw html={S('-16 -16 32 32', 28, 28, hex(0, 0, 14, 14, '#1d7a4a', 6) + '<path d="M-6 0l4 5 8-9" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>')} /><Fit fs={18} lines={2} lh={1.2} style={{ textAlign: 'start', flex: 1 }}>{t(k)}</Fit></div>)}</div>
        {price === null ? (
          <div data-id="magaza-yok" style={s('width: 342px; display: flex; flex-direction: column; align-items: center; gap: 6px')}><Fit fs={18} lines={2} style={{ fontWeight: 800 }}>{t('buy.noStore')}</Fit><P fs={16} lines={2} lh={1.2}>{t('buy.noStoreText')}</P><Btn id="fiyat-yeniden" w={320} h={66} fs={23} label={t('ui.retry')} onClick={load} /></div>
        ) : (
          <><Btn id="satin-al" w={342} h={78} fs={24} disabled={!price || !!busy} label={busy === 'al' ? t('buy.working') : price ? t('buy.pay', { price }) : t('buy.loading')} onClick={() => void pay()} /><P fs={16} lines={2} lh={1.2} style={{ color: '#3c6670', marginTop: -2 }}>{t('buy.once')}</P></>
        )}
        <Lnk id="geri-yukle" onClick={() => void again()} style={{ marginTop: -6, textDecoration: 'underline' }}>{busy === 'yukle' ? t('buy.working') : t('buy.restore')}</Lnk>
      </Sheet>
    </div>
  );
}
const State = ({ name, art, title, text, btn, onBtn, link, onLink }: { name: string; art: string; title: string; text: string; btn: string; onBtn: () => void; link: string; onLink: () => void }) => (
  <div data-ekran={name} className="veli"><Paper />
    <div style={s('position: absolute; left: 0; right: 0; top: 118px; display: flex; justify-content: center')}><Raw className="canli-yuz" html={art} /></div>
    <div style={s('position: absolute; left: 26px; right: 26px; top: 428px; text-align: center')}><H1 fs={38} lines={2}>{title}</H1><P fs={20} lines={6} h={166} style={{ marginTop: 10 }}>{text}</P></div>
    <Btn id="ana" w={320} h={78} fs={26} label={btn} onClick={onBtn} style={{ position: 'absolute', left: 35, bottom: 86 }} />
    <div style={s('position: absolute; left: 20px; right: 20px; bottom: 26px; display: flex; justify-content: center')}><Lnk id="ikinci" onClick={onLink}>{link}</Lnk></div>
  </div>
);
const waitArt = () => S('-130 -130 260 270', 280, 290, `<g class="don">${Array.from({ length: 6 }, (_, i) => `<path d="${hexP(0, -104, 16)}" transform="rotate(${i * 60})" fill="${DC[i]}" opacity="${0.35 + i * 0.13}"/>`).join('')}</g><g transform="translate(0 4) scale(.660)">${head('s')}</g>`);
export function Bekliyor() {
  const v = useSave(), art = useMemo(waitArt, []);
  useEffect(() => { if (v.full) go({ n: 'oldu' }); }, [v.full]);
  return <State name="bekliyor" art={art} title={t('buy.pendTitle')} text={t('buy.pendText')} btn={t('buy.pendPlay')} onBtn={() => go({ n: 'harita' })} link={t('buy.pendAgain')} onLink={() => go({ n: 'satinal' })} />;
}
export function Olmadi() {
  const art = useMemo(() => S('-140 -130 280 270', 290, 280, `<g transform="scale(.940)">${cluster(0, -10, 0.62, (i) => (i === 0 ? 'done' : 'lock'))}</g>`), []);
  return <State name="olmadi" art={art} title={t('buy.failTitle')} text={t('buy.failText')} btn={t('ui.retry')} onBtn={() => go({ n: 'satinal' })} link={t('buy.notNow')} onLink={() => go(leaveBuy())} />;
}
export function GeriYukle({ fail }: { fail?: boolean }) {
  const v = useSave(), [ilk] = useState(v.full), [busy, setBusy] = useState(false), art = useMemo(() => S('-130 -120 260 250', 270, 260, `<g transform="translate(-14 6) scale(.820)">${head('l')}</g><g transform="translate(74 60)"><circle r="40" fill="#bdeaf2" fill-opacity=".7" stroke="${INK}" stroke-width="11"/><path d="M29 29l30 30" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M-18-12q6-12 18-13" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none"/></g>`), []);
  // Bu ekran açıkken başka cihazdaki satın alma ya da aile onayı gelirse kendiliğinden açılır.
  useEffect(() => { if (v.full && !ilk && !busy) go({ n: 'oldu' }, { quiet: true }); }, [v.full, ilk, busy]);
  const search = async () => { if (busy) return; const here = stay(); setBusy(true); const r = await restore(); setBusy(false); if (r === 'iptal' || !here()) return; if (r) go({ n: 'oldu' }); else go({ n: 'geriyukle', fail: r === null }, { quiet: true }); };
  return <State name="geriyukle" art={art} title={t(fail ? 'buy.noStore' : 'buy.noneTitle')} text={t(fail ? 'buy.noStoreText' : 'buy.noneText')} btn={busy ? t('buy.working') : t('buy.search')} onBtn={() => void search()} link={v.full ? t('ui.backToMap') : t('buy.seeFull')} onLink={() => go(v.full ? { n: 'harita' } : { n: 'satinal' })} />;
}
export function Oldu() {
  const v = useSave(), { pad } = useStage(), rtl = rtlNow(), art = useMemo(() => dayRays(300) + cluster(195, 300, 0.9) + confetti(26, 500), []);
  useState(() => { play('akor', 200); buzz.strong(); return 0; });
  return (
    <div data-ekran="oldu" className="veli"><Bg html={art} />
      <div style={s('position: absolute; left: 20px; right: 20px; top: 40px; text-align: center; color: #ffffff')}><H1 fs={44} lines={2}>{t('buy.okTitle')}</H1></div>
      <div style={s('position: absolute; left: 24px; right: 24px; top: 520px; background: #ffffff; border-radius: 30px; padding: 16px 20px; box-sizing: border-box; display: flex; align-items: center; gap: 16px')}><Raw html={dots(104, true, rtl)} /><div style={{ flex: 1, minWidth: 0 }}><H1 as="h2" fs={28} lines={2}>{t('buy.okCount')}</H1><P fs={18} lines={5} h={112} style={{ marginTop: 2 }}>{t(`buy.okText.${v.who}`)}</P></div></div>
      <Btn id="cocuga-ver" w={320} h={82} fs={26} label={t(pad ? `buy.okGoPad.${v.who}` : `buy.okGo.${v.who}`)} onClick={() => go(afterBuy())} style={{ position: 'absolute', left: 35, bottom: 34 }} />
    </div>
  );
}
// ---------- günlük süre bitti ----------
const sleepArt = () => S('-130 -130 260 270', 280, 290, `<circle r="112" fill="#0e6f78"/><g fill="#ffe58a">${[[-70, -58], [64, -72], [84, -18], [-88, 6], [20, -92]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${3 + (i % 3)}"/>`).join('')}</g><g transform="translate(0 22) scale(.700)">${head('s').replace(/<g class="kirp"[\s\S]*?<\/g><\/g>/, `<path d="M-64 4q21 18 42 0M22 4q21 18 42 0" stroke="${INK}" stroke-width="8" stroke-linecap="round" fill="none"/>`)}</g>`);
export function Uyku() {
  const art = useMemo(sleepArt, []);
  useSay('metin.sleep.text');
  return <State name="uyku" art={art} title={t('sleep.title')} text={t('sleep.text')} btn={t('sleep.home')} onBtn={() => go({ n: 'harita' })} link={t('sleep.add')} onLink={() => go({ n: 'kapi', to: 'sure' })} />;
}
