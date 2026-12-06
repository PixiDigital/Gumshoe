import type { LearnText } from "./types";

/** Learn pages in Hungarian. */
export const hu: LearnText = {
  ui: {
    onThisPage: "Ezen az oldalon",
    language: "Nyelv",
    popupTitle: "Válassz nyelvet",
    popupText: "Olvasd a Learn oldalakat a saját nyelveden. Bármikor módosíthatod.",
    englishArticles: "A más oldalakról származó cikkek angol nyelvűek.",
    checkToken: "Token ellenőrzése",
    learnSolana: "Ismerd meg a Solanát",
    walletsGuide: "Tárcaútmutató",
  },
  index: {
    metaTitle: "Kriptó alapok",
    metaDescription: "A kriptovaluták alapjai egyszerű szavakkal, friss útmutatókkal.",
    title: "Tanuld meg a kriptót,",
    accent: "egyszerűen.",
    lead: "Nyolc rövid lecke arról, mit ellenőriz a Gumshoe és miért fontos. Utána friss útmutatókkal tanulhatsz tovább.",
    lessons: [
      { title: "Mi az a token?", text: "A token egy blokkláncon létező digitális eszköz. Bárki létrehozhat egyet percek alatt, ezért van belőlük több millió, és ezért sok közülük értéktelen vagy átverés." },
      { title: "Mi az a tárca?", text: "A tárca (wallet) őrzi azokat a kulcsokat, amelyek a tokenjeidet irányítják. Akinél a seed phrase (helyreállító kifejezés) van, azé a pénzed. Soha ne írd be weboldalba, és senkinek ne add oda, az ügyfélszolgálatnak sem." },
      { title: "Piaci érték és ár", text: "Az alacsony ár nem jelenti azt, hogy a token olcsó. A piaci érték számít: ár szorozva a mennyiséggel. Egy 0,0001 dolláros token egybillió darabbal 100 millió dollárt ér." },
      { title: "Likviditás: el tudod adni?", text: "A tokenekkel pénzkészletekben (poolokban) kereskednek. Ha a pool kicsi, már egy kis eladás is nagyot mozdít az áron, és sokkal kevesebbet kaphatsz, mint amit a grafikon mutat." },
      { title: "Tulajdonosok: kinél van?", text: "Ha néhány tárcánál van a tokenek nagy része, bármikor eladhatnak és összeomlaszthatják az árat. A szélesebb körű tulajdonlás általában egészségesebb." },
      { title: "A létrehozó jogai", text: "Solanán a token létrehozója megtarthatja a jogot újabb tokenek kibocsátására (mint authority) vagy tárcák befagyasztására (freeze authority). Általában mindkettőnek kikapcsolva kellene lennie." },
      { title: "Rug pull és honeypot", text: "Rug pull, amikor a létrehozók kiürítik a poolt vagy eladják a tokenjeiket. A honeypot engedi a vásárlást, de megakadályozza az eladást. A Gumshoe mindkettő jeleit ellenőrzi." },
      { title: "Hogyan maradj biztonságban", text: "A token címét ellenőrizd, ne csak a rövid nevét (tickerét). Csak annyit kockáztass, amennyit el tudsz veszíteni. Légy óvatos a hír nélkül meredeken emelkedő tokenekkel. Ami túl szép, hogy igaz legyen, az nem igaz." },
    ],
    askQuestion: "Magyarázd el egyszerűen, hogyan lehet felismerni egy rug pullt",
    guides: "Útmutatók",
    guidesUnavailable: "Az útmutatók most nem érhetők el.",
    noGuides: "Jelenleg nincs útmutató.",
  },
  blockchain: {
    metaTitle: "Blokklánc alapok",
    metaDescription: "Mi a blokklánc, hogyan működik és mire használják, lépésről lépésre.",
    eyebrow: "Tanulás · Blokklánc",
    title: "Hogyan működik a blokklánc,",
    accent: "az alapoktól.",
    lead: "Minden, ami a blokkláncok megértéséhez kell: blokkok és hash-ek, csomópontok és konszenzus, kulcsok és tárcák, tokenek, DeFi és a kockázatok. Egyetlen szakszó sem marad magyarázat nélkül.",
    next: "Következő: Ismerd meg a Solanát",
    askQuestion: "Magyarázd el nagyon egyszerűen, hogyan működik a blokklánc",
    sections: [
      {
        id: "what-is",
        title: "Mi az a blokklánc?",
        body: [
          "A blokklánc egy közös főkönyv, amelyet egyszerre több ezer számítógép vezet. Ahelyett, hogy egy bank vagy cég őrizné a hivatalos listát arról, kinek mi van, minden résztvevőnek van egy másolata, és mindannyian megegyeznek abban, mi kerüljön a következő oldalra.",
          "A főkönyv oldalakra, úgynevezett blokkokra oszlik. Minden blokk tranzakciók egy csoportját tartalmazza, például: „Alice 2 érmét küldött Bobnak”. Amikor egy blokk megtelik és jóváhagyják, a korábbi blokkok láncának végéhez csatolják. Innen a név: blokkok lánca.",
          "Két dolog teszi hasznossá. Először: senki sem írhatja át csendben a régi oldalakat, mert az összes többi másolat nem egyezne. Másodszor: senkinek sem kell engedély ahhoz, hogy olvassa a főkönyvet, vagy érvényes tranzakciót írjon bele. Ezért mondják a blokkláncokra, hogy „trustless”: a matematikában és rengeteg független számítógépben bízol, nem egyetlen cégben.",
        ],
      },
      {
        id: "why",
        title: "Miért léteznek blokkláncok",
        body: [
          "A blokkláncok előtt a digitális pénznek volt egy alapvető gondja: a fájlok másolhatók. Ha a pénz csak egy fájl, mi akadályozza meg, hogy ugyanazt az érmét kétszer költsd el? A bankok ezt központi nyilvántartással oldják meg. A blokkláncok központi tulajdonos nélkül.",
          [
            "Kettős költés: minden csomópont ellenőrzi, hogy az érmét nem költötték-e már el, mielőtt elfogadja a tranzakciót.",
            "Nincs egyetlen irányítási pont: egyetlen cég sem fagyaszthatja be az egész rendszert, nem változtathatja meg egyedül a szabályokat, és nem kapcsolhatja ki.",
            "Nyitott hozzáférés: bárki, akinek van internetje, tarthat és küldhet eszközöket, bármikor, bármilyen határon át.",
            "Átláthatóság: minden tranzakció nyilvános, és bárki ellenőrizheti egy blokkböngészőben.",
          ],
          "Az első működő példa a Bitcoin volt, amelyet 2008-ban tett közzé a Satoshi Nakamoto álnevű szerző, és 2009 januárjában indult el. Azóta blokkláncok ezrei jelentek meg, mindegyik saját kompromisszumokkal.",
        ],
      },
      {
        id: "blocks",
        title: "Blokkok, hash-ek és a lánc",
        body: [
          "Minden blokk három fő dolgot tartalmaz: a tranzakciók listáját, egy időbélyeget és az előző blokk ujjlenyomatát. Ezt az ujjlenyomatot hash-nek hívják.",
          "A hash-függvény bármilyen adatot rövid, rögzített hosszúságú karaktersorrá alakít, akár egy ujjlenyomat. Ha a bemenetben egyetlen betűt megváltoztatsz, az ujjlenyomat teljesen más lesz. És csak egy irányba működik: az ujjlenyomatból nem lehet visszaállítani az adatot.",
          "Mivel minden blokk tartalmazza az előző blokk hash-ét, a blokkok össze vannak láncolva. Ha valaki módosít egy régi tranzakciót, megváltozik annak a blokknak a hash-e, ami megszakítja a kapcsolatot a következő blokkal, majd az azutánival, egészen a végéig. Bármelyik becsületes csomópont azonnal látná, hogy az a másolat nem egyezik.",
          <div className="callout" key="c1">
            Képzelj el egy köteg lepecsételt borítékot, ahol minden borítékban ott van az előző pecsétjének fényképe is. Ha egyet felbontasz, egyik későbbi fénykép sem fog egyezni.
          </div>,
        ],
      },
      {
        id: "nodes",
        title: "Csomópontok és decentralizáció",
        body: [
          "A csomópont (node) bármely számítógép, amely futtatja a blokklánc szoftverét és őrzi a főkönyv egy példányát. A csomópontok továbbadják egymásnak az új tranzakciókat és blokkokat, ellenőrzik, hogy minden megfelel-e a szabályoknak, és elutasítják, ami nem.",
          [
            "Teljes csomópontok: a teljes előzményt tárolják, és minden szabályt maguk ellenőriznek.",
            "Validátorok vagy bányászok: különleges csomópontok, amelyek új blokkokat is javasolnak és jóváhagynak, és ezért jutalmat kapnak.",
            "Könnyű kliensek: telefonok és tárcák, amelyek csak azt ellenőrzik, amire szükségük van, a többiben a teljes csomópontokra támaszkodnak.",
          ],
          "A decentralizáció azt jelenti, hogy az irányítás sok független üzemeltető között oszlik meg, sok országban. Minél több a független csomópont, annál nehezebb egy kormánynak, cégnek vagy támadónak cenzúrázni a tranzakciókat vagy átírni a múltat.",
        ],
      },
      {
        id: "consensus",
        title: "Konszenzus: hogyan egyezik meg mindenki",
        body: [
          "Több ezer másolat mellett a hálózatnak kell egy módszer arra, hogy megegyezzen, melyik blokk jön következőnek. Ezt konszenzusmechanizmusnak hívják. Akkor is működnie kell, ha egyes résztvevők nem elérhetők vagy tisztességtelenek.",
          <h3 key="h-pow">Proof of Work</h3>,
          "A Bitcoin használja. A bányászok versenyeznek egy nehéz matematikai feladat megoldásáért, billiónyi találgatással. A győztes hozzáadja a következő blokkot, és új érméket kap. A csaláshoz több számítási kapacitás kellene, mint a hálózat többi részéé együttvéve, ami rendkívül drága. Hátránya a nagy energiafogyasztás és a lassabb blokkok (a Bitcoinon kb. 10 perc).",
          <h3 key="h-pos">Proof of Stake</h3>,
          "Az Ethereum, a Solana és a legtöbb újabb hálózat használja. A validátorok érméket zárolnak (stake-elnek) biztosítékként. A hálózat a stake alapján választja ki, ki javasol blokkot és ki szavaz. A csaló validátorok elveszíthetik a stake-jük egy részét, ezt slashingnek hívják. A Proof of Stake sokkal kevesebb energiát használ, és gyorsabb blokkokat tesz lehetővé.",
          <h3 key="h-poh">Proof of History (Solana)</h3>,
          "A Solana egy kriptográfiai órát tesz a Proof of Stake mellé. Egy folyamatos hash-sorozat bizonyítja, hogy idő telt el az események között, így a validátorok hosszú üzenetváltás nélkül egyeznek meg a tranzakciók sorrendjében. Nagyrészt ezért erősíti meg a Solana a tranzakciókat jóval egy másodpercen belül.",
          "A véglegesség (finality) az a pillanat, amikor egy tranzakció már nem fordítható vissza. A hálózatok eltérő sebességgel érik el, egy másodpercnél rövidebb időtől nagyjából egy óráig.",
        ],
      },
      {
        id: "keys",
        title: "Kulcsok, címek és aláírások",
        body: [
          "A blokkláncon a tulajdonjogot kriptográfia bizonyítja, nem nevek vagy jelszavak. Minden fióknak van egy kulcspárja.",
          [
            "Privát kulcs: titkos szám, amely a fiókot irányítja. Akinél van, mindent elmozdíthat belőle.",
            "Nyilvános kulcs: a privát kulcsból származik, és nyugodtan megosztható. Solanán a nyilvános kulcsod a címed.",
            "Seed phrase: 12 vagy 24 hétköznapi szó, amelyből újra előállíthatók a privát kulcsaid. Ez a tárcád fő biztonsági mentése.",
            "Aláírás: amikor tranzakciót küldesz, a tárcád aláírja a privát kulcsoddal. Bárki ellenőrizheti a nyilvános kulcsoddal, de senki sem hamisíthatja.",
          ],
          <div className="callout warn" key="c2">
            Az elveszett seed phrase-t senki sem tudja visszaállítani, és egyetlen hiteles szereplő sem fogja elkérni. Az a weboldal, ügyfélszolgálatos vagy „airdrop”, amely a seed phrase-edet kéri, mindig átverés.
          </div>,
        ],
      },
      {
        id: "transactions",
        title: "Tranzakciók és díjak",
        body: [
          "A tranzakció egy aláírt utasítás, például „küldj 1 SOL-t erről a címről arra” vagy „cserélj 10 USDC-t BONK-ra ebben a poolban”. A tárcád elkészíti, te jóváhagyod, és elküldi a hálózatnak.",
          [
            "Díjak: kis díjat fizetsz a validátoroknak, akik feldolgozzák a tranzakciót. Az Ethereumon ezt gasnak hívják, és több dollárba is kerülhet; Solanán általában egy cent töredéke.",
            "Prioritási díjak: adhatsz egy kis borravalót, hogy a validátorok hamarabb vegyék fel a tranzakciódat, amikor a hálózat zsúfolt.",
            "Megerősítés: amikor a tranzakció bekerül egy blokkba és a hálózat egyetért, megerősített. A véglegesség után már nem vonható vissza.",
            "Nincs visszatérítés: nincs bank, amelyet felhívhatnál. Ha rossz címre küldesz, a pénz általában elveszett.",
          ],
          "Minden tranzakció nyilvános. Egy blokkböngészőben (például Solanához a Solscan, Ethereumhoz az Etherscan) bármelyik címet, tranzakciót vagy tokent megnézheted.",
        ],
      },
      {
        id: "smart-contracts",
        title: "Okosszerződések és programok",
        body: [
          "Az okosszerződés (smart contract) egy blokkláncon élő program, amely pontosan úgy fut, ahogy megírták. A Solana ezeket programoknak hívja. Telepítés után automatikusan követik a kódjukat: ha ez történik, tedd azt.",
          "Az egyszerű fizetéseken túl szinte mindent okosszerződések működtetnek: tőzsdéket, hitelezést, tokeneket, NFT-ket, játékokat. Mivel a kód nyilvános, bárki ellenőrizheti, mit csinál.",
          [
            "Frissíthető vagy megváltoztathatatlan: egyes szerződéseket a tulajdonosaik módosíthatnak, mások örökre rögzítettek. Mindkettőnek vannak kockázatai.",
            "A hibák véglegesek: egy szerződés hibáját ki lehet használni, és a hackertámadások az évek során több milliárd dollárt loptak el.",
            "Az auditok segítenek, de nem garantálják a biztonságot.",
          ],
        ],
      },
      {
        id: "tokens",
        title: "Érmék, tokenek és NFT-k",
        body: [
          "Az érme (coin) egy blokklánc saját pénze: BTC a Bitcoinon, ETH az Ethereumon, SOL a Solanán. Ezzel fizetik a díjakat, és ez védi a hálózatot.",
          "A token egy blokkláncon futó program által létrehozott eszköz. Bárki létrehozhat egyet percek alatt, ezért van belőlük több millió.",
          [
            "Stablecoinok: 1 dollárt érő tokenek, például az USDC és az USDT, általában készpénzzel és kötvényekkel fedezve.",
            "Hasznossági és irányítási tokenek: hozzáférést adnak egy termékhez, vagy szavazati jogot egy projekt döntéseiben.",
            "Memecoinok: főleg a közösség és a hype hajtja őket, termék nincs mögöttük. A legtöbbjük nullára esik.",
            "Tokenizált eszközök: részvényeket, ETF-eket vagy aranyat követő tokenek, amelyeket egy kibocsátó tart.",
            "NFT-k: nem helyettesíthető tokenek, mindegyik egyedi; műalkotásokhoz, gyűjthető tárgyakhoz, jegyekhez vagy játéktárgyakhoz használják.",
          ],
          "Solanán minden tokennek van egy mint címe és egy létrehozója, aki különleges jogokat tarthat meg: újabb tokenek kibocsátását (mint authority) vagy tárcák befagyasztását (freeze authority). A Gumshoe mindkettőt ellenőrzi helyetted.",
        ],
      },
      {
        id: "wallets",
        title: "Tárcák és letétkezelés",
        body: [
          "A tárca valójában nem tárol érméket. Az érmék a blokkláncon vannak. A tárca a kulcsaidat őrzi, és lehetővé teszi a tranzakciók aláírását.",
          [
            "Saját kezelésű (non-custodial): a kulcsok nálad vannak. Teljes irányítás, teljes felelősség. Például Phantom, Solflare és Backpack.",
            "Letétkezelt (custodial): egy tőzsde őrzi helyetted a kulcsokat. Egyszerűbb, de attól függsz, hogy a cég becsületes és fizetőképes marad.",
            "Hot walletek: internetre kapcsolt alkalmazások és böngészőbővítmények. Kényelmesek a mindennapokra.",
            "Hardvertárcák: kis eszközök, amelyek offline tárolják a kulcsokat. Nagyobb összegekhez a legjobbak.",
          ],
          "Nézd meg a tárcaútmutatót, hogy megtudd, hogyan válassz és hogyan maradj biztonságban.",
        ],
      },
      {
        id: "defi",
        title: "DeFi: tőzsdék, poolok és hitelezés",
        body: [
          "A DeFi (decentralizált pénzügyek) bankok helyett okosszerződésekkel építi újra a pénzügyi szolgáltatásokat.",
          [
            "Decentralizált tőzsdék (DEX): közvetlenül a tárcádból kereskedhetsz tokenekkel. Solanán ilyen a Raydium, az Orca és a Meteora, a Jupiter pedig szétosztja köztük a kötéseket, hogy a legjobb árat kapd.",
            "Likviditási poolok: a vevők és eladók párosítása helyett az emberek tokenpárokat helyeznek el egy poolban, a kereskedők pedig ezzel szemben cserélnek. Minél nagyobb a pool, annál kevésbé mozdítja az árat egy-egy kötés.",
            "Slippage és árhatás: kis poolokban a saját kötésed ellened mozdítja az árat. Ezért mutatja a Gumshoe, mennyit mozdítana az áron egy 500 dolláros eladás.",
            "Hitelezés: helyezz el tokeneket kamatért, vagy vegyél fel hitelt fedezet mellett. Ha a fedezet értéke esik, automatikusan eladhatják (likvidálás).",
            "Staking: zárolj érméket, hogy segíts védeni egy Proof of Stake hálózatot, és kapj érte jutalmat.",
            "Örökös határidős ügyletek (perps): tőkeáttételes fogadás az árra az eszköz birtoklása nélkül. Gyors nyereség, még gyorsabb veszteség.",
          ],
        ],
      },
      {
        id: "oracles-bridges",
        title: "Orákulumok, hidak és rétegek",
        body: [
          [
            "Orákulumok: a blokkláncok maguktól nem látják a külvilágot. Az orákulumok adatokat, például árakat hoznak be, hogy a szerződések reagálni tudjanak.",
            "Hidak (bridges): eszközöket mozgatnak blokkláncok között, általában úgy, hogy az egyik hálózaton zárolják a tokeneket, a másikon pedig kibocsátanak egy másolatot. A hidak gyakori célpontjai voltak a nagy hackertámadásoknak.",
            "Layer 1: alap blokklánc, például a Bitcoin, az Ethereum vagy a Solana.",
            "Layer 2: egy Layer 1 fölé épített hálózatok, amelyek olcsóbbá és gyorsabbá teszik a tranzakciókat, majd az alaphálózaton számolnak el. Az Ethereumon gyakoriak.",
          ],
          "A Solana más utat jár: már az alaprétegen gyors és olcsó akar lenni, így a legtöbb alkalmazás közvetlenül a Layer 1-en fut.",
        ],
      },
      {
        id: "trilemma",
        title: "A kompromisszumok: sebesség, biztonság, decentralizáció",
        body: [
          "A blokkláncok tervezői gyakran beszélnek trilemmáról: nehéz egyszerre maximalizálni a biztonságot, a decentralizációt és a skálázhatóságot. Minden hálózat a saját egyensúlyát választja.",
          [
            "Bitcoin: a biztonság és a decentralizáció az első; lassabb, és korlátozott, mire képes.",
            "Ethereum: nagyon biztonságos és decentralizált; Layer 2 hálózatokkal skálázódik.",
            "Solana: a sebesség és az alacsony költség az első, egyetlen rétegen; validátor futtatásához erősebb hardver kell.",
          ],
          "Egyik sem egyszerűen „a legjobb”. Különböző feladatokra készültek.",
        ],
      },
      {
        id: "risks",
        title: "Kockázatok és átverések, amelyeket ismerned kell",
        body: [
          [
            "Rug pull: a létrehozók kiürítik a likviditási poolt, vagy a vevőkre öntik a tokenjeiket.",
            "Honeypot: olyan token, amelyet meg lehet venni, de az eladás le van tiltva.",
            "Hamis tokenek: valódi projekttel azonos nevű és tickerű utánzatok. Mindig ellenőrizd a mint címet.",
            "Adathalászat (phishing): hamis oldalak és üzenetek, amelyek ráveszik, hogy káros tranzakciót írj alá, vagy kiadd a seed phrase-edet.",
            "Wallet drainerek: ártalmatlannak látszó, de a tokenjeid feletti irányítást átadó rosszindulatú tranzakciók. Olvasd el, mit írsz alá.",
            "Pump and dump: összehangolt vásárlás az ár felhajtására, majd eladás a későn érkezőknek.",
            "Okosszerződés-hibák és hackertámadások.",
            "Volatilitás: az árak egy nap alatt 50%-ot vagy többet is eshetnek, főleg a kis tokeneknél.",
          ],
          <div className="callout" key="c3">
            Egyszerű szabályok: vásárlás előtt ellenőrizz, soha ne oszd meg a seed phrase-edet, először kis összeggel próbálj, és soha ne fektess be olyan pénzt, amelynek elvesztését nem engedheted meg magadnak.
          </div>,
        ],
      },
      {
        id: "glossary",
        title: "Szótár",
        body: [
          [
            "Cím: egy fiók nyilvános azonosítója, mint egy számlaszám.",
            "Airdrop: tárcákba küldött ingyenes tokenek, gyakran marketingcélból. Gyakori csali is átveréseknél.",
            "Blokkböngésző: weboldal tranzakciók és címek megtekintéséhez.",
            "DEX: decentralizált tőzsde.",
            "FDV: teljesen hígított értékelés (fully diluted valuation), az érték, ha az összes lehetséges token létezne.",
            "Gas: tranzakciós díj, főleg az Ethereumon.",
            "Likviditás: mennyi pénz áll rendelkezésre egy token kereskedéséhez anélkül, hogy az ár elmozdulna.",
            "Piaci érték: ár szorozva a forgalomban lévő mennyiséggel.",
            "Mint: új tokenek létrehozása; egyben a Solana-tokent meghatározó cím is.",
            "Rug pull: átverés, amelyben a létrehozók fogják a pénzt és eltűnnek.",
            "Seed phrase: a szavak, amelyek a tárcád kulcsait mentik.",
            "Slippage: a várt ár és a kötés tényleges ára közötti különbség.",
            "Stablecoin: stabil értékre, általában 1 dollárra tervezett token.",
            "Validátor: csomópont, amely blokkokat állít elő és erősít meg.",
          ],
        ],
      },
    ],
  },
  solana: {
    metaTitle: "Ismerd meg a Solanát",
    metaDescription: "Tízrészes Solana-sorozat kezdőknek, élő SOL-adatokkal, útmutatókkal és hírekkel.",
    eyebrow: "Tanulás · Solana · tízrészes sorozat",
    title: "Ismerd meg a",
    accent: "Solanát.",
    lead: "Tíz rövid lecke, amelyekkel a nulláról magabiztos Solana-felhasználó lehetsz: tárcák, díjak, staking, tokenek, DeFi, alkalmazások és biztonság. Élő SOL-adatokkal.",
    links: { whatIs: "Olvasd el: Mi a Solana?", wallets: "Olvasd el: Tárcaútmutató", tokens: "Token ellenőrzése", safety: "Olvasd el: Kockázatok és átverések" },
    stats: { aria: "Élő SOL-piaci adatok", price: "SOL ára", days7: "7 nap", marketCap: "Piaci érték", rank: "Helyezés", volume: "24 órás forgalom", ath: "Történelmi csúcs", h24: "24 óra" },
    explore: "Solana-tokenek böngészése",
    perps: "SOL perps",
    askQuestion: "Magyarázd el a Solanát egy kezdőnek, és mire figyeljen",
    guides: "Solana-útmutatók",
    news: "Solana-hírek",
    guidesUnavailable: "Az útmutatók most nem érhetők el.",
    noGuides: "Jelenleg nincs útmutató.",
    newsUnavailable: "A hírek most nem érhetők el.",
    noNews: "Jelenleg nincs Solana-hír.",
    official: "Hivatalos források:",
    sections: [
      {
        id: "what-is-solana",
        title: "Mi a Solana?",
        body: [
          "A Solana egy nyilvános blokklánc, amelyet arra terveztek, hogy elég gyors és olcsó legyen a mindennapi használathoz. Fizetések, kereskedés, játékok és alkalmazások futnak rajta, a tranzakciók pedig általában egy másodpercen belül, egy cent töredékéért erősítődnek meg.",
          "A fő hálózata 2020 óta működik. Ahelyett, hogy a forgalmat további rétegekre terelné, a Solana mindent az alaprétegen próbál megoldani, így az alkalmazások egyszerűek, a díjak pedig alacsonyak maradnak.",
        ],
      },
      {
        id: "wallet",
        title: "Mi az a tárca?",
        body: [
          "A tárca az az alkalmazás, amely a kulcsaidat őrzi, és lehetővé teszi a tranzakciók jóváhagyását. A SOL-od és a tokenjeid a blokkláncon vannak; a tárca bizonyítja, hogy a tieid.",
          [
            "A címed: nyilvános, megosztható, ezzel fogadsz pénzt.",
            "A seed phrase-ed: titkos, soha ne oszd meg, mindent ez irányít.",
            "Tranzakció jóváhagyása: megerősítés előtt mindig olvasd el, mit mutat a tárca.",
          ],
        ],
      },
      {
        id: "fees",
        title: "A díjak megértése",
        body: [
          "Minden Solana-tranzakció kis alapdíjat fizet, általában jóval egy cent alatt. Egy kevés SOL több száz vagy ezer tranzakcióra elég.",
          [
            "Alapdíj: aláírásonként egy apró, fix díj.",
            "Prioritási díj: opcionális borravaló, amely segít, hogy a tranzakciód hamarabb bekerüljön, ha a hálózat zsúfolt.",
            "Rent: kis, visszatéríthető SOL-letét, amely nyitva tart egy új fiókot (például tokenfiókot) a hálózaton.",
          ],
          "Mindig tarts egy kevés SOL-t a tárcádban. Nélküle nem tudod mozgatni a többi tokenedet.",
        ],
      },
      {
        id: "send-receive",
        title: "SOL küldése és fogadása",
        body: [
          "Fogadáshoz oszd meg a tárcád címét vagy QR-kódját. Küldéshez illeszd be a címzett címét, add meg az összeget, és hagyd jóvá.",
          [
            "Kétszer ellenőrizd a cím első és utolsó karaktereit.",
            "Ha új személynek fizetsz, előbb küldj egy kis próbaösszeget.",
            "A tőzsdék néha memót kérnek, vagy csak bizonyos hálózatokat fogadnak. Figyelmesen olvasd el a befizetési oldalukat.",
            "Az átutalások nem vonhatók vissza.",
          ],
        ],
      },
      {
        id: "staking",
        title: "Mi az a staking?",
        body: [
          "A Solana Proof of Stake-et használ. A validátorok működtetik a hálózatot, a SOL-tulajdonosok pedig SOL-t delegálhatnak (stake-elhetnek) nekik. Cserébe jutalmat kapnak a hálózat inflációjából és a díjakból.",
          [
            "Natív staking: delegálj SOL-t egy validátornak közvetlenül a tárcádból. A SOL-od a tiéd marad, de a kivétel nagyjából egy epochot (kb. két napot) vesz igénybe.",
            "Likvid staking: helyezz el SOL-t, és kapsz érte egy tokent (LST-t), amely tovább hoz hozamot, miközben használhatod vagy kereskedhetsz vele.",
            "Válassz jó rendelkezésre állású, méltányos jutalékú validátorokat, és oszd szét a stake-edet, hogy támogasd a decentralizációt.",
          ],
        ],
      },
      {
        id: "tokens",
        title: "Bevezetés a Solana-tokenekbe",
        body: [
          "A Solana-tokeneket a Token Program (vagy az újabb Token Extensions program) hozza létre. Minden tokennek van egy mint címe, amely azonosítja.",
          [
            "Mint cím: a token valódi azonosítója. Az olyan tickerek, mint a BONK, másolhatók; a mint címek nem.",
            "Mint authority: ha továbbra is aktív, a létrehozó újabb tokeneket bocsáthat ki.",
            "Freeze authority: ha továbbra is aktív, a létrehozó bármelyik tulajdonos tokenjeit befagyaszthatja.",
            "Token Extensions: opcionális funkciók, például átutalási díjak vagy bizalmas egyenlegek. Némelyik a tulajdonosok ellen is fordítható, ezért ellenőrizd.",
          ],
          "A Gumshoe minden tokenjelentésben kiolvassa helyetted ezeket a beállításokat.",
        ],
      },
      {
        id: "nfts",
        title: "Mik azok az NFT-k?",
        body: [
          "Az NFT egyedi token. Solanán NFT-ket használnak műalkotásokhoz, gyűjthető tárgyakhoz, rendezvényjegyekhez, tagságokhoz és játéktárgyakhoz. A tömörített NFT-kből milliókat lehet nagyon olcsón létrehozni.",
          "Akárcsak a tokeneknél, vásárlás előtt ellenőrizd a kollekciót. A hamis kollekciók neveket és képeket másolnak.",
        ],
      },
      {
        id: "defi",
        title: "Bevezetés a Solana DeFi-be",
        body: [
          [
            "Swapok: cserélj tokeneket aggregátorokon, például a Jupiteren keresztül, amely a Raydium, az Orca, a Meteora és mások poolokjában keres.",
            "Likviditási poolok: keress díjakat tokenpárok elhelyezésével, de figyelj az átmeneti veszteségre (impermanent loss).",
            "Hitelezés: keress kamatot, vagy vegyél fel hitelt a tokenjeid fedezetével; ha a fedezet értéke esik, likvidálhatják.",
            "Örökös határidős ügyletek: tőkeáttételes kereskedés. Magas kockázat.",
          ],
          "A gyors blokkok és az alacsony díjak miatt a Solana DeFi azonnalinak tűnik, ami azt is megkönnyíti, hogy meggondolatlanul cselekedj. Aláírás előtt ne siess.",
        ],
      },
      {
        id: "apps",
        title: "Solana-alkalmazások felfedezése",
        body: [
          "A kereskedésen túl a Solanán vannak fizetési alkalmazások, játékok, közösségi alkalmazások, DePIN-hálózatok (valódi hardver, például vezeték nélküli és térképező hálózatok) és mobilalkalmazások a Solana telefonjához.",
          "A Blinkek lehetővé teszik, hogy bármelyik ilyen művelet linkként jelenjen meg egy közösségimédia-bejegyzésben, így a hírfolyam elhagyása nélkül cselekedhetsz. A Gumshoe egy Blinket használ a tokenek ellenőrzésére közvetlenül az X-en.",
        ],
      },
      {
        id: "safety",
        title: "Biztonság a Solanán",
        body: [
          [
            "Soha ne oszd meg a seed phrase-edet, senkivel, soha.",
            "Minden alkalmazás hivatalos oldalát használd; mentsd el könyvjelzőként, ahelyett, hogy üzenetekben kapott linkekre kattintanál.",
            "Jóváhagyás előtt olvass el minden tranzakciót. Ha egy egyszerű „claim” sok token jóváhagyását kéri, állj meg.",
            "Hagyd figyelmen kívül a kéretlen airdropokat és NFT-ket a tárcádban; a velük való interakció csapda lehet.",
            "Vásárlás előtt ellenőrizd a tokent: tulajdonosok, likviditás, a létrehozó jogai, aktivitás.",
            "Nagyobb összegekhez használj hardvertárcát.",
          ],
        ],
      },
    ],
  },
  whatIs: {
    metaTitle: "Mi a Solana?",
    metaDescription: "Mi a Solana, hogyan működik, mire való a SOL, és hogyan viszonyul más blokkláncokhoz.",
    eyebrow: "Tanulás · Solana",
    title: "Mi a",
    accent: "Solana?",
    lead: "Gyors és olcsó nyilvános blokklánc fizetésekhez, kereskedéshez, alkalmazásokhoz és játékokhoz. Így működik, és ezért használják.",
    fullSeries: "A teljes Solana-sorozat",
    getWallet: "Szerezz tárcát",
    askQuestion: "Mit kell tudnia egy kezdőnek, mielőtt Solanát használ?",
    officialBefore: "Szeretnéd a hivatalos változatot? Olvasd el:",
    officialLink: "What is Solana a solana.com oldalon",
    sections: [
      {
        id: "overview",
        title: "A Solana egy percben",
        body: [
          "A Solana nyilvános, engedély nélküli blokklánc. Bárki használhatja, építhet rá, vagy segíthet működtetni. Sebességre és alacsony költségre tervezték, hogy a hétköznapi műveletek, például egy barátnak fizetni, tokent cserélni vagy játszani, olyan gyorsak legyenek, mint egy átlagos alkalmazásban.",
          [
            "Sebesség: a tranzakciók általában jóval egy másodpercen belül megerősítődnek.",
            "Költség: egy tipikus díj egy cent apró töredéke.",
            "Méret: a hálózat másodpercenként több ezer tranzakciót dolgoz fel.",
            "Globális: mindenhol ugyanúgy működik, éjjel-nappal, bankszámla nélkül.",
          ],
        ],
      },
      {
        id: "history",
        title: "Honnan jön a Solana",
        body: [
          "A Solanát először Anatoly Yakovenko 2017-es whitepaperje írta le, amely bemutatta a Proof of History ötletét. A projektből a Solana Labs lett, a fő hálózat pedig 2020 márciusában indult béta változatban. Ma a nonprofit Solana Foundation támogatja az ökoszisztémát, és sok független csapat épít rá.",
        ],
      },
      {
        id: "how-it-works",
        title: "Hogyan működik a Solana (egyszerűen)",
        body: [
          "Más blokkláncokhoz hasonlóan a Solana is egy közös főkönyvet vezet, amelyben sok számítógép megegyezik. Az különbözteti meg, hogy milyen gyorsan tudnak megegyezni.",
          [
            "Proof of History: kriptográfiai óra, amely időbélyeget tesz az eseményekre, így a validátorok hosszú egyeztetés nélkül ismerik a tranzakciók sorrendjét.",
            "Proof of Stake: a validátorok SOL-t zárolnak és szavaznak a blokkokról. A tisztességtelen viselkedés a stake-jüket veszélyezteti.",
            "Vezetői ütemterv: a validátorok előre ismert rövid időszakokban felváltva állítanak elő blokkokat, így a tranzakciók közvetlenül a következő vezetőhöz küldhetők.",
            "Párhuzamos végrehajtás: a különböző fiókokat érintő tranzakciók egyszerre futnak, a modern hardver összes magját kihasználva.",
          ],
          "Az eredmény egy hálózat, amely néhány száz ezredmásodpercenként megerősít egy blokkot.",
        ],
      },
      {
        id: "validators",
        title: "Validátorok és decentralizáció",
        body: [
          "A Solanát több mint ezer független validátor működteti sok országban. Blokkokat állítanak elő, ellenőrzik egymás munkáját, és jutalmat kapnak. Bárki futtathat validátort, de ehhez erős hardver és megbízható kapcsolat kell.",
          "A stake a SOL-tulajdonosoknak köszönhetően oszlik meg a validátorok között, akik nekik delegálnak. Ha a stake sok üzemeltető között oszlik meg, a hálózatot nehezebb cenzúrázni vagy megtámadni.",
        ],
      },
      {
        id: "sol",
        title: "Mire való a SOL",
        body: [
          [
            "A tranzakciós díjak kifizetésére.",
            "Stakingre, hogy segíts védeni a hálózatot és jutalmat kapj.",
            "Rent-letétekre, amelyek nyitva tartják a fiókokat a hálózaton.",
            "Kereskedésre, és gyakori fizetőeszközként a Solana-alkalmazásokban.",
          ],
        ],
      },
      {
        id: "what-you-can-do",
        title: "Mit csinálhatsz a Solanán",
        body: [
          [
            "Pénzt küldhetsz a világ bármely pontjára másodpercek alatt, stablecoinokat is, például USDC-t.",
            "Tokeneket cserélhetsz decentralizált tőzsdéken.",
            "NFT-ket gyűjthetsz és adhatsz-vehetsz.",
            "Blokkláncos játékokkal játszhatsz.",
            "Hozamot kereshetsz stakinggel vagy hitelezéssel.",
            "Csatlakozhatsz olyan közösségekhez, amelyek tokenekkel adnak hozzáférést vagy szavaznak.",
          ],
        ],
      },
      {
        id: "concepts",
        title: "Kulcsfogalmak",
        body: [
          [
            "Fiók (account): a Solanán minden, a tárcád, egy tokenegyenleg vagy egy program is, fiókokban van tárolva.",
            "Program: a Solana elnevezése az okosszerződésre.",
            "Mint: a fiók, amely egy tokent és annak mennyiségét határozza meg.",
            "Tokenfiók: egy adott token egyenlegét tárolja.",
            "Epoch: nagyjából kétnapos időszak, amely után kifizetik a staking-jutalmakat.",
          ],
        ],
      },
      {
        id: "compare",
        title: "Hogyan viszonyul a Solana másokhoz",
        body: [
          [
            "Bitcoin: az első és legbiztonságosabb blokklánc, a digitális pénzre összpontosít. Lassabb, és kevéssé programozható.",
            "Ethereum: a legnagyobb okosszerződés-platform. Nagyon decentralizált; főleg Layer 2 hálózatokkal skálázódik.",
            "Solana: gyors, egyetlen rétegű hálózat alacsony díjakkal, népszerű a kereskedéshez, fizetésekhez és fogyasztói alkalmazásokhoz.",
          ],
        ],
      },
      {
        id: "faq",
        title: "Gyakori kérdések",
        body: [
          [
            "Biztonságos a Solana? Magát a hálózatot sok validátor védi. A legtöbb veszteség átverésekből, rossz tokenekből és ellopott seed phrase-ekből ered, nem a hálózatból.",
            "Kell hozzá műszaki tudás? Nem. Egy tárcaalkalmazás elég a kezdéshez.",
            "Mi van, ha rossz címre küldök? A tranzakciók nem vonhatók vissza. Mindig ellenőrizd kétszer.",
            "Voltak problémái a Solanának? Igen. Az első években a hálózat több leállást is átélt, azóta a csapatok a stabilitáson dolgoznak.",
          ],
        ],
      },
    ],
  },
  wallets: {
    metaTitle: "Solana-tárcák",
    metaDescription: "Mi a tárca, milyen típusú Solana-tárcák vannak, és hogyan válassz és használj egyet biztonságosan.",
    eyebrow: "Tanulás · Tárcák",
    title: "Solana-tárcák,",
    accent: "érthetően.",
    lead: "A tárcával tartasz, küldesz és használsz kriptót a Solanán. Itt megtudod, mit csinálnak a tárcák, milyen típusaik vannak, hogyan válassz, és hogyan tartsd biztonságban.",
    noteBefore: "Csak tájékoztató lista, nem ajánlás. A Solana-tárcák teljes listájáért lásd:",
    cards: [
      { kind: "Mobil · Böngészőbővítmény", text: "A legszélesebb körben használt Solana-tárca. Egyszerű, beépített swappal, stakinggel és NFT-kkel." },
      { kind: "Mobil · Böngészőbővítmény · Hardvertámogatás", text: "Solanára készült tárca erős staking-funkciókkal és hardvertárca-támogatással." },
      { kind: "Mobil · Böngészőbővítmény", text: "Tárca opcionális beépített tőzsdével és több blokklánc támogatásával." },
      { kind: "Hardver", text: "Eszköz, amely offline tárolja a kulcsaidat. A Phantommal vagy a Solflare-rel együtt működik." },
    ],
    sections: [
      {
        id: "what",
        title: "Mit csinál a tárca",
        body: [
          "A tárca egyben a bejelentkezésed, a fiókod és az aláírásod. Őrzi a címed kulcsait, mutatja az egyenlegeidet, és lehetővé teszi a tranzakciók jóváhagyását és az alkalmazásokhoz való csatlakozást.",
          "A pénzed a Solana blokkláncon van, nem az alkalmazásban. Ezért a seed phrase-eddel ugyanazt a tárcát egy másik alkalmazásban is visszaállíthatod.",
        ],
      },
      {
        id: "types",
        title: "Tárcatípusok",
        body: [
          [
            "Mobilalkalmazások: a legegyszerűbbek a mindennapokra és a fizetésekhez.",
            "Böngészőbővítmények: webes alkalmazásokhoz való csatlakozáshoz számítógépen.",
            "Hardvertárcák: fizikai eszközök, amelyek offline tárolják a kulcsokat. Megtakarításokhoz a legjobbak.",
            "Tőzsdei fiókok (custodial): a tőzsde őrzi a kulcsaidat. Kényelmes, de ha nem a te kulcsaid, nem a te érméid.",
            "Okostárcák és többaláírásos tárcák: több jóváhagyást igényelnek, vagy költési korlátokat adnak hozzá. Csapatoknak és nagyobb összegekhez hasznosak.",
          ],
        ],
      },
      {
        id: "custody",
        title: "Saját kezelés és helyreállítás",
        body: [
          [
            "Seed phrase: a klasszikus mentés. Írd le papírra, tartsd offline, és soha ne fényképezd le.",
            "Közösségi vagy e-mailes helyreállítás: egyes tárcáknál megbízható ismerősök vagy egy e-mailes bejelentkezés segíthet visszaszerezni a hozzáférést. Egyszerűbb, de a tárca rendszerére hagyatkozol.",
            "MPC-tárcák: a kulcs részekre van osztva, amelyeket különböző helyeken tárolnak, így egyik rész sem tud egyedül pénzt mozgatni.",
          ],
          <div className="callout warn" key="w1">
            Akinél a seed phrase-ed van, kiürítheti a tárcádat. Egyetlen valódi ügyfélszolgálat, airdrop vagy „tárcaellenőrzés” sem fogja elkérni.
          </div>,
        ],
      },
      {
        id: "choose",
        title: "Hogyan válassz tárcát",
        body: [
          [
            "Eszköz: mobil, számítógép vagy mindkettő.",
            "Biztonság: hardvertárca-támogatás, nyílt forráskód, a tranzakciók egyértelmű előnézete.",
            "Funkciók: swapok, staking, NFT-k, Blinks-támogatás.",
            "Hírnév: mióta létezik, és mennyien használják.",
          ],
        ],
      },
      {
        id: "popular",
        title: "Népszerű Solana-tárcák",
        body: ["Ezek a legszélesebb körben használt lehetőségek közé tartoznak. Mindig a hivatalos weboldalról vagy a telefonod hivatalos alkalmazásboltjából töltsd le őket."],
      },
      {
        id: "safety",
        title: "Tárcabiztonsági ellenőrzőlista",
        body: [
          [
            "Letöltés előtt győződj meg róla, hogy a tárca hivatalos oldalán vagy.",
            "Írd le offline a seed phrase-edet, és tartsd biztonságos helyen.",
            "Nagyobb összegek mozgatása előtt próbáld ki kis összeggel.",
            "Jóváhagyás előtt olvass el minden tranzakciót.",
            "Új alkalmazások és tokenek kipróbálásához használj külön tárcát.",
            "Bontsd a kapcsolatot azokkal az oldalakkal, amelyeket már nem használsz.",
          ],
        ],
      },
    ],
  },
};
