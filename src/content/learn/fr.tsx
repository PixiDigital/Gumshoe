import type { LearnText } from "./types";

/** Learn pages in French. */
export const fr: LearnText = {
  ui: {
    onThisPage: "Sur cette page",
    language: "Langue",
    popupTitle: "Choisissez votre langue",
    popupText: "Lisez les pages Learn dans votre langue. Vous pouvez la changer à tout moment.",
    englishArticles: "Les articles d’autres sites sont en anglais.",
    checkToken: "Vérifier un token",
    learnSolana: "Découvrir Solana",
    walletsGuide: "Guide des wallets",
  },
  index: {
    metaTitle: "Apprendre la crypto",
    metaDescription: "Les bases de la crypto en mots simples, avec des guides à jour.",
    title: "Apprendre la crypto,",
    accent: "simplement.",
    lead: "Huit courtes leçons qui expliquent ce que Gumshoe vérifie et pourquoi c’est important. Ensuite, continuez avec des guides à jour.",
    lessons: [
      { title: "Qu’est-ce qu’un token ?", text: "Un token est un actif numérique qui existe sur une blockchain. N’importe qui peut en créer un en quelques minutes : c’est pour cela qu’il en existe des millions, et que beaucoup ne valent rien ou sont des arnaques." },
      { title: "Qu’est-ce qu’un wallet ?", text: "Un wallet (portefeuille) garde les clés qui contrôlent vos tokens. Celui qui a votre phrase secrète (seed phrase) possède votre argent. Ne la tapez jamais sur un site et ne la donnez à personne, pas même au support." },
      { title: "Capitalisation et prix", text: "Un prix bas ne veut pas dire qu’un token est bon marché. Ce qui compte, c’est la capitalisation : le prix multiplié par la quantité. Un token à 0,0001 $ avec mille milliards d’unités vaut 100 millions de dollars." },
      { title: "Liquidité : pouvez-vous vendre ?", text: "Les tokens s’échangent dans des pools d’argent. Si le pool est petit, même une petite vente fait beaucoup bouger le prix, et vous pouvez recevoir bien moins que ce que montre le graphique." },
      { title: "Détenteurs : qui le possède ?", text: "Si quelques wallets détiennent l’essentiel des tokens, ils peuvent vendre à tout moment et faire s’effondrer le prix. Une détention bien répartie est en général plus saine." },
      { title: "Pouvoirs du créateur", text: "Sur Solana, le créateur d’un token peut garder le pouvoir d’en imprimer de nouveaux (mint authority) ou de geler des wallets (freeze authority). Les deux devraient normalement être désactivés." },
      { title: "Rug pulls et honeypots", text: "Un rug pull, c’est quand les créateurs vident le pool ou vendent leurs tokens. Un honeypot vous laisse acheter mais vous empêche de vendre. Gumshoe vérifie les signes des deux." },
      { title: "Comment rester en sécurité", text: "Vérifiez l’adresse du token, pas seulement son ticker. Ne risquez que l’argent que vous pouvez perdre. Méfiez-vous des tokens qui montent fort sans aucune nouvelle. Si c’est trop beau pour être vrai, ce n’est pas vrai." },
    ],
    askQuestion: "Explique simplement comment repérer un rug pull",
    guides: "Guides",
    guidesUnavailable: "Les guides ne sont pas disponibles pour le moment.",
    noGuides: "Aucun guide pour le moment.",
  },
  blockchain: {
    metaTitle: "Apprendre la blockchain",
    metaDescription: "Ce qu’est une blockchain, comment elle fonctionne et à quoi elle sert, expliqué pas à pas.",
    eyebrow: "Apprendre · Blockchain",
    title: "Comment fonctionne une blockchain,",
    accent: "depuis zéro.",
    lead: "Tout ce qu’il faut pour comprendre les blockchains : blocs et hashes, nœuds et consensus, clés et wallets, tokens, DeFi et risques. Aucun terme technique sans explication.",
    next: "Suite : Découvrir Solana",
    askQuestion: "Explique très simplement comment fonctionne une blockchain",
    sections: [
      {
        id: "what-is",
        title: "Qu’est-ce qu’une blockchain ?",
        body: [
          "Une blockchain est un registre partagé que des milliers d’ordinateurs tiennent en même temps. Au lieu qu’une banque ou une entreprise garde la liste officielle de qui possède quoi, chaque participant en a une copie, et tous s’accordent sur ce que dit la page suivante.",
          "Le registre est découpé en pages appelées blocs. Chaque bloc contient un lot de transactions, comme « Alice a envoyé 2 coins à Bob ». Quand un bloc est plein et validé, il est ajouté au bout de la chaîne des blocs précédents. D’où le nom : une chaîne de blocs.",
          "Deux choses rendent cela utile. D’abord, personne ne peut modifier discrètement les anciennes pages, car toutes les autres copies ne seraient plus d’accord. Ensuite, personne n’a besoin d’autorisation pour lire le registre ou y écrire une transaction valide. C’est pourquoi on dit que les blockchains sont « trustless » : vous faites confiance aux mathématiques et à une foule d’ordinateurs indépendants plutôt qu’à une seule entreprise.",
        ],
      },
      {
        id: "why",
        title: "Pourquoi les blockchains existent",
        body: [
          "Avant les blockchains, l’argent numérique avait un problème de base : un fichier peut être copié. Si l’argent n’est qu’un fichier, qu’est-ce qui empêche quelqu’un de dépenser deux fois la même pièce ? Les banques règlent cela avec un registre central. Les blockchains le règlent sans propriétaire central.",
          [
            "Double dépense : chaque nœud vérifie qu’une pièce n’a pas déjà été dépensée avant d’accepter une transaction.",
            "Pas de point de contrôle unique : aucune entreprise ne peut geler tout le système, changer seule les règles ou l’arrêter.",
            "Accès ouvert : toute personne avec une connexion internet peut détenir et envoyer des actifs, à toute heure et à travers toutes les frontières.",
            "Transparence : chaque transaction est publique et peut être vérifiée par n’importe qui avec un explorateur de blocs.",
          ],
          "Le premier exemple fonctionnel fut Bitcoin, publié en 2008 par le pseudonyme Satoshi Nakamoto et lancé en janvier 2009. Depuis, des milliers de blockchains sont apparues, chacune avec ses propres compromis.",
        ],
      },
      {
        id: "blocks",
        title: "Blocs, hashes et chaîne",
        body: [
          "Chaque bloc contient trois éléments principaux : une liste de transactions, un horodatage et l’empreinte du bloc précédent. Cette empreinte s’appelle un hash.",
          "Une fonction de hachage transforme n’importe quelle donnée en une courte chaîne de longueur fixe, comme une empreinte digitale. Changez une seule lettre de l’entrée et l’empreinte change complètement. Elle ne fonctionne que dans un sens : on ne peut pas reconstituer les données à partir de l’empreinte.",
          "Comme chaque bloc contient le hash du bloc précédent, les blocs sont verrouillés entre eux. Si quelqu’un modifie une ancienne transaction, le hash de ce bloc change, ce qui casse le lien avec le bloc suivant, puis le suivant, jusqu’au bout. Tout nœud honnête verrait aussitôt que cette copie ne correspond pas.",
          <div className="callout" key="c1">
            Imaginez une pile d’enveloppes scellées où chaque enveloppe contient aussi une photo du sceau de la précédente. Ouvrez-en une, et toutes les photos suivantes ne correspondent plus.
          </div>,
        ],
      },
      {
        id: "nodes",
        title: "Nœuds et décentralisation",
        body: [
          "Un nœud est tout ordinateur qui fait tourner le logiciel de la blockchain et garde une copie du registre. Les nœuds se transmettent les nouvelles transactions et les nouveaux blocs, vérifient que tout respecte les règles et rejettent ce qui ne les respecte pas.",
          [
            "Nœuds complets : gardent tout l’historique et vérifient eux-mêmes chaque règle.",
            "Validateurs ou mineurs : nœuds spéciaux qui proposent et valident aussi les nouveaux blocs, et sont récompensés pour cela.",
            "Clients légers : téléphones et wallets qui ne vérifient que ce dont ils ont besoin et s’appuient sur les nœuds complets pour le reste.",
          ],
          "Décentralisation signifie que le contrôle est réparti entre de nombreux opérateurs indépendants dans de nombreux pays. Plus il y a de nœuds indépendants, plus il est difficile pour un gouvernement, une entreprise ou un attaquant de censurer des transactions ou de réécrire l’histoire.",
        ],
      },
      {
        id: "consensus",
        title: "Consensus : comment tout le monde se met d’accord",
        body: [
          "Avec des milliers de copies, le réseau a besoin d’un moyen de s’accorder sur le prochain bloc. Ce moyen s’appelle un mécanisme de consensus. Il doit fonctionner même si certains participants sont hors ligne ou malhonnêtes.",
          <h3 key="h-pow">Proof of Work</h3>,
          "Utilisé par Bitcoin. Les mineurs font la course pour résoudre un problème mathématique difficile en essayant des milliers de milliards de combinaisons. Le gagnant ajoute le bloc suivant et reçoit de nouveaux coins. Tricher demanderait plus de puissance de calcul que tout le reste du réseau réuni, ce qui coûte extrêmement cher. L’inconvénient : une forte consommation d’énergie et des blocs plus lents (environ toutes les 10 minutes sur Bitcoin).",
          <h3 key="h-pos">Proof of Stake</h3>,
          "Utilisé par Ethereum, Solana et la plupart des chaînes récentes. Les validateurs bloquent (stakent) des coins comme dépôt de garantie. Le réseau choisit des validateurs pour proposer les blocs et voter dessus, en fonction de leur mise. Les validateurs qui trichent peuvent perdre une partie de leur mise ; on appelle cela le slashing. Le Proof of Stake consomme beaucoup moins d’énergie et permet des blocs plus rapides.",
          <h3 key="h-poh">Proof of History (Solana)</h3>,
          "Solana ajoute une horloge cryptographique au Proof of Stake. Une suite continue de hashes prouve que du temps s’est écoulé entre deux événements, ce qui permet aux validateurs de s’accorder sur l’ordre des transactions sans longs échanges. C’est en grande partie pour cela que Solana confirme les transactions en bien moins d’une seconde.",
          "La finalité est le moment à partir duquel une transaction ne peut plus être annulée. Les chaînes l’atteignent à des vitesses différentes, de moins d’une seconde à environ une heure.",
        ],
      },
      {
        id: "keys",
        title: "Clés, adresses et signatures",
        body: [
          "Sur une blockchain, la propriété se prouve par la cryptographie, pas par des noms ou des mots de passe. Chaque compte possède une paire de clés.",
          [
            "Clé privée : un nombre secret qui contrôle le compte. Celui qui l’a peut déplacer tout ce qu’il contient.",
            "Clé publique : dérivée de la clé privée et sans danger à partager. Sur Solana, votre clé publique est votre adresse.",
            "Seed phrase : 12 ou 24 mots ordinaires qui permettent de recréer vos clés privées. C’est la sauvegarde principale de votre wallet.",
            "Signature : quand vous envoyez une transaction, votre wallet la signe avec votre clé privée. Tout le monde peut vérifier la signature avec votre clé publique, mais personne ne peut la falsifier.",
          ],
          <div className="callout warn" key="c2">
            Personne ne peut réinitialiser une seed phrase perdue, et aucune personne sérieuse ne vous la demandera jamais. Un site, un agent du support ou un « airdrop » qui demande votre seed phrase est une arnaque, à chaque fois.
          </div>,
        ],
      },
      {
        id: "transactions",
        title: "Transactions et frais",
        body: [
          "Une transaction est une instruction signée, comme « envoyer 1 SOL de cette adresse à celle-là » ou « échanger 10 USDC contre du BONK dans ce pool ». Votre wallet la prépare, vous l’approuvez, et elle est diffusée au réseau.",
          [
            "Frais : vous payez de petits frais aux validateurs qui traitent votre transaction. Sur Ethereum, on parle de gas et cela peut coûter plusieurs dollars ; sur Solana, c’est en général une fraction de centime.",
            "Frais de priorité : vous pouvez ajouter un petit pourboire pour que les validateurs incluent votre transaction plus vite quand le réseau est chargé.",
            "Confirmation : une fois votre transaction dans un bloc et acceptée par le réseau, elle est confirmée. Après la finalité, elle ne peut plus être annulée.",
            "Pas de remboursement : il n’y a pas de banque à appeler. Envoyer à la mauvaise adresse signifie le plus souvent que l’argent est perdu.",
          ],
          "Chaque transaction est publique. Un explorateur de blocs (comme Solscan pour Solana ou Etherscan pour Ethereum) permet de consulter n’importe quelle adresse, transaction ou token.",
        ],
      },
      {
        id: "smart-contracts",
        title: "Smart contracts et programmes",
        body: [
          "Un smart contract est un programme qui vit sur la blockchain et s’exécute exactement comme il est écrit. Solana les appelle des programmes. Une fois déployés, ils suivent automatiquement leur code : si ceci arrive, faire cela.",
          "Les smart contracts font tourner presque tout ce qui va au-delà des simples paiements : plateformes d’échange, prêts, tokens, NFT, jeux. Comme le code est public, chacun peut vérifier ce qu’il fait.",
          [
            "Modifiables ou immuables : certains contrats peuvent être modifiés par leurs propriétaires, d’autres sont figés pour toujours. Les deux comportent des risques.",
            "Les bugs sont permanents : une erreur dans un contrat peut être exploitée, et les piratages ont siphonné des milliards de dollars au fil des ans.",
            "Les audits aident, mais ne garantissent pas la sécurité.",
          ],
        ],
      },
      {
        id: "tokens",
        title: "Coins, tokens et NFT",
        body: [
          "Un coin est la monnaie native d’une blockchain : BTC sur Bitcoin, ETH sur Ethereum, SOL sur Solana. Il paie les frais et sécurise le réseau.",
          "Un token est un actif créé par un programme sur une blockchain. N’importe qui peut en créer un en quelques minutes, c’est pourquoi il en existe des millions.",
          [
            "Stablecoins : tokens conçus pour valoir 1 $, comme l’USDC et l’USDT, généralement adossés à des liquidités et des obligations.",
            "Tokens utilitaires et de gouvernance : donnent accès à un produit ou une voix dans les décisions d’un projet.",
            "Memecoins : tokens portés surtout par la communauté et l’engouement, sans produit derrière. La plupart finissent à zéro.",
            "Actifs tokenisés : tokens qui suivent des actions, des ETF ou de l’or, détenus par un émetteur.",
            "NFT : tokens non fongibles, chacun unique, utilisés pour l’art, les objets de collection, les billets ou les objets de jeu.",
          ],
          "Sur Solana, chaque token a une adresse de mint et un créateur qui peut garder des pouvoirs spéciaux : imprimer de nouveaux tokens (mint authority) ou geler des wallets (freeze authority). Gumshoe vérifie les deux pour vous.",
        ],
      },
      {
        id: "wallets",
        title: "Wallets et conservation",
        body: [
          "Un wallet ne stocke pas vraiment de coins. Les coins vivent sur la blockchain. Le wallet garde vos clés et vous permet de signer des transactions.",
          [
            "Auto-conservation (non-custodial) : vous détenez les clés. Contrôle total, responsabilité totale. Exemples : Phantom, Solflare et Backpack.",
            "Conservation par un tiers (custodial) : une plateforme garde les clés pour vous. Plus simple, mais vous dépendez de l’honnêteté et de la solvabilité de cette entreprise.",
            "Hot wallets : applications et extensions de navigateur connectées à internet. Pratiques au quotidien.",
            "Wallets matériels : petits appareils qui gardent les clés hors ligne. Idéaux pour les montants importants.",
          ],
          "Consultez le guide des wallets pour savoir comment en choisir un et rester en sécurité.",
        ],
      },
      {
        id: "defi",
        title: "DeFi : échanges, pools et prêts",
        body: [
          "La DeFi (finance décentralisée) recrée des services financiers avec des smart contracts au lieu de banques.",
          [
            "Plateformes d’échange décentralisées (DEX) : échangez des tokens directement depuis votre wallet. Sur Solana, il y a notamment Raydium, Orca et Meteora, et Jupiter fait passer les échanges par elles pour obtenir le meilleur prix.",
            "Pools de liquidité : au lieu de faire correspondre acheteurs et vendeurs, des personnes déposent des paires de tokens dans un pool, et les traders échangent directement avec lui. Plus le pool est grand, moins chaque échange fait bouger le prix.",
            "Slippage et impact sur le prix : dans les petits pools, votre propre échange pousse le prix contre vous. C’est pourquoi Gumshoe montre de combien une vente de 500 $ ferait bouger le prix.",
            "Prêts : déposez des tokens pour gagner des intérêts, ou empruntez contre une garantie. Si la garantie perd de la valeur, elle peut être vendue automatiquement (liquidation).",
            "Staking : bloquez des coins pour aider à sécuriser un réseau Proof of Stake et gagner des récompenses.",
            "Contrats perpétuels (perps) : paris à effet de levier sur le prix sans posséder l’actif. Gains rapides, pertes encore plus rapides.",
          ],
        ],
      },
      {
        id: "oracles-bridges",
        title: "Oracles, bridges et couches",
        body: [
          [
            "Oracles : les blockchains ne voient pas le monde extérieur par elles-mêmes. Les oracles y apportent des données comme les prix, pour que les contrats puissent y réagir.",
            "Bridges (ponts) : déplacent des actifs entre blockchains, en général en bloquant des tokens sur une chaîne et en émettant une copie sur une autre. Les bridges ont souvent été la cible de gros piratages.",
            "Layer 1 : une blockchain de base comme Bitcoin, Ethereum ou Solana.",
            "Layer 2 : réseaux construits au-dessus d’un Layer 1 pour rendre les transactions moins chères et plus rapides, puis réglées sur la chaîne de base. Courants sur Ethereum.",
          ],
          "Solana adopte une autre approche : être rapide et peu coûteuse dès la couche de base, si bien que la plupart des applications tournent directement sur le Layer 1.",
        ],
      },
      {
        id: "trilemma",
        title: "Les compromis : vitesse, sécurité, décentralisation",
        body: [
          "Les concepteurs de blockchains parlent souvent d’un trilemme : il est difficile de maximiser en même temps la sécurité, la décentralisation et la capacité à monter en charge. Chaque chaîne choisit son équilibre.",
          [
            "Bitcoin : privilégie la sécurité et la décentralisation ; plus lent et limité dans ce qu’il peut faire.",
            "Ethereum : très sûr et décentralisé ; monte en charge grâce aux réseaux Layer 2.",
            "Solana : privilégie la vitesse et le faible coût sur une seule couche ; faire tourner un validateur demande du matériel plus puissant.",
          ],
          "Aucun n’est simplement « le meilleur ». Ils sont conçus pour des usages différents.",
        ],
      },
      {
        id: "risks",
        title: "Risques et arnaques à connaître",
        body: [
          [
            "Rug pulls : les créateurs vident le pool de liquidité ou revendent leurs tokens aux acheteurs.",
            "Honeypots : tokens qui permettent d’acheter mais bloquent la vente.",
            "Tokens copiés : faux tokens qui reprennent le nom et le ticker d’un vrai projet. Vérifiez toujours l’adresse de mint.",
            "Phishing : faux sites et messages qui vous poussent à signer une transaction dangereuse ou à révéler votre seed phrase.",
            "Wallet drainers : transactions malveillantes qui semblent inoffensives mais donnent le contrôle de vos tokens. Lisez ce que vous signez.",
            "Pump and dump : achats coordonnés pour faire monter le prix, puis revente aux derniers arrivés.",
            "Bugs et piratages de smart contracts.",
            "Volatilité : les prix peuvent chuter de 50 % ou plus en une journée, surtout pour les petits tokens.",
          ],
          <div className="callout" key="c3">
            Règles simples : vérifiez avant d’acheter, ne partagez jamais votre seed phrase, testez d’abord avec un petit montant et n’investissez jamais de l’argent que vous ne pouvez pas vous permettre de perdre.
          </div>,
        ],
      },
      {
        id: "glossary",
        title: "Glossaire",
        body: [
          [
            "Adresse : l’identifiant public d’un compte, comme un numéro de compte.",
            "Airdrop : tokens gratuits envoyés à des wallets, souvent pour le marketing. Aussi un appât fréquent pour les arnaques.",
            "Explorateur de blocs : un site pour consulter les transactions et les adresses.",
            "DEX : plateforme d’échange décentralisée.",
            "FDV : valorisation entièrement diluée (fully diluted valuation), la valeur si tous les tokens possibles existaient.",
            "Gas : frais de transaction, surtout sur Ethereum.",
            "Liquidité : combien d’argent est disponible pour échanger un token sans faire bouger le prix.",
            "Capitalisation : prix multiplié par la quantité en circulation.",
            "Mint : créer de nouveaux tokens ; aussi l’adresse qui définit un token Solana.",
            "Rug pull : arnaque où les créateurs prennent l’argent et disparaissent.",
            "Seed phrase : les mots qui sauvegardent les clés de votre wallet.",
            "Slippage : l’écart entre le prix attendu et le prix réel d’un échange.",
            "Stablecoin : un token conçu pour garder une valeur stable, en général 1 $.",
            "Validateur : un nœud qui aide à produire et confirmer les blocs.",
          ],
        ],
      },
    ],
  },
  solana: {
    metaTitle: "Découvrir Solana",
    metaDescription: "Une série de 10 leçons sur Solana pour débutants, avec les données SOL en direct, des guides et des actualités.",
    eyebrow: "Apprendre · Solana · série en 10 parties",
    title: "Découvrir",
    accent: "Solana.",
    lead: "Dix courtes leçons pour passer de zéro à l’aise sur Solana : wallets, frais, staking, tokens, DeFi, applications et sécurité. Chiffres SOL en direct.",
    links: { whatIs: "Lire : Qu’est-ce que Solana ?", wallets: "Lire : Guide des wallets", tokens: "Vérifier un token", safety: "Lire : Risques et arnaques" },
    stats: { aria: "Données de marché SOL en direct", price: "Prix du SOL", days7: "7 jours", marketCap: "Capitalisation", rank: "Rang", volume: "Volume 24 h", ath: "Plus haut historique", h24: "24 h" },
    explore: "Explorer les tokens Solana",
    perps: "Perps SOL",
    askQuestion: "Explique Solana à un débutant et ce à quoi il faut faire attention",
    guides: "Guides Solana",
    news: "Actualités Solana",
    guidesUnavailable: "Les guides ne sont pas disponibles pour le moment.",
    noGuides: "Aucun guide pour le moment.",
    newsUnavailable: "Les actualités ne sont pas disponibles pour le moment.",
    noNews: "Aucune actualité Solana pour le moment.",
    official: "Ressources officielles :",
    sections: [
      {
        id: "what-is-solana",
        title: "Qu’est-ce que Solana ?",
        body: [
          "Solana est une blockchain publique conçue pour être assez rapide et peu chère pour un usage quotidien. Paiements, trading, jeux et applications y tournent, et les transactions sont généralement confirmées en moins d’une seconde pour une fraction de centime.",
          "Son réseau principal fonctionne depuis 2020. Au lieu de déplacer l’activité vers des couches supplémentaires, Solana essaie de tout gérer sur sa couche de base, ce qui garde les applications simples et les frais bas.",
        ],
      },
      {
        id: "wallet",
        title: "Qu’est-ce qu’un wallet ?",
        body: [
          "Un wallet est l’application qui garde vos clés et vous permet d’approuver des transactions. Vos SOL et vos tokens sont sur la blockchain ; le wallet prouve qu’ils sont à vous.",
          [
            "Votre adresse : publique, sans danger à partager, sert à recevoir des fonds.",
            "Votre seed phrase : secrète, ne la partagez jamais, elle contrôle tout.",
            "Approuver une transaction : lisez toujours ce que le wallet affiche avant de confirmer.",
          ],
        ],
      },
      {
        id: "fees",
        title: "Comprendre les frais de transaction",
        body: [
          "Chaque transaction Solana paie de petits frais de base, normalement bien moins d’un centime. Un peu de SOL suffit pour des centaines ou des milliers de transactions.",
          [
            "Frais de base : de minuscules frais fixes par signature.",
            "Frais de priorité : un pourboire facultatif qui aide votre transaction à passer plus vite quand le réseau est chargé.",
            "Rent : un petit dépôt en SOL, remboursable, qui garde ouvert un nouveau compte (comme un compte de token) sur le réseau.",
          ],
          "Gardez toujours un peu de SOL dans votre wallet. Sans SOL, vous ne pouvez pas déplacer vos autres tokens.",
        ],
      },
      {
        id: "send-receive",
        title: "Envoyer et recevoir des SOL",
        body: [
          "Pour recevoir, partagez l’adresse de votre wallet ou son QR code. Pour envoyer, collez l’adresse du destinataire, saisissez un montant et approuvez.",
          [
            "Vérifiez deux fois les premiers et derniers caractères de l’adresse.",
            "Envoyez d’abord un petit montant de test à un nouveau destinataire.",
            "Les plateformes d’échange demandent parfois un mémo ou n’acceptent que certains réseaux. Lisez attentivement leur page de dépôt.",
            "Les transferts ne peuvent pas être annulés.",
          ],
        ],
      },
      {
        id: "staking",
        title: "Qu’est-ce que le staking ?",
        body: [
          "Solana utilise le Proof of Stake. Les validateurs font tourner le réseau, et les détenteurs de SOL peuvent leur déléguer (staker) des SOL. En échange, ils reçoivent des récompenses issues de l’inflation du réseau et des frais.",
          [
            "Staking natif : déléguez vos SOL à un validateur directement depuis votre wallet. Vos SOL restent à vous, mais le déstaking prend environ une époque (à peu près deux jours).",
            "Liquid staking : déposez des SOL et recevez un token (un LST) qui continue de rapporter tout en restant échangeable et utilisable.",
            "Choisissez des validateurs fiables avec une commission raisonnable, et répartissez votre mise pour soutenir la décentralisation.",
          ],
        ],
      },
      {
        id: "tokens",
        title: "Introduction aux tokens Solana",
        body: [
          "Les tokens sur Solana sont créés avec le Token Program (ou le programme plus récent Token Extensions). Chaque token a une adresse de mint qui l’identifie.",
          [
            "Adresse de mint : la vraie identité d’un token. Des tickers comme BONK peuvent être copiés, les adresses de mint non.",
            "Mint authority : si elle est encore active, le créateur peut imprimer de nouveaux tokens.",
            "Freeze authority : si elle est encore active, le créateur peut geler les tokens de n’importe quel détenteur.",
            "Token Extensions : fonctions optionnelles comme des frais de transfert ou des soldes confidentiels. Certaines peuvent être utilisées contre les détenteurs, alors vérifiez-les.",
          ],
          "Gumshoe lit ces réglages pour vous dans chaque rapport de token.",
        ],
      },
      {
        id: "nfts",
        title: "Que sont les NFT ?",
        body: [
          "Un NFT est un token unique. Sur Solana, les NFT servent pour l’art, les objets de collection, les billets d’événements, les adhésions et les objets de jeu. Les NFT compressés permettent d’en créer des millions pour très peu.",
          "Comme pour les tokens, vérifiez la collection avant d’acheter. Les fausses collections copient les noms et les images.",
        ],
      },
      {
        id: "defi",
        title: "Introduction à la DeFi sur Solana",
        body: [
          [
            "Swaps : échangez des tokens via des agrégateurs comme Jupiter, qui cherchent dans les pools de Raydium, Orca, Meteora et d’autres.",
            "Pools de liquidité : gagnez des frais en déposant des paires de tokens, mais attention à la perte impermanente.",
            "Prêt et emprunt : gagnez des intérêts ou empruntez contre vos tokens ; une garantie qui baisse peut être liquidée.",
            "Perpétuels : trading à effet de levier. Risque élevé.",
          ],
          "Des blocs rapides et des frais bas rendent la DeFi sur Solana instantanée, ce qui rend aussi facile d’agir sans réfléchir. Prenez votre temps avant de signer.",
        ],
      },
      {
        id: "apps",
        title: "Explorer les applications Solana",
        body: [
          "Au-delà du trading, Solana accueille des applications de paiement, des jeux, des applications sociales, des réseaux DePIN (du matériel réel, comme des réseaux sans fil ou de cartographie) et des applications mobiles pour le téléphone Solana.",
          "Les Blinks permettent à n’importe laquelle de ces actions d’apparaître comme un lien dans une publication sur les réseaux sociaux, pour agir sans quitter votre fil. Gumshoe utilise un Blink pour vérifier des tokens directement sur X.",
        ],
      },
      {
        id: "safety",
        title: "Rester en sécurité sur Solana",
        body: [
          [
            "Ne partagez jamais votre seed phrase, avec personne, jamais.",
            "Utilisez le site officiel de chaque application ; mettez-le en favori plutôt que de cliquer sur des liens reçus par message.",
            "Lisez chaque transaction avant de l’approuver. Si une simple réclamation (claim) demande d’autoriser de nombreux tokens, arrêtez-vous.",
            "Ignorez les airdrops et NFT non sollicités dans votre wallet ; interagir avec eux peut être un piège.",
            "Vérifiez un token avant de l’acheter : détenteurs, liquidité, pouvoirs du créateur, activité.",
            "Utilisez un wallet matériel pour les montants importants.",
          ],
        ],
      },
    ],
  },
  whatIs: {
    metaTitle: "Qu’est-ce que Solana ?",
    metaDescription: "Ce qu’est Solana, comment elle fonctionne, à quoi sert le SOL et comment elle se compare aux autres blockchains.",
    eyebrow: "Apprendre · Solana",
    title: "Qu’est-ce que",
    accent: "Solana ?",
    lead: "Une blockchain publique rapide et peu chère pour les paiements, le trading, les applications et les jeux. Voici comment elle fonctionne et pourquoi on l’utilise.",
    fullSeries: "Toute la série Solana",
    getWallet: "Obtenir un wallet",
    askQuestion: "Que doit savoir un débutant avant d’utiliser Solana ?",
    officialBefore: "Vous voulez la version officielle ? Lisez",
    officialLink: "What is Solana sur solana.com",
    sections: [
      {
        id: "overview",
        title: "Solana en une minute",
        body: [
          "Solana est une blockchain publique et sans permission. Tout le monde peut l’utiliser, construire dessus ou aider à la faire tourner. Elle est conçue pour la vitesse et le faible coût, afin que les gestes du quotidien, comme payer un ami, échanger un token ou jouer, soient aussi rapides qu’une application normale.",
          [
            "Vitesse : les transactions sont généralement confirmées en bien moins d’une seconde.",
            "Coût : des frais typiques d’une infime fraction de centime.",
            "Échelle : le réseau traite des milliers de transactions par seconde.",
            "Mondial : fonctionne de la même façon partout, 24 h/24 et 7 j/7, sans compte bancaire.",
          ],
        ],
      },
      {
        id: "history",
        title: "D’où vient Solana",
        body: [
          "Solana a été décrite pour la première fois dans un livre blanc de 2017 d’Anatoly Yakovenko, qui y présentait l’idée de Proof of History. Le projet est devenu Solana Labs, et le réseau principal a été lancé en bêta en mars 2020. Aujourd’hui, la Solana Foundation, une organisation à but non lucratif, soutient l’écosystème, et de nombreuses équipes indépendantes construisent dessus.",
        ],
      },
      {
        id: "how-it-works",
        title: "Comment fonctionne Solana (simplement)",
        body: [
          "Comme d’autres blockchains, Solana tient un registre partagé sur lequel de nombreux ordinateurs s’accordent. Sa différence, c’est la vitesse à laquelle ils s’accordent.",
          [
            "Proof of History : une horloge cryptographique qui horodate les événements, pour que les validateurs connaissent l’ordre des transactions sans longues discussions.",
            "Proof of Stake : les validateurs bloquent des SOL et votent sur les blocs. Un comportement malhonnête met leur mise en danger.",
            "Calendrier des leaders : les validateurs produisent les blocs à tour de rôle dans de courts créneaux connus à l’avance, pour que les transactions puissent être envoyées directement au prochain leader.",
            "Exécution parallèle : les transactions qui touchent des comptes différents s’exécutent en même temps, en utilisant tous les cœurs du matériel moderne.",
          ],
          "Résultat : un réseau qui confirme des blocs toutes les quelques centaines de millisecondes.",
        ],
      },
      {
        id: "validators",
        title: "Validateurs et décentralisation",
        body: [
          "Solana est exploitée par plus d’un millier de validateurs indépendants dans de nombreux pays. Ils produisent des blocs, vérifient le travail des autres et reçoivent des récompenses. Tout le monde peut en faire tourner un, mais il faut du matériel performant et une connexion fiable.",
          "La mise est répartie entre les validateurs par les détenteurs de SOL qui leur délèguent. Répartir la mise entre de nombreux opérateurs rend le réseau plus difficile à censurer ou à attaquer.",
        ],
      },
      {
        id: "sol",
        title: "À quoi sert le SOL",
        body: [
          [
            "Payer les frais de transaction.",
            "Le staking, pour aider à sécuriser le réseau et gagner des récompenses.",
            "Les dépôts de rent qui gardent les comptes ouverts sur le réseau.",
            "Le trading, et comme monnaie courante dans les applications Solana.",
          ],
        ],
      },
      {
        id: "what-you-can-do",
        title: "Ce que vous pouvez faire sur Solana",
        body: [
          [
            "Envoyer de l’argent partout dans le monde en quelques secondes, y compris des stablecoins comme l’USDC.",
            "Échanger des tokens sur des plateformes d’échange décentralisées.",
            "Collectionner et échanger des NFT.",
            "Jouer à des jeux sur blockchain.",
            "Obtenir du rendement par le staking ou le prêt.",
            "Rejoindre des communautés qui utilisent des tokens pour l’accès ou le vote.",
          ],
        ],
      },
      {
        id: "concepts",
        title: "Notions clés",
        body: [
          [
            "Compte (account) : tout sur Solana, y compris votre wallet, un solde de token ou un programme, est stocké dans des comptes.",
            "Programme : le nom que Solana donne à un smart contract.",
            "Mint : le compte qui définit un token et sa quantité.",
            "Compte de token : contient votre solde d’un token précis.",
            "Époque : une période d’environ deux jours au terme de laquelle les récompenses de staking sont versées.",
          ],
        ],
      },
      {
        id: "compare",
        title: "Solana face aux autres",
        body: [
          [
            "Bitcoin : la première blockchain et la plus sûre, pensée comme une monnaie numérique. Plus lente et peu programmable.",
            "Ethereum : la plus grande plateforme de smart contracts. Très décentralisée, elle monte en charge surtout grâce aux réseaux Layer 2.",
            "Solana : une seule couche rapide avec des frais bas, populaire pour le trading, les paiements et les applications grand public.",
          ],
        ],
      },
      {
        id: "faq",
        title: "Questions fréquentes",
        body: [
          [
            "Solana est-elle sûre ? Le réseau lui-même est sécurisé par de nombreux validateurs. La plupart des pertes viennent d’arnaques, de mauvais tokens et de seed phrases volées, pas du réseau.",
            "Faut-il des compétences techniques ? Non. Une application de wallet suffit pour commencer.",
            "Et si j’envoie à la mauvaise adresse ? Les transactions ne peuvent pas être annulées. Vérifiez toujours deux fois.",
            "Solana a-t-elle eu des problèmes ? Oui. Dans ses premières années, le réseau a connu plusieurs pannes, et les équipes ont depuis travaillé sur la stabilité.",
          ],
        ],
      },
    ],
  },
  wallets: {
    metaTitle: "Wallets Solana",
    metaDescription: "Ce qu’est un wallet, les types de wallets Solana, et comment en choisir un et l’utiliser en sécurité.",
    eyebrow: "Apprendre · Wallets",
    title: "Les wallets Solana,",
    accent: "expliqués.",
    lead: "Un wallet, c’est ce qui vous permet de détenir, envoyer et utiliser des cryptos sur Solana. Voici ce que font les wallets, les différents types, comment en choisir un et comment le protéger.",
    noteBefore: "Liste fournie à titre d’information, pas une recommandation. Pour l’annuaire complet des wallets Solana, voir",
    cards: [
      { kind: "Mobile · Extension de navigateur", text: "Le wallet Solana le plus utilisé. Simple, avec swaps, staking et NFT intégrés." },
      { kind: "Mobile · Extension de navigateur · Compatible matériel", text: "Un wallet conçu pour Solana, avec de solides fonctions de staking et la prise en charge des wallets matériels." },
      { kind: "Mobile · Extension de navigateur", text: "Un wallet avec une option de plateforme d’échange intégrée et la prise en charge de plusieurs blockchains." },
      { kind: "Matériel", text: "Un appareil qui garde vos clés hors ligne. Fonctionne avec Phantom ou Solflare." },
    ],
    sections: [
      {
        id: "what",
        title: "Ce que fait un wallet",
        body: [
          "Un wallet, c’est votre identifiant, votre compte et votre signature en un. Il garde les clés de votre adresse, affiche vos soldes et vous permet d’approuver des transactions et de vous connecter à des applications.",
          "Vos fonds sont sur la blockchain Solana, pas dans l’application. C’est pourquoi vous pouvez restaurer le même wallet dans une autre application avec votre seed phrase.",
        ],
      },
      {
        id: "types",
        title: "Types de wallets",
        body: [
          [
            "Applications mobiles : les plus simples pour le quotidien et les paiements.",
            "Extensions de navigateur : pour se connecter aux applications web sur ordinateur.",
            "Wallets matériels : appareils physiques qui gardent les clés hors ligne. Idéaux pour l’épargne.",
            "Comptes sur une plateforme d’échange (custodial) : la plateforme garde vos clés. Pratique, mais pas vos clés, pas vos coins.",
            "Smart wallets et multisig : exigent plusieurs approbations ou ajoutent des limites de dépenses. Utiles pour les équipes et les montants importants.",
          ],
        ],
      },
      {
        id: "custody",
        title: "Auto-conservation et récupération",
        body: [
          [
            "Seed phrase : la sauvegarde classique. Écrivez-la sur papier, gardez-la hors ligne, ne la photographiez jamais.",
            "Récupération sociale ou par e-mail : certains wallets permettent à des contacts de confiance ou à une connexion par e-mail de vous aider à récupérer l’accès. Plus simple, mais vous dépendez du système du wallet.",
            "Wallets MPC : la clé est divisée en morceaux conservés à différents endroits, si bien qu’aucun morceau seul ne peut déplacer les fonds.",
          ],
          <div className="callout warn" key="w1">
            Toute personne qui a votre seed phrase peut vider votre wallet. Aucun vrai support, aucun airdrop et aucune « validation de wallet » ne vous la demandera jamais.
          </div>,
        ],
      },
      {
        id: "choose",
        title: "Comment choisir un wallet",
        body: [
          [
            "Appareil : téléphone, ordinateur ou les deux.",
            "Sécurité : prise en charge des wallets matériels, code open source, aperçu clair des transactions.",
            "Fonctions : swaps, staking, NFT, prise en charge des Blinks.",
            "Réputation : depuis combien de temps il existe et à quel point il est utilisé.",
          ],
        ],
      },
      {
        id: "popular",
        title: "Wallets Solana populaires",
        body: ["Voici quelques-unes des options les plus utilisées. Téléchargez-les toujours depuis le site officiel ou la boutique d’applications officielle de votre téléphone."],
      },
      {
        id: "safety",
        title: "Liste de sécurité pour votre wallet",
        body: [
          [
            "Vérifiez que vous êtes sur le site officiel du wallet avant de télécharger.",
            "Notez votre seed phrase hors ligne et rangez-la en lieu sûr.",
            "Testez avec un petit montant avant de déplacer des sommes plus importantes.",
            "Lisez chaque transaction avant de l’approuver.",
            "Utilisez un wallet séparé pour essayer de nouvelles applications et de nouveaux tokens.",
            "Déconnectez-vous des sites que vous n’utilisez plus.",
          ],
        ],
      },
    ],
  },
};
