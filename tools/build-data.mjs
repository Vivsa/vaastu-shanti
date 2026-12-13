// संच-डेटा तयार करते: sop.html (टप्पे, साहित्य) + assets/sanch.js (तयारी, पठण योजना) + index.html (event-data)
// वापर: node tools/build-data.mjs   →   data/vastushanti.json
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';
const root = new URL('..', import.meta.url);
const read = f => readFileSync(new URL(f, root), 'utf8');
const sop = read('sop.html'), idx = read('index.html'), shared = read('assets/sanch.js');
const ev1 = (src, re, name) => { const m = src.match(re); if (!m) throw new Error('सापडले नाही: ' + name); return vm.runInNewContext('(' + m[1] + ')'); };
const ST = ev1(sop, /const ST=(\[.*?\}\]);\n/s, 'ST');
const SG = ev1(sop, /const SG=(\[.*?\]\]\]);\n/s, 'SG');
const TL = ev1(shared, /const TL=(\[.*?\]\]\]);/s, 'TL');
const ctx = {}; vm.runInNewContext(shared.match(/(const YTV=.*?;\n)/s)[1].replace('const YTV', 'YTV') + shared.match(/(const PATHAN=\[.*?\}\];\n)/s)[1].replace('const PATHAN', 'PATHAN'), ctx);
const PATHAN = ctx.PATHAN.map((p, i) => ({ id: i + 1, ...p }));
const ev = JSON.parse(idx.match(/<script type="application\/json" id="event-data">(.*?)<\/script>/s)[1]);
const DIR = { E: 'पूर्व', SE: 'आग्नेय', S: 'दक्षिण', N: 'उत्तर', NE: 'ईशान्य', C: 'ब्रह्मस्थान (मध्य)', ALL: 'सर्व दिशा' };
const yt = q => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);
const strip = s => s.replace(/<[^>]+>/g, '');
const KIND = { yt: 'youtube', rec: 'recording', live: 'guruji' };
const pOut = p => ({ id: p.id, step: p.s, kind: KIND[p.k], name: p.n, url: p.u || (p.q ? yt(p.q) : null), file: p.f ? `audio/${p.f}.mp3` : null, text: p.m ? `pothi.html#${p.m}` : null });
ST.forEach((s, i) => { if (i && ev.schedule[i] && ev.schedule[i][1] !== s.m) console.warn(`सूचना: टप्पा ${i + 1} — index ${ev.schedule[i][1]} मि., SOP ${s.m} मि.`); });
const out = {
  schemaVersion: 2,
  generated: new Date().toISOString(),
  pages: { home: 'index.html', sop: 'sop.html', pothi: 'pothi.html', family: 'mahajan.html' },
  ...ev,
  tayari: TL.map(([when, items]) => ({ when: strip(when), items: items.map(strip) })),
  pathan: PATHAN.map(pOut),
  steps: ST.map((s, i) => ({
    id: i + 1, title: s.t, who: s.w, minutes: s.m, direction: DIR[s.z], instructions: strip(s.d), samagri: s.i,
    mantra: s.mt || null, tip: s.tip ? strip(s.tip) : null, pathan: PATHAN.filter(p => p.s === i + 1).map(p => p.id)
  })),
  samagri: SG.map(([g, it]) => ({ group: g, items: it.map(([n, q]) => ({ name: n, qty: q || null })) }))
};
writeFileSync(new URL('data/vastushanti.json', root), JSON.stringify(out, null, 2) + '\n');
console.log(`data/vastushanti.json — ${out.steps.length} टप्पे, ${out.pathan.length} पठणे, ${out.samagri.reduce((a, g) => a + g.items.length, 0)} साहित्य`);
