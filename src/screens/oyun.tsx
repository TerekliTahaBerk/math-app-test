import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { DC, GOLD, INK, P as PEOPLE, S, bust, head, hexP, ic, mix, person, tosbi } from '../art/art';
import { DEEP, cheerBg, cheerHex, confetti, counter, customer, examBg, lessonBg, lessonBoard, starRow, wall } from '../art/scenes';
import { Tahta, rtlNow } from '../components/tahta';
import { Tezgah } from '../components/tezgah';
import { Gorsel, Ifade } from '../components/pieces';
import { Bg, Btn, Bub, Fit, H1, Hx, Lnk, PALE, P, Pill, Raw, Rich, ScaleBox, Shade, Sheet, WH, coinSvg, starSvg } from '../components/ui';
import { s } from '../components/css';
import { check, diagnose, isEmpty } from '../engine/check';
import { choices, isChoice } from '../engine/choices';
import { level, levelId, levelNo, regionOf } from '../engine/data';
import { generateLevel, topicLevel } from '../engine/generate';
import { wrongAnswers } from '../engine/wrong';
import { makeRng } from '../engine/rng';
import type { Rng } from '../engine/rng';
import type { Answer, Diagnosis, Order } from '../engine/types';
import { look, queue } from '../game/people';
import { lesson, speech } from '../game/words';
import { cap1, seq, t } from '../i18n';
import { buzz } from '../platform/haptics';
import { play } from '../platform/sound';
import { VOICE_ENABLED, diagKey, say, stopVoice, useSay } from '../platform/voice';
import { hold } from '../state/bekle';
import { go } from '../state/nav';
import { addDiag, addSeconds, canPlay, dayKey, examStars, getSave, limitLeft, needsPay, setSave, starsFor, useSave } from '../state/save';

type Phase = 'siparis' | 'hata' | 'ders' | 'dogru' | 'son' | 'azkaldi';
interface Session { id: string; seed: number; orders: Order[]; opts: (string | number)[][]; i: number; errors: number; tries: number; streak: number; wrong: Record<number, number>; hint: boolean; phase: Phase; last: { a: Answer; d: Diagnosis } | null; stars: number; won: number; first: boolean }
/** Yarıda kalan seviye kayıtta durur: süre dolunca da uygulama kapanınca da kaldığı siparişten sürer. */
const keepHalf = ({ id, seed, first, i, errors, tries, hint, streak, won, wrong }: Session) => setSave({ half: { id, seed, first, i, errors, tries, hint, streak, won, wrong } });
/** Seviye bitti, sınav kaybedildi ya da çocuk kendi çıktı. Başka bir seviyenin yarım kaydına dokunulmaz. */
const dropHalf = (id: string) => { if (getSave().half?.id === id) setSave({ half: null }); };
export const pausedLevel = () => getSave().half?.id ?? null;
/** Seviyeye giren her düğme buradan geçer: günlük süre dolduysa oyun yerine uyku ekranı açılır. */
export const playLevel = (id: string) => go(limitLeft(getSave()) <= 0 ? { n: 'uyku' } : { n: 'oyun', id });
declare global { interface Window { __tohum?: number; __oyun?: { git: (k: number) => void; yanlislar: () => number; hata: (k: number) => string; ders: (k: number) => number } } }
const seed = () => window.__tohum ?? (Date.now() ^ Math.floor(Math.random() * 1e9));
const start = (id: string): Session => {
  const v = getSave(), h = v.half?.id === id ? v.half : null, sd = h ? h.seed : seed(), r: Rng = makeRng(sd), first = h ? h.first : !v.plays[id], orders = first ? level(id).ilk_oyun : generateLevel(id, r);
  const x: Session = { id, seed: sd, orders, opts: orders.map((o) => (isChoice(o) ? choices(o, topicLevel(id, o), r) : [])), i: 0, errors: 0, tries: 0, streak: 0, wrong: {}, hint: false, phase: 'siparis', last: null, stars: 0, won: 0, first };
  return h && h.i < orders.length ? { ...x, i: h.i, errors: h.errors, tries: h.tries, hint: h.hint, streak: h.streak, won: h.won, wrong: h.wrong } : x;
};

