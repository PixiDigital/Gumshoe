import type { LearnText } from "./types";

/** Learn pages in Slovenian. */
export const sl: LearnText = {
  ui: {
    onThisPage: "Na tej strani",
    language: "Jezik",
    popupTitle: "Izberi jezik",
    popupText: "Beri strani Learn v svojem jeziku. Jezik lahko kadar koli zamenjaš.",
    englishArticles: "Članki z drugih strani so v angleščini.",
    checkToken: "Preveri žeton",
    learnSolana: "Spoznaj Solano",
    walletsGuide: "Vodnik po denarnicah",
  },
  index: {
    metaTitle: "Spoznaj kripto",
    metaDescription: "Osnove kriptovalut s preprostimi besedami in z aktualnimi vodniki.",
    title: "Spoznaj kripto,",
    accent: "preprosto.",
    lead: "Osem kratkih lekcij, ki pojasnijo, kaj Gumshoe preverja in zakaj je to pomembno. Nato se učiš naprej z aktualnimi vodniki.",
    lessons: [
      { title: "Kaj je žeton?", text: "Žeton (token) je digitalno sredstvo, ki živi na verigi blokov. Vsakdo ga lahko ustvari v nekaj minutah, zato jih obstaja na milijone, in zato so mnogi brez vrednosti ali prevare." },
      { title: "Kaj je denarnica?", text: "Denarnica (wallet) hrani ključe, ki upravljajo tvoje žetone. Kdor ima tvoj seed phrase (obnovitveno frazo), ima tvoj denar. Nikoli je ne vpiši na spletno stran in je ne daj nikomur, niti podpori." },
      { title: "Tržna kapitalizacija in cena", text: "Nizka cena ne pomeni, da je žeton poceni. Pomembna je tržna kapitalizacija: cena krat količina. Žeton po 0,0001 $ z bilijonom enot je vreden 100 milijonov dolarjev." },
      { title: "Likvidnost: ga lahko prodaš?", text: "Z žetoni se trguje v bazenih denarja (poolih). Če je bazen majhen, že majhna prodaja močno premakne ceno, in lahko dobiš precej manj, kot kaže graf." },
      { title: "Imetniki: kdo ga ima?", text: "Če ima nekaj denarnic večino žetonov, lahko kadar koli prodajo in zrušijo ceno. Razpršeno lastništvo je običajno bolj zdravo." },
      { title: "Pooblastila ustvarjalca", text: "Na Solani lahko ustvarjalec žetona obdrži pravico do izdaje novih žetonov (mint authority) ali zamrznitve denarnic (freeze authority). Običajno bi morali biti obe izklopljeni." },
      { title: "Rug pull in honeypot", text: "Rug pull je, ko ustvarjalci izpraznijo bazen ali prodajo svoje žetone. Honeypot ti dovoli nakup, prodajo pa prepreči. Gumshoe preverja znake obojega." },
      { title: "Kako ostati varen", text: "Preveri naslov žetona, ne samo njegove oznake (tickerja). Tvegaj le denar, ki si ga lahko privoščiš izgubiti. Bodi previden pri žetonih, ki brez novic strmo rastejo. Če se zdi predobro, da bi bilo res, ni res." },
    ],
    askQuestion: "Preprosto razloži, kako prepoznati rug pull",
    guides: "Vodniki",
    guidesUnavailable: "Vodniki trenutno niso na voljo.",
    noGuides: "Trenutno ni vodnikov.",
  },
  blockchain: {
    metaTitle: "Spoznaj verigo blokov",
    metaDescription: "Kaj je veriga blokov, kako deluje in za kaj se uporablja, razloženo korak za korakom.",
    eyebrow: "Učenje · Veriga blokov",
    title: "Kako delujejo verige blokov,",
    accent: "od začetka.",
    lead: "Vse, kar potrebuješ za razumevanje verig blokov: bloki in zgoščene vrednosti, vozlišča in soglasje, ključi in denarnice, žetoni, DeFi in tveganja. Noben strokovni izraz ne ostane brez razlage.",
    next: "Naslednje: Spoznaj Solano",
    askQuestion: "Zelo preprosto razloži, kako deluje veriga blokov",
    sections: [
      {
        id: "what-is",
        title: "Kaj je veriga blokov?",
        body: [
          "Veriga blokov (blockchain) je skupna knjiga, ki jo hkrati vodi na tisoče računalnikov. Namesto da bi banka ali podjetje hranilo uradni seznam, kdo ima kaj, ima vsak udeleženec svojo kopijo, in vsi se strinjajo, kaj gre na naslednjo stran.",
          "Knjiga je razdeljena na strani, imenovane bloki. Vsak blok vsebuje skupino transakcij, na primer „Alice je Bobu poslala 2 kovanca”. Ko se blok napolni in je potrjen, se doda na konec verige prejšnjih blokov. Od tod ime: veriga blokov.",
          "Dve stvari jo naredita uporabno. Prvič, nihče ne more potihoma spremeniti starih strani, ker se vse druge kopije ne bi več ujemale. Drugič, nihče ne potrebuje dovoljenja, da bere knjigo ali vanjo zapiše veljavno transakcijo. Zato pravimo, da so verige blokov „trustless”: zaupaš matematiki in množici neodvisnih računalnikov, ne enemu podjetju.",
        ],
      },
      {
        id: "why",
        title: "Zakaj verige blokov obstajajo",
        body: [
          "Pred verigami blokov je imel digitalni denar osnovno težavo: datoteke je mogoče kopirati. Če je denar samo datoteka, kaj preprečuje, da isti kovanec porabiš dvakrat? Banke to rešujejo z osrednjo knjigo. Verige blokov to rešujejo brez osrednjega lastnika.",
          [
            "Dvojna poraba: vsako vozlišče pred sprejetjem transakcije preveri, ali kovanec ni že porabljen.",
            "Brez ene točke nadzora: nobeno podjetje ne more zamrzniti celotnega sistema, samo spremeniti pravil ali ga izklopiti.",
            "Odprt dostop: vsakdo z internetom lahko hrani in pošilja sredstva, kadar koli, prek katere koli meje.",
            "Preglednost: vsaka transakcija je javna in jo lahko kdor koli preveri v pregledovalniku blokov.",
          ],
          "Prvi delujoči primer je bil Bitcoin, ki ga je leta 2008 objavil avtor s psevdonimom Satoshi Nakamoto, zagnan pa je bil januarja 2009. Od takrat je nastalo na tisoče verig blokov, vsaka s svojimi kompromisi.",
        ],
      },
      {
        id: "blocks",
        title: "Bloki, zgoščene vrednosti in veriga",
        body: [
          "Vsak blok vsebuje tri glavne stvari: seznam transakcij, časovni žig in prstni odtis prejšnjega bloka. Ta prstni odtis se imenuje zgoščena vrednost (hash).",
          "Zgoščevalna funkcija pretvori kakršne koli podatke v kratek niz stalne dolžine, kot prstni odtis. Če spremeniš eno samo črko vhoda, se prstni odtis popolnoma spremeni. In deluje le v eno smer: iz prstnega odtisa podatkov ni mogoče obnoviti.",
          "Ker vsak blok vsebuje zgoščeno vrednost prejšnjega bloka, so bloki med seboj povezani. Če nekdo spremeni staro transakcijo, se spremeni zgoščena vrednost tega bloka, kar prekine povezavo z naslednjim blokom, in z naslednjim, vse do konca. Vsako pošteno vozlišče bi takoj videlo, da se ta kopija ne ujema.",
          <div className="callout" key="c1">
            Predstavljaj si kup zapečatenih kuvert, kjer vsaka kuverta hrani tudi fotografijo pečata prejšnje. Odpri eno, in nobena od poznejših fotografij se ne ujema več.
          </div>,
        ],
      },
      {
        id: "nodes",
        title: "Vozlišča in decentralizacija",
        body: [
          "Vozlišče (node) je vsak računalnik, ki poganja programsko opremo verige blokov in hrani kopijo knjige. Vozlišča si podajajo nove transakcije in bloke, preverjajo, ali vse ustreza pravilom, in zavrnejo, kar ne.",
          [
            "Polna vozlišča: hranijo celotno zgodovino in vsako pravilo preverijo sama.",
            "Validatorji ali rudarji: posebna vozlišča, ki tudi predlagajo in potrjujejo nove bloke ter za to prejmejo nagrade.",
            "Lahki odjemalci: telefoni in denarnice, ki preverijo samo, kar potrebujejo, za ostalo pa se zanesejo na polna vozlišča.",
          ],
          "Decentralizacija pomeni, da je nadzor razdeljen med veliko neodvisnih upravljavcev v mnogih državah. Več kot je neodvisnih vozlišč, težje vlada, podjetje ali napadalec cenzurira transakcije ali prepiše zgodovino.",
        ],
      },
      {
        id: "consensus",
        title: "Soglasje: kako se vsi strinjajo",
        body: [
          "S tisoči kopij omrežje potrebuje način, da se dogovori, kateri blok je naslednji. Ta metoda se imenuje mehanizem soglasja. Delovati mora tudi, ko so nekateri udeleženci nedosegljivi ali nepošteni.",
          <h3 key="h-pow">Proof of Work</h3>,
          "Uporablja ga Bitcoin. Rudarji tekmujejo pri reševanju težke matematične uganke z bilijoni ugibanj. Zmagovalec doda naslednji blok in dobi nove kovance. Goljufanje bi zahtevalo več računske moči, kot jo ima preostanek omrežja skupaj, kar je izjemno drago. Slabost je velika poraba energije in počasnejši bloki (na Bitcoinu približno 10 minut).",
          <h3 key="h-pos">Proof of Stake</h3>,
          "Uporabljajo ga Ethereum, Solana in večina novejših omrežij. Validatorji zaklenejo (stakajo) kovance kot jamstvo. Omrežje glede na vložek izbira validatorje, ki predlagajo bloke in o njih glasujejo. Validatorji, ki goljufajo, lahko izgubijo del vložka, kar se imenuje slashing. Proof of Stake porabi veliko manj energije in omogoča hitrejše bloke.",
          <h3 key="h-poh">Proof of History (Solana)</h3>,
          "Solana k Proof of Stake doda kriptografsko uro. Neprekinjeno zaporedje zgoščenih vrednosti dokazuje, da je med dogodki minil čas, zato se validatorji o vrstnem redu transakcij dogovorijo brez dolgega izmenjevanja sporočil. To je velik del razloga, zakaj Solana potrdi transakcije v precej manj kot sekundi.",
          "Dokončnost (finality) je trenutek, ko transakcije ni več mogoče razveljaviti. Omrežja jo dosežejo z različno hitrostjo, od manj kot sekunde do približno ene ure.",
        ],
      },
      {
        id: "keys",
        title: "Ključi, naslovi in podpisi",
        body: [
          "Na verigi blokov se lastništvo dokazuje s kriptografijo, ne z imeni ali gesli. Vsak račun ima par ključev.",
          [
            "Zasebni ključ: skrivno število, ki upravlja račun. Kdor ga ima, lahko premakne vse, kar je na računu.",
            "Javni ključ: izpeljan iz zasebnega ključa in varen za deljenje. Na Solani je tvoj javni ključ tvoj naslov.",
            "Seed phrase: 12 ali 24 običajnih besed, s katerimi lahko znova ustvariš zasebne ključe. To je glavna varnostna kopija tvoje denarnice.",
            "Podpis: ko pošlješ transakcijo, jo denarnica podpiše z zasebnim ključem. Vsakdo lahko podpis preveri z javnim ključem, nihče pa ga ne more ponarediti.",
          ],
          <div className="callout warn" key="c2">
            Izgubljenega seed phrase-a nihče ne more obnoviti, in nihče verodostojen ga ne bo nikoli zahteval. Spletna stran, podpora ali „airdrop”, ki zahteva tvoj seed phrase, je vedno prevara.
          </div>,
        ],
      },
      {
        id: "transactions",
        title: "Transakcije in provizije",
        body: [
          "Transakcija je podpisano navodilo, na primer „pošlji 1 SOL s tega naslova na tistega” ali „zamenjaj 10 USDC za BONK v tem bazenu”. Denarnica jo pripravi, ti jo odobriš, in pošlje se v omrežje.",
          [
            "Provizije: plačaš majhno provizijo validatorjem, ki obdelajo tvojo transakcijo. Na Ethereumu se imenuje gas in lahko stane nekaj dolarjev; na Solani je običajno delček centa.",
            "Prednostne provizije: dodaš lahko majhno napitnino, da validatorji tvojo transakcijo vključijo prej, ko je omrežje zasedeno.",
            "Potrditev: ko je transakcija v bloku in se omrežje strinja, je potrjena. Po dokončnosti je ni več mogoče razveljaviti.",
            "Brez vračil: ni banke, ki bi jo poklical. Pošiljanje na napačen naslov običajno pomeni, da je denar izgubljen.",
          ],
          "Vsaka transakcija je javna. V pregledovalniku blokov (kot je Solscan za Solano ali Etherscan za Ethereum) lahko pogledaš kateri koli naslov, transakcijo ali žeton.",
        ],
      },
      {
        id: "smart-contracts",
        title: "Pametne pogodbe in programi",
        body: [
          "Pametna pogodba (smart contract) je program, ki živi na verigi blokov in se izvaja točno tako, kot je napisan. Solana jih imenuje programi. Ko so objavljeni, samodejno sledijo svoji kodi: če se zgodi to, naredi ono.",
          "Pametne pogodbe poganjajo skoraj vse, kar presega preprosta plačila: borze, posojanje, žetone, NFT-je, igre. Ker je koda javna, lahko vsakdo preveri, kaj počne.",
          [
            "Nadgradljive ali nespremenljive: nekatere pogodbe lahko lastniki spremenijo, druge so za vedno fiksne. Obe imata tveganja.",
            "Napake so trajne: napako v pogodbi je mogoče izkoristiti, in hekerski napadi so v letih ukradli milijarde dolarjev.",
            "Revizije pomagajo, a ne zagotavljajo varnosti.",
          ],
        ],
      },
      {
        id: "tokens",
        title: "Kovanci, žetoni in NFT-ji",
        body: [
          "Kovanec (coin) je izvorni denar verige blokov: BTC na Bitcoinu, ETH na Ethereumu, SOL na Solani. Z njim se plačujejo provizije in varuje omrežje.",
          "Žeton (token) je sredstvo, ki ga ustvari program na verigi blokov. Vsakdo ga lahko ustvari v nekaj minutah, zato jih obstaja na milijone.",
          [
            "Stabilni kovanci: žetoni, zasnovani tako, da so vredni 1 $, kot sta USDC in USDT, običajno kriti z gotovino in obveznicami.",
            "Uporabniški in upravljavski žetoni: dajejo dostop do izdelka ali glas pri odločitvah projekta.",
            "Memecoini: žetoni, ki jih poganjata predvsem skupnost in navdušenje, brez izdelka v ozadju. Večina pade na nič.",
            "Tokenizirana sredstva: žetoni, ki sledijo delnicam, ETF-jem ali zlatu in jih hrani izdajatelj.",
            "NFT-ji: nezamenljivi žetoni, vsak je edinstven; uporabljajo se za umetnost, zbirateljske predmete, vstopnice ali predmete v igrah.",
          ],
          "Na Solani ima vsak žeton mint naslov in ustvarjalca, ki lahko obdrži posebna pooblastila: izdajo novih žetonov (mint authority) ali zamrznitev denarnic (freeze authority). Gumshoe ti preveri oboje.",
        ],
      },
      {
        id: "wallets",
        title: "Denarnice in skrbništvo",
        body: [
          "Denarnica v resnici ne hrani kovancev. Kovanci živijo na verigi blokov. Denarnica hrani tvoje ključe in ti omogoča podpisovanje transakcij.",
          [
            "Samoskrbniške (non-custodial): ključe imaš ti. Popoln nadzor, popolna odgovornost. Na primer Phantom, Solflare in Backpack.",
            "Skrbniške (custodial): borza hrani ključe namesto tebe. Lažje, a si odvisen od tega, da podjetje ostane pošteno in plačilno sposobno.",
            "Vroče denarnice: aplikacije in razširitve brskalnika, povezane z internetom. Priročne za vsakdanjo rabo.",
            "Strojne denarnice: majhne naprave, ki ključe hranijo brez povezave. Najboljše za večje zneske.",
          ],
          "Oglej si vodnik po denarnicah, da izveš, kako izbrati denarnico in ostati varen.",
        ],
      },
      {
        id: "defi",
        title: "DeFi: borze, bazeni in posojanje",
        body: [
          "DeFi (decentralizirane finance) na novo zgradi finančne storitve s pametnimi pogodbami namesto z bankami.",
          [
            "Decentralizirane borze (DEX): trguj z žetoni neposredno iz denarnice. Na Solani so to Raydium, Orca in Meteora, Jupiter pa posle razdeli mednje, da dobiš najboljšo ceno.",
            "Bazeni likvidnosti: namesto povezovanja kupcev in prodajalcev ljudje v bazen vložijo pare žetonov, trgovci pa menjajo z bazenom. Večji kot je bazen, manj vsak posel premakne ceno.",
            "Zdrs (slippage) in vpliv na ceno: v majhnih bazenih tvoj lastni posel premakne ceno v tvojo škodo. Zato Gumshoe pokaže, koliko bi prodaja za 500 $ premaknila ceno.",
            "Posojanje: vloži žetone za obresti ali si sposodi z zavarovanjem. Če zavarovanje izgubi vrednost, ga lahko samodejno prodajo (likvidacija).",
            "Staking: zakleni kovance, da pomagaš varovati omrežje Proof of Stake, in prejmi nagrade.",
            "Trajne terminske pogodbe (perps): stave z vzvodom na ceno brez lastništva sredstva. Hitri dobički, še hitrejše izgube.",
          ],
        ],
      },
      {
        id: "oracles-bridges",
        title: "Orakli, mostovi in sloji",
        body: [
          [
            "Orakli: verige blokov same ne vidijo zunanjega sveta. Orakli prinesejo podatke, kot so cene, da se lahko pogodbe odzovejo.",
            "Mostovi (bridges): premikajo sredstva med verigami blokov, običajno tako, da na enem omrežju zaklenejo žetone in na drugem izdajo kopijo. Mostovi so bili pogosta tarča velikih hekerskih napadov.",
            "Layer 1: osnovna veriga blokov, kot so Bitcoin, Ethereum ali Solana.",
            "Layer 2: omrežja, zgrajena nad Layer 1, ki transakcije pocenijo in pospešijo, nato pa se poravnajo v osnovnem omrežju. Pogosta na Ethereumu.",
          ],
          "Solana gre drugo pot: hitra in poceni želi biti že na osnovnem sloju, zato večina aplikacij teče neposredno na Layer 1.",
        ],
      },
      {
        id: "trilemma",
        title: "Kompromisi: hitrost, varnost, decentralizacija",
        body: [
          "Snovalci verig blokov pogosto govorijo o trilemi: težko je hkrati maksimirati varnost, decentralizacijo in razširljivost. Vsako omrežje izbere svoje ravnovesje.",
          [
            "Bitcoin: na prvo mesto postavlja varnost in decentralizacijo; počasnejši in omejen pri tem, kaj zmore.",
            "Ethereum: zelo varen in decentraliziran; razširja se z omrežji Layer 2.",
            "Solana: na prvo mesto postavlja hitrost in nizke stroške na enem sloju; za validatorja je potrebna močnejša strojna oprema.",
          ],
          "Nobeno ni preprosto „najboljše”. Narejena so za različna opravila.",
        ],
      },
      {
        id: "risks",
        title: "Tveganja in prevare, ki jih moraš poznati",
        body: [
          [
            "Rug pull: ustvarjalci izpraznijo bazen likvidnosti ali svoje žetone prodajo kupcem.",
            "Honeypot: žetoni, ki ti dovolijo nakup, prodajo pa blokirajo.",
            "Ponarejeni žetoni: kopije z enakim imenom in oznako kot pravi projekt. Vedno preveri mint naslov.",
            "Ribarjenje (phishing): lažne strani in sporočila, ki te prelisičijo, da podpišeš škodljivo transakcijo ali razkriješ seed phrase.",
            "Wallet drainerji: zlonamerne transakcije, ki so videti nedolžne, a predajo nadzor nad tvojimi žetoni. Preberi, kaj podpisuješ.",
            "Pump and dump: usklajen nakup za dvig cene, nato prodaja tistim, ki pridejo pozno.",
            "Napake in hekerski napadi na pametne pogodbe.",
            "Nestanovitnost: cene lahko v enem dnevu padejo za 50 % ali več, zlasti pri majhnih žetonih.",
          ],
          <div className="callout" key="c3">
            Preprosta pravila: preveri pred nakupom, nikoli ne deli seed phrase-a, najprej preizkusi z majhnim zneskom in nikoli ne vlagaj denarja, ki si ga ne moreš privoščiti izgubiti.
          </div>,
        ],
      },
      {
        id: "glossary",
        title: "Slovarček",
        body: [
          [
            "Naslov: javni identifikator računa, kot številka računa.",
            "Airdrop: brezplačni žetoni, poslani v denarnice, pogosto za trženje. Tudi pogosta vaba pri prevarah.",
            "Pregledovalnik blokov: spletna stran za pregled transakcij in naslovov.",
            "DEX: decentralizirana borza.",
            "FDV: popolnoma razredčeno vrednotenje (fully diluted valuation), vrednost, če bi obstajali vsi možni žetoni.",
            "Gas: provizija za transakcijo, predvsem na Ethereumu.",
            "Likvidnost: koliko denarja je na voljo za trgovanje z žetonom brez premika cene.",
            "Tržna kapitalizacija: cena krat količina v obtoku.",
            "Mint: ustvarjanje novih žetonov; tudi naslov, ki določa žeton na Solani.",
            "Rug pull: prevara, pri kateri ustvarjalci vzamejo denar in izginejo.",
            "Seed phrase: besede, ki varnostno kopirajo ključe tvoje denarnice.",
            "Zdrs (slippage): razlika med pričakovano in dejansko ceno posla.",
            "Stabilni kovanec: žeton, zasnovan za stabilno vrednost, običajno 1 $.",
            "Validator: vozlišče, ki pomaga ustvarjati in potrjevati bloke.",
          ],
        ],
      },
    ],
  },
  solana: {
    metaTitle: "Spoznaj Solano",
    metaDescription: "Desetdelna serija o Solani za začetnike, s podatki o SOL v živo, vodniki in novicami.",
    eyebrow: "Učenje · Solana · desetdelna serija",
    title: "Spoznaj",
    accent: "Solano.",
    lead: "Deset kratkih lekcij, s katerimi prideš od začetka do samozavestne uporabe Solane: denarnice, provizije, staking, žetoni, DeFi, aplikacije in varnost. S podatki o SOL v živo.",
    links: { whatIs: "Preberi: Kaj je Solana?", wallets: "Preberi: Vodnik po denarnicah", tokens: "Preveri žeton", safety: "Preberi: Tveganja in prevare" },
    stats: { aria: "Tržni podatki o SOL v živo", price: "Cena SOL", days7: "7 dni", marketCap: "Tržna kapitalizacija", rank: "Uvrstitev", volume: "Promet 24 h", ath: "Najvišja cena", h24: "24 h" },
    explore: "Razišči žetone na Solani",
    perps: "SOL perps",
    askQuestion: "Razloži Solano začetniku in na kaj naj bo pozoren",
    guides: "Vodniki za Solano",
    news: "Novice o Solani",
    guidesUnavailable: "Vodniki trenutno niso na voljo.",
    noGuides: "Trenutno ni vodnikov.",
    newsUnavailable: "Novice trenutno niso na voljo.",
    noNews: "Trenutno ni novic o Solani.",
    official: "Uradni viri:",
    sections: [
      {
        id: "what-is-solana",
        title: "Kaj je Solana?",
        body: [
          "Solana je javna veriga blokov, zasnovana tako, da je dovolj hitra in poceni za vsakdanjo rabo. Na njej tečejo plačila, trgovanje, igre in aplikacije, transakcije pa so običajno potrjene v manj kot sekundi za delček centa.",
          "Njeno glavno omrežje deluje od leta 2020. Namesto da bi dejavnost preselila na dodatne sloje, Solana poskuša vse opraviti na osnovnem sloju, kar ohranja aplikacije preproste in provizije nizke.",
        ],
      },
      {
        id: "wallet",
        title: "Kaj je denarnica?",
        body: [
          "Denarnica je aplikacija, ki hrani tvoje ključe in ti omogoča odobritev transakcij. Tvoj SOL in žetoni živijo na verigi blokov; denarnica dokazuje, da so tvoji.",
          [
            "Tvoj naslov: javen, lahko ga deliš, uporablja se za prejemanje sredstev.",
            "Tvoj seed phrase: skriven, nikoli ga ne deli, upravlja vse.",
            "Odobritev transakcije: pred potrditvijo vedno preberi, kaj pokaže denarnica.",
          ],
        ],
      },
      {
        id: "fees",
        title: "Razumevanje provizij",
        body: [
          "Vsaka transakcija na Solani plača majhno osnovno provizijo, običajno precej pod centom. Malo SOL pokrije na stotine ali tisoče transakcij.",
          [
            "Osnovna provizija: drobna fiksna provizija na podpis.",
            "Prednostna provizija: neobvezna napitnina, ki pomaga, da tvoja transakcija pride prej na vrsto, ko je omrežje zasedeno.",
            "Rent: majhen vračljiv polog v SOL, ki v omrežju ohranja odprt nov račun (na primer račun žetona).",
          ],
          "V denarnici vedno obdrži malo SOL. Brez njega ne moreš premikati drugih žetonov.",
        ],
      },
      {
        id: "send-receive",
        title: "Pošiljanje in prejemanje SOL",
        body: [
          "Za prejemanje deli naslov svoje denarnice ali QR-kodo. Za pošiljanje prilepi naslov prejemnika, vpiši znesek in odobri.",
          [
            "Dvakrat preveri prve in zadnje znake naslova.",
            "Ko plačuješ nekomu novemu, najprej pošlji majhen preizkusni znesek.",
            "Borze včasih zahtevajo memo ali sprejemajo le določena omrežja. Natančno preberi njihovo stran za polog.",
            "Nakazil ni mogoče razveljaviti.",
          ],
        ],
      },
      {
        id: "staking",
        title: "Kaj je staking?",
        body: [
          "Solana uporablja Proof of Stake. Validatorji poganjajo omrežje, imetniki SOL pa jim lahko SOL delegirajo (stakajo). V zameno prejmejo nagrade iz inflacije omrežja in provizij.",
          [
            "Izvorni staking: delegiraj SOL validatorju neposredno iz denarnice. Tvoj SOL ostane tvoj, a dvig traja približno eno epoho (okoli dva dni).",
            "Tekoči staking: vloži SOL in prejmi žeton (LST), ki še naprej prinaša donos, medtem ko ga lahko uporabljaš ali z njim trguješ.",
            "Izberi validatorje z dobro razpoložljivostjo in pošteno provizijo ter razprši svoj vložek v podporo decentralizaciji.",
          ],
        ],
      },
      {
        id: "tokens",
        title: "Uvod v žetone na Solani",
        body: [
          "Žetoni na Solani se ustvarjajo s programom Token Program (ali novejšim programom Token Extensions). Vsak žeton ima mint naslov, ki ga identificira.",
          [
            "Mint naslov: prava identiteta žetona. Oznake, kot je BONK, je mogoče kopirati; mint naslovov ne.",
            "Mint authority: če je še aktivna, lahko ustvarjalec izda nove žetone.",
            "Freeze authority: če je še aktivna, lahko ustvarjalec zamrzne žetone katerega koli imetnika.",
            "Token Extensions: neobvezne funkcije, kot so provizije pri prenosu ali zaupna stanja. Nekatere je mogoče uporabiti proti imetnikom, zato jih preveri.",
          ],
          "Gumshoe ti te nastavitve prebere v vsakem poročilu o žetonu.",
        ],
      },
      {
        id: "nfts",
        title: "Kaj so NFT-ji?",
        body: [
          "NFT je edinstven žeton. Na Solani se NFT-ji uporabljajo za umetnost, zbirateljske predmete, vstopnice za dogodke, članstva in predmete v igrah. Stisnjeni NFT-ji omogočajo, da jih ustvariš na milijone za zelo malo denarja.",
          "Tako kot pri žetonih pred nakupom preveri zbirko. Lažne zbirke kopirajo imena in slike.",
        ],
      },
      {
        id: "defi",
        title: "Uvod v DeFi na Solani",
        body: [
          [
            "Menjave (swaps): menjaj žetone prek agregatorjev, kot je Jupiter, ki išče po bazenih Raydiuma, Orce, Meteore in drugih.",
            "Bazeni likvidnosti: zasluži provizije z vlaganjem parov žetonov, a pazi na začasno izgubo (impermanent loss).",
            "Posojanje: zasluži obresti ali si sposodi z žetoni kot zavarovanjem; če zavarovanje pade, ga lahko likvidirajo.",
            "Trajne terminske pogodbe: trgovanje z vzvodom. Visoko tveganje.",
          ],
          "Zaradi hitrih blokov in nizkih provizij se DeFi na Solani zdi takojšen, kar tudi olajša nepremišljeno ravnanje. Pred podpisom si vzemi čas.",
        ],
      },
      {
        id: "apps",
        title: "Raziskovanje aplikacij na Solani",
        body: [
          "Poleg trgovanja ima Solana aplikacije za plačila, igre, družbene aplikacije, omrežja DePIN (prava strojna oprema, kot so brezžična in kartografska omrežja) ter mobilne aplikacije za Solanin telefon.",
          "Blinki omogočajo, da se katero koli od teh dejanj prikaže kot povezava v objavi na družbenem omrežju, tako da ukrepaš, ne da bi zapustil vir objav. Gumshoe uporablja Blink za preverjanje žetonov neposredno na X.",
        ],
      },
      {
        id: "safety",
        title: "Varnost na Solani",
        body: [
          [
            "Nikoli ne deli svojega seed phrase-a, z nikomer, nikoli.",
            "Uporabljaj uradno stran vsake aplikacije; shrani jo med zaznamke, namesto da klikaš povezave iz sporočil.",
            "Pred odobritvijo preberi vsako transakcijo. Če preprost „claim” zahteva odobritev veliko žetonov, se ustavi.",
            "Prezri nenaročene airdrope in NFT-je v denarnici; interakcija z njimi je lahko past.",
            "Pred nakupom preveri žeton: imetnike, likvidnost, pooblastila ustvarjalca, aktivnost.",
            "Za večje zneske uporabi strojno denarnico.",
          ],
        ],
      },
    ],
  },
  whatIs: {
    metaTitle: "Kaj je Solana?",
    metaDescription: "Kaj je Solana, kako deluje, čemu služi SOL in kako se primerja z drugimi verigami blokov.",
    eyebrow: "Učenje · Solana",
    title: "Kaj je",
    accent: "Solana?",
    lead: "Hitra in poceni javna veriga blokov za plačila, trgovanje, aplikacije in igre. Tako deluje in zato jo ljudje uporabljajo.",
    fullSeries: "Celotna serija o Solani",
    getWallet: "Pridobi denarnico",
    askQuestion: "Kaj mora začetnik vedeti, preden začne uporabljati Solano?",
    officialBefore: "Želiš uradno različico? Preberi",
    officialLink: "What is Solana na solana.com",
    sections: [
      {
        id: "overview",
        title: "Solana v eni minuti",
        body: [
          "Solana je javna veriga blokov brez dovoljenj. Vsakdo jo lahko uporablja, gradi na njej ali pomaga pri njenem delovanju. Zasnovana je za hitrost in nizke stroške, da so vsakdanja dejanja, kot so plačilo prijatelju, menjava žetona ali igranje igre, hitra kot v običajni aplikaciji.",
          [
            "Hitrost: transakcije so običajno potrjene v precej manj kot sekundi.",
            "Stroški: tipična provizija je drobcen delček centa.",
            "Obseg: omrežje obdela na tisoče transakcij na sekundo.",
            "Globalno: povsod deluje enako, ves dan, vse dni, brez bančnega računa.",
          ],
        ],
      },
      {
        id: "history",
        title: "Od kod prihaja Solana",
        body: [
          "Solano je prvi opisal Anatoly Yakovenko v belem papirju iz leta 2017, ki je predstavil zamisel Proof of History. Projekt je postal Solana Labs, glavno omrežje pa je bilo v beta različici zagnano marca 2020. Danes ekosistem podpira neprofitna Solana Foundation, na njem pa gradi veliko neodvisnih ekip.",
        ],
      },
      {
        id: "how-it-works",
        title: "Kako deluje Solana (preprosto)",
        body: [
          "Kot druge verige blokov tudi Solana vodi skupno knjigo, o kateri se strinja veliko računalnikov. Razlikuje jo to, kako hitro se lahko dogovorijo.",
          [
            "Proof of History: kriptografska ura, ki dogodkom doda časovni žig, da validatorji poznajo vrstni red transakcij brez dolgih razprav.",
            "Proof of Stake: validatorji zaklenejo SOL in glasujejo o blokih. Nepošteno vedenje ogrozi njihov vložek.",
            "Razpored vodij: validatorji se izmenjujejo pri ustvarjanju blokov v kratkih, vnaprej znanih obdobjih, zato je transakcije mogoče poslati neposredno naslednjemu vodji.",
            "Vzporedno izvajanje: transakcije, ki se dotikajo različnih računov, tečejo hkrati in izkoristijo vsa jedra sodobne strojne opreme.",
          ],
          "Rezultat je omrežje, ki potrdi blok vsakih nekaj sto milisekund.",
        ],
      },
      {
        id: "validators",
        title: "Validatorji in decentralizacija",
        body: [
          "Solano poganja več kot tisoč neodvisnih validatorjev v mnogih državah. Ustvarjajo bloke, preverjajo delo drug drugega in prejemajo nagrade. Validatorja lahko poganja vsakdo, a potrebuje zmogljivo strojno opremo in zanesljivo povezavo.",
          "Vložek se med validatorje porazdeli po zaslugi imetnikov SOL, ki jim delegirajo. Če je vložek razpršen med veliko upravljavcev, je omrežje težje cenzurirati ali napasti.",
        ],
      },
      {
        id: "sol",
        title: "Čemu služi SOL",
        body: [
          [
            "Plačilu provizij za transakcije.",
            "Stakingu, da pomagaš varovati omrežje in prejemaš nagrade.",
            "Pologom za rent, ki ohranjajo račune odprte v omrežju.",
            "Trgovanju, in kot pogosta valuta v aplikacijah na Solani.",
          ],
        ],
      },
      {
        id: "what-you-can-do",
        title: "Kaj lahko počneš na Solani",
        body: [
          [
            "V nekaj sekundah pošiljaš denar po vsem svetu, tudi stabilne kovance, kot je USDC.",
            "Menjaš žetone na decentraliziranih borzah.",
            "Zbiraš NFT-je in trguješ z njimi.",
            "Igraš igre na verigi blokov.",
            "Služiš donos s stakingom ali posojanjem.",
            "Se pridružiš skupnostim, ki z žetoni dajejo dostop ali glasujejo.",
          ],
        ],
      },
      {
        id: "concepts",
        title: "Ključni pojmi",
        body: [
          [
            "Račun (account): vse na Solani, vključno s tvojo denarnico, stanjem žetona ali programom, je shranjeno v računih.",
            "Program: Solanino ime za pametno pogodbo.",
            "Mint: račun, ki določa žeton in njegovo količino.",
            "Račun žetona: hrani tvoje stanje določenega žetona.",
            "Epoha: obdobje približno dveh dni, po katerem se izplačajo nagrade za staking.",
          ],
        ],
      },
      {
        id: "compare",
        title: "Kako se Solana primerja",
        body: [
          [
            "Bitcoin: prva in najvarnejša veriga blokov, osredotočena na digitalni denar. Počasnejša in slabo programirljiva.",
            "Ethereum: največja platforma za pametne pogodbe. Zelo decentraliziran; razširja se predvsem z omrežji Layer 2.",
            "Solana: hiter en sam sloj z nizkimi provizijami, priljubljen za trgovanje, plačila in potrošniške aplikacije.",
          ],
        ],
      },
      {
        id: "faq",
        title: "Pogosta vprašanja",
        body: [
          [
            "Je Solana varna? Samo omrežje varuje veliko validatorjev. Večina izgub izvira iz prevar, slabih žetonov in ukradenih seed phrase-ov, ne iz omrežja.",
            "Ali potrebujem tehnično znanje? Ne. Za začetek zadostuje aplikacija denarnice.",
            "Kaj, če pošljem na napačen naslov? Transakcij ni mogoče razveljaviti. Vedno dvakrat preveri.",
            "Je imela Solana težave? Da. V prvih letih je imelo omrežje več izpadov, od takrat ekipe delajo na stabilnosti.",
          ],
        ],
      },
    ],
  },
  wallets: {
    metaTitle: "Denarnice za Solano",
    metaDescription: "Kaj je denarnica, katere vrste denarnic za Solano obstajajo in kako izbrati in varno uporabljati denarnico.",
    eyebrow: "Učenje · Denarnice",
    title: "Denarnice za Solano,",
    accent: "pojasnjene.",
    lead: "Z denarnico hraniš, pošiljaš in uporabljaš kripto na Solani. Tukaj izveš, kaj denarnice počnejo, katere vrste obstajajo, kako izbrati in kako ostati varen.",
    noteBefore: "Seznam je le informativen, ni priporočilo. Za celoten imenik denarnic za Solano glej",
    cards: [
      { kind: "Mobilna · Razširitev brskalnika", text: "Najbolj razširjena denarnica za Solano. Preprosta, z vgrajenimi menjavami, stakingom in NFT-ji." },
      { kind: "Mobilna · Razširitev brskalnika · Podpora za strojne denarnice", text: "Denarnica, narejena za Solano, z odličnimi funkcijami za staking in podporo za strojne denarnice." },
      { kind: "Mobilna · Razširitev brskalnika", text: "Denarnica z neobvezno vgrajeno borzo in podporo za več verig blokov." },
      { kind: "Strojna", text: "Naprava, ki ključe hrani brez povezave. Deluje skupaj s Phantomom ali Solflarom." },
    ],
    sections: [
      {
        id: "what",
        title: "Kaj počne denarnica",
        body: [
          "Denarnica je tvoja prijava, račun in podpis v enem. Hrani ključe tvojega naslova, prikazuje stanja ter ti omogoča odobritev transakcij in povezovanje z aplikacijami.",
          "Tvoja sredstva so na verigi blokov Solana, ne v aplikaciji. Zato lahko isto denarnico s svojim seed phrase-om obnoviš v drugi aplikaciji.",
        ],
      },
      {
        id: "types",
        title: "Vrste denarnic",
        body: [
          [
            "Mobilne aplikacije: najlažje za vsakdanjo rabo in plačila.",
            "Razširitve brskalnika: za povezovanje s spletnimi aplikacijami na računalniku.",
            "Strojne denarnice: fizične naprave, ki ključe hranijo brez povezave. Najboljše za prihranke.",
            "Računi na borzah (custodial): borza hrani tvoje ključe. Priročno, a če ključi niso tvoji, tudi kovanci niso tvoji.",
            "Pametne denarnice in denarnice z več podpisi: zahtevajo več odobritev ali dodajo omejitve porabe. Uporabne za ekipe in večje zneske.",
          ],
        ],
      },
      {
        id: "custody",
        title: "Samoskrbništvo in obnovitev",
        body: [
          [
            "Seed phrase: klasična varnostna kopija. Zapiši ga na papir, hrani brez povezave in ga nikoli ne fotografiraj.",
            "Socialna ali e-poštna obnovitev: pri nekaterih denarnicah ti lahko zaupanja vredni stiki ali prijava z e-pošto pomagajo povrniti dostop. Lažje, a se zanašaš na sistem denarnice.",
            "Denarnice MPC: ključ je razdeljen na dele, shranjene na različnih mestih, zato noben del sam ne more premakniti sredstev.",
          ],
          <div className="callout warn" key="w1">
            Kdor ima tvoj seed phrase, lahko izprazni tvojo denarnico. Nobena prava podpora, airdrop ali „preverjanje denarnice” ga ne bo nikoli zahtevala.
          </div>,
        ],
      },
      {
        id: "choose",
        title: "Kako izbrati denarnico",
        body: [
          [
            "Naprava: telefon, računalnik ali oboje.",
            "Varnost: podpora za strojne denarnice, odprta koda, jasen predogled transakcij.",
            "Funkcije: menjave, staking, NFT-ji, podpora za Blinke.",
            "Ugled: kako dolgo obstaja in koliko se uporablja.",
          ],
        ],
      },
      {
        id: "popular",
        title: "Priljubljene denarnice za Solano",
        body: ["To so nekatere najbolj razširjene možnosti. Vedno jih prenesi z uradne spletne strani ali iz uradne trgovine z aplikacijami na telefonu."],
      },
      {
        id: "safety",
        title: "Varnostni kontrolni seznam za denarnico",
        body: [
          [
            "Pred prenosom preveri, da si na uradni strani denarnice.",
            "Seed phrase zapiši brez povezave in ga hrani na varnem mestu.",
            "Pred premikom večjih zneskov preizkusi z majhnim zneskom.",
            "Pred odobritvijo preberi vsako transakcijo.",
            "Za preizkušanje novih aplikacij in žetonov uporabljaj ločeno denarnico.",
            "Prekini povezavo s stranmi, ki jih ne uporabljaš več.",
          ],
        ],
      },
    ],
  },
};
