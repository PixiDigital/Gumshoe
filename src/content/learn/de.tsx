import type { LearnText } from "./types";

/** Learn pages in German. */
export const de: LearnText = {
  ui: {
    onThisPage: "Auf dieser Seite",
    language: "Sprache",
    popupTitle: "Sprache wählen",
    popupText: "Lies die Learn-Seiten in deiner Sprache. Du kannst sie jederzeit ändern.",
    englishArticles: "Artikel von anderen Websites sind auf Englisch.",
    checkToken: "Token prüfen",
    learnSolana: "Solana kennenlernen",
    walletsGuide: "Wallet-Ratgeber",
  },
  index: {
    metaTitle: "Krypto lernen",
    metaDescription: "Krypto-Grundlagen in einfachen Worten, dazu aktuelle Ratgeber.",
    title: "Krypto lernen,",
    accent: "ganz einfach.",
    lead: "Acht kurze Lektionen, die erklären, was Gumshoe prüft und warum das wichtig ist. Danach lernst du mit aktuellen Ratgebern weiter.",
    lessons: [
      { title: "Was ist ein Token?", text: "Ein Token ist ein digitaler Vermögenswert, der auf einer Blockchain existiert. Jeder kann in wenigen Minuten einen erstellen. Deshalb gibt es Millionen davon, und viele sind wertlos oder Betrug." },
      { title: "Was ist eine Wallet?", text: "Eine Wallet verwahrt die Schlüssel, mit denen du deine Token kontrollierst. Wer deine Seed-Phrase hat, besitzt dein Geld. Gib sie niemals auf einer Website ein und teile sie mit niemandem, auch nicht mit dem Support." },
      { title: "Marktkapitalisierung und Preis", text: "Ein niedriger Preis heißt nicht, dass ein Token günstig ist. Entscheidend ist die Marktkapitalisierung: Preis mal Menge. Ein Token für 0,0001 $ mit einer Billion Stück ist 100 Millionen Dollar wert." },
      { title: "Liquidität: Kannst du verkaufen?", text: "Token werden in Pools aus Geld gehandelt. Ist der Pool klein, bewegt schon ein kleiner Verkauf den Preis stark, und du bekommst vielleicht viel weniger, als der Chart zeigt." },
      { title: "Halter: Wem gehört er?", text: "Wenn wenige Wallets den Großteil der Menge halten, können sie jederzeit verkaufen und den Preis abstürzen lassen. Breit gestreuter Besitz ist meist gesünder." },
      { title: "Rechte des Erstellers", text: "Auf Solana kann der Ersteller eines Tokens das Recht behalten, neue Token zu drucken (Mint Authority) oder Wallets einzufrieren (Freeze Authority). Beides sollte normalerweise abgeschaltet sein." },
      { title: "Rug Pulls und Honeypots", text: "Bei einem Rug Pull leeren die Ersteller den Pool oder verkaufen ihre Token. Ein Honeypot lässt dich kaufen, blockiert aber den Verkauf. Gumshoe prüft die Anzeichen für beides." },
      { title: "So bleibst du sicher", text: "Prüfe die Token-Adresse, nicht nur das Kürzel. Riskiere nur Geld, das du verlieren kannst. Sei vorsichtig bei Token, die ohne Nachrichten stark steigen. Wenn etwas zu gut klingt, um wahr zu sein, ist es das auch." },
    ],
    askQuestion: "Erkläre in einfachen Worten, wie ich einen Rug Pull erkenne",
    guides: "Ratgeber",
    guidesUnavailable: "Ratgeber sind gerade nicht verfügbar.",
    noGuides: "Gerade keine Ratgeber.",
  },
  blockchain: {
    metaTitle: "Blockchain lernen",
    metaDescription: "Was eine Blockchain ist, wie sie funktioniert und wofür sie genutzt wird, Schritt für Schritt erklärt.",
    eyebrow: "Lernen · Blockchain",
    title: "Wie Blockchains funktionieren,",
    accent: "von null an.",
    lead: "Alles, was du brauchst, um Blockchains zu verstehen: Blöcke und Hashes, Nodes und Konsens, Schlüssel und Wallets, Token, DeFi und die Risiken. Kein Fachbegriff ohne Erklärung.",
    next: "Weiter: Solana kennenlernen",
    askQuestion: "Erkläre ganz einfach, wie eine Blockchain funktioniert",
    sections: [
      {
        id: "what-is",
        title: "Was ist eine Blockchain?",
        body: [
          "Eine Blockchain ist ein gemeinsames Kassenbuch, das Tausende Computer gleichzeitig führen. Statt dass eine Bank oder Firma die offizielle Liste hält, wem was gehört, hat jeder Teilnehmer eine Kopie, und alle einigen sich darauf, was auf der nächsten Seite steht.",
          "Das Buch ist in Seiten aufgeteilt, die Blöcke heißen. Jeder Block enthält eine Reihe von Transaktionen, etwa „Alice hat Bob 2 Coins geschickt“. Ist ein Block voll und bestätigt, wird er an das Ende der Kette früherer Blöcke angehängt. Daher der Name: eine Kette aus Blöcken.",
          "Zwei Dinge machen das nützlich. Erstens kann niemand heimlich alte Seiten ändern, weil dann alle anderen Kopien widersprechen würden. Zweitens braucht niemand eine Erlaubnis, um das Buch zu lesen oder eine gültige Transaktion hineinzuschreiben. Deshalb nennt man Blockchains „trustless“: Du vertraust Mathematik und vielen unabhängigen Computern statt einer einzelnen Firma.",
        ],
      },
      {
        id: "why",
        title: "Warum es Blockchains gibt",
        body: [
          "Vor Blockchains hatte digitales Geld ein Grundproblem: Eine Datei lässt sich kopieren. Wenn Geld nur eine Datei ist, was hält jemanden davon ab, dieselbe Münze zweimal auszugeben? Banken lösen das mit einem zentralen Hauptbuch. Blockchains lösen es ohne zentralen Eigentümer.",
          [
            "Doppelte Ausgabe: Jede Node prüft, ob eine Münze schon ausgegeben wurde, bevor sie eine Transaktion annimmt.",
            "Keine zentrale Kontrolle: Keine Firma kann das ganze System einfrieren, die Regeln allein ändern oder es abschalten.",
            "Offener Zugang: Jeder mit Internetzugang kann Vermögenswerte halten und senden, zu jeder Uhrzeit und über jede Grenze.",
            "Transparenz: Jede Transaktion ist öffentlich und kann von jedem mit einem Block Explorer geprüft werden.",
          ],
          "Das erste funktionierende Beispiel war Bitcoin, 2008 vom pseudonymen Satoshi Nakamoto veröffentlicht und im Januar 2009 gestartet. Seitdem sind Tausende Blockchains entstanden, jede mit anderen Kompromissen.",
        ],
      },
      {
        id: "blocks",
        title: "Blöcke, Hashes und die Kette",
        body: [
          "Jeder Block enthält drei wichtige Dinge: eine Liste von Transaktionen, einen Zeitstempel und einen Fingerabdruck des vorherigen Blocks. Dieser Fingerabdruck heißt Hash.",
          "Eine Hash-Funktion macht aus beliebigen Daten eine kurze Zeichenfolge fester Länge, wie einen Fingerabdruck. Ändert man auch nur einen Buchstaben der Eingabe, ändert sich der Fingerabdruck komplett. Außerdem funktioniert sie nur in eine Richtung: Aus dem Fingerabdruck lassen sich die Daten nicht wiederherstellen.",
          "Weil jeder Block den Hash des vorherigen enthält, sind die Blöcke miteinander verriegelt. Ändert jemand eine alte Transaktion, ändert sich der Hash dieses Blocks. Damit bricht die Verbindung zum nächsten Block, und zum übernächsten, bis zum Ende. Jede ehrliche Node würde sofort sehen, dass diese Kopie nicht passt.",
          <div className="callout" key="c1">
            Stell dir einen Stapel versiegelter Umschläge vor, in dem jeder Umschlag auch ein Foto vom Siegel des vorherigen enthält. Öffnest du einen, passt danach kein einziges Foto mehr.
          </div>,
        ],
      },
      {
        id: "nodes",
        title: "Nodes und Dezentralisierung",
        body: [
          "Eine Node ist jeder Computer, der die Blockchain-Software ausführt und eine Kopie des Hauptbuchs führt. Nodes reichen neue Transaktionen und Blöcke untereinander weiter, prüfen, ob alles den Regeln folgt, und lehnen ab, was es nicht tut.",
          [
            "Full Nodes: speichern die komplette Historie und prüfen jede Regel selbst.",
            "Validatoren oder Miner: besondere Nodes, die zusätzlich neue Blöcke vorschlagen und bestätigen und dafür Belohnungen erhalten.",
            "Light Clients: Handys und Wallets, die nur das Nötigste prüfen und sich für den Rest auf Full Nodes verlassen.",
          ],
          "Dezentralisierung heißt, dass die Kontrolle auf viele unabhängige Betreiber in vielen Ländern verteilt ist. Je mehr unabhängige Nodes es gibt, desto schwerer ist es für eine Regierung, Firma oder einen Angreifer, Transaktionen zu zensieren oder die Geschichte umzuschreiben.",
        ],
      },
      {
        id: "consensus",
        title: "Konsens: Wie sich alle einigen",
        body: [
          "Bei Tausenden Kopien braucht das Netzwerk einen Weg, sich auf den nächsten Block zu einigen. Dieser Weg heißt Konsensmechanismus. Er muss auch funktionieren, wenn einige Teilnehmer offline oder unehrlich sind.",
          <h3 key="h-pow">Proof of Work</h3>,
          "Wird von Bitcoin genutzt. Miner wetteifern darum, ein schweres Rechenrätsel zu lösen, indem sie Billionen von Versuchen durchprobieren. Der Gewinner hängt den nächsten Block an und erhält neue Coins. Betrug würde mehr Rechenleistung erfordern als der Rest des Netzwerks zusammen, und das ist extrem teuer. Der Nachteil sind hoher Energieverbrauch und langsamere Blöcke (bei Bitcoin etwa alle 10 Minuten).",
          <h3 key="h-pos">Proof of Stake</h3>,
          "Wird von Ethereum, Solana und den meisten neueren Chains genutzt. Validatoren hinterlegen (staken) Coins als Sicherheitsleistung. Das Netzwerk wählt Validatoren aus, die Blöcke vorschlagen und darüber abstimmen, gewichtet nach ihrem Einsatz. Wer betrügt, kann einen Teil seines Einsatzes verlieren; das heißt Slashing. Proof of Stake verbraucht viel weniger Energie und ermöglicht schnellere Blöcke.",
          <h3 key="h-poh">Proof of History (Solana)</h3>,
          "Solana setzt eine kryptografische Uhr auf Proof of Stake. Eine fortlaufende Folge von Hashes beweist, dass zwischen Ereignissen Zeit vergangen ist. So einigen sich Validatoren auf die Reihenfolge der Transaktionen ohne langes Hin und Her. Das ist ein großer Grund, warum Solana Transaktionen in deutlich unter einer Sekunde bestätigt.",
          "Finalität ist der Moment, ab dem eine Transaktion nicht mehr rückgängig gemacht werden kann. Verschiedene Chains erreichen sie unterschiedlich schnell, von unter einer Sekunde bis etwa einer Stunde.",
        ],
      },
      {
        id: "keys",
        title: "Schlüssel, Adressen und Signaturen",
        body: [
          "Eigentum auf einer Blockchain wird mit Kryptografie bewiesen, nicht mit Namen oder Passwörtern. Jedes Konto hat ein Schlüsselpaar.",
          [
            "Privater Schlüssel: eine geheime Zahl, die das Konto kontrolliert. Wer ihn hat, kann alles darin bewegen.",
            "Öffentlicher Schlüssel: wird aus dem privaten Schlüssel abgeleitet und darf geteilt werden. Auf Solana ist dein öffentlicher Schlüssel deine Adresse.",
            "Seed-Phrase: 12 oder 24 gewöhnliche Wörter, aus denen sich deine privaten Schlüssel wiederherstellen lassen. Sie ist das Haupt-Backup deiner Wallet.",
            "Signatur: Wenn du eine Transaktion sendest, signiert deine Wallet sie mit deinem privaten Schlüssel. Jeder kann die Signatur mit deinem öffentlichen Schlüssel prüfen, aber niemand kann sie fälschen.",
          ],
          <div className="callout warn" key="c2">
            Niemand kann eine verlorene Seed-Phrase zurücksetzen, und niemand Seriöses wird jemals danach fragen. Eine Website, ein Support-Mitarbeiter oder ein „Airdrop“, der nach deiner Seed-Phrase fragt, ist Betrug, jedes Mal.
          </div>,
        ],
      },
      {
        id: "transactions",
        title: "Transaktionen und Gebühren",
        body: [
          "Eine Transaktion ist eine signierte Anweisung, etwa „sende 1 SOL von dieser Adresse an jene“ oder „tausche 10 USDC gegen BONK in diesem Pool“. Deine Wallet erstellt sie, du bestätigst sie, und sie wird ans Netzwerk gesendet.",
          [
            "Gebühren: Du zahlst den Validatoren, die deine Transaktion verarbeiten, eine kleine Gebühr. Auf Ethereum heißt sie Gas und kann Dollar kosten; auf Solana ist sie meist ein Bruchteil eines Cents.",
            "Prioritätsgebühren: Mit einem kleinen Trinkgeld nehmen Validatoren deine Transaktion schneller auf, wenn das Netzwerk voll ist.",
            "Bestätigung: Sobald deine Transaktion in einem Block ist und das Netzwerk zustimmt, ist sie bestätigt. Nach der Finalität lässt sie sich nicht mehr rückgängig machen.",
            "Keine Rückerstattung: Es gibt keine Bank, die du anrufen kannst. Wer an die falsche Adresse sendet, verliert das Geld meistens.",
          ],
          "Jede Transaktion ist öffentlich. Mit einem Block Explorer (etwa Solscan für Solana oder Etherscan für Ethereum) kannst du jede Adresse, Transaktion oder jeden Token nachschlagen.",
        ],
      },
      {
        id: "smart-contracts",
        title: "Smart Contracts und Programme",
        body: [
          "Ein Smart Contract ist ein Programm, das auf der Blockchain liegt und genau so läuft, wie es geschrieben ist. Solana nennt sie Programme. Einmal veröffentlicht, folgen sie automatisch ihrem Code: Wenn dies passiert, tu das.",
          "Smart Contracts stecken hinter fast allem, was über einfache Zahlungen hinausgeht: Börsen, Kredite, Token, NFTs, Spiele. Weil der Code öffentlich ist, kann jeder nachsehen, was er tut.",
          [
            "Änderbar oder unveränderlich: Manche Verträge können von ihren Eigentümern geändert werden, andere sind für immer festgelegt. Beides hat Risiken.",
            "Fehler bleiben: Ein Fehler im Vertrag kann ausgenutzt werden, und Hacks haben über die Jahre Milliarden Dollar erbeutet.",
            "Audits helfen, garantieren aber keine Sicherheit.",
          ],
        ],
      },
      {
        id: "tokens",
        title: "Coins, Token und NFTs",
        body: [
          "Ein Coin ist die eigene Währung einer Blockchain: BTC auf Bitcoin, ETH auf Ethereum, SOL auf Solana. Er bezahlt Gebühren und sichert das Netzwerk.",
          "Ein Token ist ein Vermögenswert, den ein Programm auf einer Blockchain erzeugt. Jeder kann in Minuten einen erstellen, deshalb gibt es Millionen davon.",
          [
            "Stablecoins: Token, die bei 1 $ bleiben sollen, wie USDC und USDT, meist gedeckt durch Bargeld und Anleihen.",
            "Utility- und Governance-Token: geben Zugang zu einem Produkt oder eine Stimme bei Entscheidungen eines Projekts.",
            "Memecoins: Token, die vor allem von Community und Hype leben, ohne Produkt dahinter. Die meisten fallen auf null.",
            "Tokenisierte Werte: Token, die Aktien, ETFs oder Gold abbilden und von einem Emittenten gehalten werden.",
            "NFTs: nicht austauschbare Token, jeder ist einzigartig; genutzt für Kunst, Sammlerstücke, Tickets oder Gegenstände in Spielen.",
          ],
          "Auf Solana hat jeder Token eine Mint-Adresse und einen Ersteller, der besondere Rechte behalten kann: neue Token drucken (Mint Authority) oder Wallets einfrieren (Freeze Authority). Gumshoe prüft beides für dich.",
        ],
      },
      {
        id: "wallets",
        title: "Wallets und Verwahrung",
        body: [
          "Eine Wallet speichert eigentlich keine Coins. Die Coins liegen auf der Blockchain. Die Wallet speichert deine Schlüssel und lässt dich Transaktionen signieren.",
          [
            "Selbstverwahrung (non-custodial): Du hältst die Schlüssel. Volle Kontrolle, volle Verantwortung. Beispiele sind Phantom, Solflare und Backpack.",
            "Verwahrt (custodial): Eine Börse hält die Schlüssel für dich. Einfacher, aber du bist davon abhängig, dass diese Firma ehrlich und zahlungsfähig bleibt.",
            "Hot Wallets: Apps und Browser-Erweiterungen mit Internetverbindung. Praktisch für den Alltag.",
            "Hardware-Wallets: kleine Geräte, die Schlüssel offline halten. Am besten für größere Beträge.",
          ],
          "Im Wallet-Ratgeber erfährst du, wie du eine auswählst und sicher bleibst.",
        ],
      },
      {
        id: "defi",
        title: "DeFi: Börsen, Pools und Kredite",
        body: [
          "DeFi (dezentrale Finanzen) bildet Finanzdienste mit Smart Contracts statt mit Banken nach.",
          [
            "Dezentrale Börsen (DEXs): handle Token direkt aus deiner Wallet. Auf Solana sind das etwa Raydium, Orca und Meteora; Jupiter leitet Trades über sie zum besten Preis.",
            "Liquiditätspools: Statt Käufer und Verkäufer zusammenzuführen, zahlen Leute Token-Paare in einen Pool ein, und Händler tauschen direkt mit ihm. Je größer der Pool, desto weniger bewegt jeder Trade den Preis.",
            "Slippage und Preiseinfluss: In kleinen Pools drückt dein eigener Trade den Preis gegen dich. Deshalb zeigt Gumshoe, wie stark ein Verkauf von 500 $ den Preis bewegen würde.",
            "Kredite: Hinterlege Token, um Zinsen zu verdienen, oder leihe gegen Sicherheiten. Fällt der Wert der Sicherheit, kann sie automatisch verkauft werden (Liquidation).",
            "Staking: Sperre Coins, um ein Proof-of-Stake-Netzwerk abzusichern, und verdiene Belohnungen.",
            "Perpetual Futures (Perps): gehebelte Wetten auf den Preis, ohne den Wert zu besitzen. Schnelle Gewinne, noch schnellere Verluste.",
          ],
        ],
      },
      {
        id: "oracles-bridges",
        title: "Oracles, Bridges und Layer",
        body: [
          [
            "Oracles: Blockchains sehen die Außenwelt nicht von selbst. Oracles bringen Daten wie Preise hinein, damit Verträge darauf reagieren können.",
            "Bridges: verschieben Werte zwischen Blockchains, meist indem Token auf einer Chain gesperrt und auf einer anderen als Kopie ausgegeben werden. Bridges waren häufig Ziel großer Hacks.",
            "Layer 1: eine Basis-Blockchain wie Bitcoin, Ethereum oder Solana.",
            "Layer 2: Netzwerke auf einem Layer 1, die Transaktionen billiger und schneller machen und dann auf der Basis-Chain abrechnen. Verbreitet bei Ethereum.",
          ],
          "Solana geht einen anderen Weg: Schon die Basisschicht soll schnell und günstig sein, daher laufen die meisten Apps direkt auf Layer 1.",
        ],
      },
      {
        id: "trilemma",
        title: "Die Kompromisse: Tempo, Sicherheit, Dezentralisierung",
        body: [
          "Blockchain-Entwickler sprechen oft von einem Trilemma: Es ist schwer, Sicherheit, Dezentralisierung und Skalierbarkeit gleichzeitig zu maximieren. Jede Chain wählt ihre eigene Balance.",
          [
            "Bitcoin: setzt auf Sicherheit und Dezentralisierung; langsamer und begrenzt in dem, was es kann.",
            "Ethereum: sehr sicher und dezentral; skaliert über Layer-2-Netzwerke.",
            "Solana: setzt auf Tempo und niedrige Kosten auf einer Schicht; ein Validator braucht stärkere Hardware.",
          ],
          "Keine davon ist einfach „die beste“. Sie sind für unterschiedliche Aufgaben gebaut.",
        ],
      },
      {
        id: "risks",
        title: "Risiken und Betrugsmaschen",
        body: [
          [
            "Rug Pulls: Die Ersteller leeren den Liquiditätspool oder verkaufen ihre Token an Käufer.",
            "Honeypots: Token, die Kaufen erlauben, Verkaufen aber blockieren.",
            "Nachahmer-Token: Fälschungen mit demselben Namen und Kürzel wie ein echtes Projekt. Prüfe immer die Mint-Adresse.",
            "Phishing: gefälschte Websites und Nachrichten, die dich dazu bringen, eine schädliche Transaktion zu signieren oder deine Seed-Phrase preiszugeben.",
            "Wallet Drainer: bösartige Transaktionen, die harmlos aussehen, aber die Kontrolle über deine Token abgeben. Lies, was du signierst.",
            "Pump and Dump: abgesprochene Käufe treiben den Preis hoch, dann wird an Nachzügler verkauft.",
            "Fehler und Hacks in Smart Contracts.",
            "Volatilität: Preise können an einem Tag um 50 % oder mehr fallen, besonders bei kleinen Token.",
          ],
          <div className="callout" key="c3">
            Einfache Regeln: Prüfe vor dem Kauf, teile niemals deine Seed-Phrase, teste zuerst mit einem kleinen Betrag und investiere nie Geld, dessen Verlust du dir nicht leisten kannst.
          </div>,
        ],
      },
      {
        id: "glossary",
        title: "Glossar",
        body: [
          [
            "Adresse: die öffentliche Kennung eines Kontos, wie eine Kontonummer.",
            "Airdrop: kostenlose Token, die an Wallets geschickt werden, oft als Werbung. Auch ein häufiger Köder für Betrug.",
            "Block Explorer: eine Website zum Nachschlagen von Transaktionen und Adressen.",
            "DEX: dezentrale Börse.",
            "FDV: vollständig verwässerte Bewertung (fully diluted valuation), der Wert, wenn alle möglichen Token existieren würden.",
            "Gas: Transaktionsgebühr, besonders auf Ethereum.",
            "Liquidität: wie viel Geld zum Handeln eines Tokens bereitsteht, ohne den Preis zu bewegen.",
            "Marktkapitalisierung: Preis mal umlaufende Menge.",
            "Mint: neue Token erzeugen; auch die Adresse, die einen Solana-Token definiert.",
            "Rug Pull: Betrug, bei dem die Ersteller mit dem Geld verschwinden.",
            "Seed-Phrase: die Wörter, die die Schlüssel deiner Wallet sichern.",
            "Slippage: der Unterschied zwischen erwartetem und tatsächlichem Preis eines Trades.",
            "Stablecoin: ein Token mit stabilem Wert, meist 1 $.",
            "Validator: eine Node, die Blöcke mit erzeugt und bestätigt.",
          ],
        ],
      },
    ],
  },
  solana: {
    metaTitle: "Solana kennenlernen",
    metaDescription: "Eine 10-teilige Einsteigerserie zu Solana mit SOL-Livedaten, Ratgebern und Nachrichten.",
    eyebrow: "Lernen · Solana · 10-teilige Serie",
    title: "Lerne",
    accent: "Solana kennen.",
    lead: "Zehn kurze Lektionen, die dich von null zu sicher auf Solana bringen: Wallets, Gebühren, Staking, Token, DeFi, Apps und Sicherheit. Mit SOL-Zahlen live.",
    links: { whatIs: "Lesen: Was ist Solana?", wallets: "Lesen: Wallet-Ratgeber", tokens: "Token prüfen", safety: "Lesen: Risiken und Betrug" },
    stats: { aria: "SOL-Marktdaten live", price: "SOL-Preis", days7: "7 Tage", marketCap: "Marktkapitalisierung", rank: "Rang", volume: "Volumen 24h", ath: "Allzeithoch", h24: "24h" },
    explore: "Solana-Token entdecken",
    perps: "SOL-Perps",
    askQuestion: "Erkläre Solana für Einsteiger und worauf man achten sollte",
    guides: "Solana-Ratgeber",
    news: "Solana-Nachrichten",
    guidesUnavailable: "Ratgeber sind gerade nicht verfügbar.",
    noGuides: "Gerade keine Ratgeber.",
    newsUnavailable: "Nachrichten sind gerade nicht verfügbar.",
    noNews: "Gerade keine Solana-Nachrichten.",
    official: "Offizielle Quellen:",
    sections: [
      {
        id: "what-is-solana",
        title: "Was ist Solana?",
        body: [
          "Solana ist eine öffentliche Blockchain, die schnell und günstig genug für den Alltag sein soll. Zahlungen, Handel, Spiele und Apps laufen darauf, und Transaktionen werden meist in unter einer Sekunde für einen Bruchteil eines Cents bestätigt.",
          "Das Hauptnetz läuft seit 2020. Statt Aktivität auf zusätzliche Schichten auszulagern, versucht Solana, alles auf der Basisschicht zu erledigen. Das hält Apps einfach und Gebühren niedrig.",
        ],
      },
      {
        id: "wallet",
        title: "Was ist eine Wallet?",
        body: [
          "Eine Wallet ist die App, die deine Schlüssel verwahrt und mit der du Transaktionen bestätigst. Deine SOL und Token liegen auf der Blockchain; die Wallet beweist, dass sie dir gehören.",
          [
            "Deine Adresse: öffentlich, darf geteilt werden, dient zum Empfangen.",
            "Deine Seed-Phrase: geheim, niemals teilen, sie kontrolliert alles.",
            "Transaktion bestätigen: Lies immer, was die Wallet anzeigt, bevor du zustimmst.",
          ],
        ],
      },
      {
        id: "fees",
        title: "Transaktionsgebühren verstehen",
        body: [
          "Jede Solana-Transaktion zahlt eine kleine Grundgebühr, normalerweise weit unter einem Cent. Ein wenig SOL reicht für Hunderte oder Tausende Transaktionen.",
          [
            "Grundgebühr: eine winzige feste Gebühr pro Signatur.",
            "Prioritätsgebühr: ein optionales Trinkgeld, damit deine Transaktion schneller durchkommt, wenn das Netzwerk voll ist.",
            "Rent: eine kleine erstattbare SOL-Einlage, die ein neues Konto (etwa ein Token-Konto) im Netzwerk offen hält.",
          ],
          "Halte immer etwas SOL in deiner Wallet. Ohne SOL kannst du deine anderen Token nicht bewegen.",
        ],
      },
      {
        id: "send-receive",
        title: "SOL senden und empfangen",
        body: [
          "Zum Empfangen teilst du deine Wallet-Adresse oder ihren QR-Code. Zum Senden fügst du die Adresse des Empfängers ein, gibst den Betrag ein und bestätigst.",
          [
            "Prüfe die ersten und letzten Zeichen der Adresse doppelt.",
            "Sende bei neuen Empfängern zuerst einen kleinen Testbetrag.",
            "Börsen brauchen manchmal ein Memo oder unterstützen nur bestimmte Netzwerke. Lies ihre Einzahlungsseite genau.",
            "Überweisungen lassen sich nicht rückgängig machen.",
          ],
        ],
      },
      {
        id: "staking",
        title: "Was ist Staking?",
        body: [
          "Solana nutzt Proof of Stake. Validatoren betreiben das Netzwerk, und SOL-Halter können ihnen SOL delegieren (staken). Dafür erhalten sie Belohnungen aus der Inflation des Netzwerks und aus Gebühren.",
          [
            "Natives Staking: Delegiere SOL direkt aus deiner Wallet an einen Validator. Deine SOL bleiben deine, aber das Unstaking dauert etwa eine Epoche (rund zwei Tage).",
            "Liquid Staking: Zahle SOL ein und erhalte einen Token (einen LST), der weiter Erträge bringt, während du ihn handeln oder nutzen kannst.",
            "Wähle Validatoren mit guter Verfügbarkeit und fairer Provision und verteile deinen Einsatz, um die Dezentralisierung zu stärken.",
          ],
        ],
      },
      {
        id: "tokens",
        title: "Einführung in Solana-Token",
        body: [
          "Token auf Solana werden mit dem Token Program (oder dem neueren Token-Extensions-Programm) erstellt. Jeder Token hat eine Mint-Adresse, die ihn eindeutig kennzeichnet.",
          [
            "Mint-Adresse: die echte Identität eines Tokens. Kürzel wie BONK lassen sich kopieren, Mint-Adressen nicht.",
            "Mint Authority: Ist sie noch aktiv, kann der Ersteller weitere Token drucken.",
            "Freeze Authority: Ist sie noch aktiv, kann der Ersteller die Token jedes Halters einfrieren.",
            "Token Extensions: optionale Funktionen wie Transfergebühren oder vertrauliche Salden. Manche lassen sich gegen Halter einsetzen, also prüfe sie.",
          ],
          "Gumshoe liest diese Einstellungen in jedem Token-Bericht für dich aus.",
        ],
      },
      {
        id: "nfts",
        title: "Was sind NFTs?",
        body: [
          "Ein NFT ist ein einzigartiger Token. Auf Solana werden NFTs für Kunst, Sammlerstücke, Eventtickets, Mitgliedschaften und Gegenstände in Spielen genutzt. Komprimierte NFTs machen es möglich, Millionen davon für sehr wenig Geld zu erstellen.",
          "Wie bei Token gilt: Prüfe die Kollektion vor dem Kauf. Gefälschte Kollektionen kopieren Namen und Bilder.",
        ],
      },
      {
        id: "defi",
        title: "Einführung in DeFi auf Solana",
        body: [
          [
            "Swaps: Handle Token über Aggregatoren wie Jupiter, die Pools auf Raydium, Orca, Meteora und anderen durchsuchen.",
            "Liquiditätspools: Verdiene Gebühren, indem du Token-Paare einzahlst, aber achte auf den Impermanent Loss.",
            "Leihen und Verleihen: Verdiene Zinsen oder leihe gegen deine Token; fallende Sicherheiten können liquidiert werden.",
            "Perpetuals: gehebelter Handel. Hohes Risiko.",
          ],
          "Schnelle Blöcke und niedrige Gebühren lassen Solana-DeFi sofort wirken. Dadurch handelt man auch leicht, ohne nachzudenken. Lass dir Zeit, bevor du signierst.",
        ],
      },
      {
        id: "apps",
        title: "Solana-Apps entdecken",
        body: [
          "Neben dem Handel gibt es auf Solana Zahlungs-Apps, Spiele, soziale Apps, DePIN-Netzwerke (echte Hardware wie Funk- und Kartennetze) und Mobile-Apps für das Solana-Handy.",
          "Mit Blinks kann jede dieser Aktionen als Link in einem Social-Media-Post erscheinen, sodass du handeln kannst, ohne deinen Feed zu verlassen. Gumshoe nutzt einen Blink, um Token direkt auf X zu prüfen.",
        ],
      },
      {
        id: "safety",
        title: "Sicher bleiben auf Solana",
        body: [
          [
            "Teile deine Seed-Phrase niemals, mit niemandem.",
            "Nutze die offizielle Website jeder App; speichere sie als Lesezeichen, statt Links aus Nachrichten anzuklicken.",
            "Lies jede Transaktion, bevor du sie bestätigst. Wenn ein einfacher Claim die Freigabe vieler Token verlangt, hör auf.",
            "Ignoriere unaufgeforderte Airdrops und NFTs in deiner Wallet; damit zu interagieren kann eine Falle sein.",
            "Prüfe einen Token vor dem Kauf: Halter, Liquidität, Rechte des Erstellers, Aktivität.",
            "Nutze für größere Beträge eine Hardware-Wallet.",
          ],
        ],
      },
    ],
  },
  whatIs: {
    metaTitle: "Was ist Solana?",
    metaDescription: "Was Solana ist, wie es funktioniert, wofür SOL genutzt wird und wie es sich mit anderen Blockchains vergleicht.",
    eyebrow: "Lernen · Solana",
    title: "Was ist",
    accent: "Solana?",
    lead: "Eine schnelle, günstige öffentliche Blockchain für Zahlungen, Handel, Apps und Spiele. So funktioniert sie und darum nutzen Menschen sie.",
    fullSeries: "Die ganze Solana-Serie",
    getWallet: "Wallet besorgen",
    askQuestion: "Was sollte ein Einsteiger wissen, bevor er Solana nutzt?",
    officialBefore: "Lieber die offizielle Version? Lies",
    officialLink: "What is Solana auf solana.com",
    sections: [
      {
        id: "overview",
        title: "Solana in einer Minute",
        body: [
          "Solana ist eine öffentliche, erlaubnisfreie Blockchain. Jeder kann sie nutzen, darauf entwickeln oder beim Betrieb helfen. Sie ist auf hohe Geschwindigkeit und niedrige Kosten ausgelegt, damit alltägliche Dinge wie einem Freund Geld schicken, einen Token handeln oder ein Spiel spielen so schnell wirken wie eine normale App.",
          [
            "Tempo: Transaktionen werden meist in deutlich unter einer Sekunde bestätigt.",
            "Kosten: Eine übliche Gebühr ist ein winziger Bruchteil eines Cents.",
            "Umfang: Das Netzwerk verarbeitet Tausende Transaktionen pro Sekunde.",
            "Weltweit: funktioniert überall gleich, rund um die Uhr, ohne Bankkonto.",
          ],
        ],
      },
      {
        id: "history",
        title: "Woher Solana kommt",
        body: [
          "Solana wurde erstmals 2017 in einem Whitepaper von Anatoly Yakovenko beschrieben, der darin die Idee von Proof of History vorstellte. Daraus wurde Solana Labs, und das Hauptnetz startete im März 2020 als Beta. Heute unterstützt die gemeinnützige Solana Foundation das Ökosystem, und viele unabhängige Teams bauen darauf.",
        ],
      },
      {
        id: "how-it-works",
        title: "Wie Solana funktioniert (einfach erklärt)",
        body: [
          "Wie andere Blockchains führt Solana ein gemeinsames Hauptbuch, auf das sich viele Computer einigen. Der Unterschied ist, wie schnell sie sich einigen können.",
          [
            "Proof of History: eine kryptografische Uhr, die Ereignisse mit Zeitstempeln versieht, sodass Validatoren die Reihenfolge der Transaktionen ohne lange Abstimmung kennen.",
            "Proof of Stake: Validatoren hinterlegen SOL und stimmen über Blöcke ab. Unehrliches Verhalten gefährdet ihren Einsatz.",
            "Leader-Plan: Validatoren erzeugen abwechselnd Blöcke in kurzen, vorab bekannten Zeitfenstern, sodass Transaktionen direkt an den nächsten Leader gehen können.",
            "Parallele Ausführung: Transaktionen, die verschiedene Konten betreffen, laufen gleichzeitig und nutzen alle Kerne moderner Hardware.",
          ],
          "Das Ergebnis ist ein Netzwerk, das alle paar hundert Millisekunden Blöcke bestätigt.",
        ],
      },
      {
        id: "validators",
        title: "Validatoren und Dezentralisierung",
        body: [
          "Solana wird von mehr als tausend unabhängigen Validatoren in vielen Ländern betrieben. Sie erzeugen Blöcke, prüfen gegenseitig ihre Arbeit und erhalten Belohnungen. Jeder kann einen betreiben, allerdings braucht man leistungsfähige Hardware und eine zuverlässige Verbindung.",
          "Der Einsatz wird von SOL-Haltern, die an Validatoren delegieren, auf diese verteilt. Je breiter der Einsatz auf viele Betreiber verteilt ist, desto schwerer lässt sich das Netzwerk zensieren oder angreifen.",
        ],
      },
      {
        id: "sol",
        title: "Wofür SOL genutzt wird",
        body: [
          [
            "Bezahlen von Transaktionsgebühren.",
            "Staking, um das Netzwerk abzusichern und Belohnungen zu verdienen.",
            "Rent-Einlagen, die Konten im Netzwerk offen halten.",
            "Handel und als gängige Währung in Solana-Apps.",
          ],
        ],
      },
      {
        id: "what-you-can-do",
        title: "Was du auf Solana tun kannst",
        body: [
          [
            "Geld weltweit in Sekunden senden, auch Stablecoins wie USDC.",
            "Token auf dezentralen Börsen handeln.",
            "NFTs sammeln und handeln.",
            "Blockchain-Spiele spielen.",
            "Mit Staking oder Verleihen Erträge erzielen.",
            "Communities beitreten, die Token für Zugang oder Abstimmungen nutzen.",
          ],
        ],
      },
      {
        id: "concepts",
        title: "Wichtige Begriffe",
        body: [
          [
            "Konto (Account): Alles auf Solana, auch deine Wallet, ein Token-Guthaben oder ein Programm, wird in Konten gespeichert.",
            "Programm: Solanas Name für einen Smart Contract.",
            "Mint: das Konto, das einen Token und seine Menge definiert.",
            "Token-Konto: hält dein Guthaben eines bestimmten Tokens.",
            "Epoche: ein Zeitraum von etwa zwei Tagen, nach dem Staking-Belohnungen ausgezahlt werden.",
          ],
        ],
      },
      {
        id: "compare",
        title: "Solana im Vergleich",
        body: [
          [
            "Bitcoin: die erste und sicherste Blockchain, ausgerichtet auf digitales Geld. Langsamer und nur begrenzt programmierbar.",
            "Ethereum: die größte Smart-Contract-Plattform. Sehr dezentral, skaliert vor allem über Layer-2-Netzwerke.",
            "Solana: eine einzige schnelle Schicht mit niedrigen Gebühren, beliebt für Handel, Zahlungen und Apps für Endnutzer.",
          ],
        ],
      },
      {
        id: "faq",
        title: "Häufige Fragen",
        body: [
          [
            "Ist Solana sicher? Das Netzwerk selbst wird von vielen Validatoren gesichert. Die meisten Verluste entstehen durch Betrug, schlechte Token und gestohlene Seed-Phrasen, nicht durch das Netzwerk.",
            "Brauche ich technisches Wissen? Nein. Für den Anfang reicht eine Wallet-App.",
            "Was, wenn ich an die falsche Adresse sende? Transaktionen lassen sich nicht rückgängig machen. Prüfe immer doppelt.",
            "Hatte Solana Probleme? Ja. In den ersten Jahren hatte das Netzwerk mehrere Ausfälle, seitdem haben die Teams an der Stabilität gearbeitet.",
          ],
        ],
      },
    ],
  },
  wallets: {
    metaTitle: "Solana-Wallets",
    metaDescription: "Was eine Wallet ist, welche Arten von Solana-Wallets es gibt und wie du eine auswählst und sicher nutzt.",
    eyebrow: "Lernen · Wallets",
    title: "Solana-Wallets,",
    accent: "erklärt.",
    lead: "Mit einer Wallet hältst, sendest und nutzt du Krypto auf Solana. Hier erfährst du, was Wallets tun, welche Arten es gibt, wie du eine auswählst und wie du sie sicher hältst.",
    noteBefore: "Nur zur Information, keine Empfehlung. Das vollständige Verzeichnis der Solana-Wallets findest du auf",
    cards: [
      { kind: "Mobil · Browser-Erweiterung", text: "Die meistgenutzte Solana-Wallet. Einfach, mit eingebauten Swaps, Staking und NFTs." },
      { kind: "Mobil · Browser-Erweiterung · Hardware-Unterstützung", text: "Eine für Solana gebaute Wallet mit starken Staking-Funktionen und Unterstützung für Hardware-Wallets." },
      { kind: "Mobil · Browser-Erweiterung", text: "Eine Wallet mit eingebauter Börsenoption und Unterstützung für mehrere Blockchains." },
      { kind: "Hardware", text: "Ein Hardware-Gerät, das deine Schlüssel offline hält. Funktioniert zusammen mit Phantom oder Solflare." },
    ],
    sections: [
      {
        id: "what",
        title: "Was eine Wallet macht",
        body: [
          "Eine Wallet ist Login, Konto und Unterschrift in einem. Sie verwahrt die Schlüssel zu deiner Adresse, zeigt deine Guthaben und lässt dich Transaktionen bestätigen und dich mit Apps verbinden.",
          "Dein Geld liegt auf der Solana-Blockchain, nicht in der App. Deshalb kannst du dieselbe Wallet mit deiner Seed-Phrase in einer anderen App wiederherstellen.",
        ],
      },
      {
        id: "types",
        title: "Arten von Wallets",
        body: [
          [
            "Mobile Apps: am einfachsten für den Alltag und Zahlungen.",
            "Browser-Erweiterungen: zum Verbinden mit Web-Apps auf dem Computer.",
            "Hardware-Wallets: physische Geräte, die Schlüssel offline halten. Am besten für Ersparnisse.",
            "Börsenkonten (custodial): Die Börse hält deine Schlüssel. Bequem, aber: nicht deine Schlüssel, nicht deine Coins.",
            "Smart- und Multisig-Wallets: brauchen mehrere Freigaben oder setzen Ausgabelimits. Nützlich für Teams und größere Beträge.",
          ],
        ],
      },
      {
        id: "custody",
        title: "Selbstverwahrung und Wiederherstellung",
        body: [
          [
            "Seed-Phrase: das klassische Backup. Schreib sie auf Papier, bewahre sie offline auf und fotografiere sie nie.",
            "Wiederherstellung über Kontakte oder E-Mail: Bei manchen Wallets helfen Vertrauenspersonen oder ein E-Mail-Login bei der Wiederherstellung. Einfacher, aber du verlässt dich auf das System der Wallet.",
            "MPC-Wallets: Der Schlüssel ist in Teile zerlegt, die an verschiedenen Orten liegen, sodass kein einzelner Teil Geld bewegen kann.",
          ],
          <div className="callout warn" key="w1">
            Wer deine Seed-Phrase hat, kann deine Wallet leeren. Kein echter Support, kein Airdrop und keine „Wallet-Validierung“ wird jemals danach fragen.
          </div>,
        ],
      },
      {
        id: "choose",
        title: "So wählst du eine Wallet",
        body: [
          [
            "Gerät: Handy, Computer oder beides.",
            "Sicherheit: Unterstützung für Hardware-Wallets, offener Quellcode, klare Vorschau von Transaktionen.",
            "Funktionen: Swaps, Staking, NFTs, Unterstützung für Blinks.",
            "Ruf: wie lange es sie gibt und wie verbreitet sie ist.",
          ],
        ],
      },
      {
        id: "popular",
        title: "Beliebte Solana-Wallets",
        body: ["Das sind einige der meistgenutzten Optionen. Lade sie immer von der offiziellen Website oder aus dem offiziellen App Store deines Handys."],
      },
      {
        id: "safety",
        title: "Sicherheits-Checkliste für Wallets",
        body: [
          [
            "Prüfe vor dem Download, dass du auf der offiziellen Website der Wallet bist.",
            "Schreib deine Seed-Phrase offline auf und bewahre sie sicher auf.",
            "Teste mit einem kleinen Betrag, bevor du größere Summen bewegst.",
            "Lies jede Transaktion, bevor du sie bestätigst.",
            "Nutze eine separate Wallet zum Ausprobieren neuer Apps und Token.",
            "Trenne die Verbindung zu Websites, die du nicht mehr nutzt.",
          ],
        ],
      },
    ],
  },
};