function Face({ k, w, edge, bg }: { k: Parameters<typeof bust>[0]; w: number; edge: string; bg: string }) {
  return <span style={{ display: 'block', flex: 'none', width: w, height: w, borderRadius: w / 2, overflow: 'hidden', boxSizing: 'border-box', border: `${w > 50 ? 4 : 3}px solid ${edge}`, background: bg }}><Raw html={bust(k, w - (w > 50 ? 8 : 6), 's')} /></span>;
}
const DiagText = ({ d }: { d: Diagnosis }) => {
  const p = { ...d.p };
  return <Rich text={t(`diag.${d.id}.child`, p)} />;
};
/** Balonda ifadesi kesir olan siparişler: kesir solda, söz yanında. */
const FRAC = new Set<Order['tip']>(['dilim_ver', 'kalan_kesir', 'denk_ver']);
const oops = (d: Diagnosis, o: Order) => {
  if (o.tip.startsWith('saat_') && o.tip !== 'saat_sonra_sor') return t('oops.clock');
  if (['bir_fazla', 'iki_kez_saydi', 'on_fazla', 'toplami_soyledi', 'fazla_zipladi'].includes(d.id)) return t('oops.more');
  if (['bir_eksik', 'bastan_saydi', 'onlugu_unuttu', 'on_lirayi_unuttu', 'son_sirayi_unuttu', 'disarida_kaldi', 'birini_atladi'].includes(d.id)) return t('oops.less');
  return t(isChoice(o) ? 'oops.hmm' : 'oops.other');
};

