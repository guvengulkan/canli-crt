// Canlı CRT kanal listesi.
// Her kanalın bir veya daha fazla kaynağı vardır; ilki açılmazsa sıradaki denenir.
//   { yt: 'VIDEO_ID' }          belirli bir YouTube canlı yayını
//   { ytChannel: 'UC...' }      kanalın o anki canlı yayını (yayın kimliği değişse de çalışır)
//   { iframe: 'https://...' }   açık web kamerası sitesinin kendi oynatıcısı
// Yalnızca herkese açık, ailece izlenebilecek yayınlar eklenir.
// Kontrol: 2026-12-14. Yayınlar zamanla kapanabilir; site kapalı olanı kendiliğinden atlar.

const CH = {
  exploreAfrica: 'UCiGOIXjFqy5_mUNxQNOMfHw',
  exploreBears: 'UC2Sk0aXLq3ADkH_USGPKT_Q',
  explorePanda: 'UCQI1rdPytw4jDAjwqXVSgfA',
  exploreBirds: 'UC8NnosPOvXnm0O1u5YnLQiw',
  exploreNature: 'UC-2KSeUU5SMCX6XLRD-AEvw',
  exploreZen: 'UCUtGnX65osNPQ98Y3-SSgpg',
  exploreOceans: 'UCSyg9cb3Iq-NtlbxqNB9wGw',
  exploreFarm: 'UCMWAvusUV2eeVVHZDKiMKrw',
  cornellBirds: 'UCZXZQxS3d6NpR-eH_gdDwYA',
  monterey: 'UCnM5iMGiKsZg-iOlIO2ZkdQ',
  sen: 'UCkvW_7kp9LJrztmgA4q4bJQ',
  nasa: 'UCLA_DiR1FfKNvjuUpBHmylQ',
  fuji: 'UCcuadYD11H2Eti8AEOP7Buw',
  jacksonHole: 'UCEpDjqeFIGTqHwk-uULx72Q'
};

const OZOLIO = (oid) => 'https://relay.ozolio.com/pub.api?cmd=embed&oid=' + oid;

