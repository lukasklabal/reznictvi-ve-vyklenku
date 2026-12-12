/* Řeznictví Ve Výklenku · recepty k hotovým jídlům z plánovače.
   Používá je js/skladba.js (okno receptu) a tools/og.html (náhledy do chatu).

   Suroviny: [název, množství na jednu dospělou porci, jednotka, kde koupit]
     - číslo se násobí počtem osob; text (např. 'dle chuti') zůstává, jak je
     - jednotky: g, ml, ks, str (stroužek), kra (krajíc), lz (lžíce), lzc (lžička),
       kul (kulička), sn (snítka), list
     - kde koupit: s = u nás v řeznictví, a = u pultu podle denní nabídky, e = doma nebo jinde
   Množství masa a hlavních surovin jsou stejná jako v nákupním seznamu (MEALS v js/skladba.js).
   Kroky: { h: nadpis, p: text, min: minutka (nepovinné), t: teplota (nepovinné) }
   Čas: total = celkem v minutách, work = z toho práce. Náročnost 1 až 3. */
window.VVRecipes = {
  svickova: {
    total: 210, work: 50, level: 2,
    lead: 'Hovězí zadní pomalu dušené na kořenové zelenině. Omáčka sladkokyselá, hladká jako samet. Neděle, jak má být.',
    ing: [
      ['Hovězí zadní (spodní šál nebo falešná svíčková)', 300, 'g', 's'],
      ['Slanina na prošpikování', 20, 'g', 's'],
      ['Nové koření', 1.5, 'kul', 's'],
      ['Celý pepř', 2.5, 'kul', 's'],
      ['Bobkový list', .75, 'list', 's'],
      ['Mrkev', 60, 'g', 'e'],
      ['Petržel (kořen)', 40, 'g', 'e'],
      ['Celer', 50, 'g', 'e'],
      ['Cibule', .5, 'ks', 'e'],
      ['Máslo nebo sádlo', 10, 'g', 'e'],
      ['Plnotučná hořčice', .25, 'lz', 'e'],
      ['Ocet', .5, 'lz', 'e'],
      ['Cukr krupice', .25, 'lz', 'e'],
      ['Hovězí vývar nebo voda', 125, 'ml', 'e'],
      ['Smetana ke šlehání 31–33 %', 80, 'ml', 'e'],
      ['Citron', .125, 'ks', 'e'],
      ['Houskový knedlík', .25, 'ks', 'e'],
      ['Brusinky a šlehačka na ozdobu', 'dle chuti', '', 'e']
    ],
    steps: [
      { h: 'Připravte maso', p: 'Maso očistěte od blan a šlach. Slaninu nakrájejte na proužky a tenkým nožem je protáhněte masem po směru vláken. Osolte, opepřete a potřete hořčicí.' },
      { h: 'Nakrájejte zeleninu', p: 'Mrkev, petržel a celer oloupejte a nakrájejte na kostky kolem 1 cm, cibuli na plátky. Kdo má čas, nechá maso se zeleninou, kořením a octem přes noc v lednici. Chuť bude hlubší.' },
      { h: 'Zprudka opečte', p: 'V pekáči nebo širokém hrnci rozehřejte máslo a maso opečte ze všech stran dohněda. Pak ho vyndejte stranou.', min: 8 },
      { h: 'Orestujte zeleninu', p: 'Na výpeku opékejte zeleninu s cibulí, až zezlátne. Přisypte cukr, nechte ho lehce zkaramelizovat a podlijte octem. Přidejte nové koření, pepř a bobkový list.', min: 10 },
      { h: 'Pomalu duste', p: 'Vraťte maso, podlijte vývarem zhruba do poloviny jeho výšky, přikryjte a pečte v troubě dvě až dvě a půl hodiny. Každou půlhodinu maso obraťte a podle potřeby podlijte.', min: 150, t: '160 °C' },
      { h: 'Rozmixujte omáčku', p: 'Měkké maso vyndejte a nechte odpočinout pod alobalem. Ze zeleniny vylovte bobkový list a kuličky koření, přilijte trochu vývaru a ponorným mixérem rozmixujte dohladka.' },
      { h: 'Dochuťte smetanou', p: 'Vmíchejte smetanu a pár minut povařte. Dochuťte solí, cukrem, citronovou šťávou a případně hořčicí. Omáčka má být jemně sladkokyselá. Pro sametovou hladkost ji přeceďte.', min: 5 },
      { h: 'Krájejte napříč vlákny', p: 'Maso nakrájejte na plátky silné asi centimetr, vždy napříč vlákny. Podávejte s knedlíkem, polité omáčkou, s kolečkem citronu, lžící šlehačky a brusinkami.' }
    ],
    tip: 'Omáčku dochucujte postupně a mezi tím ochutnávejte. Kyselost dodá citron a ocet, sladkost cukr. Nejlepší je, když ani jedno nepřebíjí.'
  },

  gulas: {
    total: 190, work: 35, level: 1,
    lead: 'Kližka, hromada cibule a dvě a půl hodiny na mírném ohni. Hustotu omáčce dá cibule a kolagen z masa, ne mouka.',
    ing: [
      ['Hovězí kližka', 300, 'g', 's'],
      ['Sádlo', 15, 'g', 's'],
      ['Sladká mletá paprika', .5, 'lz', 's'],
      ['Pálivá mletá paprika', .125, 'lzc', 's'],
      ['Kmín', .25, 'lzc', 's'],
      ['Sušená majoránka', .25, 'lz', 's'],
      ['Cibule', 150, 'g', 'e'],
      ['Česnek', 1, 'str', 'e'],
      ['Rajčatový protlak', .25, 'lz', 'e'],
      ['Voda nebo hovězí vývar', 200, 'ml', 'e'],
      ['Sůl a čerstvě mletý pepř', 'dle chuti', '', 'e'],
      ['Chléb k podávání', 'čerstvý', '', 'a']
    ],
    steps: [
      { h: 'Nakrájejte maso a cibuli', p: 'Kližku nakrájejte na kostky asi 3 cm a osušte papírovou utěrkou. Cibuli nakrájejte nadrobno.' },
      { h: 'Cibule je základ', p: 'V hrnci se silným dnem rozpusťte sádlo a cibuli na něm pomalu opékejte za častého míchání, až zhnědne do tmavě zlatova. Nespěchejte, tady vzniká chuť celého guláše.', min: 20 },
      { h: 'Opečte maso', p: 'Přidejte maso, osolte ho a opékejte, dokud nepustí šťávu a ta se zase nevypeče.', min: 10 },
      { h: 'Paprika mimo oheň', p: 'Hrnec stáhněte z plotny a vmíchejte sladkou i pálivou papriku, kmín a protlak. Na rozpáleném tuku by paprika zhořkla. Hned podlijte trochou vody.' },
      { h: 'Duste doměkka', p: 'Přikryjte a na mírném ohni duste dvě až dvě a půl hodiny. Podlévejte jen tolik, aby maso bylo ponořené zhruba napůl, a občas zamíchejte.', min: 150 },
      { h: 'Dochuťte', p: 'Až maso povolí, přidejte prolisovaný česnek a majoránku promnutou v dlaních. Osolte, opepřete a nechte bez pokličky provařit, až omáčka zhoustne.', min: 10 },
      { h: 'Nechte odpočinout', p: 'Guláš nechte aspoň čtvrt hodiny stát, druhý den je ještě lepší. Podávejte s čerstvým chlebem a cibulí nakrájenou na kolečka.' }
    ],
    tip: 'Kližka je plná kolagenu. Dlouhým dušením se rozpustí, maso změkne a omáčka zhoustne sama od sebe.'
  },

  rizek: {
    total: 55, work: 40, level: 2,
    lead: 'Tenký a šťavnatý, se zlatým obalem, který se zvlní a odstoupí od masa. Tajemství je v sádle a v tom, že obal nemačkáte.',
    ing: [
      ['Vepřová kotleta bez kosti nebo kýta', 300, 'g', 's'],
      ['Sádlo na smažení', 50, 'g', 's'],
      ['Hladká mouka', 20, 'g', 'e'],
      ['Vejce', .5, 'ks', 'e'],
      ['Mléko', .5, 'lz', 'e'],
      ['Strouhanka', 40, 'g', 'e'],
      ['Sůl a pepř', 'dle chuti', '', 'e'],
      ['Brambory', 250, 'g', 'e'],
      ['Máslo', 10, 'g', 'e'],
      ['Nasekaná petrželka', 'hrst', '', 'e'],
      ['Citron', .25, 'ks', 'e']
    ],
    steps: [
      { h: 'Nakrájejte a naklepejte', p: 'Maso nakrájejte na plátky silné asi centimetr a okraje několikrát nařízněte, aby se při smažení nekroutily. Přes potravinovou fólii je naklepejte na půl centimetru.' },
      { h: 'Postavte brambory', p: 'Brambory oloupejte, nakrájejte na stejně velké kusy a vařte v osolené vodě doměkka.', min: 20 },
      { h: 'Trojobal', p: 'Na tři talíře dejte mouku, vejce rozšlehaná s mlékem a špetkou soli a strouhanku. Plátky osolte, opepřete a obalte postupně ve všech třech. Strouhanku jen lehce přiklepněte, nemačkejte ji.' },
      { h: 'Rozpalte sádlo', p: 'V široké pánvi rozehřejte sádlo tak, aby ho bylo asi na prst. Má správnou teplotu, když v něm kousek strouhanky hned zasyčí a zezlátne.', t: '170 °C' },
      { h: 'Smažte a kolébejte', p: 'Řízky smažte 3 až 4 minuty z každé strany. Pánví jemně kolébejte, ať se horký tuk přelévá přes horní stranu. Obal se pak zvlní a odstoupí od masa.', min: 4 },
      { h: 'Nechte okapat', p: 'Hotové řízky položte na mřížku nebo papírovou utěrku, aby tuk okapal a spodek zůstal křupavý.' },
      { h: 'Na talíř', p: 'Brambory sceďte a promíchejte s máslem a petrželkou. Řízek podávejte s plátkem citronu.' }
    ],
    tip: 'Smažte jen tolik řízků, kolik se jich vejde vedle sebe. V přeplněné pánvi sádlo vychladne a obal nasákne tukem.'
  },

  steak: {
    total: 60, work: 15, level: 2,
    lead: 'Kus poctivé roštěné, rozpálená pánev a máslo s česnekem a bylinkami. Samotné pečení trvá deset minut. Zbytek je odvaha nechat maso být.',
    ing: [
      ['Hovězí roštěná, steak silný 2,5 cm', 300, 'g', 's'],
      ['Hrubá sůl', 'dle chuti', '', 's'],
      ['Čerstvě mletý pepř', 'dle chuti', '', 's'],
      ['Olej, který snese vysokou teplotu', .25, 'lz', 'e'],
      ['Máslo', 15, 'g', 'e'],
      ['Česnek', 1, 'str', 'e'],
      ['Rozmarýn nebo tymián', .5, 'sn', 'e']
    ],
    steps: [
      { h: 'Pokojová teplota', p: 'Maso vyndejte z lednice 45 minut předem, ať se prohřeje na pokojovou teplotu. Pak ho osušte papírovou utěrkou. Suchý povrch se lépe opeče.', min: 45 },
      { h: 'Rozpalte pánev', p: 'Litinovou nebo silnou ocelovou pánev s trochou oleje rozpalte, dokud olej nezačne slabě kouřit.' },
      { h: 'Osolte a pokládejte', p: 'Steak osolte hrubou solí těsně před pečením, položte do pánve a chvíli s ním nehýbejte, ať se vytvoří kůrčička.' },
      { h: 'Opékejte a obracejte', p: 'Pečte celkem 6 až 8 minut podle tloušťky. Obracejte každou minutu, maso se propeče rovnoměrně.', min: 7 },
      { h: 'Máslo, česnek, bylinky', p: 'Poslední dvě minuty přidejte máslo, rozmáčknutý stroužek česneku a bylinky. Pánev nakloňte a pěnivé máslo přelévejte lžící přes steak.', min: 2 },
      { h: 'Hlídejte jádro', p: 'S teploměrem máte jistotu. Vyndejte ho při 52 °C pro krvavý, 55 °C pro medium rare a 60 °C pro medium. Při odpočinku ještě o pár stupňů dojde.' },
      { h: 'Nechte odpočinout', p: 'Steak nechte 5 minut odpočinout na prkénku. Pak ho opepřete, nakrájejte napříč vlákny a přelijte máslem z pánve.', min: 5 }
    ],
    tip: 'Pepř patří na steak až po pečení. Na rozpálené pánvi by se připálil a zhořkl.'
  },

  gril: {
    total: 55, work: 35, level: 1,
    lead: 'Naložená krkovička, klobásy a zelenina z jednoho grilu. Stačí dvě zóny žáru a nikam nespěchat.',
    ing: [
      ['Naložená krkovička (chilli, chilli s česnekem, nebo bylinky)', 300, 'g', 's'],
      ['Klobásy na gril', 1, 'ks', 's'],
      ['Paprika a cuketa', 150, 'g', 'e'],
      ['Olej', .25, 'lz', 'e'],
      ['Hrubá sůl', 'dle chuti', '', 'e'],
      ['Chléb', 'k podávání', '', 'a'],
      ['Hořčice a omáčky', 'dle chuti', '', 'a']
    ],
    steps: [
      { h: 'Maso z lednice', p: 'Krkovičku i klobásy vyndejte z lednice půl hodiny předem.', min: 30 },
      { h: 'Dvě zóny žáru', p: 'Rozpalte gril. Na jedné straně udělejte silný přímý žár, na druhé mírnější. Na dřevěném uhlí stačí shrnout žhavé uhlíky na jednu stranu.' },
      { h: 'Nachystejte zeleninu', p: 'Papriku nakrájejte na široké pruhy, cuketu na plátky půl centimetru silné. Potřete je olejem a osolte.' },
      { h: 'Krkovička', p: 'Plátky grilujte na přímém žáru 4 až 5 minut z každé strany, až chytnou pruhy. Koření z marinády se snadno připálí, proto maso dopečte na mírnější straně. Šťavnaté je při 63 až 68 °C uvnitř.', min: 10 },
      { h: 'Klobásy', p: 'Klobásy grilujte na mírnějším žáru a často je otáčejte. Nenapichujte je, utekla by z nich šťáva.', min: 12 },
      { h: 'Zelenina a chleba', p: 'Zeleninu grilujte 3 až 4 minuty z každé strany. Nakonec na grilu opečte krajíce chleba.', min: 4 },
      { h: 'Na stůl', p: 'Maso nechte pár minut odpočinout a podávejte s hořčicí, omáčkami a chlebem.' }
    ],
    tip: 'Maso na grilu obracejte kleštěmi, ne vidličkou. Každou dírkou uteče šťáva.'
  },

  tatarak: {
    total: 30, work: 30, level: 1,
    lead: 'Hovězí zadní nasekané nožem, žloutek, cibulka a topinky potřené česnekem. Studené maso, horké topinky.',
    ing: [
      ['Hovězí zadní na tatarák, co nejčerstvější', 120, 'g', 's'],
      ['Sladká mletá paprika', .25, 'lzc', 's'],
      ['Sůl a čerstvě mletý pepř', 'dle chuti', '', 's'],
      ['Chléb na topinky', 2, 'kra', 'a'],
      ['Žloutek z čerstvého vejce', 1, 'ks', 'e'],
      ['Cibule nebo šalotka', .25, 'ks', 'e'],
      ['Plnotučná hořčice', .25, 'lz', 'e'],
      ['Kečup', .25, 'lz', 'e'],
      ['Worcesterová omáčka', 'pár kapek', '', 'e'],
      ['Kyselé okurky nebo kapary', 'podle chuti', '', 'e'],
      ['Česnek na topinky', 1, 'str', 'e'],
      ['Vepřové sádlo na topinky', .5, 'lz', 's']
    ],
    steps: [
      { h: 'Všechno studené', p: 'Maso nechte v lednici do poslední chvíle. Misku, ve které budete míchat, dejte na chvíli do mrazáku.' },
      { h: 'Nasekejte nožem', p: 'Odřízněte blány a šlachy. Maso nakrájejte ostrým nožem na plátky, pak na nudličky a nakonec nasekejte na drobné kostičky. Mlýnek maso zahřeje a rozmačká, od nože zůstane šťavnaté.' },
      { h: 'Cibule a okurky', p: 'Cibuli nebo šalotku nakrájejte co nejjemněji. Okurky nebo kapary nasekejte nadrobno.' },
      { h: 'Namíchejte', p: 'Maso smíchejte se žloutkem, cibulí, hořčicí, kečupem, paprikou a pár kapkami worcesteru. Osolte, opepřete a ochutnejte. Můžete taky všechno nechat zvlášť na talíři, ať si každý namíchá po svém.' },
      { h: 'Topinky', p: 'Chléb osmažte na rozpáleném sádle dozlatova z obou stran.', min: 4 },
      { h: 'Česnek a hned na stůl', p: 'Horké topinky potřete rozpůleným stroužkem česneku. Tatarák podávejte hned, dokud je maso studené.' }
    ],
    tip: 'Tatarák připravujte těsně před jídlem a snězte ho hned. Syrové maso ani žloutek nenechávejte stát v teple a na zítřek je neschovávejte.'
  },

  kure: {
    total: 80, work: 15, level: 1,
    lead: 'Křupavá kůrčička, pod ní šťavnaté maso a brambory, které se pečou rovnou ve šťávě ze stehen. Jeden pekáč, žádné nádobí navíc.',
    ing: [
      ['Kuřecí stehna', 300, 'g', 's'],
      ['Sladká mletá paprika', .25, 'lzc', 's'],
      ['Kmín', .25, 'lzc', 's'],
      ['Koření na kuře nebo sůl', 'dle chuti', '', 's'],
      ['Brambory', 250, 'g', 'e'],
      ['Máslo', 15, 'g', 'e'],
      ['Česnek', 1, 'str', 'e'],
      ['Olej', .5, 'lz', 'e'],
      ['Voda', 25, 'ml', 'e']
    ],
    steps: [
      { h: 'Rozpalte troubu', p: 'Troubu předehřejte na 200 °C, s horkovzduchem na 190 °C.', t: '200 °C' },
      { h: 'Okořeňte stehna', p: 'Stehna osušte papírovou utěrkou. Smíchejte polovinu oleje s paprikou, kmínem, prolisovaným česnekem a kořením a stehna směsí potřete ze všech stran. Pod kůži zasuňte plátek másla.' },
      { h: 'Brambory do pekáče', p: 'Brambory oloupejte nebo jen dobře omyjte a nakrájejte na měsíčky. V pekáči je osolte a promíchejte se zbytkem oleje.' },
      { h: 'Stehna navrch', p: 'Stehna položte na brambory kůží nahoru, ať šťáva při pečení stéká na brambory. Podlijte trochou vody.' },
      { h: 'Pečte', p: 'Pečte bez přikrytí. V polovině přelijte stehna výpekem a brambory promíchejte.', min: 50, t: '200 °C' },
      { h: 'Křupavá kůrčička', p: 'Na posledních 10 minut zvyšte teplotu. Stehna jsou hotová, když šťáva u kosti teče čirá a uvnitř mají aspoň 80 °C.', min: 10, t: '220 °C' },
      { h: 'Nechte odpočinout', p: 'Nechte je 5 minut odpočinout a podávejte se zeleninovým salátem nebo kyselou okurkou.' }
    ],
    tip: 'Stehna před kořeněním pořádně osušte. Vlhká kůže se dusí, suchá se peče do křupava.'
  },

  licka: {
    total: 260, work: 45, level: 3,
    lead: 'Hovězí líčka tři hodiny v červeném víně, až se rozpadají pod vidličkou. Na talíři lesklá omáčka a máslová bramborová kaše.',
    ing: [
      ['Hovězí líčka', 300, 'g', 's'],
      ['Slanina', 20, 'g', 's'],
      ['Bobkový list', .5, 'list', 's'],
      ['Nové koření', 1, 'kul', 's'],
      ['Tymián', .75, 'sn', 's'],
      ['Kořenová zelenina (mrkev, celer, petržel)', 100, 'g', 'e'],
      ['Cibule', .5, 'ks', 'e'],
      ['Česnek', .5, 'str', 'e'],
      ['Rajčatový protlak', .25, 'lz', 'e'],
      ['Hladká mouka na obalení', .25, 'lz', 'e'],
      ['Suché červené víno', 100, 'ml', 'e'],
      ['Hovězí vývar', 75, 'ml', 'e'],
      ['Olej', .25, 'lz', 'e'],
      ['Moučné brambory na kaši', 250, 'g', 'e'],
      ['Máslo', 20, 'g', 'e'],
      ['Mléko', 50, 'ml', 'e'],
      ['Sůl, pepř, muškátový oříšek', 'dle chuti', '', 'e']
    ],
    steps: [
      { h: 'Očistěte líčka', p: 'Z líček odkrojte povrchový tuk a tuhé blány. Osolte je, opepřete a lehce obalte v mouce.' },
      { h: 'Opečte', p: 'V litinovém hrnci vyškvařte na oleji slaninu nakrájenou na kostičky. Líčka na tuku zprudka opečte ze všech stran dohněda a vyndejte.', min: 8 },
      { h: 'Zelenina a protlak', p: 'Na výpeku orestujte nakrájenou zeleninu, cibuli a česnek. Přidejte protlak a dvě minuty ho opražte, až ztmavne.', min: 10 },
      { h: 'Podlijte vínem', p: 'Zalijte vínem, seškrábněte výpek ze dna a nechte probublávat, ať se odpaří alkohol.', min: 3 },
      { h: 'Tři hodiny v troubě', p: 'Přilijte vývar, přidejte bobkový list, nové koření a tymián a vraťte líčka. Přikryjte a pečte tři až tři a půl hodiny. Hotová jsou, když se dají rozdělit lžící.', min: 195, t: '150 °C' },
      { h: 'Bramborová kaše', p: 'Brambory vařte v osolené vodě doměkka, sceďte a nechte chvíli odpařit. Rozmačkejte je s máslem a horkým mlékem, osolte a přidejte špetku muškátového oříšku.', min: 20 },
      { h: 'Svařte omáčku', p: 'Líčka vyndejte. Z omáčky vylovte bobkový list a koření, zeleninu rozmixujte a omáčku svařte, až se leskne a ulpívá na lžíci. Dochuťte solí a pepřem.', min: 10 },
      { h: 'Na talíř', p: 'Na talíř dejte kaši, na ni líčko a přelijte ho omáčkou.' }
    ],
    tip: 'Líčka klidně uvařte den předem. Vychladlá v omáčce se nechají v klidu ohřát a chuť se ještě usadí.'
  }
};