export function Oyun({ id }: { id: string }) {
  const save = useSave(), [ses, setSes] = useState<Session>(() => start(id)), [ans, setAns] = useState<Answer | null>(null), [menu, setMenu] = useState(false), [step, setStep] = useState(0);
  const lv = level(id), exam = !!lv.sinav, r = regionOf(id), who = useMemo(() => queue(id), [id]), o = ses.orders[ses.i], cu = who[ses.i % who.length], [mood, pose] = look(id, cu), rtl = rtlNow(), n = levelNo(id);
  const ref = useRef(ses);
  useEffect(() => { ref.current = ses; }, [ses]);
  // Açıklama, ders ve yeni sipariş çift dokunuşla geçilmesin.
  useLayoutEffect(hold, [ses.phase, ses.i]);
  // Ön planda geçen süre: veli panelindeki dakika ve günlük sınır bundan sayılır.
  useEffect(() => { const h = setInterval(() => { if (document.visibilityState === 'visible') addSeconds(1); }, 1000); return () => { clearInterval(h); stopVoice(); }; }, []);
  // Tekrar oyununda sayılar değişir; sipariş ve ders sesi yalnız ilk oyunun sabit siparişlerinde çalar.
  const sesli = ses.first ? `${id}.${ses.i + 1}` : null;
  useEffect(() => { if (sesli && ses.phase === 'siparis') say(`siparis.${sesli}`); else if (ses.phase === 'hata' && ses.last) say(diagKey(ses.last.d)); }, [sesli, ses.phase, ses.last]);
  const patch = (p: Partial<Session>) => setSes((x) => ({ ...x, ...p }));

  const finish = (x: Session) => {
    const stars = exam ? examStars(x.errors) : starsFor(x.errors), d = dayKey();
    setSave((v) => ({ stars: { ...v.stars, [id]: Math.max(v.stars[id] ?? 0, stars) }, plays: { ...v.plays, [id]: (v.plays[id] ?? 0) + 1 }, days: { ...v.days, [d]: { s: v.days[d]?.s ?? 0, n: (v.days[d]?.n ?? 0) + 1 } } }));
    dropHalf(id); play('yildiz', 200);
    setSes({ ...x, stars, phase: 'son' });
  };
  const next = () => {
    const x = ref.current;
    if (x.i + 1 >= x.orders.length) { finish(x); return; }
    const y: Session = { ...x, i: x.i + 1, tries: 0, hint: false, last: null, phase: 'siparis' };
    setAns(null);
    if (limitLeft(getSave()) <= 0) { go({ n: 'uyku' }); return; }
    setSes(y);
  };
  const submit = (a: Answer | null) => {
    if (!a || isEmpty(a) || ref.current.phase !== 'siparis') return;
    const x = ref.current;
    if (check(o, a)) {
      play('zil'); buzz.success(); for (let k = 0; k < 5; k++) play('altin', 300 + k * 90);
      setSave((v) => ({ coins: v.coins + 5 }));
      const y: Session = { ...x, streak: x.tries === 0 ? x.streak + 1 : 0, won: x.won + 5, phase: 'dogru', last: { a, d: { id: 'genel_sayma', p: {} } } };
      ref.current = y; setSes(y);
      // Kutlama sürerken kapansa da çocuk bitirdiği siparişi yeniden çözmez.
      if (y.i + 1 < y.orders.length) keepHalf({ ...y, i: y.i + 1, tries: 0, hint: false });
      setTimeout(next, 900);
      return;
    }
    const top = topicLevel(id, o), d = diagnose(o, a, top), errors = x.errors + 1, tries = x.tries + 1;
    addDiag(d.id); play('himm');
    const y: Session = { ...x, errors, tries, streak: 0, wrong: { ...x.wrong, [top]: (x.wrong[top] ?? 0) + 1 }, last: { a, d }, phase: exam && errors >= 3 ? 'azkaldi' : tries % 2 === 0 ? 'ders' : 'hata' };
    ref.current = y; setStep(0); setSes(y);
    if (y.phase === 'azkaldi') dropHalf(id); else keepHalf(y);
  };
  // Dil testlerinin kapısı: her siparişin her tanısını ve ders adımını tek tek açar; uygulama paketinde yoktur.
  if (import.meta.env.MODE !== 'production') {
    const top = topicLevel(id, o), wrong = () => wrongAnswers(o, top, ses.opts[ses.i]);
    window.__oyun = {
      git: (k) => { setAns(null); setStep(0); patch({ i: k, tries: 0, hint: false, last: null, phase: 'siparis' }); },
      yanlislar: () => wrong().length,
      hata: (k) => { const a = wrong()[k], d = diagnose(o, a, top); patch({ last: { a, d }, phase: 'hata' }); return d.id; },
      ders: (k) => { setStep(k); patch({ phase: 'ders' }); return lesson(o).steps.length; },
    };
  }
  const openLesson = () => { setStep(0); patch({ phase: 'ders' }); };
  const back = (hint: boolean) => { setAns(null); patch({ phase: 'siparis', hint: ses.hint || hint }); };
  const quit = () => { dropHalf(id); go({ n: 'yol', r }); };

  const bar = exam ? (
    <div style={s('position: absolute; left: 16px; right: 16px; top: 18px; display: flex; align-items: center; justify-content: space-between; gap: 10px')}>
      <Hx id="durdur" size={52} icon="pause" label={t('ui.pause')} onClick={() => setMenu(true)} />
      <span role="img" aria-label={t('exam.livesLeft', { n: 2 - Math.min(2, ses.errors) })} style={s('display: flex; align-items: center; gap: 8px; height: 44px; padding: 0 16px; border-radius: 22px; background: #07414c; color: #ffffff; font-weight: 800; min-width: 0')}><Fit fs={17}>{t('exam.lives')}</Fit>{[0, 1].map((k) => { const c = k < 2 - ses.errors ? '#8fdc6a' : '#2f6570'; return <Raw key={k} html={S('-14 -14 28 28', 24, 24, `<path d="${hexP(0, 0, 10)}" fill="${c}" stroke="${c}" stroke-width="5" stroke-linejoin="round"/>`)} />; })}</span>
    </div>
  ) : (
    <div style={s('position: absolute; left: 16px; right: 16px; top: 18px; display: flex; align-items: center; justify-content: space-between; gap: 10px')}>
      <Hx id="durdur" size={52} icon="pause" label={t('ui.pause')} onClick={() => setMenu(true)} />
      <span role="img" aria-label={t('ui.queue', { m: who.length, n: ses.i + 1 })} style={s('display: flex; gap: 8px; background: #07414c; border-radius: 24px; padding: 6px 12px')}>{who.map((k, i) => <Face key={i} k={k} w={34} edge={i < ses.i ? '#58b254' : i === ses.i ? GOLD : '#3c6f79'} bg={i <= ses.i ? '#ffe7c9' : '#8fb3b5'} />)}</span>
      <Pill icon={coinSvg()} label={t('ui.coins', { n: save.coins })} id="altin">{t('ui.coins', { n: save.coins }).replace(/[^\d٠-٩]/g, '')}</Pill>
    </div>
  );
  const scene = (md: 's' | 'h' | 'o') => wall(r) + customer(cu, md, md === 'o' ? 'idle' : pose, rtl, cu === 'riza' ? 14 : 0) + counter(r);

  let body: ReactNode;
  if (ses.phase === 'dogru') body = <Dogru o={o} a={ses.last!.a} r={r} hero={save.who} cu={cu} streak={ses.streak} />;
  else if (ses.phase === 'son') body = <Son ses={ses} r={r} n={n} cu={cu} />;
  else if (ses.phase === 'azkaldi') body = <AzKaldi ses={ses} r={r} cu={cu} />;
  else if (ses.phase === 'ders') body = <Ders o={o} r={r} sesli={sesli} step={step} setStep={setStep} onDone={() => back(ses.tries >= 2)} />;
  else if (ses.phase === 'hata') {
    const l = ses.last!, choice = isChoice(o);
    body = (
      <>
        <Bg html={scene('o')} />{bar}
        <div style={s('position: absolute; left: 178px; right: 12px; top: 142px')}><Bub tail="side" fs={20}><Fit fs={20} lines={4} lh={1.25}>{oops(l.d, o)}</Fit></Bub></div>
        <div style={s('position: absolute; left: 12px; right: 12px; top: 336px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; color: #ffffff; text-align: center')}>
          {[false, true].map((want) => <div key={String(want)} style={s('min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 6px')}><Fit fs={19} lines={2} lh={1.1} h={42} style={{ fontWeight: 800, width: '100%', minHeight: 24 }}>{want ? t(choice ? 'wants.question' : `wants.${cu}`) : t(choice ? 'wants.answer' : 'wants.yours')}</Fit><div className={want ? 'ipucu' : 'salla'}><ScaleBox w={174} h={196}><Gorsel o={o} a={want ? undefined : l.a} mode={want ? (choice ? 'soru' : 'dogru') : undefined} /></ScaleBox></div></div>)}
        </div>
        <div style={s('position: absolute; left: 14px; right: 14px; bottom: 16px; background: #ffffff; border-radius: 30px; padding: 14px 16px 10px; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; gap: 8px')}>
          <div style={s('display: flex; align-items: center; gap: 12px; width: 100%')}><span style={s('display: block; flex: none; width: 66px; height: 66px; border-radius: 22px; background: #d6f2e4; overflow: hidden')}><Raw className="canli-yuz" html={S('-112 -100 224 212', 66, 64, head('l'))} /></span><Fit as="p" fs={19} lines={4} lh={1.28} style={{ flex: 1 }}><DiagText d={l.d} /></Fit></div>
          <Btn id="tekrar" w={326} h={68} fs={25} label={t('ui.retry')} onClick={() => back(false)} />
          <Lnk id="tahta" onClick={openLesson}>{t('ui.showBoard')}</Lnk>
        </div>
      </>
    );
  } else {
    const table = <Tezgah key={`${ses.i}-${ses.tries}-${ses.hint}`} o={o} lv={topicLevel(id, o)} r={r} exam={exam} set={setAns} hint={ses.hint} ready={!!ans && !isEmpty(ans)} onAsk={openLesson} onGo={() => submit(ans)} opts={ses.opts[ses.i]} pick={(v) => submit({ k: 'secim', v })} />;
    const expr = exam || o.tip === 'buyuk_kesir' || o.tip === 'oruntu' || o.tip === 'sayi_dizisi' || o.tip === 'kose_say' ? null : <Ifade o={o} />;
    body = exam ? (
      <>
        <Bg html={examBg(r)} />{bar}
        <div style={s('position: absolute; left: 16px; right: 16px; top: 84px; text-align: center; color: #ffffff')}><H1 fs={44}>{t('exam.title')}</H1></div>
        <div role="img" aria-label={t('ui.queue', { m: 5, n: ses.i + 1 })} style={s('position: absolute; left: 12px; right: 12px; top: 140px; height: 86px; display: flex; align-items: flex-end; justify-content: center; gap: 8px')}>
          {who.map((k, i) => <span key={i} style={{ position: 'relative', display: 'block' }}><Face k={k} w={i === ses.i ? 86 : 58} edge={i < ses.i ? '#58b254' : i === ses.i ? GOLD : mix(DC[r], INK, 0.4)} bg={i <= ses.i ? '#ffe7c9' : '#a9bcc0'} />{i < ses.i && <span style={s('position: absolute; right: -4px; bottom: -4px; display: flex; align-items: center; justify-content: center; width: 24px; height: 24px; border-radius: 12px; background: #58b254')}><Raw html={ic('ok', 17, '#ffffff', 7)} /></span>}</span>)}
        </div>
        {table}
      </>
    ) : (
      <>
        <Bg html={scene(mood === 'l' ? 's' : mood)} />{bar}
        <div style={s('position: absolute; left: 180px; right: 12px; top: 142px')}><Bub tail="" style={{ padding: '13px 12px' }}>{FRAC.has(o.tip) ? <div style={s('display: flex; align-items: center; justify-content: center; gap: 12px')}>{expr}<Fit as="p" fs={18} lines={5} lh={1.25} h={112} style={{ flex: 1, minWidth: 0 }}>{speech(o, cu)}</Fit></div> : <>{expr}<Fit as="p" fs={17} lines={expr ? 4 : 6} lh={1.2} h={expr ? 86 : 126} style={{ textAlign: 'center', marginTop: expr ? 6 : 0 }}>{speech(o, cu)}</Fit></>}</Bub></div>
        {table}
      </>
    );
  }
  return (
    <div data-ekran="oyun" data-seviye={id} data-asama={ses.phase} data-sira={ses.i} data-hata={ses.errors} data-siparis={import.meta.env.MODE === 'production' ? undefined : JSON.stringify(o)} style={{ position: 'absolute', inset: 0 }}>
      {body}
      {menu && <><Shade /><Sheet style={{ gap: 14, paddingTop: 26 }}><H1 fs={34}>{exam ? t('exam.title') : t(`lv.${id}.name`)}</H1><Btn id="surdur" w={320} h={76} fs={27} label={t('ui.continue')} onClick={() => setMenu(false)} /><Btn id="cik" w={320} h={66} fs={22} tone={PALE} label={t('ui.backToMap')} onClick={() => { setMenu(false); quit(); }} /></Sheet></>}
    </div>
  );
}