window.CATEGORIES = [
  {
    name: 'Hayvanlar',
    icon: 'M12 13c-2.5 0-4.5 2-4.5 4 0 1.5 1.2 2.5 2.7 2.5.7 0 1.2-.3 1.8-.3s1.1.3 1.8.3c1.5 0 2.7-1 2.7-2.5 0-2-2-4-4.5-4z M5.5 11a1.4 1.4 0 1 0 .01 0z M18.5 11a1.4 1.4 0 1 0 .01 0z M9 6a1.4 1.4 0 1 0 .01 0z M15 6a1.4 1.4 0 1 0 .01 0z',
    channels: [
      { name: 'Afrika fil vadisi', place: 'Tembe Fil Parkı, Güney Afrika', by: 'explore.org / Africam',
        sources: [{ yt: '0P_LBKqVbfs' }, { ytChannel: CH.exploreAfrica }] },
      { name: 'Namib çölü su başı', place: 'Namib Çölü, Namibya', by: 'NamibiaCam',
        sources: [{ yt: 'ydYDqZQpim8' }] },
      { name: 'Panda ve kutup ayısı', place: 'Çin ve Kanada', by: 'explore.org',
        sources: [{ ytChannel: CH.explorePanda }] },
      { name: 'Alaska boz ayıları', place: 'Katmai Milli Parkı, ABD (yaz-sonbahar)', by: 'explore.org',
        sources: [{ ytChannel: CH.exploreBears }] }
    ]
  },
  {
    name: 'Kuşlar',
    icon: 'M2 13c3-5 7-5 10 0 3-5 7-5 10 0 M8 18c1.5-2 2.5-2 4 0 1.5-2 2.5-2 4 0',
    channels: [
      { name: 'Cornell kuş yemliği', place: 'New York, ABD', by: 'Cornell Lab',
        sources: [{ yt: 'x10vL6_47Dw' }, { ytChannel: CH.cornellBirds }] },
      { name: 'Panama meyve yemliği', place: 'Canopy Lodge, Panama', by: 'Cornell Lab',
        sources: [{ yt: 'WtoxxHADnGk' }] },
      { name: 'Ontario kuş yemliği', place: 'Ontario, Kanada', by: 'Cornell Lab',
        sources: [{ yt: 'wTVDrtShk7Y' }] },
      { name: 'Kartal yuvaları', place: 'Kuzey Amerika', by: 'explore.org',
        sources: [{ ytChannel: CH.exploreBirds }] }
    ]
  },
  {
    name: 'Doğa',
    icon: 'M2 20l7-11 4 6 2-3 7 8z M17 5a1.6 1.6 0 1 0 .01 0z',
    channels: [
      { name: 'Vahşi doğa kameraları', place: 'Dünyanın dört bir yanı', by: 'explore.org',
        sources: [{ ytChannel: CH.exploreNature }] },
      { name: 'Otlak su birikintisi', place: 'Kuzey Amerika', by: 'explore.org',
        sources: [{ yt: 'yW0Fp817wv4' }, { ytChannel: CH.exploreNature }] },
      { name: 'Afrika savanı', place: 'Güney Afrika', by: 'explore.org / Africam',
        sources: [{ ytChannel: CH.exploreAfrica }] }
    ]
  },
  {
    name: 'Okyanus',
    icon: 'M2 9c2.5-2.5 4.5-2.5 7 0s4.5 2.5 7 0 4-2 6 0 M2 16c2.5-2.5 4.5-2.5 7 0s4.5 2.5 7 0 4-2 6 0',
    channels: [
      { name: 'Monterey Körfezi', place: 'Kaliforniya, ABD', by: 'Monterey Bay Akvaryumu',
        sources: [{ yt: 'we3tKZxUIDw' }] },
      { name: 'Okyanus kameraları', place: 'Dünyanın dört bir yanı', by: 'explore.org',
        sources: [{ ytChannel: CH.exploreOceans }] },
      { name: 'Cayman mercan resifi', place: 'Cayman Adaları', by: 'explore.org',
        sources: [{ yt: 'ZpnyPXloF2U' }, { ytChannel: CH.exploreOceans }] }
    ]
  },
  {
    name: 'Akvaryum',
    icon: 'M3 12c3-5 9-5 13 0-4 5-10 5-13 0z M16 12l5-4v8z M7.5 11.2v.1',
    channels: [
      { name: 'Balina köpekbalıkları', place: 'Georgia Akvaryumu, ABD', by: 'Georgia Aquarium',
        sources: [{ iframe: OZOLIO('EMB_PNKJ00000043') }] },
      { name: 'Beyaz balinalar', place: 'Georgia Akvaryumu, ABD', by: 'Georgia Aquarium',
        sources: [{ iframe: OZOLIO('EMB_MUFZ00000624') }] },
      { name: 'Denizanaları', place: 'Georgia Akvaryumu, ABD', by: 'Georgia Aquarium',
        sources: [{ iframe: OZOLIO('EMB_AHAJ0000010B') }] },
      { name: 'Su samurları', place: 'Georgia Akvaryumu, ABD', by: 'Georgia Aquarium',
        sources: [{ iframe: OZOLIO('EMB_TWUL00000089') }] },
      { name: 'Monterey akvaryumu', place: 'Kaliforniya, ABD (TSİ 18:00-06:00)', by: 'Monterey Bay Akvaryumu',
        sources: [{ ytChannel: CH.monterey }] }
    ]
  },
  {
    name: 'Uzay',
    icon: 'M12 7a5 5 0 1 0 .01 0z M5.5 15.5c-3 2.5 1.5 2.5 7-.8s9.5-7.2 6-7.2',
    channels: [
      { name: 'Yörüngeden Dünya (4K)', place: 'Uluslararası Uzay İstasyonu', by: 'Sen',
        sources: [{ yt: 'fO9e9jnhYK8' }, { ytChannel: CH.sen }] },
      { name: 'NASA canlı', place: 'Uzay istasyonu ve görevler', by: 'NASA',
        sources: [{ ytChannel: CH.nasa }] },
      { name: 'Kuzey ışıkları', place: 'Churchill, Kanada (kış geceleri)', by: 'explore.org',
        sources: [{ ytChannel: CH.exploreZen }] }
    ]
  },
  {
    name: 'Çiftlik',
    icon: 'M4 20V10l8-5 8 5v10z M10 20v-5h4v5 M12 9.5v.1',
    channels: [
      { name: 'Çiftlik hayatı', place: 'ABD', by: 'explore.org',
        sources: [{ ytChannel: CH.exploreFarm }] },
      { name: 'Yavru kedi barınağı', place: 'Kitten Rescue, ABD', by: 'explore.org',
        sources: [{ yt: 'OOT6YlOYgaU' }] },
      { name: 'Köpek yavruları', place: 'Warrior Canine Connection, ABD', by: 'explore.org',
        sources: [{ yt: 'Qeq2Kax0v64' }] }
    ]
  },
  {
    name: 'Manzara',
    icon: 'M3 20V10h5v10 M8 20V4h7v16 M15 20v-8h6v8 M2 20h20',
    channels: [
      { name: 'Fuji Dağı', place: 'Japonya', by: 'FujigokoTV',
        sources: [{ ytChannel: CH.fuji }] },
      { name: 'Fuji Dağı 365', place: 'Japonya', by: 'YouTube',
        sources: [{ yt: 'aog6ANm9jgw' }, { ytChannel: CH.fuji }] },
      { name: 'Jackson Hole meydanı', place: 'Wyoming, ABD', by: 'See Jackson Hole',
        sources: [{ ytChannel: CH.jacksonHole }] }
    ]
  }
];
