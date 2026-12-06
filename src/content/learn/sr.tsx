import type { LearnText } from "./types";

/** Learn pages in Serbian / Croatian (Latin script). */
export const sr: LearnText = {
  ui: {
    onThisPage: "Na ovoj strani",
    language: "Jezik",
    popupTitle: "Izaberite jezik",
    popupText: "Čitajte Learn stranice na svom jeziku. Jezik možete promeniti u bilo kom trenutku.",
    englishArticles: "Članci sa drugih sajtova su na engleskom.",
    checkToken: "Proveri token",
    learnSolana: "Upoznaj Solanu",
    walletsGuide: "Vodič za novčanike",
  },
  index: {
    metaTitle: "Nauči kripto",
    metaDescription: "Osnove kripta jednostavnim rečima, uz vodiče koji se stalno osvežavaju.",
    title: "Nauči kripto,",
    accent: "na jednostavan način.",
    lead: "Osam kratkih lekcija koje objašnjavaju šta Gumshoe proverava i zašto je to važno. Zatim nastavite da učite uz aktuelne vodiče.",
    lessons: [
      { title: "Šta je token?", text: "Token je digitalna imovina koja postoji na blokčejnu. Svako može da napravi token za nekoliko minuta, zato ih ima na milione i zato su mnogi bezvredni ili prevare." },
      { title: "Šta je novčanik?", text: "Novčanik (wallet) čuva ključeve koji kontrolišu vaše tokene. Ko ima vašu seed frazu, ima i vaš novac. Nikada je ne kucajte na sajtu i nikome je ne dajte, ni ljudima iz podrške." },
      { title: "Tržišna vrednost i cena", text: "Niska cena ne znači da je token jeftin. Važna je tržišna vrednost (market cap): cena puta broj tokena. Token od 0,0001 $ sa hiljadu milijardi komada vredi 100 miliona dolara." },
      { title: "Likvidnost: možete li da prodate?", text: "Tokeni se trguju u bazenima (pool) novca. Ako je bazen mali, i mala prodaja jako pomera cenu, pa možete dobiti mnogo manje nego što grafikon pokazuje." },
      { title: "Vlasnici: ko ga drži?", text: "Ako nekoliko novčanika drži većinu tokena, oni mogu da prodaju u bilo kom trenutku i obore cenu. Kada je vlasništvo raspoređeno na mnogo ljudi, to je obično zdravije." },
      { title: "Moći kreatora", text: "Na Solani kreator tokena može da zadrži moć da štampa nove tokene (mint authority) ili da zamrzne novčanike (freeze authority). Obe bi po pravilu trebalo da budu isključene." },
      { title: "Rug pull i honeypot", text: "Rug pull je kada kreatori isprazne bazen ili prodaju svoje tokene. Honeypot vam dozvoljava da kupite, ali ne i da prodate. Gumshoe proverava znakove i jednog i drugog." },
      { title: "Kako da ostanete bezbedni", text: "Proverite adresu tokena, ne samo oznaku (tiker). Rizikujte samo novac koji možete da izgubite. Budite oprezni sa tokenima koji naglo rastu bez ikakve vesti. Ako nešto zvuči predobro da bi bilo istinito, onda i nije istina." },
    ],
    askQuestion: "Objasni jednostavnim rečima kako da prepoznam rug pull",
    guides: "Vodiči",
    guidesUnavailable: "Vodiči trenutno nisu dostupni.",
    noGuides: "Trenutno nema vodiča.",
  },
  blockchain: {
    metaTitle: "Nauči blokčejn",
    metaDescription: "Šta je blokčejn, kako radi i čemu služi, objašnjeno korak po korak.",
    eyebrow: "Nauči · Blokčejn",
    title: "Kako radi blokčejn,",
    accent: "od nule.",
    lead: "Sve što vam treba da razumete blokčejn: blokovi i heševi, čvorovi i konsenzus, ključevi i novčanici, tokeni, DeFi i rizici. Nijedan stručni izraz bez objašnjenja.",
    next: "Dalje: Upoznaj Solanu",
    askQuestion: "Objasni veoma jednostavnim rečima kako radi blokčejn",
    sections: [
      {
        id: "what-is",
        title: "Šta je blokčejn?",
        body: [
          "Blokčejn je zajednička knjiga evidencije koju istovremeno vode hiljade računara. Umesto da jedna banka ili firma drži zvaničan spisak ko šta poseduje, svaki učesnik ima svoju kopiju i svi se slažu oko toga šta piše na sledećoj strani.",
          "Knjiga je podeljena na strane koje se zovu blokovi. Svaki blok sadrži grupu transakcija, na primer „Ana je poslala 2 coina Bobanu“. Kada se blok popuni i odobri, dodaje se na kraj lanca ranijih blokova. Odatle i ime: lanac blokova.",
          "Dve stvari ovo čine korisnim. Prvo, niko ne može tiho da izmeni stare strane, jer se sve ostale kopije ne bi slagale. Drugo, nikome ne treba dozvola da čita knjigu ili da u nju upiše ispravnu transakciju. Zato se za blokčejn kaže da je „bez poverenja“ (trustless): verujete matematici i mnoštvu nezavisnih računara, a ne jednoj firmi.",
        ],
      },
      {
        id: "why",
        title: "Zašto blokčejn postoji",
        body: [
          "Pre blokčejna digitalni novac je imao osnovni problem: fajl može da se kopira. Ako je novac samo fajl, šta sprečava nekoga da isti coin potroši dva puta? Banke to rešavaju centralnom knjigom. Blokčejn to rešava bez centralnog vlasnika.",
          [
            "Dvostruko trošenje: svaki čvor pre prihvatanja transakcije proverava da coin već nije potrošen.",
            "Nema jedne tačke kontrole: nijedna firma ne može da zamrzne ceo sistem, sama promeni pravila ili ga ugasi.",
            "Otvoren pristup: svako sa internet vezom može da drži i šalje imovinu, u bilo koje doba i preko bilo koje granice.",
            "Transparentnost: svaka transakcija je javna i svako može da je proveri u block exploreru.",
          ],
          "Prvi primer koji je zaista radio bio je Bitcoin, koji je 2008. objavio pseudonim Satoshi Nakamoto, a pokrenut je u januaru 2009. Od tada su nastale hiljade blokčejna, svaki sa drugačijim kompromisima.",
        ],
      },
      {
        id: "blocks",
        title: "Blokovi, heševi i lanac",
        body: [
          "Svaki blok sadrži tri glavne stvari: spisak transakcija, vreme nastanka i otisak prethodnog bloka. Taj otisak se zove heš (hash).",
          "Heš funkcija pretvara bilo koje podatke u kratak niz fiksne dužine, kao otisak prsta. Ako promenite makar jedno slovo ulaza, otisak se potpuno promeni. Radi i samo u jednom smeru: iz otiska ne možete da vratite podatke.",
          "Pošto svaki blok sadrži heš bloka pre sebe, blokovi su međusobno zaključani. Ako neko izmeni staru transakciju, heš tog bloka se menja, što kida vezu sa sledećim blokom, pa sa sledećim, sve do kraja. Svaki pošten čvor bi odmah video da se ta kopija ne slaže.",
          <div className="callout" key="c1">
            Zamislite gomilu zapečaćenih koverti u kojoj svaka koverta sadrži i fotografiju pečata na prethodnoj. Otvorite jednu, i nijedna fotografija posle nje se više ne slaže.
          </div>,
        ],
      },
      {
        id: "nodes",
        title: "Čvorovi i decentralizacija",
        body: [
          "Čvor (node) je svaki računar koji pokreće softver blokčejna i čuva kopiju knjige. Čvorovi jedni drugima prosleđuju nove transakcije i blokove, proveravaju da li sve poštuje pravila i odbacuju ono što ne poštuje.",
          [
            "Puni čvorovi: čuvaju celu istoriju i sami proveravaju svako pravilo.",
            "Validatori ili rudari: posebni čvorovi koji i predlažu i odobravaju nove blokove i za to dobijaju nagrade.",
            "Laki klijenti: telefoni i novčanici koji proveravaju samo ono što im treba, a za ostalo se oslanjaju na pune čvorove.",
          ],
          "Decentralizacija znači da je kontrola raspoređena na mnogo nezavisnih operatera u mnogo zemalja. Što je više nezavisnih čvorova, to je teže bilo kojoj vladi, firmi ili napadaču da cenzuriše transakcije ili prepravi istoriju.",
        ],
      },
      {
        id: "consensus",
        title: "Konsenzus: kako se svi slažu",
        body: [
          "Sa hiljadama kopija, mreži treba način da se dogovori koji blok dolazi sledeći. Taj način se zove mehanizam konsenzusa. Mora da radi i kada su neki učesnici van mreže ili nepošteni.",
          <h3 key="h-pow">Proof of Work</h3>,
          "Koristi ga Bitcoin. Rudari se takmiče ko će prvi rešiti težak matematički zadatak isprobavajući hiljade milijardi pokušaja. Pobednik dodaje sledeći blok i dobija nove coine. Za varanje bi trebalo više računarske snage nego što ima ostatak mreže zajedno, a to je izuzetno skupo. Mana je velika potrošnja energije i sporiji blokovi (na Bitcoinu otprilike svakih 10 minuta).",
          <h3 key="h-pos">Proof of Stake</h3>,
          "Koriste ga Ethereum, Solana i većina novijih mreža. Validatori zaključaju (stejkuju) coine kao sigurnosni depozit. Mreža bira validatore koji predlažu blokove i glasaju o njima, srazmerno njihovom ulogu. Validatori koji varaju mogu da izgube deo uloga, što se zove slashing. Proof of Stake troši daleko manje energije i omogućava brže blokove.",
          <h3 key="h-poh">Proof of History (Solana)</h3>,
          "Solana dodaje kriptografski sat na Proof of Stake. Neprekidan niz heševa dokazuje da je između događaja prošlo vreme, pa se validatori slažu oko redosleda transakcija bez dugog dopisivanja. To je veliki deo razloga zašto Solana potvrđuje transakcije za mnogo manje od jedne sekunde.",
          "Konačnost (finality) je trenutak posle kog transakcija više ne može da se poništi. Različite mreže do nje stižu različitom brzinom, od manje od sekunde do oko sat vremena.",
        ],
      },
      {
        id: "keys",
        title: "Ključevi, adrese i potpisi",
        body: [
          "Vlasništvo na blokčejnu se dokazuje kriptografijom, a ne imenima ili lozinkama. Svaki nalog ima par ključeva.",
          [
            "Privatni ključ: tajni broj koji kontroliše nalog. Ko ga ima, može da pomeri sve što je unutra.",
            "Javni ključ: izveden iz privatnog ključa i bezbedan za deljenje. Na Solani je vaš javni ključ vaša adresa.",
            "Seed fraza: 12 ili 24 obične reči iz kojih se mogu ponovo napraviti vaši privatni ključevi. To je glavna rezervna kopija vašeg novčanika.",
            "Potpis: kada šaljete transakciju, novčanik je potpisuje vašim privatnim ključem. Svako može da proveri potpis vašim javnim ključem, ali niko ne može da ga falsifikuje.",
          ],
          <div className="callout warn" key="c2">
            Niko ne može da vrati izgubljenu seed frazu i niko ozbiljan vam je nikada neće tražiti. Sajt, podrška ili „airdrop“ koji traži vašu seed frazu je prevara, svaki put.
          </div>,
        ],
      },
      {
        id: "transactions",
        title: "Transakcije i naknade",
        body: [
          "Transakcija je potpisana instrukcija, na primer „pošalji 1 SOL sa ove adrese na onu“ ili „zameni 10 USDC za BONK u ovom bazenu“. Novčanik je sastavi, vi je odobrite i ona se šalje mreži.",
          [
            "Naknade: plaćate malu naknadu validatorima koji obrađuju vašu transakciju. Na Ethereumu se zove gas i može da košta nekoliko dolara; na Solani je obično deo jednog centa.",
            "Prioritetne naknade: možete dodati mali bakšiš da validatori brže ubace vašu transakciju kada je mreža zauzeta.",
            "Potvrda: kada je transakcija u bloku i mreža se oko nje složi, ona je potvrđena. Posle konačnosti više ne može da se poništi.",
            "Nema povraćaja: nema banke koju možete da pozovete. Slanje na pogrešnu adresu obično znači da je novac izgubljen.",
          ],
          "Svaka transakcija je javna. Block explorer (kao Solscan za Solanu ili Etherscan za Ethereum) vam omogućava da pogledate bilo koju adresu, transakciju ili token.",
        ],
      },
      {
        id: "smart-contracts",
        title: "Pametni ugovori i programi",
        body: [
          "Pametni ugovor (smart contract) je program koji živi na blokčejnu i radi tačno onako kako je napisan. Solana ih zove programi. Kada se objave, automatski prate svoj kod: ako se desi ovo, uradi ono.",
          "Pametni ugovori pokreću skoro sve osim običnih plaćanja: menjačnice, pozajmljivanje, tokene, NFT-ove, igre. Pošto je kod javan, svako može da proveri šta radi.",
          [
            "Promenljivi ili nepromenljivi: neke ugovore vlasnici mogu da menjaju, drugi su zaključani zauvek. I jedno i drugo nosi rizike.",
            "Greške su trajne: greška u ugovoru može da se zloupotrebi, a hakovanja su tokom godina odnela milijarde dolara.",
            "Revizije (audit) pomažu, ali ne garantuju bezbednost.",
          ],
        ],
      },
      {
        id: "tokens",
        title: "Coini, tokeni i NFT-ovi",
        body: [
          "Coin je osnovna valuta jednog blokčejna: BTC na Bitcoinu, ETH na Ethereumu, SOL na Solani. Njime se plaćaju naknade i obezbeđuje mreža.",
          "Token je imovina koju program napravi na postojećem blokčejnu. Svako može da ga napravi za nekoliko minuta, zato ih ima na milione.",
          [
            "Stablecoini: tokeni napravljeni da vrede 1 $, kao USDC i USDT, obično pokriveni gotovinom i obveznicama.",
            "Utility i governance tokeni: daju pristup proizvodu ili pravo glasa u odlukama projekta.",
            "Memecoini: tokeni koje uglavnom pokreću zajednica i hajp, bez proizvoda iza njih. Većina padne na nulu.",
            "Tokenizovana imovina: tokeni koji prate akcije, ETF-ove ili zlato, a drži ih izdavalac.",
            "NFT-ovi: nezamenljivi tokeni, gde je svaki jedinstven; koriste se za umetnost, kolekcionarske predmete, ulaznice ili predmete u igrama.",
          ],
          "Na Solani svaki token ima mint adresu i kreatora koji može da zadrži posebne moći: štampanje novih tokena (mint authority) ili zamrzavanje novčanika (freeze authority). Gumshoe proverava obe za vas.",
        ],
      },
      {
        id: "wallets",
        title: "Novčanici i čuvanje",
        body: [
          "Novčanik zapravo ne čuva coine. Coini su na blokčejnu. Novčanik čuva vaše ključeve i omogućava vam da potpisujete transakcije.",
          [
            "Samostalno čuvanje (non-custodial): ključeve držite vi. Potpuna kontrola, potpuna odgovornost. Primeri su Phantom, Solflare i Backpack.",
            "Kod posrednika (custodial): menjačnica drži ključeve umesto vas. Lakše je, ali zavisite od toga da li će ta firma ostati poštena i solventna.",
            "Topli novčanici (hot): aplikacije i dodaci za pregledač povezani na internet. Praktični za svakodnevnu upotrebu.",
            "Hardverski novčanici: mali uređaji koji ključeve drže van interneta. Najbolji za veće iznose.",
          ],
          "Pogledajte Vodič za novčanike da vidite kako da izaberete novčanik i ostanete bezbedni.",
        ],
      },
      {
        id: "defi",
        title: "DeFi: menjačnice, bazeni i pozajmljivanje",
        body: [
          "DeFi (decentralizovane finansije) pravi finansijske usluge pomoću pametnih ugovora umesto banaka.",
          [
            "Decentralizovane menjačnice (DEX): trgujete tokenima direktno iz svog novčanika. Na Solani su to Raydium, Orca i Meteora, a Jupiter usmerava trgovinu kroz njih da dobijete najbolju cenu.",
            "Bazeni likvidnosti: umesto da se uparuju kupci i prodavci, ljudi ulažu parove tokena u bazen, a trgovci menjaju direktno sa njim. Što je bazen veći, to svaka trgovina manje pomera cenu.",
            "Slippage i uticaj na cenu: u malim bazenima vaša sopstvena trgovina gura cenu protiv vas. Zato Gumshoe pokazuje koliko bi prodaja od 500 $ pomerila cenu.",
            "Pozajmljivanje: uložite tokene da zaradite kamatu ili pozajmite uz zalogu. Ako vrednost zaloge padne, ona može automatski da se proda (likvidacija).",
            "Stejking: zaključate coine da pomognete bezbednosti Proof of Stake mreže i zaradite nagrade.",
            "Perpetualni fjučersi (perps): opklade na cenu uz poluge (leverage), bez posedovanja imovine. Brza zarada, još brži gubici.",
          ],
        ],
      },
      {
        id: "oracles-bridges",
        title: "Orakli, mostovi i slojevi",
        body: [
          [
            "Orakli: blokčejn sam ne vidi spoljni svet. Orakli donose podatke kao što su cene, da bi ugovori mogli na njih da reaguju.",
            "Mostovi (bridges): prebacuju imovinu između blokčejna, obično tako što zaključaju tokene na jednoj mreži i izdaju kopiju na drugoj. Mostovi su česta meta velikih hakovanja.",
            "Layer 1: osnovni blokčejn kao što su Bitcoin, Ethereum ili Solana.",
            "Layer 2: mreže izgrađene na Layer 1 da bi transakcije bile jeftinije i brže, a zatim se poravnavaju na osnovnoj mreži. Česte su na Ethereumu.",
          ],
          "Solana ima drugačiji pristup: cilj joj je da bude brza i jeftina već na osnovnom sloju, pa većina aplikacija radi direktno na Layer 1.",
        ],
      },
      {
        id: "trilemma",
        title: "Kompromisi: brzina, bezbednost, decentralizacija",
        body: [
          "Oni koji projektuju blokčejn često govore o trilemi: teško je istovremeno maksimalno postići bezbednost, decentralizaciju i skalabilnost. Svaka mreža bira svoj balans.",
          [
            "Bitcoin: na prvom mestu bezbednost i decentralizacija; sporiji i ograničen u tome šta može.",
            "Ethereum: veoma bezbedan i decentralizovan; raste kroz Layer 2 mreže.",
            "Solana: na prvom mestu brzina i niska cena na jednom sloju; za validator je potreban jači hardver.",
          ],
          "Nijedan od njih nije prosto „najbolji“. Napravljeni su za različite poslove.",
        ],
      },
      {
        id: "risks",
        title: "Rizici i prevare koje treba poznavati",
        body: [
          [
            "Rug pull: kreatori isprazne bazen likvidnosti ili prodaju svoje tokene kupcima.",
            "Honeypot: tokeni koji vam dozvoljavaju kupovinu, ali blokiraju prodaju.",
            "Tokeni kopije: lažni tokeni sa istim imenom i oznakom kao pravi projekat. Uvek proverite mint adresu.",
            "Phishing: lažni sajtovi i poruke koje vas navedu da potpišete štetnu transakciju ili otkrijete seed frazu.",
            "Wallet drainer: zlonamerne transakcije koje izgledaju bezazleno, a predaju kontrolu nad vašim tokenima. Čitajte šta potpisujete.",
            "Pump and dump: dogovorena kupovina da bi se cena podigla, a zatim prodaja onima koji kasno uđu.",
            "Greške u pametnim ugovorima i hakovanja.",
            "Volatilnost: cene mogu da padnu 50% ili više za jedan dan, naročito kod malih tokena.",
          ],
          <div className="callout" key="c3">
            Jednostavna pravila: proverite pre kupovine, nikome ne dajte seed frazu, prvo probajte sa malim iznosom i nikada ne ulažite novac koji ne možete da izgubite.
          </div>,
        ],
      },
      {
        id: "glossary",
        title: "Rečnik",
        body: [
          [
            "Adresa: javna oznaka naloga, kao broj računa.",
            "Airdrop: besplatni tokeni poslati na novčanike, često radi reklame. Takođe čest mamac za prevaru.",
            "Block explorer: sajt na kome se pretražuju transakcije i adrese.",
            "DEX: decentralizovana menjačnica.",
            "FDV: potpuno razvodnjena vrednost (fully diluted valuation), vrednost kada bi postojali svi mogući tokeni.",
            "Gas: naknada za transakciju, naročito na Ethereumu.",
            "Likvidnost: koliko novca je dostupno za trgovinu tokenom bez pomeranja cene.",
            "Market cap: cena puta broj tokena u opticaju.",
            "Mint: pravljenje novih tokena; takođe adresa koja definiše Solana token.",
            "Rug pull: prevara u kojoj kreatori uzmu novac i nestanu.",
            "Seed fraza: reči koje čuvaju rezervnu kopiju ključeva vašeg novčanika.",
            "Slippage: razlika između očekivane i stvarne cene trgovine.",
            "Stablecoin: token napravljen da drži stabilnu vrednost, obično 1 $.",
            "Validator: čvor koji pomaže da se blokovi prave i potvrđuju.",
          ],
        ],
      },
    ],
  },
  solana: {
    metaTitle: "Upoznaj Solanu",
    metaDescription: "Serija od 10 delova o Solani za početnike, sa SOL podacima uživo, vodičima i vestima.",
    eyebrow: "Nauči · Solana · serija od 10 delova",
    title: "Upoznaj",
    accent: "Solanu.",
    lead: "Deset kratkih lekcija koje vas vode od nule do sigurnog snalaženja na Solani: novčanici, naknade, stejking, tokeni, DeFi, aplikacije i bezbednost. SOL brojke uživo.",
    links: { whatIs: "Pročitaj: Šta je Solana?", wallets: "Pročitaj: Vodič za novčanike", tokens: "Proveri token", safety: "Pročitaj: Rizici i prevare" },
    stats: { aria: "SOL tržišni podaci uživo", price: "Cena SOL", days7: "7 dana", marketCap: "Tržišna vrednost", rank: "Mesto", volume: "Promet 24h", ath: "Najviša cena ikada", h24: "24h" },
    explore: "Istraži Solana tokene",
    perps: "SOL perps",
    askQuestion: "Objasni Solanu početniku i na šta treba da pazi",
    guides: "Solana vodiči",
    news: "Solana vesti",
    guidesUnavailable: "Vodiči trenutno nisu dostupni.",
    noGuides: "Trenutno nema vodiča.",
    newsUnavailable: "Vesti trenutno nisu dostupne.",
    noNews: "Trenutno nema vesti o Solani.",
    official: "Zvanični izvori:",
    sections: [
      {
        id: "what-is-solana",
        title: "Šta je Solana?",
        body: [
          "Solana je javni blokčejn napravljen da bude dovoljno brz i jeftin za svakodnevnu upotrebu. Na njoj rade plaćanja, trgovina, igre i aplikacije, a transakcije se obično potvrde za manje od sekunde, uz naknadu od deličića centa.",
          "Glavna mreža radi od 2020. godine. Umesto da aktivnost prebacuje na dodatne slojeve, Solana pokušava da sve obradi na osnovnom sloju, pa su aplikacije jednostavne, a naknade niske.",
        ],
      },
      {
        id: "wallet",
        title: "Šta je novčanik?",
        body: [
          "Novčanik je aplikacija koja čuva vaše ključeve i omogućava vam da odobravate transakcije. Vaš SOL i tokeni su na blokčejnu; novčanik dokazuje da su vaši.",
          [
            "Vaša adresa: javna, bezbedna za deljenje, služi za primanje novca.",
            "Vaša seed fraza: tajna, nikome je ne dajte, ona kontroliše sve.",
            "Odobravanje transakcije: uvek pročitajte šta novčanik prikazuje pre nego što potvrdite.",
          ],
        ],
      },
      {
        id: "fees",
        title: "Kako rade naknade za transakcije",
        body: [
          "Svaka Solana transakcija plaća malu osnovnu naknadu, obično daleko manju od jednog centa. Malo SOL-a pokriva stotine ili hiljade transakcija.",
          [
            "Osnovna naknada: sićušna fiksna naknada po potpisu.",
            "Prioritetna naknada: opcioni bakšiš koji pomaže da vaša transakcija brže prođe kada je mreža zauzeta.",
            "Rent: mali povratni depozit u SOL-u koji drži otvoren novi nalog (na primer token nalog) na mreži.",
          ],
          "Uvek držite malo SOL-a u novčaniku. Bez njega ne možete da pomerate ostale tokene.",
        ],
      },
      {
        id: "send-receive",
        title: "Slanje i primanje SOL-a",
        body: [
          "Za primanje podelite adresu novčanika ili njen QR kod. Za slanje nalepite adresu primaoca, unesite iznos i odobrite.",
          [
            "Dvaput proverite prve i poslednje znakove adrese.",
            "Kada plaćate nekome prvi put, prvo pošaljite mali probni iznos.",
            "Menjačnice ponekad traže memo ili podržavaju samo određene mreže. Pažljivo pročitajte njihovu stranicu za uplatu.",
            "Transferi ne mogu da se ponište.",
          ],
        ],
      },
      {
        id: "staking",
        title: "Šta je stejking?",
        body: [
          "Solana koristi Proof of Stake. Validatori pokreću mrežu, a vlasnici SOL-a mogu da im delegiraju (stejkuju) SOL. Zauzvrat dobijaju nagrade iz inflacije mreže i naknada.",
          [
            "Nativni stejking: delegirate SOL validatoru direktno iz novčanika. SOL ostaje vaš, ali povlačenje traje otprilike jednu epohu (oko dva dana).",
            "Likvidni stejking: uložite SOL i dobijete token (LST) koji nastavlja da zarađuje, a i dalje možete da ga koristite ili njime trgujete.",
            "Birajte validatore koji su stalno dostupni i imaju pravednu proviziju, i rasporedite ulog da biste podržali decentralizaciju.",
          ],
        ],
      },
      {
        id: "tokens",
        title: "Uvod u Solana tokene",
        body: [
          "Tokeni na Solani se prave pomoću Token Programa (ili novijeg programa Token Extensions). Svaki token ima mint adresu koja ga identifikuje.",
          [
            "Mint adresa: pravi identitet tokena. Oznake kao BONK mogu da se kopiraju, mint adrese ne mogu.",
            "Mint authority: ako je još aktivna, kreator može da štampa nove tokene.",
            "Freeze authority: ako je još aktivna, kreator može da zamrzne tokene bilo kog vlasnika.",
            "Token Extensions: opcione funkcije kao što su naknade pri prenosu ili poverljivi saldo. Neke mogu da se upotrebe protiv vlasnika, pa ih proverite.",
          ],
          "Gumshoe ova podešavanja čita za vas u svakom izveštaju o tokenu.",
        ],
      },
      {
        id: "nfts",
        title: "Šta su NFT-ovi?",
        body: [
          "NFT je jedinstven token. Na Solani se NFT-ovi koriste za umetnost, kolekcionarske predmete, ulaznice, članstva i predmete u igrama. Kompresovani NFT-ovi omogućavaju da se napravi na milione njih za vrlo malo novca.",
          "Kao i kod tokena, proverite kolekciju pre kupovine. Lažne kolekcije kopiraju imena i slike.",
        ],
      },
      {
        id: "defi",
        title: "Uvod u DeFi na Solani",
        body: [
          [
            "Zamene (swap): trgujete tokenima preko agregatora kao što je Jupiter, koji pretražuje bazene na Raydiumu, Orci, Meteori i drugim mestima.",
            "Bazeni likvidnosti: zarađujete naknade ulaganjem parova tokena, ali pazite na privremeni gubitak (impermanent loss).",
            "Pozajmljivanje: zarađujete kamatu ili pozajmljujete uz svoje tokene kao zalogu; ako zaloga pada, može biti likvidirana.",
            "Perpetuali: trgovina uz poluge. Visok rizik.",
          ],
          "Brzi blokovi i niske naknade čine da Solana DeFi deluje trenutno, pa je lako uraditi nešto bez razmišljanja. Usporite pre nego što potpišete.",
        ],
      },
      {
        id: "apps",
        title: "Istraživanje Solana aplikacija",
        body: [
          "Osim trgovine, na Solani postoje aplikacije za plaćanje, igre, društvene aplikacije, DePIN mreže (pravi hardver, na primer bežične mreže i mreže za mapiranje) i mobilne aplikacije za Solana telefon.",
          "Blinkovi omogućavaju da se bilo koja od ovih radnji pojavi kao link u objavi na društvenoj mreži, pa možete da delujete bez napuštanja feeda. Gumshoe koristi Blink da proverava tokene direktno na X-u.",
        ],
      },
      {
        id: "safety",
        title: "Bezbednost na Solani",
        body: [
          [
            "Nikada nikome ne dajte seed frazu, nikada.",
            "Koristite zvanični sajt svake aplikacije; sačuvajte ga u obeleživačima umesto da klikćete na linkove iz poruka.",
            "Pročitajte svaku transakciju pre odobravanja. Ako običan „claim“ traži odobrenje za mnogo tokena, stanite.",
            "Ignorišite neočekivane airdropove i NFT-ove u novčaniku; diranje može biti zamka.",
            "Proverite token pre kupovine: vlasnike, likvidnost, moći kreatora, aktivnost.",
            "Za veće iznose koristite hardverski novčanik.",
          ],
        ],
      },
    ],
  },
  whatIs: {
    metaTitle: "Šta je Solana?",
    metaDescription: "Šta je Solana, kako radi, čemu služi SOL i kako se poredi sa drugim blokčejnima.",
    eyebrow: "Nauči · Solana",
    title: "Šta je",
    accent: "Solana?",
    lead: "Brz i jeftin javni blokčejn za plaćanja, trgovinu, aplikacije i igre. Evo kako radi i zašto ga ljudi koriste.",
    fullSeries: "Cela Solana serija",
    getWallet: "Nabavi novčanik",
    askQuestion: "Šta početnik treba da zna pre nego što počne da koristi Solanu?",
    officialBefore: "Želite zvaničnu verziju? Pročitajte",
    officialLink: "What is Solana na solana.com",
    sections: [
      {
        id: "overview",
        title: "Solana za jedan minut",
        body: [
          "Solana je javni blokčejn za koji ne treba dozvola. Svako može da ga koristi, da na njemu gradi ili da pomaže da radi. Napravljen je za veliku brzinu i nisku cenu, tako da svakodnevne radnje, kao što su plaćanje prijatelju, trgovina tokenom ili igra, deluju brzo kao obična aplikacija.",
          [
            "Brzina: transakcije se obično potvrde za mnogo manje od sekunde.",
            "Cena: uobičajena naknada je sićušan deo jednog centa.",
            "Obim: mreža obrađuje hiljade transakcija u sekundi.",
            "Globalno: radi isto svuda, 24/7, bez potrebe za bankovnim računom.",
          ],
        ],
      },
      {
        id: "history",
        title: "Odakle je došla Solana",
        body: [
          "Solanu je prvi opisao Anatoly Yakovenko u whitepaperu iz 2017. godine, gde je predstavio ideju Proof of History. Projekat je prerastao u Solana Labs, a glavna mreža je pokrenuta u beta verziji u martu 2020. Danas ekosistem podržava neprofitna Solana Foundation, a na njemu grade mnogi nezavisni timovi.",
        ],
      },
      {
        id: "how-it-works",
        title: "Kako Solana radi (jednostavno)",
        body: [
          "Kao i drugi blokčejni, Solana vodi zajedničku knjigu oko koje se slažu mnogi računari. Razlika je u tome koliko brzo mogu da se slože.",
          [
            "Proof of History: kriptografski sat koji označava vreme događaja, pa validatori znaju redosled transakcija bez dugih dogovaranja.",
            "Proof of Stake: validatori zaključaju SOL i glasaju o blokovima. Nepošteno ponašanje dovodi njihov ulog u opasnost.",
            "Raspored lidera: validatori se smenjuju u pravljenju blokova u kratkim, unapred poznatim terminima, pa se transakcije mogu slati direktno sledećem lideru.",
            "Paralelno izvršavanje: transakcije koje diraju različite naloge izvršavaju se istovremeno, koristeći sva jezgra savremenog hardvera.",
          ],
          "Rezultat je mreža koja potvrđuje blokove na svakih nekoliko stotina milisekundi.",
        ],
      },
      {
        id: "validators",
        title: "Validatori i decentralizacija",
        body: [
          "Solanu pokreće više od hiljadu nezavisnih validatora u mnogo zemalja. Oni prave blokove, proveravaju rad jedni drugih i dobijaju nagrade. Svako može da pokrene validator, ali za to treba jak hardver i pouzdana veza.",
          "Ulog među validatorima raspoređuju vlasnici SOL-a koji im ga delegiraju. Raspodela uloga na mnogo operatera čini mrežu težom za cenzuru ili napad.",
        ],
      },
      {
        id: "sol",
        title: "Čemu služi SOL",
        body: [
          [
            "Plaćanje naknada za transakcije.",
            "Stejking, da bi se pomogla bezbednost mreže i zaradile nagrade.",
            "Rent depoziti koji drže naloge otvorenim na mreži.",
            "Trgovina i zajednička valuta u Solana aplikacijama.",
          ],
        ],
      },
      {
        id: "what-you-can-do",
        title: "Šta možete da radite na Solani",
        body: [
          [
            "Šaljete novac bilo gde u svetu za nekoliko sekundi, uključujući stablecoine kao USDC.",
            "Trgujete tokenima na decentralizovanim menjačnicama.",
            "Sakupljate NFT-ove i trgujete njima.",
            "Igrate blokčejn igre.",
            "Zarađujete prinos kroz stejking ili pozajmljivanje.",
            "Pridružite se zajednicama koje koriste tokene za pristup ili glasanje.",
          ],
        ],
      },
      {
        id: "concepts",
        title: "Ključni pojmovi",
        body: [
          [
            "Nalog (account): sve na Solani, uključujući vaš novčanik, stanje tokena ili program, čuva se u nalozima.",
            "Program: Solanin naziv za pametni ugovor.",
            "Mint: nalog koji definiše token i njegovu količinu.",
            "Token nalog: čuva vaše stanje jednog određenog tokena.",
            "Epoha: period od oko dva dana posle kog se isplaćuju nagrade za stejking.",
          ],
        ],
      },
      {
        id: "compare",
        title: "Kako se Solana poredi",
        body: [
          [
            "Bitcoin: prvi i najbezbedniji blokčejn, usmeren na to da bude digitalni novac. Sporiji i sa ograničenim mogućnostima programiranja.",
            "Ethereum: najveća platforma za pametne ugovore. Veoma decentralizovan, raste uglavnom kroz Layer 2 mreže.",
            "Solana: jedan brz sloj sa niskim naknadama, popularan za trgovinu, plaćanja i aplikacije za korisnike.",
          ],
        ],
      },
      {
        id: "faq",
        title: "Česta pitanja",
        body: [
          [
            "Da li je Solana bezbedna? Samu mrežu obezbeđuju mnogi validatori. Većina gubitaka dolazi od prevara, loših tokena i ukradenih seed fraza, a ne od mreže.",
            "Da li mi trebaju tehničke veštine? Ne. Za početak je dovoljna aplikacija novčanika.",
            "Šta ako pošaljem na pogrešnu adresu? Transakcije ne mogu da se ponište. Uvek proverite dvaput.",
            "Da li je Solana imala problema? Da. U prvim godinama mreža je imala nekoliko prekida rada, a timovi su od tada radili na stabilnosti.",
          ],
        ],
      },
    ],
  },
  wallets: {
    metaTitle: "Solana novčanici",
    metaDescription: "Šta je novčanik, koje vrste Solana novčanika postoje i kako da izaberete i bezbedno koristite jedan.",
    eyebrow: "Nauči · Novčanici",
    title: "Solana novčanici,",
    accent: "objašnjeni.",
    lead: "Novčanik je način na koji držite, šaljete i koristite kripto na Solani. Evo šta novčanici rade, koje vrste postoje, kako da izaberete jedan i kako da ga čuvate.",
    noteBefore: "Navedeno samo informativno, nije preporuka. Za ceo spisak Solana novčanika pogledajte",
    cards: [
      { kind: "Mobilni · Dodatak za pregledač", text: "Najkorišćeniji Solana novčanik. Jednostavan, sa ugrađenim zamenama, stejkingom i NFT-ovima." },
      { kind: "Mobilni · Dodatak za pregledač · Podrška za hardver", text: "Novčanik napravljen za Solanu, sa jakim opcijama za stejking i podrškom za hardverske novčanike." },
      { kind: "Mobilni · Dodatak za pregledač", text: "Novčanik sa ugrađenom opcijom menjačnice i podrškom za više blokčejna." },
      { kind: "Hardver", text: "Hardverski uređaj koji drži vaše ključeve van interneta. Radi zajedno sa Phantomom ili Solflareom." },
    ],
    sections: [
      {
        id: "what",
        title: "Šta novčanik radi",
        body: [
          "Novčanik je vaša prijava, vaš nalog i vaš potpis u jednom. Čuva ključeve vaše adrese, prikazuje stanja i omogućava vam da odobravate transakcije i povezujete se sa aplikacijama.",
          "Vaš novac je na Solana blokčejnu, a ne u aplikaciji. Zato isti novčanik možete da vratite u drugoj aplikaciji pomoću seed fraze.",
        ],
      },
      {
        id: "types",
        title: "Vrste novčanika",
        body: [
          [
            "Mobilne aplikacije: najlakše za svakodnevnu upotrebu i plaćanja.",
            "Dodaci za pregledač: za povezivanje sa veb aplikacijama na računaru.",
            "Hardverski novčanici: fizički uređaji koji ključeve drže van interneta. Najbolji za ušteđevinu.",
            "Nalozi na menjačnicama (custodial): menjačnica drži vaše ključeve. Praktično, ali nisu vaši ključevi, pa nisu ni vaši coini.",
            "Pametni i multisig novčanici: traže više odobrenja ili dodaju ograničenja potrošnje. Korisni za timove i veće iznose.",
          ],
        ],
      },
      {
        id: "custody",
        title: "Samostalno čuvanje i vraćanje",
        body: [
          [
            "Seed fraza: klasična rezervna kopija. Zapišite je na papir, čuvajte van interneta, nikada je ne fotografišite.",
            "Vraćanje preko kontakata ili emaila: neki novčanici dozvoljavaju da vam osobe od poverenja ili prijava emailom pomognu da vratite pristup. Lakše je, ali zavisite od sistema novčanika.",
            "MPC novčanici: ključ je podeljen na delove koji se čuvaju na različitim mestima, pa nijedan deo sam ne može da pomeri novac.",
          ],
          <div className="callout warn" key="w1">
            Ko ima vašu seed frazu može da isprazni vaš novčanik. Nijedna prava podrška, airdrop ili „validacija novčanika“ vam je nikada neće tražiti.
          </div>,
        ],
      },
      {
        id: "choose",
        title: "Kako izabrati novčanik",
        body: [
          [
            "Uređaj: telefon, računar ili oba.",
            "Bezbednost: podrška za hardverske novčanike, otvoren kod, jasan pregled transakcije.",
            "Funkcije: zamene, stejking, NFT-ovi, podrška za Blinkove.",
            "Ugled: koliko dugo postoji i koliko se široko koristi.",
          ],
        ],
      },
      {
        id: "popular",
        title: "Popularni Solana novčanici",
        body: ["Ovo su neke od najkorišćenijih opcija. Uvek preuzimajte sa zvaničnog sajta ili iz zvanične prodavnice aplikacija na telefonu."],
      },
      {
        id: "safety",
        title: "Spisak za bezbednost novčanika",
        body: [
          [
            "Pre preuzimanja proverite da ste na zvaničnom sajtu novčanika.",
            "Zapišite seed frazu van interneta i čuvajte je na bezbednom mestu.",
            "Probajte sa malim iznosom pre nego što prebacite veće.",
            "Pročitajte svaku transakciju pre nego što je odobrite.",
            "Za isprobavanje novih aplikacija i tokena koristite poseban novčanik.",
            "Prekinite vezu sa sajtovima koje više ne koristite.",
          ],
        ],
      },
    ],
  },
};