function Dogru({ o, a, r, hero, cu, streak }: { o: Order; a: Answer; r: number; hero: 'deniz' | 'kaan' | 'ada'; cu: Parameters<typeof customer>[0]; streak: number }) {
  const bg = useMemo(() => cheerBg(r) + confetti(34), [r]);
  return (
    <>
      <Bg html={bg} />
      <Bg className="ac" html={cheerHex(r, '')} />
      <div className="ac-html" style={s('position: absolute; x: 85px; top: 262px; width: 220px; height: 216px')}><ScaleBox w={220} h={216}><Gorsel o={o} a={a} dark={false} /></ScaleBox></div>
      <Bg html={`<g transform="translate(20 560) scale(1.020)">${person(PEOPLE[hero], 'h', 'cheer')}</g><g transform="translate(206 552) scale(1.050)">${person(PEOPLE[cu], 'h', 'cheer')}</g>`} />
      <div style={s('position: absolute; left: 12px; right: 12px; top: 74px; text-align: center; color: #ffffff')}><H1 fs={96} style={{ textShadow: `0 7px 0 ${mix(DC[r], INK, 0.55)}` }}>{t('cheer.great')}</H1></div>
      <div style={s('position: absolute; left: 8px; right: 8px; top: 182px; display: flex; justify-content: center; gap: 10px')}><Pill icon={coinSvg()} label={t('cheer.plus', { n: 5 })}>{t('cheer.plus', { n: 5 })}</Pill>{streak > 1 && <Pill icon={starSvg()} label={t('cheer.streak', { n: streak })}>{t('cheer.streak', { n: streak })}</Pill>}</div>
      <div aria-hidden="true">{[0, 1, 2, 3, 4].map((k) => <span key={k} className="altin" style={{ position: 'absolute', left: 120, top: 190, animationDelay: `${120 + k * 90}ms`, ['--ax' as string]: `${120 + k * 14}px`, ['--ay' as string]: '430px' }}><Raw html={coinSvg(34)} /></span>)}</div>
    </>
  );
}

