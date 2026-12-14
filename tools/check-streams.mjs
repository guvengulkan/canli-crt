// Kanal listesindeki YouTube yayınlarının şu an canlı olup olmadığını kontrol eder.
// Kullanım (Node 18+):  node tools/check-streams.mjs
// API anahtarı gerekmez; YouTube sayfasındaki "isLiveNow" bilgisine bakar.
// Not: YouTube bazen bot korumasıyla cevap verir; o zaman sonuç "bilinmiyor" çıkar.

import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const code = await readFile(new URL('../js/channels.js', import.meta.url), 'utf8');
const ctx = { window: {} };
vm.runInNewContext(code, ctx);
const cats = ctx.window.CATEGORIES;

const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36';

async function check(src) {
  if (src.iframe) {
    try {
      const r = await fetch(src.iframe, { headers: { 'user-agent': UA } });
      return r.ok ? 'açılıyor' : 'HTTP ' + r.status;
    } catch (e) { return 'hata'; }
  }
  const url = src.yt ? 'https://www.youtube.com/watch?v=' + src.yt
                     : 'https://www.youtube.com/channel/' + src.ytChannel + '/live';
  try {
    const r = await fetch(url, { headers: { 'user-agent': UA, 'accept-language': 'en' } });
    const html = await r.text();
    if (/"isLiveNow":true/.test(html)) return 'CANLI';
    if (/"isLiveNow":false/.test(html) || /"isLive":false/.test(html)) return 'canlı değil';
    if (/"playabilityStatus":\{"status":"ERROR"/.test(html)) return 'yok';
    return 'bilinmiyor';
  } catch (e) { return 'hata'; }
}

let bad = 0;
for (const [ci, cat] of cats.entries()) {
  for (const [i, ch] of cat.channels.entries()) {
    const results = [];
    for (const s of ch.sources) results.push(await check(s));
    const ok = results.some((r) => r === 'CANLI' || r === 'açılıyor');
    if (!ok) bad++;
    console.log(`${ok ? '✓' : '✗'} ${(ci + 1) * 100 + i + 1}  ${cat.name} / ${ch.name}: ${results.join(', ')}`);
  }
}
console.log(bad ? `\n${bad} kanal şu an yayında görünmüyor.` : '\nBütün kanallar yayında.');
