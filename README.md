# Canlı CRT

Dünyanın herkese açık canlı kameralarını eski bir televizyonda gösteren statik site.
Derleme adımı yok: `index.html`, `css/`, `js/` doğrudan GitHub Pages'e konur.

## Kanal ekleme / değiştirme
Bütün liste `js/channels.js` içinde. Her kanalın `sources` listesi sırayla denenir:
- `{ yt: 'VIDEO_ID' }` belirli bir YouTube canlı yayını
- `{ ytChannel: 'UC...' }` o YouTube kanalının şu anki canlı yayını (yayın kimliği değişse de çalışır)
- `{ iframe: 'https://...' }` web kamerası sitesinin kendi oynatıcısı (ör. Georgia Aquarium / Ozolio)

Kural: yalnızca herkese açık, ailece izlenebilecek yayınlar.

## Kapalı yayınları atlama
- YouTube oynatıcısı hata verirse ya da yayın canlı değil de eski kayıtsa, sıradaki kaynak denenir.
- Hiçbiri açılmazsa kanal "Şu an yayında değil" olarak işaretlenir (20 dk) ve sonraki kanala geçilir.
- Kategorideki her kanal kapalıysa ekranda bilgi mesajı çıkar.

## Kontrol aracı
`node tools/check-streams.mjs` listedeki yayınların şu an canlı olup olmadığını yazar (Node 18+).

## Klavye
↑ ↓ kanal, 1-8 kategori, R rastgele, M ses. `#205` gibi bir adresle doğrudan kanal açılır.