/** Seviye sonu: Doğru ekranının düzeninde yıldızlar, püf noktası ve yönler. */
function Son({ ses, r, n, cu }: { ses: Session; r: number; n: number; cu: Parameters<typeof customer>[0] }) {
  useSay(ses.errors === 0 ? 'metin.cheer.noMistake' : 'metin.cheer.passed');
  const save = useSave(), exam = n === 7, bg = useMemo(() => cheerBg(r) + confetti(30), [r]), nextId = n < 7 ? levelId(r, n + 1) : null, lit = save.lit.includes(r);
  const forward = () => {
    if (exam) { if (!lit) { setSave((v) => ({ lit: [...v.lit, r] })); go({ n: 'kabuk', r }); } else go({ n: 'yol', r }); return; }
    if (nextId && needsPay(getSave(), nextId)) go({ n: 'yol', r, lock: true }); else if (nextId && canPlay(getSave(), nextId)) go({ n: 'yol', r, card: n + 1 }); else go({ n: 'yol', r });
  };
  return (
    <>
      <Bg html={bg} />
      <Bg html={starRow(195, 216, 104, 2.1, 2.7, ses.stars)} />
      <div style={s('position: absolute; left: 12px; right: 12px; top: 52px; text-align: center; color: #ffffff')}><H1 fs={ses.errors === 0 ? 72 : 60} style={{ textShadow: `0 6px 0 ${mix(DC[r], INK, 0.55)}` }}>{t(ses.errors === 0 ? 'cheer.great' : 'cheer.passed')}</H1></div>
      <div role="img" aria-label={t('ui.stars', { n: ses.stars })} data-yildiz={ses.stars} style={s('position: absolute; left: 60px; right: 60px; top: 140px; height: 120px')} />
      <div style={s('position: absolute; left: 8px; right: 8px; top: 276px; display: flex; justify-content: center; gap: 10px')}><Pill icon={coinSvg()} label={t('ui.coins', { n: ses.won })}>{t('cheer.plus', { n: ses.won })}</Pill>{ses.errors === 0 && <Pill icon={starSvg()} label={t('cheer.noMistake')} style={{ minWidth: 0, flex: '0 1 auto' }}><Fit fs={18}>{t('cheer.noMistake')}</Fit></Pill>}</div>
      <Bg html={`<g transform="translate(30 420) scale(.94)">${person(PEOPLE[save.who], 'h', 'cheer')}</g><g transform="translate(206 412) scale(.97)">${person(PEOPLE[cu], 'h', 'cheer')}</g>`} />
      <div style={s('position: absolute; left: 18px; right: 18px; top: 336px; background: #ffffff; border-radius: 28px; padding: 10px 16px; box-sizing: border-box; display: flex; align-items: center; gap: 12px')}><span style={s('display: block; flex: none; width: 62px; height: 62px; border-radius: 20px; background: #d6f2e4; overflow: hidden')}><Raw html={S('-112 -100 224 212', 62, 60, head('h'))} /></span><div style={{ flex: 1, minWidth: 0 }}><Fit fs={16} style={{ color: '#0a6570', fontWeight: 800 }}>{t('cheer.tip')}</Fit><Fit as="p" fs={19} lines={2} lh={1.2}>{t(`lv.${ses.id}.tip`)}</Fit></div></div>
      <div style={{ ...s('position: absolute; left: 0; right: 0; bottom: 16px; display: flex; flex-direction: column; align-items: center; gap: 4px'), background: 'none' }}><Btn id="ileri" w={330} h={80} fs={28} label={t(exam ? 'ui.continue' : 'ui.nextLevel')} onClick={forward} /><Btn id="bir-daha" w={280} h={58} fs={20} tone={WH} label={t('ui.again')} onClick={() => playLevel(ses.id)} style={{ marginTop: 8 }} /></div>
    </>
  );
}

