/** Sayfada çalışır: görünen her yazıyı ölçer. Kesilen, kutusundan ya da ekrandan taşan, üst üste binen, ortadan bölünen kelimeleri döndürür. */
export const tara = () => {
  const W = innerWidth, H = innerHeight, bul: string[] = [], kutular: { t: string; r: DOMRect; el: Element }[] = [];
  const gor = (e: Element) => { for (let x: Element | null = e; x; x = x.parentElement) { const c = getComputedStyle(x); if (c.visibility === 'hidden' || c.display === 'none' || +c.opacity < 0.05) return false; } return true; };
  const kaydir = (e: Element) => { for (let x: Element | null = e; x; x = x.parentElement) { const o = getComputedStyle(x); if (/(auto|scroll)/.test(o.overflowY) && x.scrollHeight > x.clientHeight + 1) return x; } return null; };
  // Yazının satır kutusu harften çok yüksektir (Lalezar'da iki katı). Kutu yerine harflerin mürekkebi ölçülür.
  const cv = document.createElement('canvas').getContext('2d')!;
  const murekkep = (n: Node, el: Element, g: Range) => {
    const c = getComputedStyle(el), fs = parseFloat(c.fontSize); cv.font = `${c.fontWeight} ${fs}px ${c.fontFamily}`; const m = cv.measureText(n.textContent!.trim()), rs = [...g.getClientRects()].filter((q) => q.width > 0.5);
    const y = rs.map((q) => { const k = q.height / (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent), t = q.top + (m.fontBoundingBoxAscent - m.actualBoundingBoxAscent) * k; return [t, t + (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) * k]; });
    const l = Math.min(...rs.map((q) => q.left)), t = Math.min(...y.map((q) => q[0])), r = Math.max(...rs.map((q) => q.right)), b = Math.max(...y.map((q) => q[1])); return new DOMRect(l, t, r - l, b - t);
  };
  // Açık bir levha (alttan açılan pencere) varsa üst üste binme yalnız onun içinde aranır; altta kalan ekran bilerek örtülüdür.
  const levha = [...document.querySelectorAll('main .levha')].pop(), alan = levha && document.querySelector('main .perde') ? levha : null;
  const w = document.createTreeWalker(document.querySelector('main')!, NodeFilter.SHOW_TEXT);
  const ad = (t: string) => JSON.stringify(t.length > 60 ? t.slice(0, 57) + '…' : t);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const t = n.textContent!.trim(), el = n.parentElement!;
    if (!t || t === '\u00a0' || /^(STYLE|SCRIPT)$/.test(el.tagName) || !gor(el)) continue;
    const g = document.createRange(); g.selectNodeContents(n); if (g.getBoundingClientRect().width < 1) continue;
    const r = el.closest('svg') ? g.getBoundingClientRect() : murekkep(n, el, g);
    const s = kaydir(el), svg = !!el.closest('svg');
    if (!s && (r.left < -1 || r.right > W + 1 || r.top < -1 || r.bottom > H + 1)) bul.push(`ekrandan taşıyor ${ad(t)}`);
    if (r.left < -1 || r.right > W + 1) bul.push(`yandan taşıyor ${ad(t)}`);
    for (let x: Element | null = el; x && x.tagName !== 'MAIN'; x = x.parentElement) {
      const c = getComputedStyle(x), q = x.getBoundingClientRect(), k = q.width / ((x as HTMLElement).offsetWidth || q.width);
      if (x !== s && /(hidden|clip)/.test(c.overflowX + c.overflowY) && !svg && (r.left < q.left - 1 || r.right > q.right + 1 || r.top < q.top - 2 || r.bottom > q.bottom + 2)) { bul.push(`kesiliyor ${ad(t)}`); break; }
      // Yazının en yakın kutusu: düğme ya da zeminli kart. Yazı kutunun içinde kalmalı.
      if (x.matches('[data-rozet]')) break; // levhanın kenarına bilerek binen rozet
      const dugme = x.tagName === 'BUTTON' && !!x.querySelector(':scope > svg'), kart = c.backgroundColor !== 'rgba(0, 0, 0, 0)' && c.position !== 'fixed';
      if ((dugme || kart) && !svg) {
        const p = dugme && !kart ? 4 * k : 2 * k;
        if (r.left < q.left + p - 0.5 || r.right > q.right - p + 0.5 || r.top < q.top - 1 || r.bottom > q.bottom + 1) bul.push(`kutusundan taşıyor ${ad(t)} (${Math.round(r.width)}x${Math.round(r.height)} / ${Math.round(q.width)}x${Math.round(q.height)})`);
        break;
      }
    }
    if (!svg) for (const m of t.matchAll(/[\p{L}\p{M}’]{3,}/gu)) {
      const i = n.textContent!.indexOf(t) + m.index!; g.setStart(n, i); g.setEnd(n, i + m[0].length); const tire = n.textContent![i - 1] === '\u00ad' ? 1 : 0; // yumuşak tireden bölünme doğrudur
      const y = new Set([...g.getClientRects()].filter((q) => q.width > 0.5).slice(tire && g.getClientRects().length > 1 ? 1 : 0).map((q) => Math.round(q.top))); if (y.size > 1) bul.push(`kelime bölünüyor ${ad(m[0])} · ${ad(t)}`);
    }
    kutular.push({ t, r, el });
  }
  // Üstteki pencerenin altında kalan yazılar sayılmaz.
  const ustte = kutular.filter(({ r, el }) => { if (alan && !alan.contains(el)) return false; const x = (r.left + r.right) / 2, y = (r.top + r.bottom) / 2; if (x < 0 || y < 0 || x > W || y > H) return false; const yigin = document.elementsFromPoint(x, y), i = yigin.findIndex((e) => e === el || el.contains(e) || e.contains(el)); return i <= 0 || yigin.slice(0, i).every((e) => getComputedStyle(e).pointerEvents === 'none' || !!e.closest('svg')); });
  for (let i = 0; i < ustte.length; i++) for (let j = i + 1; j < ustte.length; j++) {
    const a = ustte[i], b = ustte[j]; if (a.el === b.el || a.el.contains(b.el) || b.el.contains(a.el)) continue;
    const x = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), y = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
    if (x > 2 && y > Math.min(a.r.height, b.r.height) * 0.3) bul.push(`üst üste ${ad(a.t)} ile ${ad(b.t)}`);
  }
  const ustteki = (x: number, y: number) => document.elementFromPoint(x, y)?.closest('button') ?? null;
  const dug = [...document.querySelectorAll('main button')].filter((d) => gor(d) && (!alan || alan.contains(d)));
  for (const { t, r, el } of ustte) for (const d of dug) {
    if (d.contains(el)) continue; const q = d.getBoundingClientRect(), x = Math.min(r.right, q.right) - Math.max(r.left, q.left), y = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top);
    if (x > 3 && y > r.height * 0.3 && !d.contains(document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2)) && !kaydir(el)) bul.push(`yazı düğmenin üstünde ${ad(t)} · ${d.getAttribute('data-id')}`);
  }
  for (const d of dug) { const q = d.getBoundingClientRect(); if (!kaydir(d) && (q.left < -1 || q.right > W + 1 || q.top < -1 || q.bottom > H + 1)) bul.push(`düğme ekranda değil ${d.getAttribute('data-id')}`); if (!kaydir(d) && !(d as HTMLButtonElement).disabled && !d.hasAttribute('data-geri')) {
      // Gerçek dokunma alanı: parmağın bu düğmeye düştüğü en geniş yatay ve dikey şerit. Çocuk ekranında 56, veli ekranında ve bağlantıda 44 punto. (data-geri: kutunun tamamı dokunma alanıdır, en yakın meyve alınır.)
      const az = d.matches('.bag, .veli *') ? 43 : 55, ad2 = 3, serit = (yatay: boolean) => { let en = 0; const [p0, p1, q0, q1] = yatay ? [q.left - 14, q.right + 14, q.top, q.bottom] : [q.top - 14, q.bottom + 14, q.left, q.right]; for (const f of [0.5, 0.3, 0.7, 0.15, 0.85]) { let k = 0; const v = q0 + (q1 - q0) * f; for (let u = p0; u <= p1; u += ad2) { if (ustteki(yatay ? u : v, yatay ? v : u) === d) { k += ad2; en = Math.max(en, k); } else k = 0; } if (en >= az) break; } return en; };
      const x = serit(true), y = serit(false); if (x && y && (x < az - ad2 || y < az - ad2)) bul.push(`dokunma alanı küçük ${d.getAttribute('data-id')} ${x}x${y}`);
    } }
  const m = document.querySelector('main')!; if (m.textContent!.includes('⟦')) bul.push('eksik çeviri'); for (const x of m.querySelectorAll('[aria-label*="⟦"]')) bul.push(`eksik etiket ${x.getAttribute('aria-label')}`);
  return [...new Set(bul)];
};
