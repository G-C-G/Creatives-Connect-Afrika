// The welcome game: "CCA Tourist Trap". Five rounds, lock then reveal, a timeline that fills in as you get things right.
// Runs entirely on the phone (no server). If the page was built with a collector (window.CCA_COLLECT_URL) the finished score is sent to it.
// No points, lives, timers or leaderboard. Five out of five enters the prize draw.
// FACTS: every fact below comes from a source listed in docs/WELCOME_GAME_FACTS.md. They are still marked UNVERIFIED there until the owner confirms them.
(function () {
  'use strict';
  var doc = document, SFX = window.CCASfx, root = doc.getElementById('wg');
  if (!root) return;
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Five slots, one arc: wonder, the gap, the cost, the distance, the horizon. Each slot has several questions from different forms of entertainment and tourism;
  // every player gets a random one per slot, so each game covers a different mix. Each reveal gives the fact, then ONE line that teaches something new.

  // Simple drawn silhouettes of well-known landmarks (original drawings, not photographs). Gold on dark.
  var ART = {
    renaissance: '<svg viewBox="0 0 200 120" aria-hidden="true"><path d="M0 120 L0 104 Q60 82 100 86 Q150 82 200 104 L200 120Z" opacity=".45"/><path d="M92 86 L94 40 Q96 28 104 26 L112 30 L112 86Z"/><circle cx="103" cy="18" r="8"/><path d="M110 34 L142 10 L146 15 L116 44Z"/><path d="M96 46 L74 36 L72 42 L94 56Z"/><circle cx="74" cy="31" r="5"/><path d="M94 56 L88 72 L98 74Z" opacity=".7"/></svg>',
    arch22: '<svg viewBox="0 0 200 120" aria-hidden="true"><rect x="0" y="112" width="200" height="8" opacity=".45"/><path d="M56 112 L56 44 L76 44 L76 112Z"/><path d="M124 112 L124 44 L144 44 L144 112Z"/><rect x="48" y="30" width="104" height="16"/><path d="M84 30 L88 12 L112 12 L116 30Z"/><rect x="92" y="2" width="16" height="12"/><rect x="82" y="66" width="36" height="46" opacity=".25"/></svg>',
    accra: '<svg viewBox="0 0 200 120" aria-hidden="true"><rect x="0" y="112" width="200" height="8" opacity=".45"/><path d="M40 112 L40 60 Q40 22 100 22 Q160 22 160 60 L160 112 L138 112 L138 62 Q138 44 100 44 Q62 44 62 62 L62 112Z"/><polygon points="100,2 105,15 119,15 108,23 112,37 100,29 88,37 92,23 81,15 95,15"/></svg>',
    table: '<svg viewBox="0 0 200 120" aria-hidden="true"><path d="M0 120 L0 92 L30 78 L44 40 L60 36 L150 34 L168 40 L186 72 L200 84 L200 120Z"/><path d="M60 36 L150 34" stroke="currentColor" stroke-width="2" fill="none"/><path d="M96 94 L120 38" stroke="#111" stroke-width="2" fill="none"/><rect x="104" y="64" width="10" height="7" fill="#111" transform="rotate(-24 109 67)"/></svg>',
    djenne: '<svg viewBox="0 0 200 120" aria-hidden="true"><rect x="0" y="112" width="200" height="8" opacity=".45"/><path d="M20 112 L20 58 L180 58 L180 112Z" opacity=".8"/><path d="M26 58 L36 20 L42 12 L48 20 L58 58Z"/><path d="M84 58 L94 14 L100 4 L106 14 L116 58Z"/><path d="M142 58 L152 20 L158 12 L164 20 L174 58Z"/><g stroke="#111" stroke-width="2"><path d="M30 40 h10 M30 50 h10 M96 30 h8 M96 42 h8 M96 52 h8 M146 40 h10 M146 50 h10"/></g><rect x="88" y="84" width="24" height="28" fill="#111" opacity=".5"/></svg>',
    lalibela: '<svg viewBox="0 0 200 120" aria-hidden="true"><rect x="0" y="0" width="200" height="22" opacity=".45"/><path d="M10 22 L24 110 L176 110 L190 22Z" opacity=".25"/><path d="M84 110 L84 82 L62 82 L62 62 L84 62 L84 44 L116 44 L116 62 L138 62 L138 82 L116 82 L116 110Z"/><path d="M84 44 L100 32 L116 44Z"/><g fill="#111"><rect x="94" y="52" width="12" height="16" rx="6"/><rect x="68" y="68" width="8" height="10" rx="4"/><rect x="124" y="68" width="8" height="10" rx="4"/></g></svg>',
    zimbabwe: '<svg viewBox="0 0 200 120" aria-hidden="true"><rect x="0" y="112" width="200" height="8" opacity=".45"/><path d="M8 112 L8 74 Q100 36 192 74 L192 112Z"/><path d="M118 62 L126 24 L146 24 L154 70Z" opacity=".95"/><path d="M122 44 h28 M120 54 h32" stroke="#111" stroke-width="2.5" fill="none"/><path d="M20 96 Q100 62 180 96" stroke="#111" stroke-width="2.5" fill="none"/></svg>',
    meroe: '<svg viewBox="0 0 200 120" aria-hidden="true"><rect x="0" y="108" width="200" height="12" opacity=".45"/><path d="M14 108 L34 40 L54 108Z"/><path d="M58 108 L84 22 L110 108Z"/><path d="M114 108 L132 52 L150 108Z" opacity=".85"/><path d="M154 108 L170 62 L186 108Z" opacity=".7"/><path d="M84 22 L110 108 L90 108Z" fill="#111" opacity=".25"/></svg>',
    pyramid: '<svg viewBox="0 0 200 120" aria-hidden="true"><rect x="0" y="110" width="200" height="10" opacity=".45"/><path d="M20 110 L82 22 L144 110Z"/><path d="M82 22 L144 110 L102 110Z" opacity=".5"/><path d="M118 110 L152 62 L186 110Z" opacity=".8"/></svg>'
  };

  // real photographs (Wikimedia Commons, open licences; credits on credits.html). Falls back to the drawing if a photo is missing.
  var PHOTOS = { abusimbel: 1, hassan: 1, capecoast: 1, eljem: 1, renaissance: 1, arch22: 1, accra: 1, djenne: 1, lalibela: 1, zimbabwe: 1, meroe: 1, pyramid: 1 };
  function pic(key) { return PHOTOS[key] ? '<img src="static/photos/' + key + '.jpg" alt="" decoding="async">' : (ART[key] || ''); }
  var SLOTS = [
    [ // 1. WONDER
      { id: 'W-music', mood: 'Wonder', tag: '1968', stop: 'Africa has topped the US chart before', tone: 'wonder',
        q: 'Which of these African hits reached No. 1 on the US Billboard Hot 100?',
        opts: ['Pata Pata · Miriam Makeba, 1967', 'Grazing in the Grass · Hugh Masekela, 1968', 'Essence · Wizkid ft. Tems, 2021', 'Calm Down · Rema, 2023'], ans: 1,
        bars: [['Pata Pata, 1967', 12], ['Grazing in the Grass, 1968', 1], ['Essence, 2021', 9], ['Calm Down, 2023', 3]],
        line: 'A South African instrumental from 1968 climbed higher than Essence (No. 9) and Calm Down (No. 3).',
        learn: 'Africa has been reaching the world’s biggest music market for almost sixty years.' },
      { id: 'W-books', mood: 'Wonder', tag: '1986', stop: 'Wole Soyinka wins the Nobel Prize in Literature', tone: 'wonder',
        q: 'Who was the first Black African to win the Nobel Prize in Literature, in 1986?',
        opts: ['Wole Soyinka · Nigeria', 'Chinua Achebe · Nigeria', 'Ngũgĩ wa Thiong’o · Kenya', 'Chimamanda Ngozi Adichie · Nigeria'], ans: 0,
        line: 'Wole Soyinka, 1986. Naguib Mahfouz of Egypt followed in 1988, and Abdulrazak Gurnah of Tanzania won in 2021.',
        learn: 'African writers have been winning the world’s top literary prize for four decades.' },
      { id: 'W-film', mood: 'Wonder', tag: '2006', stop: 'Tsotsi wins South Africa’s first Oscar', tone: 'wonder',
        q: 'Which South African film won the Oscar for Best Foreign Language Film in 2006?',
        opts: ['Tsotsi', 'Yesterday', 'District 9', 'Invictus'], ans: 0,
        line: 'Gavin Hood’s Tsotsi was the first South African film to win an Oscar. The country’s one earlier nomination was Yesterday.',
        learn: 'It took until 2006 for South Africa to win the foreign-film Oscar, from a story set in Johannesburg.' },
      { id: 'W-travel', mood: 'Wonder', tag: '17.4M', stop: 'Morocco overtakes Egypt as Africa’s most-visited country', tone: 'wonder',
        q: 'Which country overtook Egypt to become Africa’s most-visited in 2024?',
        opts: ['Morocco', 'South Africa', 'Tunisia', 'Kenya'], ans: 0, big: '17.4 million',
        line: 'Morocco: a record 17.4 million international arrivals. Egypt also set a record that year, with 15.7 million.',
        learn: 'Two African countries broke tourism records in the same year, so these destinations are growing, not fading.' }
      ,{ id: 'W-congo', mood: 'Wonder', tag: '2021', stop: 'Congolese rumba joins UNESCO’s world heritage list', tone: 'wonder',
        q: 'In 2021 UNESCO added which music and dance to its intangible cultural heritage list, on a joint bid from two countries?',
        opts: ['Congolese rumba', 'Highlife', 'Mbalax', 'Amapiano'], ans: 0,
        line: 'Congolese rumba, inscribed in December 2021 on a joint bid from the Democratic Republic of the Congo and the Republic of the Congo.',
        learn: 'Music can be official world heritage, and it can bring two countries together.' },
      { id: 'W-grammy', mood: 'Wonder', tag: '2024', stop: 'The Grammys create a prize for African music, and Tyla wins it', tone: 'wonder',
        q: 'Who won the first-ever Grammy for Best African Music Performance, in 2024?',
        opts: ['Tyla · South Africa', 'Burna Boy · Nigeria', 'Davido · Nigeria', 'Asake · Nigeria'], ans: 0,
        line: 'Tyla, for “Water”, ahead of Burna Boy, Davido, Asake, Olamide and Ayra Starr.',
        learn: 'The Grammys created the category in 2024 specifically to honour music from the continent.' },
      { id: 'W-fest', mood: 'Wonder', tag: '1966', stop: 'Tunisia’s Carthage Film Festival begins', tone: 'wonder',
        q: 'Africa’s oldest film festival still running began in 1966. In which country?',
        opts: ['Tunisia', 'Burkina Faso', 'Egypt', 'Senegal'], ans: 0,
        line: 'The Carthage Film Festival in Tunis, 1966. FESPACO in Burkina Faso followed in 1969.',
        learn: 'It was created to show African and Arab cinema to African and Arab audiences.' }
      ,{ id: 'W-pyramid', art: 'pyramid', mood: 'Wonder', tag: '2,500 BC', stop: 'The Great Pyramid still stands', tone: 'wonder',
        q: 'Only one of the Seven Wonders of the Ancient World is still standing. Which?',
        opts: ['The Great Pyramid of Giza', 'The Hanging Gardens of Babylon', 'The Colossus of Rhodes', 'The Lighthouse of Alexandria'], ans: 0,
        line: 'The Great Pyramid of Giza, Egypt, built about 4,500 years ago. The Lighthouse of Alexandria was also in Egypt, and is gone.',
        learn: 'Africa gave the world its first mass-visited attraction, and it is still drawing crowds.' }
      ,{ id: 'W-panther', mood: 'Wonder', tag: '2019', stop: 'Black Panther is nominated for Best Picture', tone: 'wonder',
        q: 'In 2019, which superhero film became the first of its kind nominated for the Oscar for Best Picture?',
        opts: ['Black Panther', 'The Dark Knight', 'Wonder Woman', 'Avengers: Endgame'], ans: 0,
        line: 'Black Panther, set in the made-up African nation of Wakanda, earned seven nominations and won three Oscars, including for its costumes and score.',
        learn: 'An imagined African country moved a global audience. Real ones can too.' }
      ,{ id: 'W-afro', mood: 'Wonder', tag: 'Afrobeats', stop: 'Afrobeats fills stadiums across the world', tone: 'wonder',
        q: 'Burna Boy, Wizkid, Davido and Tems have made which sound global? Which country does it come from?',
        opts: ['Afrobeats · Nigeria', 'Afrobeats · Ghana', 'Amapiano · South Africa', 'Soukous · DR Congo'], ans: 0,
        line: 'Afrobeats, from Nigeria, with deep roots in Ghanaian highlife. Amapiano is a different sound, from South Africa.',
        learn: 'One country’s sound now fills stages from London to Los Angeles.' }
      ,{ id: 'W-kili', mood: 'Wonder', tag: '5,895 m', stop: 'Kilimanjaro: Africa’s highest mountain', tone: 'wonder',
        q: 'Africa’s highest mountain, Kilimanjaro, stands in which country?',
        opts: ['Tanzania', 'Kenya', 'Uganda', 'Ethiopia'], ans: 0, big: '5,895 m',
        line: 'Tanzania. It can be seen from Kenya, which is why many people guess wrong.',
        learn: 'Some of the world’s best-known places are African, and many visitors still cannot place them.' }
      ,{ id: 'L-renaissance', art: 'renaissance', mood: 'The symbols', tag: '49 m', stop: 'Dakar’s African Renaissance Monument: Africa’s tallest statue', tone: 'gap',
        q: 'This statue on a hill outside the capital is billed as Africa’s tallest. Which country is it in?',
        opts: ['Senegal', 'Gambia', 'Ghana', 'Ivory Coast'], ans: 0, big: '49 metres',
        line: 'Senegal: the African Renaissance Monument above Dakar, opened in 2010. Its administrator once reported 5,000 to 10,000 visitors a month, and a 2016 report said the income did not cover running costs.',
        learn: 'One of the continent’s boldest symbols cost a fortune to build. Few people have been given a reason to go and spend.' }
      ,{ id: 'L-arch22', art: 'arch22', mood: 'The symbols', tag: '35 m', stop: 'Arch 22 in Banjul: the Gambia’s tallest structure', tone: 'gap',
        q: 'Which country’s capital is marked by this arch, built after the 1994 change of government?',
        opts: ['The Gambia', 'Senegal', 'Sierra Leone', 'Liberia'], ans: 0, big: '35 metres',
        line: 'The Gambia: Arch 22 in Banjul, finished in 1996, the tallest structure in the country. Entry is about D200 a person. No official yearly visitor count is published.',
        learn: 'A landmark that nobody counts is a landmark nobody can sell. Counting visitors comes first.' }
    ],
    [ // 2. THE GAP
      { id: 'G-music', mood: 'The gap', tag: '0.4%', stop: 'Sub-Saharan Africa earns about 0.4% of the world’s recorded-music money', tone: 'gap',
        q: 'What share of the world’s recorded-music revenue does sub-Saharan Africa earn?',
        opts: ['About 8%', 'About 4%', 'About 1.5%', 'Under 0.5%'], ans: 3, big: '0.4%',
        line: 'US$120 million of US$31.7 billion in 2025 (IFPI), about 0.4%.',
        learn: 'IFPI counts the money paid through to labels, distributors and artists, so it shows who gets paid, not who is listening.' },
      { id: 'G-fashion', mood: 'The gap', tag: '1.2%', stop: 'African fashion is about 1.2% of the global market', tone: 'gap',
        q: 'About what share of the global fashion market does Africa’s fashion industry hold (UNESCO, 2023)?',
        opts: ['About 12%', 'About 6%', 'About 3%', 'About 1.2%'], ans: 3, big: '1.2%',
        line: 'About US$31 billion, around 1.2% of the global market. UNESCO says stronger intellectual-property rules could lift it by a quarter.',
        learn: 'A design that is not protected can be copied, so the creator loses the value the world sees.' },
      { id: 'G-travel', mood: 'The gap', tag: '5%', stop: 'Africa receives about 5% of the world’s tourists', tone: 'gap',
        q: 'Roughly what share of the world’s international tourist arrivals did Africa receive in 2025?',
        opts: ['About 25%', 'About 15%', 'About 5%', 'About 1%'], ans: 2, big: 'About 5%',
        line: 'About 81 million of 1.52 billion arrivals (UN Tourism). Europe received almost 800 million.',
        learn: 'Europe receives about ten times as many visitors as the whole of Africa.' }
      ,{ id: 'G-money', mood: 'The picture', tag: '$15bn', stop: 'Egypt earns more from tourism than Morocco, despite fewer visitors', tone: 'gap',
        q: 'Morocco had Africa’s most visitors in 2024. Which country earned more from tourism that year?',
        opts: ['Egypt', 'Morocco', 'South Africa', 'Kenya'], ans: 0, big: 'Egypt, about $15bn',
        line: 'Egypt reported about US$15.3 billion; Morocco’s receipts were roughly US$11 billion.',
        learn: 'The country with the most visitors is not always the one that earns the most from them.' },
      { id: 'G-sa', mood: 'The picture', tag: '76%', stop: 'Most visitors to South Africa come from other African countries', tone: 'gap',
        q: 'Where do most of South Africa’s international visitors come from?',
        opts: ['Europe', 'North America', 'Other African countries', 'Asia'], ans: 2, big: 'About 76%',
        line: 'About 76% of its roughly 8.9 million tourists in 2024 came from other African countries, mostly its neighbours.',
        learn: 'Africa’s own travellers are the biggest tourism market for South Africa.' },
      { id: 'G-kenya', mood: 'The picture', tag: '2.4M', stop: 'Kenya: record 2.4 million visitors, led by the US', tone: 'gap',
        q: 'Kenya welcomed a record 2.4 million visitors in 2024. Which country sent the most?',
        opts: ['United States', 'United Kingdom', 'Uganda', 'China'], ans: 0, big: '2.4 million',
        line: 'The United States, about 12.8% of arrivals. Uganda (9.4%) and Tanzania (8.4%) followed. Kenya earned about KSh 452 billion.',
        learn: 'Neighbours matter: two of Kenya’s top three source markets are in East Africa.' }
      ,{ id: 'G-young', mood: 'The picture', tag: '19', stop: 'Africa is the youngest continent: median age about 19', tone: 'gap',
        q: 'The typical African is about 19 years old. What is the typical age in Europe?',
        opts: ['About 42', 'About 30', 'About 25', 'About 19'], ans: 0, big: '19 vs 42',
        line: 'About 42 in Europe and about 19 in Africa. The world median is around 30.',
        learn: 'The biggest young audience on Earth is African, and the rest of the world’s companies know it.' }
      ,{ id: 'G-size', mood: 'The picture', tag: '54', stop: 'Africa has 54 countries and about 1.5 billion people', tone: 'gap',
        q: 'How many countries are in Africa, as recognised by the United Nations?',
        opts: ['54', '44', '64', '34'], ans: 0, big: '54',
        line: '54 countries and about 1.5 billion people. The African Union counts 55 members, because it includes Western Sahara. More than 2,000 languages are spoken.',
        learn: 'Africa is not one country. Most visitors plan a trip as if it were.' }
      ,{ id: 'L-accra', art: 'accra', mood: 'The symbols', tag: '266k', stop: 'Accra’s Independence Arch and the Nkrumah park beside it', tone: 'gap',
        q: 'This arch stands in Black Star Square, Accra. Next to it, the Kwame Nkrumah Memorial Park. How many people visited the park in 2025?',
        opts: ['About 266,000', 'About 26,000', 'About 2.6 million', 'About 800,000'], ans: 0, big: '266,000',
        line: 'About 266,000 visitors and about GH¢10 million in income, according to the park’s executive director. Roughly 75% of visitors were Ghanaians, 25% foreigners.',
        learn: 'Ghana’s national symbols are mostly visited by Ghanaians. The foreign visitor is still the unclaimed audience.' }
      ,{ id: 'L-table', mood: 'The money', tag: '1M', stop: 'Table Mountain’s cableway: about a million rides a year', tone: 'gap',
        q: 'About how many people ride the cable car up Table Mountain, Cape Town, in a year?',
        opts: ['About 1 million', 'About 100,000', 'About 5 million', 'About 10 million'], ans: 0, big: '≈1 million',
        line: 'About one million a year, with 567,000 in the first half of 2024. It is one of South Africa’s best-known attractions, and it is run like a business.',
        learn: 'The difference is not the view. It is ticketing, counting, marketing and maintenance, year after year.' }
    ],
    [ // 3. THE COST
      { id: 'C-rights', mood: 'The cost', tag: '1939', stop: 'Solomon Linda sold the rights to a song worth millions', tone: 'cost',
        q: 'Solomon Linda recorded “Mbube” in 1939. It became “The Lion Sleeps Tonight”. When he died in 1962, how much was in his bank account?',
        opts: ['About $25 to $40', 'About $2,500', 'About $25,000', 'About $250,000'], ans: 0, big: 'Under R150',
        line: 'He had sold the rights. The song is estimated to have earned $15 million or more for others. In 2006 his heirs won 25% of future royalties.',
        learn: 'Whoever owns a song’s rights owns its future, so ownership matters as much as the hit.' },
      { id: 'C-piracy', mood: 'The cost', tag: '50%+', stop: 'Piracy takes half or more of African film revenue', tone: 'cost',
        q: 'What share of film revenue does UNESCO estimate African films lose to piracy?',
        opts: ['About 5%', 'About 15%', 'About a quarter', 'Half or more'], ans: 3, big: '50% to 75%+',
        line: 'UNESCO estimates 50% to over 75%, though precise data does not exist.',
        learn: 'Money lost to copying cannot pay for the next film.' },
      { id: 'C-heritage', mood: 'The cost', tag: '90%', stop: 'About 90% of sub-Saharan heritage is held in the West', tone: 'cost',
        q: 'A 2018 report to France’s president estimated how much of sub-Saharan Africa’s cultural heritage is held in Western collections?',
        opts: ['About 10%', 'About 30%', 'About 60%', 'About 90%'], ans: 3, big: 'About 90%',
        line: 'About 90%, said the Sarr–Savoy report. France alone holds an estimated 80,000 or more African objects.',
        learn: 'Heritage that earns its keep in museums abroad earns nothing at home. The authors later said the figure was oversimplified in the press.' }
    ],
    [ // 4. THE DISTANCE
      { id: 'D-screens', mood: 'The distance', tag: '787k', stop: 'One cinema screen for about 787,000 people (France: 11,000)', tone: 'gap',
        q: 'Africa makes thousands of films a year. About how many people share each cinema screen on the continent (UNESCO, 2019)?',
        opts: ['About 8,000', 'About 80,000', 'About 790,000', 'About 7.9 million'], ans: 2, big: '1 per 787,000',
        line: 'About 1,650 screens in Africa. France has one for about 11,000 people.',
        learn: 'Nigeria alone makes about 2,500 films a year, but Africa has fewer cinema screens per person than any other continent.' }
      ,{ id: 'D-gorilla', mood: 'The price', tag: '$1,500', stop: 'Rwanda: one gorilla permit, $1,500 for visitors from abroad', tone: 'gap',
        q: 'About how much does a permit to trek to see mountain gorillas in Rwanda cost a foreign visitor?',
        opts: ['About $150', 'About $500', 'About $1,500', 'About $15,000'], ans: 2, big: '$1,500',
        line: '$1,500 per person for one hour with a gorilla family. East African citizens pay $200.',
        learn: 'The same experience is priced for different markets, which is a choice about value.' },
      { id: 'D-ghana', mood: 'Why they come', tag: 'Business', stop: 'In Ghana, business travel leads, even in December', tone: 'gap',
        q: 'What is the biggest reason international visitors come to Ghana?',
        opts: ['Business travel', 'Beach holidays', 'Festivals like Detty December', 'Visiting family'], ans: 0,
        line: 'Business travel leads, even in December, according to a Ghana Tourism Authority 2025 report.',
        learn: 'Culture draws the crowds you see. Business visitors are many, and they are part of the picture too.' }
    ],
    [ // 5. THE HORIZON
      { id: 'H-jobs', mood: 'The horizon', tag: '20M', stop: 'UNESCO: film alone could create over 20 million jobs', tone: 'hope',
        q: 'Africa’s film industry employs about 5 million people today. UNESCO says it could create how many jobs?',
        opts: ['About 8 million', 'About 12 million', 'Over 20 million', 'About 50 million'], ans: 2, big: '20 million+',
        line: 'Over 20 million jobs and $20 billion added to the continent’s GDP.',
        learn: 'That is four times today’s size. The horizon is real. The question is who builds it.' },
      { id: 'H-games', mood: 'The horizon', tag: '12%', stop: 'Africa’s games industry grows about 12% a year', tone: 'hope',
        q: 'Africa’s games industry is growing at about what rate a year, against about 7.5% worldwide (2025 report)?',
        opts: ['About 2%', 'About 5%', 'About 12%', 'About 40%'], ans: 2, big: 'About 12% a year',
        line: 'About 12.3% a year, in a market of roughly US$2.3 billion, against about 7.5% for the world.',
        learn: 'Fast growth from a small base: the room to grow is the opportunity.' },
      { id: 'H-streams', mood: 'The horizon', tag: '+34%', stop: 'Global Afrobeats streams grew 34% in a year', tone: 'hope',
        q: 'Spotify says global streams of Afrobeats rose by how much in 2024?',
        opts: ['About 4%', 'About 14%', 'About 34%', 'About 134%'], ans: 2, big: '+34%',
        line: 'Up 34% in 2024 (Spotify). In Nigeria alone, Afrobeats streams grew 5,022% between 2021 and 2025.',
        learn: 'Audiences are moving faster than the industry around them.' }
      ,{ id: 'H-mice', mood: 'The horizon', tag: '$95M', stop: 'Rwanda earns about $95 million a year from meetings and events', tone: 'hope',
        q: 'Rwanda’s business-events sector (conferences and meetings) earned about how much in 2023?',
        opts: ['About $9.5 million', 'About $95 million', 'About $950 million', 'About $9.5 billion'], ans: 1, big: '$95 million',
        line: 'About US$95 million in 2023, up 48% on 2022, with a target of US$224 million by 2028.',
        learn: 'Hosting meetings is tourism too: events like this one are part of the economy.' },
      { id: 'H-gem', mood: 'The horizon', tag: '5M', stop: 'Egypt’s Grand Egyptian Museum opens, aiming for about 5 million visitors a year', tone: 'hope',
        q: 'Egypt’s Grand Egyptian Museum opened in November 2025. About how many visitors a year does the tourism minister expect?',
        opts: ['About 50,000', 'About 500,000', 'About 5 million', 'About 50 million'], ans: 2, big: 'About 5 million',
        line: 'About 15,000 a day, roughly 5 million a year. The ministry reported about 19,000 a day in its first week.',
        learn: 'A museum can be a tourism engine: heritage turned into living income.' }
    ]
  ];
  // one question per slot, at random (add ?p=0,1,2,0,1 to the address to force a mix, for testing)
  // shocking money, cultures and underrated places (round 2 draws from these too)
  var EXTRA = [
    { id: 'X-song', mood: 'The money', tag: '1B', stop: 'A billion streams for Calm Down: only a few million dollars', tone: 'gap',
      q: 'Rema’s “Calm Down” (with Selena Gomez) was the first African-led song to pass 1 billion Spotify streams, in 2023. About how much does a billion streams pay out in total?',
      opts: ['About US$4 million', 'About US$400,000', 'About US$40 million', 'About US$400 million'], ans: 0, big: '≈US$4 million',
      line: 'About US$3 to 5 million in total, before the label, managers and writers take their share. That is an estimate at roughly 0.3 to 0.5 US cents a stream, not a reported figure. Nobody publishes what one song earned.',
      learn: 'A song heard a billion times earns about what one hotel does in a good week. That is why Africa’s money has to come from shows, tourism and ownership, not streams alone.' },
    { id: 'H-scale', mood: 'The horizon', tag: '3 days', stop: 'Lagos Life: a million players in days', tone: 'hope',
      q: 'Lagos Life, a Nigerian browser game, reportedly reached 1 million players in about 3 to 4 days. Which of these reached its first million faster?',
      opts: ['Netflix', 'Twitter', 'Facebook', 'Instagram', 'ChatGPT', 'None of the above'], ans: 5,
      list: [['Netflix', 'about 3.5 years'], ['Twitter', 'about 2 years'], ['Facebook', 'about 10 months'], ['Instagram', 'about 2.5 months'], ['ChatGPT', 'about 5 days'], ['Lagos Run / Lagos Life', '3 to 4 days (reported)']],
      line: 'None of them. Lagos Life got there in days. Reported figures, and players are not the same as sign-ups, so this is for scale.',
      learn: 'A Nigerian game sits in the same table as the biggest apps. The funding and the counting are what is missing.' },
    { id: 'H-lagos', mood: 'The horizon', tag: '1M', stop: 'Lagos Life and Lagos Run: a city as a game, 1 million players in days', tone: 'hope',
      q: 'Lagos Run and Lagos Life are free browser games set in Lagos, made by Nigerian developers. Each passed about how many players within days of launch?',
      opts: ['About 1 million', 'About 10,000', 'About 100,000', 'About 50 million'], ans: 0, big: '≈1 million in days',
      line: 'About a million each, reportedly in three to four days. For scale, ChatGPT reportedly took about five days to reach its first million users. Paid for by billboard ads, about ₦62 million in four days. Secondary reports, and players are not the same as sign-ups.',
      learn: 'A city became a game world, and brands paid to be inside it. Nobody knows yet how many of those players would visit the real Lagos, because nobody has asked them.' },
    { id: 'T-return', mood: 'Creativity brings visitors', tag: '$1.9B', stop: 'Ghana’s Year of Return: a cultural invitation, an estimated $1.9 billion', tone: 'wonder',
      q: 'In 2019 Ghana invited the African diaspora home for the 400th anniversary of the first enslaved Africans reaching Virginia. The official estimate of what it brought in was about:',
      opts: ['US$1.9 billion', 'US$190 million', 'US$19 billion', 'US$19 million'], ans: 0, big: 'US$1.9 billion',
      line: 'About US$1.9 billion, the Ghana Tourism Authority’s estimate (arrivals times average spend). Critics say far less was caused by the campaign itself, but arrivals did rise: about 237,000 extra visitors in nine months.',
      learn: 'There was no new building. A story, a date and an invitation moved a continent’s worth of travel plans. That is entertainment-led tourism.' },
    { id: 'T-december', mood: 'Creativity brings visitors', tag: '116k', stop: 'December 2019: Ghana’s busiest December on record', tone: 'wonder',
      q: 'The Year of Return and December in GH turned music, parties and homecoming into a season. About how many international arrivals did Ghana record in December 2019?',
      opts: ['About 116,000', 'About 11,600', 'About 1.2 million', 'About 360,000'], ans: 0, big: '≈116,000',
      line: 'About 116,438, the highest December in recent history by the tourism authority’s count. Nigeria’s version, Detty December, was reported to bring in over US$220 million in 2023 (one report, not verified).',
      learn: 'A month of concerts, fashion and food became an economic season. The challenge now is to keep the visitors, not just the weeks.' },
    { id: 'T-mawazine', mood: 'Creativity brings visitors', tag: '3.75M', stop: 'Morocco’s Mawazine draws millions to a music festival', tone: 'wonder',
      q: 'Morocco’s Mawazine festival fills Rabat for nine days with over 100 artists. About how many people attended in 2025?',
      opts: ['About 3.75 million', 'About 375,000', 'About 37,500', 'About 37 million'], ans: 0, big: '≈3.75 million',
      line: 'About 3.75 million, the organisers’ figure for 2025. The organisers also claim a 22% rise in Rabat’s tourism revenue. Those are their own numbers, not an independent audit.',
      learn: 'One music festival can out-draw most museums and fill every hotel. Proof of impact is the missing piece.' },
    { id: 'T-jazz', mood: 'Creativity brings visitors', tag: 'R158M', stop: 'Cape Town Jazz Festival: R158 million spent, 1,059 jobs', tone: 'wonder',
      q: 'A peer-reviewed study of the 2009 Cape Town International Jazz Festival measured visitor and organiser spending of about:',
      opts: ['R158 million', 'R15.8 million', 'R1.58 billion', 'R158,000'], ans: 0, big: 'R158 million',
      line: 'About R158 million and about 1,059 jobs (Saayman and Rossouw, 2010). Government releases cite higher figures, including R522 million for 2013. It draws roughly 35,000 to 37,000 people a year.',
      learn: 'A two-day jazz festival can be a real industry. It is also one of the few African festivals anyone has measured properly.' },
    { id: 'T-rwanda', mood: 'Creativity brings visitors', tag: '10%', stop: 'Rwanda names baby gorillas at a ceremony, and shares tourism money', tone: 'hope',
      q: 'Since 2005 Rwanda has held Kwita Izina, a ceremony where baby mountain gorillas are named, like a naming day for a child. What share of tourism revenue goes to the communities beside the parks?',
      opts: ['10%', '1%', '30%', '50%'], ans: 0, big: '10%',
      line: '10%. Tourism brought in a record US$1.5 billion in 2024, about 9.8% of Rwanda’s economy. The ceremony itself is a performance, a festival and a reason to come.',
      learn: 'Rwanda turned a ritual into a global event, and it shares the income with the people who live next to the visitors.' },
    { id: 'X-music', mood: 'The money', tag: '78%', stop: 'South Africa earns about 78% of sub-Saharan recorded-music money', tone: 'gap',
      q: 'Which country earns the most from recorded music in sub-Saharan Africa, with roughly three-quarters of the region’s total?',
      opts: ['South Africa', 'Nigeria', 'Ghana', 'Kenya'], ans: 0, big: '≈78% of US$120m',
      line: 'South Africa: about 78% of the region’s US$120 million in 2025 (IFPI). Nigeria’s sound is everywhere, but its recorded-music revenue is a fraction. The whole region is around 0.4% of the world’s US$31.7 billion.',
      learn: 'The sound that goes furthest is not the one that earns the most at home. Fame and revenue are different things.' },
    { id: 'X-games', mood: 'The money', tag: '$368M', stop: 'Egypt leads African gaming revenue, ahead of Nigeria and South Africa', tone: 'gap',
      q: 'Which country had the biggest video-game market in Africa in 2024, ahead of Nigeria and South Africa?',
      opts: ['Egypt', 'Kenya', 'Morocco', 'Ghana'], ans: 0, big: 'about US$368 million',
      line: 'Egypt, about US$368 million in 2024, then Nigeria (US$300 million) and South Africa (US$278 million), according to Newzoo and Carry1st. Nigeria led in 2022. About 90% of the money is mobile.',
      learn: 'In games the leader changes year to year, and the money is on phones, not consoles. That is where a new Ghanaian studio can compete.' },
    { id: 'X-boxng', mood: 'The money', tag: '50%', stop: 'Nollywood earns only about half of Nigeria’s own box office', tone: 'gap',
      q: 'In the first half of 2024, about what share of Nigeria’s cinema box office went to Nollywood films?',
      opts: ['About 50%', 'About 10%', 'About 90%', 'About 25%'], ans: 0, big: '≈50%',
      line: 'About half. Hollywood films took the rest, and only four Nigerian films made the national top ten. Lagos alone made about 54% of the national box office.',
      learn: 'Even in the home of Nollywood, foreign films take half the cinema money. Ownership of the screen is as important as the story.' },
    { id: 'X-nolly', mood: 'The money', tag: '2,500', stop: 'Nollywood makes about 2,500 films a year', tone: 'wonder',
      q: 'Which country makes about 2,500 films a year, second in the world by number of films, behind only India?',
      opts: ['Nigeria', 'The United States', 'Egypt', 'China'], ans: 0, big: '≈2,500 films a year',
      line: 'Nigeria: Nollywood. Estimates of its value run from about US$600 million to US$6 billion depending on who counts, and piracy hides much of the real figure.',
      learn: 'It is one of the busiest film industries on Earth, built on tiny budgets, and nobody agrees what it earns. Measuring it is the first step to funding it.' },
    { id: 'X-burna', mood: 'The money', tag: '80,000', stop: 'Burna Boy sells out London Stadium', tone: 'wonder',
      q: 'In 2023 which African artist became the first to sell out London’s 80,000-seat stadium on his own? He did it again in 2024.',
      opts: ['Burna Boy', 'Wizkid', 'Davido', 'Tems'], ans: 0, big: '80,000 seats',
      line: 'Burna Boy, Nigeria, June 2023, and again in 2024. Tickets in 2024 ran from about £60 to £90, so a night like that is worth millions. Some reports put attendance nearer 60,000.',
      learn: 'One artist can fill a stadium in London. The tickets, the merchandise and the travel money mostly stay there.' },
    { id: 'X-cal', mood: 'The culture', tag: '13', stop: 'Ethiopia keeps its own calendar: 13 months', tone: 'wonder',
      q: 'Ethiopia has a calendar of 13 months. How far behind the Gregorian calendar the rest of the world uses is it?',
      opts: ['7 to 8 years', '2 years', '15 years', 'It is ahead'], ans: 0, big: '13 months',
      line: 'Seven years behind from September to December and eight years behind the rest of the year, because it dates the birth of Jesus differently. Ethiopians use it every day.',
      learn: 'Ethiopia was never colonised in the usual sense and kept its own calendar, its own script and its own coffee ceremony. Culture is the product.' },
    { id: 'X-coffin', mood: 'The culture', tag: 'Teshie', stop: 'Ghana’s fantasy coffins end up in museums', tone: 'wonder',
      q: 'Carpenters in Teshie, Accra, build funeral coffins shaped like fish, sneakers and lions. Museums in Paris and Brooklyn show them. Which people made them famous?',
      opts: ['The Ga', 'The Ashanti', 'The Ewe', 'The Dagomba'], ans: 0,
      line: 'The Ga of Accra. They call them proverbial coffins. One Teshie workshop ships up to 100 a year to Ghanaians abroad and collectors.',
      learn: 'A funeral tradition from your own city can end up on a museum wall abroad. The artists did not choose the price.' },
    { id: 'X-cabo', mood: 'The money', tag: '≈24%', stop: 'Cabo Verde: about a quarter of the economy is visitors', tone: 'gap',
      q: 'About a quarter of one island nation’s economy is what visitors spend. It sits in the Atlantic off West Africa. Which?',
      opts: ['Cabo Verde', 'Madagascar', 'Comoros', 'Guinea-Bissau'], ans: 0, big: '≈24% of GDP',
      line: 'Cabo Verde, about 24% of GDP in 2024. Seychelles is higher on some measures. A country of about 600,000 people runs largely on visitors.',
      learn: 'Tourism is not a side business in Africa. For some countries it is the economy.' },
    { id: 'X-danakil', mood: 'The beauty', tag: '34°C', stop: 'Dallol: neon sulphur pools in the Danakil Depression', tone: 'wonder',
      q: 'Neon yellow and green sulphur pools, salt plains, and one of the hottest places on Earth by average temperature (about 34°C all year). Where is this?',
      opts: ['Ethiopia', 'Namibia', 'Libya', 'Niger'], ans: 0, big: '≈34°C average',
      line: 'Dallol, in the Danakil Depression, Ethiopia, about 125 metres below sea level. Only small numbers come on guided trips, often with armed escorts.',
      learn: 'One of the most extraordinary landscapes on Earth is almost unvisited. The place exists. The product, the access and the safety have not been built.' },
    { id: 'X-timbuktu', mood: 'The culture', tag: '350k', stop: 'Librarians smuggled 350,000 Timbuktu manuscripts to safety', tone: 'cost',
      q: 'Timbuktu holds hundreds of thousands of centuries-old manuscripts. In 2012–13, as extremists took the city, librarians smuggled about how many to safety?',
      opts: ['About 350,000', 'About 3,500', 'About 35,000', 'About 3.5 million'], ans: 0, big: '≈350,000',
      line: 'About 350,000, by boat and car to Bamako, according to the accounts. About 4,000 were burned or stolen. The first have only recently started going home.',
      learn: 'Africa’s written history is bigger than most of the world knows, and it was saved by a few people with no budget.' }
  ];

  // ---- connect-the-pictures rounds (the childhood game): drag a line from a picture to its country ----
  var MATCH_EASY = { id: 'M-symbols', mood: 'The symbols', tag: '7', stop: 'You matched Africa’s landmarks to their countries', tone: 'wonder', ans: 'M', need: 5, decoys: ['Egypt'],
    q: 'Connect each picture to its country.',
    match: [{ art: 'renaissance', name: 'African Renaissance Monument, Dakar', country: 'Senegal' }, { art: 'arch22', name: 'Arch 22, Banjul', country: 'The Gambia' }, { art: 'accra', name: 'Independence Arch, Accra', country: 'Ghana' }, { art: 'djenne', name: 'Great Mosque of Djenné', country: 'Mali' }, { art: 'lalibela', name: 'Rock-hewn churches of Lalibela', country: 'Ethiopia' }, { art: 'zimbabwe', name: 'Great Zimbabwe', country: 'Zimbabwe' }, { art: 'meroe', name: 'The pyramids of Meroë', country: 'Sudan' }],
    line: 'Egypt was the decoy: Sudan has over 200 pyramids, more than Egypt. Ghana’s own Black Star Square was reported crumbling in 2023, and Djenné’s mosque is re-plastered by hand every year to survive.',
    learn: 'Monuments and symbols are Africa’s oldest creative industry. Building them, and keeping them standing, is a tourism investment. Without it they crumble, and the story goes with them.' };
  var MATCH_HARD = { id: 'M-hard', mood: 'The test', tag: 'Hard', stop: 'You matched four landmarks to their country and their crowd', tone: 'gap', ans: 'M', need: 3, needAll: 6, decoys: ['Morocco'],
    q: 'The hard one, part 1. Connect each landmark to its country.',
    match: [{ art: 'pyramid', name: 'The Great Pyramid, Giza', country: 'Egypt' }, { art: 'capecoast', name: 'Cape Coast Castle', country: 'Ghana' }, { art: 'zimbabwe', name: 'Great Zimbabwe', country: 'Zimbabwe' }, { art: 'lalibela', name: 'Lalibela’s rock churches', country: 'Ethiopia' }],
    then: { mood: 'The visitors', q: 'Part 2. Connect each landmark to how many visitors it gets a year.', need: 3, decoys: ['About 500,000'],
      match: [{ art: 'pyramid', name: 'The Great Pyramid, Giza', country: 'About 2.5 million' }, { art: 'capecoast', name: 'Cape Coast Castle', country: 'About 120,000' }, { art: 'zimbabwe', name: 'Great Zimbabwe', country: 'About 78,000' }, { art: 'lalibela', name: 'Lalibela', country: 'About 40,000' }] },
    line: 'Giza is about 2.5 million visitors a year (in 2016 its tickets brought in about EGP 47 million on 1.57 million visits). Cape Coast Castle drew about 120,000 in 2024. Great Zimbabwe reported about 78,000. Lalibela about 40,000 a year before the conflict. In Accra, the Nkrumah park took about GH¢10 million from 266,000 visitors in 2025.',
    learn: 'A landmark earns from visitors, tickets and what they spend nearby. Ghana’s castles run on a fraction of Giza’s crowd, and their own agency has said it lacks the money to conserve them. Counting, caring for and marketing them is the investment.' };

  // the childhood game opens (round 1) and the hard one is round 4; the fact questions rotate in the other rounds
  var ALLQ = SLOTS[0].concat(SLOTS[1], SLOTS[2], SLOTS[3], SLOTS[4], EXTRA);
  function pool(ids) { return ids.map(function (id) { return ALLQ.filter(function (q) { return q.id === id; })[0]; }).filter(Boolean); }
  // round 2: creativity brings visitors; round 3: who earns what in the creative economy; round 5: the horizon
  SLOTS = [[MATCH_EASY],
    pool(['T-return', 'T-december', 'T-mawazine', 'T-jazz', 'T-rwanda', 'W-travel', 'G-travel', 'G-money', 'G-sa', 'G-kenya', 'L-accra', 'L-table', 'L-renaissance', 'L-arch22', 'X-cabo', 'X-danakil', 'X-coffin', 'X-cal', 'X-timbuktu', 'W-pyramid', 'W-kili', 'W-congo', 'W-fest', 'D-gorilla', 'D-ghana']),
    pool(['C-rights', 'C-piracy', 'C-heritage', 'D-screens', 'X-music', 'X-games', 'X-boxng', 'X-nolly', 'X-burna', 'X-song', 'G-music', 'G-fashion', 'W-music', 'W-books', 'W-film', 'W-grammy', 'W-afro', 'G-young', 'G-size']),
    [MATCH_HARD], pool(['H-jobs', 'H-games', 'H-streams', 'H-mice', 'H-gem', 'H-lagos', 'H-scale'])];
  function drawRounds() {
    var force = (location.search.match(/[?&]p=([\d,]+)/) || [])[1], f = force ? force.split(',').map(Number) : null;
    return SLOTS.map(function (v, k) { return v[f && f[k] < v.length ? f[k] : Math.floor(Math.random() * v.length)]; });
  }
  var ROUNDS = drawRounds(); window.__wgRounds = ROUNDS;   // exposed for the checks only
  var TOTAL = ROUNDS.length, state = { i: 0, answers: [], right: [], name: '', code: '' };

  function h(tag, attrs, kids) { var e = doc.createElement(tag); if (attrs) Object.keys(attrs).forEach(function (k) { if (k === 'text') e.textContent = attrs[k]; else if (k === 'html') e.innerHTML = attrs[k]; else e.setAttribute(k, attrs[k]); }); (kids || []).forEach(function (c) { if (c) e.appendChild(c); }); return e; }
  function clear() { while (root.firstChild) root.removeChild(root.firstChild); }
  function s(name) { if (SFX && SFX[name]) { try { SFX[name](); } catch (e) {} } }
  function esc(x) { return String(x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function store(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }

  // ---- intro: name and code (from the onboarding if it was done on this phone) ----
  function intro() {
    var L = null; try { L = JSON.parse(load('cca-last') || 'null'); } catch (e) {}
    var first = (L && L.rec && L.rec.first_name) || '', code = (L && L.rec && L.rec.code) || '';
    clear(); doc.body.className = 'wg intro';
    root.appendChild(h('p', { class: 'wg-kicker', text: 'CCA 2026 · Welcome game' }));
    root.appendChild(h('h1', { class: 'wg-title', html: 'CCA <em>Tourist Trap</em>' }));
    root.appendChild(h('p', { class: 'wg-lead', text: 'How Africa’s creativity brings the world to Africa, and who gets paid. Five rounds, from wonder to work.' }));
    root.appendChild(h('p', { class: 'wg-prize', html: '<b>5 for 5 enters the prize draw.</b> Drawn live on the main stage.' }));
    var f = h('div', { class: 'wg-form' }, [
      h('label', { for: 'wg-name', text: 'Your first name' }), h('input', { id: 'wg-name', type: 'text', maxlength: '40', autocomplete: 'given-name', value: first }),
      h('label', { for: 'wg-code', text: 'Your code from the first part (if you have it)' }), h('input', { id: 'wg-code', type: 'text', inputmode: 'numeric', maxlength: '4', value: code })
    ]);
    root.appendChild(f);
    var go = h('button', { type: 'button', class: 'wg-btn', text: 'Start' });
    go.addEventListener('click', function () {
      var n = doc.getElementById('wg-name').value.trim();
      if (!n) { doc.getElementById('wg-name').focus(); doc.getElementById('wg-name').classList.add('bad'); return; }
      state.name = n; state.code = doc.getElementById('wg-code').value.trim(); s('tick'); round(0);
    });
    root.appendChild(go);
    root.appendChild(h('a', { class: 'wg-credit-link', href: 'credits.html', text: 'Photo credits' }));
  }

  // ---- a round ----
  function meta(i) {
    var m = h('div', { class: 'wg-meta' }, [h('span', { class: 'wg-count', html: ('0' + (i + 1)).slice(-2) + '<i> / 0' + TOTAL + '</i>' })]);
    var t = h('span', { class: 'wg-ticks', 'aria-hidden': 'true' }); for (var k = 0; k < TOTAL; k++) t.appendChild(h('i', { class: k < i ? (state.right[k] ? 'ok' : 'miss') : k === i ? 'now' : '' })); m.appendChild(t); return m;
  }
  function round(i) {
    state.i = i; var R = ROUNDS[i]; clear(); doc.body.className = 'wg play';
    root.appendChild(meta(i));
    root.appendChild(h('p', { class: 'wg-mood', text: R.mood }));
    root.appendChild(h('h2', { class: 'wg-q', text: R.q }));
    if (R.art && pic(R.art)) root.appendChild(h('div', { class: 'wg-art', html: pic(R.art) }));
    var area = h('div', { class: 'wg-area' }); root.appendChild(area);
    options(area, R, i);
  }
  // ---- the matching board ----
  var NS = 'http://www.w3.org/2000/svg';
  function shuffle(a) { a = a.slice(); for (var k = a.length - 1; k > 0; k--) { var j = Math.floor(Math.random() * (k + 1)), t = a[k]; a[k] = a[j]; a[j] = t; } return a; }
  function matchRound(area, R, i, carry) {
    var pairs = R.match, decoys = R.decoys || [], order = shuffle(pairs.concat(decoys).map(function (_, k) { return k; })), link = {}, pend = null, drag = null;
    var wrap = h('div', { class: 'wg-match' }), svg = doc.createElementNS(NS, 'svg'); svg.setAttribute('class', 'wg-lines');
    var left = h('div', { class: 'wg-mcol' }), right = h('div', { class: 'wg-mcol' }), lc = [], rc = [], locked = false;
    pairs.forEach(function (P, k) { var c = h('button', { type: 'button', class: 'wg-mc', 'aria-label': 'Picture ' + (k + 1), html: '<span class="wg-art">' + pic(P.art) + '</span>' }); lc.push(c); left.appendChild(c); });
    order.forEach(function (k, pos) { var c = h('button', { type: 'button', class: 'wg-mr', text: k < pairs.length ? pairs[k].country : decoys[k - pairs.length] }); rc.push(c); right.appendChild(c); });
    wrap.appendChild(svg); wrap.appendChild(left); wrap.appendChild(right);
    var go = h('button', { type: 'button', class: 'wg-btn', text: 'Drag a line, or tap both', disabled: 'disabled' });
    area.appendChild(wrap); area.appendChild(go);
    function mid(el, side) { var r = el.getBoundingClientRect(), w = wrap.getBoundingClientRect(); return { x: (side === 'r' ? r.right : r.left) - w.left, y: r.top + r.height / 2 - w.top }; }
    function line(a, b, cls) { var l = doc.createElementNS(NS, 'line'); l.setAttribute('x1', a.x); l.setAttribute('y1', a.y); l.setAttribute('x2', b.x); l.setAttribute('y2', b.y); l.setAttribute('class', cls || ''); svg.appendChild(l); }
    function paint(extraTo) {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      Object.keys(link).forEach(function (k) { var ok = locked ? (order[link[k]] === +k ? ' good' : ' bad') : ''; line(mid(lc[k], 'r'), mid(rc[link[k]], 'l'), 'set' + ok); });
      if (extraTo && drag !== null) line(mid(lc[drag], 'r'), extraTo, 'live');
      lc.forEach(function (c, k) { c.classList.toggle('sel', !locked && ((pend && pend.side === 'l' && pend.i === k) || drag === k)); c.classList.toggle('done', link[k] !== undefined); });
      rc.forEach(function (c, pos) { var used = Object.keys(link).some(function (k) { return link[k] === pos; }); c.classList.toggle('sel', !locked && pend && pend.side === 'r' && pend.i === pos); c.classList.toggle('done', used); });
      go.disabled = locked || Object.keys(link).length < pairs.length; go.textContent = go.disabled && !locked ? 'Drag a line, or tap both' : 'Lock it in';
    }
    function connect(k, pos) { Object.keys(link).forEach(function (j) { if (+j === k || link[j] === pos) delete link[j]; }); link[k] = pos; pend = null; s('tick'); paint(); }
    function pick(side, idx) {
      if (locked) return;
      if (pend && pend.side !== side) { connect(side === 'l' ? idx : pend.i, side === 'r' ? idx : pend.i); return; }
      pend = (pend && pend.side === side && pend.i === idx) ? null : { side: side, i: idx }; paint();
    }
    lc.forEach(function (c, k) {
      c.addEventListener('pointerdown', function (e) {
        if (locked) return; drag = k; c.setPointerCapture && c.setPointerCapture(e.pointerId); e.preventDefault(); var moved = false;
        var w = wrap.getBoundingClientRect();
        function move(ev) { moved = true; paint({ x: ev.clientX - w.left, y: ev.clientY - w.top }); }
        function up(ev) {
          c.removeEventListener('pointermove', move); c.removeEventListener('pointerup', up); c.removeEventListener('pointercancel', up);
          var el = doc.elementFromPoint(ev.clientX, ev.clientY), pos = rc.indexOf(el && el.closest ? el.closest('.wg-mr') : null); drag = null;
          if (moved && pos >= 0) connect(k, pos); else if (!moved) pick('l', k); else paint();
        }
        c.addEventListener('pointermove', move); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
      });
    });
    rc.forEach(function (c, pos) { c.addEventListener('click', function () { pick('r', pos); }); });
    go.addEventListener('click', function () {
      locked = true; var right_n = 0; pairs.forEach(function (P, k) { if (order[link[k]] === k) right_n++; });
      lc.concat(rc).forEach(function (c) { c.disabled = true; }); go.remove(); paint(); s('lock');
      var here = pairs.map(function (P, k) { return { P: P, got: rc[link[k]].textContent, ok: order[link[k]] === k }; });
      if (R.then && !carry) {   // part 1 done: a short result slide, then the second board for the same landmarks
        setTimeout(function () {
          var q = root.querySelector('.wg-q'); if (q) q.classList.add('small');
          var pnl = h('div', { class: 'wg-reveal ok tone-' + R.tone }), miss = here.filter(function (x) { return !x.ok; });
          pnl.appendChild(h('p', { class: 'wg-verdict', text: 'Part 1 \u00b7 ' + right_n + ' of ' + pairs.length }));
          var pl = h('ul', { class: 'wg-pairs' }); if (!miss.length) pl.appendChild(h('li', { class: 'ok', text: '\u2713 Every one right.' })); miss.forEach(function (x) { pl.appendChild(h('li', { class: 'miss', text: '\u2717 ' + x.P.name + ': ' + x.P.country })); }); pnl.appendChild(pl);
          pnl.appendChild(h('p', { class: 'wg-line', text: 'Now count the crowds. How many people visit each one in a year?' }));
          var go2 = h('button', { type: 'button', class: 'wg-btn', text: 'Next: the visitors' });
          go2.addEventListener('click', function () { s('tick'); var q2 = root.querySelector('.wg-q'), m2 = root.querySelector('.wg-mood'); if (q2) { q2.textContent = R.then.q; q2.classList.remove('small'); } if (m2) m2.textContent = R.then.mood; area.innerHTML = ''; matchRound(area, R.then, i, { R: R, right: right_n, pairs: here }); });
          pnl.appendChild(go2); area.innerHTML = ''; area.appendChild(pnl);
        }, 1100);
        return;
      }
      if (carry) { var tot = carry.right + right_n; settle(area, carry.R, i, tot >= carry.R.needAll, { guess: tot, pairs: carry.pairs.concat(here) }); return; }
      settle(area, R, i, right_n >= R.need, { guess: right_n, pairs: here });
    });
    function fit() {   // size the rows so the whole board plus the button fits the screen
      var top = wrap.getBoundingClientRect().top, nl = pairs.length, nr = order.length;
      var gap = nr > 5 ? 6 : 8, H = Math.max(190, Math.min(nl * 66 + gap * (nl - 1), (window.innerHeight || 600) - top - go.offsetHeight - 40));
      var rowL = (H - gap * (nl - 1)) / nl, wl = Math.max(60, Math.min(96, Math.round(rowL * 1.9)));
      wrap.style.setProperty('--mh', Math.round(H) + 'px'); wrap.style.setProperty('--mg', gap + 'px'); wrap.style.gridTemplateColumns = wl + 'px 1fr';
    }
    window.addEventListener('resize', function () { fit(); paint(); });
    setTimeout(function () { fit(); paint(); }, 30); setTimeout(function () { fit(); paint(); }, 400);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { fit(); paint(); });
  }

  function options(area, R, i) {
    if (R.match) return matchRound(area, R, i);
    var box = h('div', { class: 'wg-opts' });
    R.opts.forEach(function (o, k) {
      var b = h('button', { type: 'button', class: 'wg-opt' }, [h('span', { text: o })]);
      b.addEventListener('click', function () { lock(box, b, k, i); }); box.appendChild(b);
    });
    area.appendChild(box);
  }
  function lock(box, btn, k, i) {
    [].slice.call(box.children).forEach(function (c) { c.disabled = true; c.classList.add(c === btn ? 'locked' : 'fade'); });
    s('lock'); settle(box.parentNode, ROUNDS[i], i, k === ROUNDS[i].ans, { pick: k });
  }
  // the beat: locked, a short drum roll, then the reveal
  function settle(area, R, i, ok, extra) {
    state.answers[i] = extra.pick !== undefined ? extra.pick : extra.guess; state.right[i] = ok;
    var n = 0, roll = setInterval(function () { n++; s('tick'); if (n >= (calm ? 1 : 4)) { clearInterval(roll); setTimeout(function () { reveal(area, R, i, ok, extra); }, 200); } }, 190);
  }
  function reveal(area, R, i, ok, extra) {
    s(ok ? 'chime' : 'miss'); if (R.tone === 'cost') setTimeout(function () { s('cliff'); }, 500);
    var p = h('div', { class: 'wg-reveal ' + (ok ? 'ok' : 'miss') + ' tone-' + R.tone });
    p.appendChild(h('p', { class: 'wg-verdict', text: R.match ? (ok ? 'Correct' : 'Not quite') + ' · ' + extra.guess + ' of ' + (R.match.length + (R.then ? R.then.match.length : 0)) : (ok ? 'Correct' : 'Not quite') }));
    if (R.match) { var ul = h('ul', { class: 'wg-pairs' }), bad = extra.pairs.filter(function (x) { return !x.ok; }); if (!bad.length) ul.appendChild(h('li', { class: 'ok', text: '\u2713 Every one right.' })); bad.slice(0, 3).forEach(function (x) { ul.appendChild(h('li', { class: 'miss', text: '\u2717 ' + x.P.name + ': ' + x.P.country })); }); if (bad.length > 3) ul.appendChild(h('li', { class: 'miss', text: '+ ' + (bad.length - 3) + ' more' })); p.appendChild(ul); }
    else if (!ok && !R.list) p.appendChild(h('p', { class: 'wg-you', text: 'The answer: ' + R.opts[R.ans].split(' \u00b7 ')[0] + '.' }));
    if (R.big) p.appendChild(h('p', { class: 'wg-big', text: R.big }));
    if (R.bars) { var bx = h('div', { class: 'wg-bars' }); R.bars.forEach(function (b) { var w = Math.round((13 - b[1]) / 12 * 100); bx.appendChild(h('div', { class: 'wg-bar' + (b[1] === 1 ? ' top' : '') }, [h('span', { class: 'wg-bl', text: b[0] }), h('span', { class: 'wg-bt' }, [h('i', { style: 'width:' + w + '%' })]), h('span', { class: 'wg-bn', text: 'No. ' + b[1] })])); }); p.appendChild(bx); }
    if (R.list && !ok) { var lu = h('ul', { class: 'wg-pairs wg-list' }); R.list.forEach(function (x) { lu.appendChild(h('li', {}, [h('b', { text: x[0] }), doc.createTextNode(': ' + x[1])])); }); p.appendChild(lu); }
    p.appendChild(h('p', { class: 'wg-line', text: R.line }));
    p.appendChild(h('p', { class: 'wg-learn', html: '<b>What this shows</b> ' + esc(R.learn) }));
    var nx = h('button', { type: 'button', class: 'wg-btn', text: i + 1 < TOTAL ? 'Next' : 'Where does that leave us?' });
    nx.addEventListener('click', function () { s('tick'); if (i + 1 < TOTAL) round(i + 1); else finish(); });
    p.appendChild(nx); area.innerHTML = ''; area.appendChild(p);
    var q = root.querySelector('.wg-q'); if (q) q.classList.add('small');
  }

  // ---- the end: the timeline, the score, the prize ----
  function finish() {
    var score = state.right.filter(Boolean).length, perfect = score === TOTAL;
    clear(); doc.body.className = 'wg end';
    root.appendChild(h('p', { class: 'wg-kicker', text: 'From wonder to work' }));
    root.appendChild(h('h2', { class: 'wg-final', html: perfect ? '5 for 5.<br><em>You\u2019re in the draw.</em>' : score + ' for 5.<br><em>Thanks for playing.</em>' }));
    var tl = h('ol', { class: 'wg-tl' });
    ROUNDS.forEach(function (R, k) { tl.appendChild(h('li', { class: state.right[k] ? 'lit' : 'dim' }, [h('b', { text: R.tag }), h('span', { text: R.stop })])); });
    root.appendChild(tl);
    root.appendChild(h('p', { class: 'wg-note', text: 'Africa\u2019s creativity already brings the world to Africa. The counting, the money and the ownership have not caught up. That is the work.' }));
    var pl = h('div', { class: 'wg-pledge' }, [h('label', { for: 'wg-pl', text: 'One thing I will do about it' }), h('input', { id: 'wg-pl', type: 'text', maxlength: '140', placeholder: 'Optional' })]);
    var pb = h('button', { type: 'button', class: 'wg-btn small', text: 'Add my pledge' }); pl.appendChild(pb); root.appendChild(pl);
    var st = h('p', { class: 'wg-sent', text: state.name + (state.code ? ' \u00b7 ' + state.code : '') }); root.appendChild(st);
    if (perfect) { s('boom'); if (!calm) setTimeout(function () { if (window.CCAConfetti) window.CCAConfetti(); }, 300); }
    var rec = send(score, st, perfect);
    pb.addEventListener('click', function () { var t = doc.getElementById('wg-pl').value.trim(); if (!t) return; pb.disabled = true; pb.textContent = 'Added'; pledge(rec, t); });
  }
  function pledge(rec, text) {
    var url = window.CCA_COLLECT_URL; store('cca-pledge', text); if (!url) return;
    fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ id: rec.id + '-p', update: rec.id, game: 'welcome', pledge: text }), keepalive: true }).catch(function () {});
  }
  function send(score, st, perfect) {
    var rec = { id: 'g' + Date.now() + Math.random().toString(36).slice(2, 6), game: 'welcome', time: new Date().toISOString(), name: state.name, code: state.code, score: score, answers: state.right.map(function (r) { return r ? '1' : '0'; }).join(''), questions: ROUNDS.map(function (R) { return R.id; }).join(',') };
    store('cca-game-last', JSON.stringify(rec));
    var url = window.CCA_COLLECT_URL; if (!url) { st.textContent += '  ·  Screenshot this to show your score.'; return rec; }
    fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(rec), keepalive: true }).then(function (r) { if (!r.ok) throw new Error('x'); return r.json(); }).then(function (j) { if (!j || j.ok !== true) throw new Error('x'); st.textContent += '  ·  Your score has been sent.'; })
      .catch(function () { st.textContent += '  ·  Not sent yet: please screenshot this screen.'; });
    return rec;
  }

  // a small burst for 5 for 5, in the CCA colours (same as the onboarding ending)
  window.CCAConfetti = window.CCAConfetti || function () {
    var cv = doc.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:9999';
    var dpr = Math.min(window.devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; doc.body.appendChild(cv);
    var ctx = cv.getContext('2d'); if (!ctx) return; ctx.scale(dpr, dpr);
    var cols = ['#D9252B', '#CC3C3C', '#4F8B4F', '#E2AC4A', '#CC9C54', '#111111'], P = [], i;
    for (i = 0; i < 150; i++) { var side = i % 3, a = -Math.PI / 2 + (Math.random() - 0.5) * 1.7, sp = 8 + Math.random() * 9; P.push({ x: side === 0 ? W * 0.12 : side === 1 ? W * 0.88 : W * 0.5, y: H * 0.6, vx: Math.cos(a) * sp * (side === 0 ? 1.15 : side === 1 ? -1.15 : (Math.random() - 0.5) * 1.5), vy: Math.sin(a) * sp, w: 6 + Math.random() * 7, h: 9 + Math.random() * 9, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.4, c: cols[i % cols.length] }); }
    var t0 = Date.now(); (function frame() { var el = Date.now() - t0, alive = false; ctx.clearRect(0, 0, W, H); P.forEach(function (p) { p.vy += 0.28; p.vx *= 0.992; p.x += p.vx; p.y += p.vy; p.r += p.vr; var f = el > 2900 ? Math.max(0, (3800 - el) / 900) : 1; if (p.y < H + 30 && f > 0) { alive = true; ctx.save(); ctx.globalAlpha = f; ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore(); } }); if (alive && el < 3800) requestAnimationFrame(frame); else if (cv.parentNode) cv.parentNode.removeChild(cv); })();
  };

  intro();
})();