/** Usta sınavında üçüncü hata: Hata düzeninden türer, çalışılacak seviyeyi önerir. */
function AzKaldi({ ses, r, cu }: { ses: Session; r: number; cu: Parameters<typeof customer>[0] }) {
  useSay('metin.exam.almostText');
  const top = Number(Object.entries(ses.wrong).sort((a, b) => b[1] - a[1] || Number(b[0]) - Number(a[0]))[0]?.[0] ?? 1), id = levelId(r, top), c = DC[r];
  return (
    <>
      <Bg html={wall(r) + customer(cu, 's', 'idle', rtlNow(), cu === 'riza' ? 14 : 0) + counter(r)} />
      <div style={s('position: absolute; left: 178px; right: 12px; top: 142px')}><Bub tail="side"><H1 fs={34} lines={2} as="h1" style={{ textAlign: 'center' }}>{t('exam.almost')}</H1></Bub></div>
      <div style={s('position: absolute; left: 14px; right: 14px; top: 340px; display: flex; flex-direction: column; align-items: center; gap: 16px; color: #ffffff; text-align: center')}>
        <P fs={21} lines={4} style={{ fontWeight: 800, width: '100%' }}>{t('exam.almostText')}</P>
        <div style={{ ...s('width: 100%; display: flex; align-items: center; gap: 14px; border-radius: 28px; padding: 12px 16px; box-sizing: border-box; text-align: start'), background: DEEP(r), border: `5px solid ${GOLD}` }}><Raw html={S('-44 -44 88 92', 76, 80, `<path d="${hexP(0, 6, 34)}" fill="${mix(c, INK, 0.3)}" stroke="${mix(c, INK, 0.3)}" stroke-width="12" stroke-linejoin="round"/><path d="${hexP(0, 0, 34)}" fill="${c}" stroke="${c}" stroke-width="12" stroke-linejoin="round"/>`)} /><span aria-hidden="true" style={{ ...s('position: absolute; left: 21px; width: 76px; text-align: center; font-size: 46px; line-height: 1'), fontFamily: 'Lalezar', fontWeight: 400 }}>{seq([top])}</span><div style={{ flex: 1, minWidth: 0 }}><H1 fs={30} lines={2}>{t(`lv.${id}.name`)}</H1><P fs={17} lines={3} lh={1.2}>{t(`lv.${id}.desc`)}</P></div></div>
      </div>
      <div style={s('position: absolute; left: 14px; right: 14px; bottom: 16px; background: #ffffff; border-radius: 30px; padding: 16px 16px 8px; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; gap: 6px')}><Btn id="calis" w={326} h={72} fs={24} label={t('exam.practice')} onClick={() => playLevel(id)} /><Lnk id="yeniden" onClick={() => playLevel(ses.id)}>{t('exam.retry')}</Lnk></div>
    </>
  );
}

export function Ders({ o, r, sesli, step, setStep, onDone }: { o: Order; r: number; sesli: string | null; step: number; setStep: (n: number) => void; onDone: () => void }) {
  const l = lesson(o), last = step >= l.steps.length - 1, st = l.steps[Math.min(step, l.steps.length - 1)], rtl = rtlNow();
  const bg = useMemo(() => lessonBg() + lessonBoard(), []);
  useSay(sesli && `ders.${sesli}.${step + 1}`);
  useLayoutEffect(hold, [step]);
  return (
    <>
      <Bg html={bg} />
      <div style={s('position: absolute; left: 16px; right: 16px; top: 18px; display: flex; justify-content: space-between; align-items: center')}>
        <Hx id="ders-kapat" size={52} icon="x" label={t('ui.closeLesson')} onClick={onDone} />
        <span role="img" aria-label={t('ui.step', { m: l.steps.length, n: step + 1 })} style={{ display: 'flex', gap: 8 }}>{l.steps.map((_, k) => { const c = k <= step ? GOLD : '#2d7d85'; return <Raw key={k} html={S('-12 -12 24 24', 24, 24, `<path d="${hexP(0, 0, 9)}" fill="${c}" stroke="${c}" stroke-width="4" stroke-linejoin="round"/>`)} />; })}</span>
        {VOICE_ENABLED && sesli ? <Hx size={52} icon="snd" label={t('ui.listen')} onClick={() => say(`ders.${sesli}.${step + 1}`)} /> : <span style={{ width: 52 }} />}
      </div>
      <div style={s('position: absolute; left: 46px; right: 46px; top: 142px; text-align: center; color: #ffffff')}><H1 fs={44}>{l.title}</H1></div>
      <div style={s('position: absolute; left: 40px; right: 40px; top: 202px; height: 254px; color: #ffffff')} key={step}><ScaleBox w={310} h={254}><Tahta o={o} step={step} r={r} /></ScaleBox></div>
      <div style={s('position: absolute; left: 56px; right: 56px; top: 464px; text-align: center; color: #ffffff')}><Fit fs={20} lines={2} lh={1.15} style={{ fontWeight: 800 }}>{cap1(st.cap)}</Fit></div>
      <div className="nefes" style={{ ...s('position: absolute; bottom: 112px'), insetInlineStart: -6, transform: rtl ? 'scaleX(-1)' : undefined }}><Raw className="canli-yuz" html={S('0 0 240 330', 172, 236, tosbi('h', 'point'))} /></div>
      <div style={s('position: absolute; left: 164px; right: 14px; bottom: 176px; min-height: 60px')}><Bub tail="side" fs={19}><Fit as="p" fs={19} lines={6} lh={1.25} h={152}>{st.text}</Fit></Bub></div>
      <div style={s('position: absolute; left: 0; right: 0; bottom: 26px; display: flex; justify-content: center')}><Btn id={last ? 'ders-bitti' : 'ders-ileri'} w={340} h={78} fs={25} label={t(last ? 'ui.tryIt' : 'ui.next')} onClick={() => (last ? onDone() : setStep(step + 1))} /></div>
    </>
  );
}
