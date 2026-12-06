import type { LearnText } from "./types";

/** Learn pages in Spanish. */
export const es: LearnText = {
  ui: {
    onThisPage: "En esta página",
    language: "Idioma",
    popupTitle: "Elige tu idioma",
    popupText: "Lee las páginas de Learn en tu idioma. Puedes cambiarlo cuando quieras.",
    englishArticles: "Los artículos de otros sitios están en inglés.",
    checkToken: "Revisar un token",
    learnSolana: "Conoce Solana",
    walletsGuide: "Guía de wallets",
  },
  index: {
    metaTitle: "Aprende cripto",
    metaDescription: "Lo básico de las criptomonedas en palabras sencillas, con guías actualizadas.",
    title: "Aprende cripto,",
    accent: "de forma sencilla.",
    lead: "Ocho lecciones cortas que explican qué revisa Gumshoe y por qué importa. Después, sigue aprendiendo con guías actualizadas.",
    lessons: [
      { title: "¿Qué es un token?", text: "Un token es un activo digital que vive en una blockchain. Cualquiera puede crear uno en minutos, por eso hay millones y por eso muchos no valen nada o son estafas." },
      { title: "¿Qué es una wallet?", text: "Una wallet (billetera) guarda las claves que controlan tus tokens. Quien tenga tu frase semilla (seed phrase) tiene tu dinero. Nunca la escribas en una web ni se la des a nadie, tampoco al soporte." },
      { title: "Capitalización y precio", text: "Un precio bajo no significa que un token sea barato. Lo que importa es la capitalización de mercado: precio por cantidad. Un token de 0,0001 $ con un billón de unidades vale 100 millones de dólares." },
      { title: "Liquidez: ¿puedes vender?", text: "Los tokens se negocian en pools de dinero. Si el pool es pequeño, hasta una venta pequeña mueve mucho el precio, y puedes recibir mucho menos de lo que muestra el gráfico." },
      { title: "Holders: ¿quién lo tiene?", text: "Si unas pocas wallets tienen la mayor parte de los tokens, pueden vender en cualquier momento y hundir el precio. Una propiedad repartida suele ser más sana." },
      { title: "Poderes del creador", text: "En Solana, el creador de un token puede conservar el poder de emitir más tokens (mint authority) o congelar wallets (freeze authority). Normalmente ambos deberían estar desactivados." },
      { title: "Rug pulls y honeypots", text: "Un rug pull es cuando los creadores vacían el pool o venden sus tokens. Un honeypot te deja comprar pero te impide vender. Gumshoe revisa las señales de ambos." },
      { title: "Cómo mantenerte seguro", text: "Revisa la dirección del token, no solo el ticker. Arriesga solo dinero que puedas perder. Ten cuidado con los tokens que suben mucho sin ninguna noticia. Si algo parece demasiado bueno para ser verdad, no lo es." },
    ],
    askQuestion: "Explica con palabras sencillas cómo detectar un rug pull",
    guides: "Guías",
    guidesUnavailable: "Las guías no están disponibles ahora.",
    noGuides: "No hay guías ahora.",
  },
  blockchain: {
    metaTitle: "Aprende blockchain",
    metaDescription: "Qué es una blockchain, cómo funciona y para qué se usa, explicado paso a paso.",
    eyebrow: "Aprende · Blockchain",
    title: "Cómo funcionan las blockchains,",
    accent: "desde cero.",
    lead: "Todo lo que necesitas para entender las blockchains: bloques y hashes, nodos y consenso, claves y wallets, tokens, DeFi y los riesgos. Ningún término técnico sin explicación.",
    next: "Siguiente: Conoce Solana",
    askQuestion: "Explica con palabras muy sencillas cómo funciona una blockchain",
    sections: [
      {
        id: "what-is",
        title: "¿Qué es una blockchain?",
        body: [
          "Una blockchain es un libro de registro compartido que miles de ordenadores llevan al mismo tiempo. En lugar de que un banco o una empresa guarde la lista oficial de quién tiene qué, cada participante tiene una copia y todos se ponen de acuerdo sobre lo que dice la siguiente página.",
          "El libro se divide en páginas llamadas bloques. Cada bloque contiene un grupo de transacciones, como «Alicia envió 2 monedas a Bob». Cuando un bloque se llena y se aprueba, se añade al final de la cadena de bloques anteriores. De ahí el nombre: una cadena de bloques.",
          "Dos cosas lo hacen útil. Primero, nadie puede cambiar en silencio las páginas antiguas, porque todas las demás copias no coincidirían. Segundo, nadie necesita permiso para leer el libro o escribir en él una transacción válida. Por eso se dice que las blockchains son «trustless»: confías en las matemáticas y en una multitud de ordenadores independientes, no en una sola empresa.",
        ],
      },
      {
        id: "why",
        title: "Por qué existen las blockchains",
        body: [
          "Antes de las blockchains, el dinero digital tenía un problema básico: un archivo se puede copiar. Si el dinero es solo un archivo, ¿qué impide gastar la misma moneda dos veces? Los bancos lo resuelven con un registro central. Las blockchains lo resuelven sin un dueño central.",
          [
            "Doble gasto: cada nodo comprueba que una moneda no se haya gastado ya antes de aceptar una transacción.",
            "Sin un único punto de control: ninguna empresa puede congelar todo el sistema, cambiar las reglas por su cuenta o apagarlo.",
            "Acceso abierto: cualquiera con conexión a internet puede tener y enviar activos, a cualquier hora y a través de cualquier frontera.",
            "Transparencia: cada transacción es pública y cualquiera puede comprobarla con un explorador de bloques.",
          ],
          "El primer ejemplo que funcionó fue Bitcoin, publicado en 2008 por el seudónimo Satoshi Nakamoto y lanzado en enero de 2009. Desde entonces han aparecido miles de blockchains, cada una con sus propios compromisos.",
        ],
      },
      {
        id: "blocks",
        title: "Bloques, hashes y la cadena",
        body: [
          "Cada bloque contiene tres cosas principales: una lista de transacciones, una marca de tiempo y una huella del bloque anterior. Esa huella se llama hash.",
          "Una función hash convierte cualquier dato en una cadena corta de longitud fija, como una huella dactilar. Si cambias una sola letra de la entrada, la huella cambia por completo. Además funciona en un solo sentido: no puedes reconstruir los datos a partir de la huella.",
          "Como cada bloque incluye el hash del bloque anterior, los bloques quedan encadenados entre sí. Si alguien edita una transacción antigua, el hash de ese bloque cambia, lo que rompe el enlace con el siguiente bloque, y con el siguiente, hasta el final. Cualquier nodo honesto vería al instante que esa copia no coincide.",
          <div className="callout" key="c1">
            Imagina una pila de sobres sellados en la que cada sobre también contiene una foto del sello del anterior. Abre uno, y ninguna de las fotos posteriores vuelve a coincidir.
          </div>,
        ],
      },
      {
        id: "nodes",
        title: "Nodos y descentralización",
        body: [
          "Un nodo es cualquier ordenador que ejecuta el software de la blockchain y guarda una copia del registro. Los nodos se pasan entre sí las nuevas transacciones y bloques, comprueban que todo cumple las reglas y rechazan lo que no.",
          [
            "Nodos completos: guardan todo el historial y verifican cada regla por sí mismos.",
            "Validadores o mineros: nodos especiales que además proponen y aprueban nuevos bloques, y reciben recompensas por ello.",
            "Clientes ligeros: móviles y wallets que solo comprueban lo que necesitan y confían en los nodos completos para el resto.",
          ],
          "Descentralización significa que el control está repartido entre muchos operadores independientes en muchos países. Cuantos más nodos independientes haya, más difícil es que un gobierno, una empresa o un atacante censure transacciones o reescriba la historia.",
        ],
      },
      {
        id: "consensus",
        title: "Consenso: cómo se ponen todos de acuerdo",
        body: [
          "Con miles de copias, la red necesita una forma de acordar qué bloque va después. Ese método se llama mecanismo de consenso. Tiene que funcionar incluso si algunos participantes están desconectados o son deshonestos.",
          <h3 key="h-pow">Proof of Work</h3>,
          "Lo usa Bitcoin. Los mineros compiten por resolver un problema matemático difícil probando billones de combinaciones. El ganador añade el siguiente bloque y recibe monedas nuevas. Hacer trampa exigiría más potencia de cálculo que todo el resto de la red junta, lo que es carísimo. La desventaja es un alto consumo de energía y bloques más lentos (unos 10 minutos en Bitcoin).",
          <h3 key="h-pos">Proof of Stake</h3>,
          "Lo usan Ethereum, Solana y la mayoría de las redes más nuevas. Los validadores bloquean (hacen staking de) monedas como depósito de garantía. La red elige validadores para proponer bloques y votar sobre ellos, según su participación. Los validadores que hacen trampa pueden perder parte de su participación, lo que se llama slashing. Proof of Stake consume mucha menos energía y permite bloques más rápidos.",
          <h3 key="h-poh">Proof of History (Solana)</h3>,
          "Solana añade un reloj criptográfico sobre Proof of Stake. Una secuencia continua de hashes demuestra que ha pasado tiempo entre eventos, así que los validadores acuerdan el orden de las transacciones sin largos intercambios de mensajes. Esa es una gran parte de por qué Solana confirma transacciones en mucho menos de un segundo.",
          "La finalidad es el momento en que una transacción ya no se puede revertir. Cada red la alcanza a una velocidad distinta, desde menos de un segundo hasta alrededor de una hora.",
        ],
      },
      {
        id: "keys",
        title: "Claves, direcciones y firmas",
        body: [
          "En una blockchain la propiedad se demuestra con criptografía, no con nombres ni contraseñas. Cada cuenta tiene un par de claves.",
          [
            "Clave privada: un número secreto que controla la cuenta. Quien la tenga puede mover todo lo que hay dentro.",
            "Clave pública: se deriva de la clave privada y se puede compartir sin peligro. En Solana, tu clave pública es tu dirección.",
            "Frase semilla: 12 o 24 palabras comunes que pueden regenerar tus claves privadas. Es la copia de seguridad principal de tu wallet.",
            "Firma: cuando envías una transacción, tu wallet la firma con tu clave privada. Cualquiera puede verificar la firma con tu clave pública, pero nadie puede falsificarla.",
          ],
          <div className="callout warn" key="c2">
            Nadie puede restablecer una frase semilla perdida, y nadie legítimo te la pedirá nunca. Una web, un agente de soporte o un «airdrop» que pide tu frase semilla es una estafa, siempre.
          </div>,
        ],
      },
      {
        id: "transactions",
        title: "Transacciones y comisiones",
        body: [
          "Una transacción es una instrucción firmada, como «enviar 1 SOL de esta dirección a esa» o «cambiar 10 USDC por BONK en este pool». Tu wallet la prepara, tú la apruebas y se envía a la red.",
          [
            "Comisiones: pagas una pequeña comisión a los validadores que procesan tu transacción. En Ethereum se llama gas y puede costar varios dólares; en Solana suele ser una fracción de céntimo.",
            "Comisiones de prioridad: puedes añadir una pequeña propina para que los validadores incluyan tu transacción antes cuando la red está ocupada.",
            "Confirmación: cuando tu transacción está en un bloque y la red está de acuerdo, queda confirmada. Tras la finalidad, ya no se puede deshacer.",
            "Sin reembolsos: no hay un banco al que llamar. Enviar a una dirección equivocada suele significar que el dinero se pierde.",
          ],
          "Cada transacción es pública. Un explorador de bloques (como Solscan para Solana o Etherscan para Ethereum) te permite consultar cualquier dirección, transacción o token.",
        ],
      },
      {
        id: "smart-contracts",
        title: "Contratos inteligentes y programas",
        body: [
          "Un contrato inteligente (smart contract) es un programa que vive en la blockchain y se ejecuta exactamente como está escrito. Solana los llama programas. Una vez publicados, siguen su código de forma automática: si pasa esto, haz aquello.",
          "Los contratos inteligentes mueven casi todo lo que va más allá de los pagos simples: exchanges, préstamos, tokens, NFT, juegos. Como el código es público, cualquiera puede revisar lo que hace.",
          [
            "Actualizables o inmutables: algunos contratos pueden ser modificados por sus dueños; otros quedan fijos para siempre. Ambos tienen riesgos.",
            "Los errores son permanentes: un fallo en un contrato puede ser explotado, y los hackeos han robado miles de millones de dólares a lo largo de los años.",
            "Las auditorías ayudan, pero no garantizan la seguridad.",
          ],
        ],
      },
      {
        id: "tokens",
        title: "Monedas, tokens y NFT",
        body: [
          "Una moneda (coin) es la moneda nativa de una blockchain: BTC en Bitcoin, ETH en Ethereum, SOL en Solana. Paga las comisiones y protege la red.",
          "Un token es un activo creado por un programa sobre una blockchain. Cualquiera puede crear uno en minutos, por eso hay millones.",
          [
            "Stablecoins: tokens diseñados para valer 1 $, como USDC y USDT, normalmente respaldados por efectivo y bonos.",
            "Tokens de utilidad y de gobernanza: dan acceso a un producto o un voto en las decisiones de un proyecto.",
            "Memecoins: tokens impulsados sobre todo por la comunidad y el hype, sin producto detrás. La mayoría acaba en cero.",
            "Activos tokenizados: tokens que siguen acciones, ETF u oro, en manos de un emisor.",
            "NFT: tokens no fungibles, cada uno único; se usan para arte, coleccionables, entradas u objetos de juegos.",
          ],
          "En Solana, cada token tiene una dirección de mint y un creador que puede conservar poderes especiales: emitir más tokens (mint authority) o congelar wallets (freeze authority). Gumshoe revisa ambos por ti.",
        ],
      },
      {
        id: "wallets",
        title: "Wallets y custodia",
        body: [
          "Una wallet en realidad no guarda monedas. Las monedas viven en la blockchain. La wallet guarda tus claves y te permite firmar transacciones.",
          [
            "Autocustodia (non-custodial): tú tienes las claves. Control total, responsabilidad total. Ejemplos: Phantom, Solflare y Backpack.",
            "Custodia de terceros (custodial): un exchange guarda las claves por ti. Más fácil, pero dependes de que esa empresa siga siendo honesta y solvente.",
            "Hot wallets: apps y extensiones del navegador conectadas a internet. Cómodas para el día a día.",
            "Wallets de hardware: pequeños dispositivos que guardan las claves sin conexión. Lo mejor para cantidades grandes.",
          ],
          "Consulta la guía de wallets para saber cómo elegir una y mantenerte seguro.",
        ],
      },
      {
        id: "defi",
        title: "DeFi: exchanges, pools y préstamos",
        body: [
          "DeFi (finanzas descentralizadas) recrea servicios financieros con contratos inteligentes en lugar de bancos.",
          [
            "Exchanges descentralizados (DEX): opera con tokens directamente desde tu wallet. En Solana están Raydium, Orca y Meteora, y Jupiter reparte las operaciones entre ellos para darte el mejor precio.",
            "Pools de liquidez: en lugar de emparejar compradores y vendedores, la gente deposita pares de tokens en un pool y los traders intercambian contra él. Cuanto más grande es el pool, menos mueve el precio cada operación.",
            "Slippage e impacto en el precio: en pools pequeños, tu propia operación empuja el precio en tu contra. Por eso Gumshoe muestra cuánto movería el precio una venta de 500 $.",
            "Préstamos: deposita tokens para ganar intereses o pide prestado con una garantía. Si la garantía pierde valor, puede venderse automáticamente (liquidación).",
            "Staking: bloquea monedas para ayudar a proteger una red Proof of Stake y gana recompensas.",
            "Futuros perpetuos (perps): apuestas apalancadas sobre el precio sin tener el activo. Ganancias rápidas, pérdidas aún más rápidas.",
          ],
        ],
      },
      {
        id: "oracles-bridges",
        title: "Oráculos, puentes y capas",
        body: [
          [
            "Oráculos: las blockchains no ven el mundo exterior por sí solas. Los oráculos traen datos como precios para que los contratos puedan reaccionar.",
            "Puentes (bridges): mueven activos entre blockchains, normalmente bloqueando tokens en una red y emitiendo una copia en otra. Los puentes han sido un objetivo frecuente de grandes hackeos.",
            "Layer 1: una blockchain base como Bitcoin, Ethereum o Solana.",
            "Layer 2: redes construidas sobre una Layer 1 para que las transacciones sean más baratas y rápidas, que luego se liquidan en la red base. Habituales en Ethereum.",
          ],
          "Solana sigue otro camino: busca ser rápida y barata ya en la capa base, así que la mayoría de las apps funcionan directamente en la Layer 1.",
        ],
      },
      {
        id: "trilemma",
        title: "Los compromisos: velocidad, seguridad, descentralización",
        body: [
          "Quienes diseñan blockchains suelen hablar de un trilema: es difícil maximizar a la vez la seguridad, la descentralización y la escalabilidad. Cada red elige su equilibrio.",
          [
            "Bitcoin: prioriza la seguridad y la descentralización; más lento y limitado en lo que puede hacer.",
            "Ethereum: muy seguro y descentralizado; escala mediante redes Layer 2.",
            "Solana: prioriza la velocidad y el bajo coste en una sola capa; para ejecutar un validador hace falta hardware más potente.",
          ],
          "Ninguna es simplemente «la mejor». Están hechas para trabajos distintos.",
        ],
      },
      {
        id: "risks",
        title: "Riesgos y estafas que debes conocer",
        body: [
          [
            "Rug pulls: los creadores vacían el pool de liquidez o venden sus tokens a los compradores.",
            "Honeypots: tokens que te dejan comprar pero bloquean la venta.",
            "Tokens imitación: falsificaciones con el mismo nombre y ticker que un proyecto real. Revisa siempre la dirección de mint.",
            "Phishing: webs y mensajes falsos que te engañan para firmar una transacción dañina o revelar tu frase semilla.",
            "Wallet drainers: transacciones maliciosas que parecen inofensivas pero entregan el control de tus tokens. Lee lo que firmas.",
            "Pump and dump: compras coordinadas para subir el precio y luego vender a los que llegan tarde.",
            "Errores y hackeos en contratos inteligentes.",
            "Volatilidad: los precios pueden caer un 50 % o más en un día, sobre todo en tokens pequeños.",
          ],
          <div className="callout" key="c3">
            Reglas sencillas: revisa antes de comprar, nunca compartas tu frase semilla, prueba primero con una cantidad pequeña y nunca inviertas dinero que no te puedas permitir perder.
          </div>,
        ],
      },
      {
        id: "glossary",
        title: "Glosario",
        body: [
          [
            "Dirección: el identificador público de una cuenta, como un número de cuenta.",
            "Airdrop: tokens gratis enviados a wallets, a menudo como marketing. También un cebo habitual de estafas.",
            "Explorador de bloques: una web para consultar transacciones y direcciones.",
            "DEX: exchange descentralizado.",
            "FDV: valoración totalmente diluida (fully diluted valuation), el valor si existieran todos los tokens posibles.",
            "Gas: comisión de transacción, sobre todo en Ethereum.",
            "Liquidez: cuánto dinero hay disponible para operar un token sin mover el precio.",
            "Capitalización de mercado: precio por cantidad en circulación.",
            "Mint: crear nuevos tokens; también la dirección que define un token de Solana.",
            "Rug pull: estafa en la que los creadores se llevan el dinero y desaparecen.",
            "Frase semilla: las palabras que respaldan las claves de tu wallet.",
            "Slippage: la diferencia entre el precio esperado y el precio real de una operación.",
            "Stablecoin: un token diseñado para mantener un valor estable, normalmente 1 $.",
            "Validador: un nodo que ayuda a producir y confirmar bloques.",
          ],
        ],
      },
    ],
  },
  solana: {
    metaTitle: "Conoce Solana",
    metaDescription: "Una serie de 10 partes sobre Solana para principiantes, con datos de SOL en vivo, guías y noticias.",
    eyebrow: "Aprende · Solana · serie de 10 partes",
    title: "Conoce",
    accent: "Solana.",
    lead: "Diez lecciones cortas para pasar de cero a manejarte con confianza en Solana: wallets, comisiones, staking, tokens, DeFi, apps y seguridad. Datos de SOL en vivo.",
    links: { whatIs: "Leer: ¿Qué es Solana?", wallets: "Leer: Guía de wallets", tokens: "Revisar un token", safety: "Leer: Riesgos y estafas" },
    stats: { aria: "Datos de mercado de SOL en vivo", price: "Precio de SOL", days7: "7 días", marketCap: "Capitalización", rank: "Puesto", volume: "Volumen 24 h", ath: "Máximo histórico", h24: "24 h" },
    explore: "Explorar tokens de Solana",
    perps: "Perps de SOL",
    askQuestion: "Explica Solana a un principiante y a qué debe prestar atención",
    guides: "Guías de Solana",
    news: "Noticias de Solana",
    guidesUnavailable: "Las guías no están disponibles ahora.",
    noGuides: "No hay guías ahora.",
    newsUnavailable: "Las noticias no están disponibles ahora.",
    noNews: "No hay noticias de Solana ahora.",
    official: "Recursos oficiales:",
    sections: [
      {
        id: "what-is-solana",
        title: "¿Qué es Solana?",
        body: [
          "Solana es una blockchain pública pensada para ser lo bastante rápida y barata para el uso diario. En ella funcionan pagos, trading, juegos y apps, y las transacciones suelen confirmarse en menos de un segundo por una fracción de céntimo.",
          "Su red principal funciona desde 2020. En lugar de llevar la actividad a capas adicionales, Solana intenta hacerlo todo en su capa base, lo que mantiene las apps simples y las comisiones bajas.",
        ],
      },
      {
        id: "wallet",
        title: "¿Qué es una wallet?",
        body: [
          "Una wallet es la app que guarda tus claves y te permite aprobar transacciones. Tus SOL y tokens viven en la blockchain; la wallet demuestra que son tuyos.",
          [
            "Tu dirección: pública, se puede compartir, sirve para recibir fondos.",
            "Tu frase semilla: secreta, nunca la compartas, controla todo.",
            "Aprobar una transacción: lee siempre lo que muestra la wallet antes de confirmar.",
          ],
        ],
      },
      {
        id: "fees",
        title: "Entender las comisiones",
        body: [
          "Cada transacción en Solana paga una pequeña comisión base, normalmente muy inferior a un céntimo. Un poco de SOL cubre cientos o miles de transacciones.",
          [
            "Comisión base: una comisión fija diminuta por firma.",
            "Comisión de prioridad: una propina opcional que ayuda a que tu transacción entre antes cuando la red está ocupada.",
            "Rent: un pequeño depósito reembolsable en SOL que mantiene abierta una cuenta nueva (como una cuenta de token) en la red.",
          ],
          "Mantén siempre un poco de SOL en tu wallet. Sin él no puedes mover tus otros tokens.",
        ],
      },
      {
        id: "send-receive",
        title: "Enviar y recibir SOL",
        body: [
          "Para recibir, comparte la dirección de tu wallet o su código QR. Para enviar, pega la dirección del destinatario, escribe la cantidad y aprueba.",
          [
            "Revisa dos veces los primeros y últimos caracteres de la dirección.",
            "Envía primero una pequeña cantidad de prueba cuando pagues a alguien nuevo.",
            "Los exchanges a veces piden un memo o solo admiten ciertas redes. Lee con atención su página de depósito.",
            "Las transferencias no se pueden revertir.",
          ],
        ],
      },
      {
        id: "staking",
        title: "¿Qué es el staking?",
        body: [
          "Solana usa Proof of Stake. Los validadores hacen funcionar la red y los holders de SOL pueden delegarles (hacer staking de) SOL. A cambio, reciben recompensas de la inflación de la red y de las comisiones.",
          [
            "Staking nativo: delega SOL en un validador directamente desde tu wallet. Tus SOL siguen siendo tuyos, pero retirarlos lleva aproximadamente una época (unos dos días).",
            "Staking líquido: deposita SOL y recibe un token (un LST) que sigue generando mientras puedes usarlo o negociarlo.",
            "Elige validadores con buena disponibilidad y comisión justa, y reparte tu participación para apoyar la descentralización.",
          ],
        ],
      },
      {
        id: "tokens",
        title: "Introducción a los tokens de Solana",
        body: [
          "Los tokens en Solana se crean con el Token Program (o el programa más nuevo Token Extensions). Cada token tiene una dirección de mint que lo identifica.",
          [
            "Dirección de mint: la identidad real de un token. Tickers como BONK se pueden copiar; las direcciones de mint, no.",
            "Mint authority: si sigue activa, el creador puede emitir más tokens.",
            "Freeze authority: si sigue activa, el creador puede congelar los tokens de cualquier holder.",
            "Token Extensions: funciones opcionales como comisiones por transferencia o saldos confidenciales. Algunas pueden usarse contra los holders, así que revísalas.",
          ],
          "Gumshoe lee estos ajustes por ti en cada informe de token.",
        ],
      },
      {
        id: "nfts",
        title: "¿Qué son los NFT?",
        body: [
          "Un NFT es un token único. En Solana, los NFT se usan para arte, coleccionables, entradas a eventos, membresías y objetos de juegos. Los NFT comprimidos permiten crear millones por muy poco dinero.",
          "Igual que con los tokens, verifica la colección antes de comprar. Las colecciones falsas copian nombres e imágenes.",
        ],
      },
      {
        id: "defi",
        title: "Introducción a DeFi en Solana",
        body: [
          [
            "Swaps: intercambia tokens mediante agregadores como Jupiter, que buscan en los pools de Raydium, Orca, Meteora y otros.",
            "Pools de liquidez: gana comisiones depositando pares de tokens, pero ojo con la pérdida impermanente.",
            "Préstamos: gana intereses o pide prestado con tus tokens como garantía; si la garantía cae, puede ser liquidada.",
            "Perpetuos: trading apalancado. Riesgo alto.",
          ],
          "Los bloques rápidos y las comisiones bajas hacen que DeFi en Solana parezca instantáneo, lo que también facilita actuar sin pensar. Tómate tu tiempo antes de firmar.",
        ],
      },
      {
        id: "apps",
        title: "Explorar apps de Solana",
        body: [
          "Además del trading, Solana tiene apps de pago, juegos, apps sociales, redes DePIN (hardware real, como redes inalámbricas y de mapas) y apps móviles para el teléfono de Solana.",
          "Los Blinks permiten que cualquiera de estas acciones aparezca como un enlace dentro de una publicación en redes sociales, para actuar sin salir de tu feed. Gumshoe usa un Blink para revisar tokens directamente en X.",
        ],
      },
      {
        id: "safety",
        title: "Seguridad en Solana",
        body: [
          [
            "Nunca compartas tu frase semilla, con nadie, nunca.",
            "Usa la web oficial de cada app; guárdala en marcadores en lugar de hacer clic en enlaces de mensajes.",
            "Lee cada transacción antes de aprobarla. Si un simple «claim» pide aprobar muchos tokens, detente.",
            "Ignora airdrops y NFT que no pediste en tu wallet; interactuar con ellos puede ser una trampa.",
            "Revisa un token antes de comprarlo: holders, liquidez, poderes del creador, actividad.",
            "Usa una wallet de hardware para cantidades grandes.",
          ],
        ],
      },
    ],
  },
  whatIs: {
    metaTitle: "¿Qué es Solana?",
    metaDescription: "Qué es Solana, cómo funciona, para qué se usa SOL y cómo se compara con otras blockchains.",
    eyebrow: "Aprende · Solana",
    title: "¿Qué es",
    accent: "Solana?",
    lead: "Una blockchain pública rápida y barata para pagos, trading, apps y juegos. Así funciona y por eso la gente la usa.",
    fullSeries: "La serie completa de Solana",
    getWallet: "Consigue una wallet",
    askQuestion: "¿Qué debe saber un principiante antes de usar Solana?",
    officialBefore: "¿Quieres la versión oficial? Lee",
    officialLink: "What is Solana en solana.com",
    sections: [
      {
        id: "overview",
        title: "Solana en un minuto",
        body: [
          "Solana es una blockchain pública y sin permisos. Cualquiera puede usarla, construir sobre ella o ayudar a mantenerla. Está diseñada para la velocidad y el bajo coste, para que acciones diarias como pagar a un amigo, cambiar un token o jugar sean tan rápidas como una app normal.",
          [
            "Velocidad: las transacciones suelen confirmarse en mucho menos de un segundo.",
            "Coste: una comisión típica es una diminuta fracción de céntimo.",
            "Escala: la red procesa miles de transacciones por segundo.",
            "Global: funciona igual en todas partes, 24/7, sin necesidad de cuenta bancaria.",
          ],
        ],
      },
      {
        id: "history",
        title: "De dónde viene Solana",
        body: [
          "Solana se describió por primera vez en un whitepaper de 2017 de Anatoly Yakovenko, que presentó la idea de Proof of History. El proyecto se convirtió en Solana Labs y la red principal se lanzó en beta en marzo de 2020. Hoy la Solana Foundation, una organización sin ánimo de lucro, apoya el ecosistema, y muchos equipos independientes construyen sobre él.",
        ],
      },
      {
        id: "how-it-works",
        title: "Cómo funciona Solana (en sencillo)",
        body: [
          "Como otras blockchains, Solana mantiene un registro compartido en el que muchos ordenadores se ponen de acuerdo. Lo que la distingue es lo rápido que pueden ponerse de acuerdo.",
          [
            "Proof of History: un reloj criptográfico que pone marca de tiempo a los eventos, para que los validadores conozcan el orden de las transacciones sin largas discusiones.",
            "Proof of Stake: los validadores bloquean SOL y votan sobre los bloques. Un comportamiento deshonesto pone en riesgo su participación.",
            "Calendario de líderes: los validadores se turnan para producir bloques en franjas cortas conocidas de antemano, así las transacciones pueden enviarse directamente al siguiente líder.",
            "Ejecución en paralelo: las transacciones que tocan cuentas distintas se ejecutan a la vez, usando todos los núcleos del hardware moderno.",
          ],
          "El resultado es una red que confirma bloques cada pocos cientos de milisegundos.",
        ],
      },
      {
        id: "validators",
        title: "Validadores y descentralización",
        body: [
          "Solana funciona gracias a más de mil validadores independientes en muchos países. Producen bloques, verifican el trabajo de los demás y reciben recompensas. Cualquiera puede ejecutar uno, aunque requiere hardware potente y una conexión fiable.",
          "La participación se reparte entre los validadores gracias a los holders de SOL que delegan en ellos. Repartirla entre muchos operadores hace que la red sea más difícil de censurar o atacar.",
        ],
      },
      {
        id: "sol",
        title: "Para qué sirve SOL",
        body: [
          [
            "Pagar las comisiones de las transacciones.",
            "Hacer staking para ayudar a proteger la red y ganar recompensas.",
            "Depósitos de rent que mantienen abiertas las cuentas en la red.",
            "Trading, y como moneda habitual dentro de las apps de Solana.",
          ],
        ],
      },
      {
        id: "what-you-can-do",
        title: "Qué puedes hacer en Solana",
        body: [
          [
            "Enviar dinero a todo el mundo en segundos, incluidas stablecoins como USDC.",
            "Intercambiar tokens en exchanges descentralizados.",
            "Coleccionar y comerciar NFT.",
            "Jugar a juegos en blockchain.",
            "Obtener rendimiento con staking o préstamos.",
            "Unirte a comunidades que usan tokens para dar acceso o votar.",
          ],
        ],
      },
      {
        id: "concepts",
        title: "Conceptos clave",
        body: [
          [
            "Cuenta (account): todo en Solana, incluida tu wallet, un saldo de token o un programa, se guarda en cuentas.",
            "Programa: el nombre que Solana da a un contrato inteligente.",
            "Mint: la cuenta que define un token y su cantidad.",
            "Cuenta de token: guarda tu saldo de un token concreto.",
            "Época: un periodo de unos dos días tras el cual se pagan las recompensas de staking.",
          ],
        ],
      },
      {
        id: "compare",
        title: "Cómo se compara Solana",
        body: [
          [
            "Bitcoin: la primera blockchain y la más segura, centrada en ser dinero digital. Más lenta y con poca programabilidad.",
            "Ethereum: la mayor plataforma de contratos inteligentes. Muy descentralizada; escala sobre todo con redes Layer 2.",
            "Solana: una sola capa rápida con comisiones bajas, popular para trading, pagos y apps de consumo.",
          ],
        ],
      },
      {
        id: "faq",
        title: "Preguntas frecuentes",
        body: [
          [
            "¿Es segura Solana? La red en sí está protegida por muchos validadores. La mayoría de las pérdidas vienen de estafas, malos tokens y frases semilla robadas, no de la red.",
            "¿Necesito conocimientos técnicos? No. Una app de wallet basta para empezar.",
            "¿Y si envío a una dirección equivocada? Las transacciones no se pueden revertir. Revisa siempre dos veces.",
            "¿Ha tenido problemas Solana? Sí. En sus primeros años la red sufrió varias caídas, y desde entonces los equipos han trabajado en la estabilidad.",
          ],
        ],
      },
    ],
  },
  wallets: {
    metaTitle: "Wallets de Solana",
    metaDescription: "Qué es una wallet, qué tipos de wallets de Solana hay y cómo elegir una y usarla con seguridad.",
    eyebrow: "Aprende · Wallets",
    title: "Wallets de Solana,",
    accent: "explicadas.",
    lead: "Una wallet es la forma de tener, enviar y usar cripto en Solana. Aquí verás qué hacen las wallets, los distintos tipos, cómo elegir una y cómo mantenerla segura.",
    noteBefore: "Lista solo informativa, no es una recomendación. Para el directorio completo de wallets de Solana, consulta",
    cards: [
      { kind: "Móvil · Extensión del navegador", text: "La wallet de Solana más usada. Sencilla, con swaps, staking y NFT integrados." },
      { kind: "Móvil · Extensión del navegador · Compatible con hardware", text: "Una wallet hecha para Solana, con buenas funciones de staking y compatibilidad con wallets de hardware." },
      { kind: "Móvil · Extensión del navegador", text: "Una wallet con opción de exchange integrada y compatibilidad con varias blockchains." },
      { kind: "Hardware", text: "Un dispositivo que guarda tus claves sin conexión. Funciona junto con Phantom o Solflare." },
    ],
    sections: [
      {
        id: "what",
        title: "Qué hace una wallet",
        body: [
          "Una wallet es tu acceso, tu cuenta y tu firma en uno. Guarda las claves de tu dirección, muestra tus saldos y te permite aprobar transacciones y conectarte a apps.",
          "Tus fondos están en la blockchain de Solana, no dentro de la app. Por eso puedes restaurar la misma wallet en otra app con tu frase semilla.",
        ],
      },
      {
        id: "types",
        title: "Tipos de wallets",
        body: [
          [
            "Apps móviles: lo más fácil para el día a día y los pagos.",
            "Extensiones del navegador: para conectarte a apps web en el ordenador.",
            "Wallets de hardware: dispositivos físicos que guardan las claves sin conexión. Lo mejor para ahorros.",
            "Cuentas en exchanges (custodial): el exchange guarda tus claves. Cómodo, pero si no son tus claves, no son tus monedas.",
            "Wallets inteligentes y multifirma: requieren varias aprobaciones o añaden límites de gasto. Útiles para equipos y cantidades grandes.",
          ],
        ],
      },
      {
        id: "custody",
        title: "Autocustodia y recuperación",
        body: [
          [
            "Frase semilla: la copia de seguridad clásica. Escríbela en papel, guárdala sin conexión y nunca le hagas una foto.",
            "Recuperación social o por correo: algunas wallets permiten que contactos de confianza o un inicio de sesión por correo te ayuden a recuperar el acceso. Más fácil, pero dependes del sistema de la wallet.",
            "Wallets MPC: la clave se divide en partes guardadas en distintos lugares, así que ninguna parte por sí sola puede mover los fondos.",
          ],
          <div className="callout warn" key="w1">
            Quien tenga tu frase semilla puede vaciar tu wallet. Ningún soporte real, airdrop o «validación de wallet» te la pedirá nunca.
          </div>,
        ],
      },
      {
        id: "choose",
        title: "Cómo elegir una wallet",
        body: [
          [
            "Dispositivo: móvil, ordenador o ambos.",
            "Seguridad: compatibilidad con wallets de hardware, código abierto, vista previa clara de las transacciones.",
            "Funciones: swaps, staking, NFT, compatibilidad con Blinks.",
            "Reputación: cuánto tiempo lleva existiendo y cuánto se usa.",
          ],
        ],
      },
      {
        id: "popular",
        title: "Wallets populares de Solana",
        body: ["Estas son algunas de las opciones más usadas. Descárgalas siempre desde la web oficial o la tienda de apps oficial de tu móvil."],
      },
      {
        id: "safety",
        title: "Lista de seguridad para tu wallet",
        body: [
          [
            "Comprueba que estás en la web oficial de la wallet antes de descargarla.",
            "Escribe tu frase semilla sin conexión y guárdala en un lugar seguro.",
            "Prueba con una cantidad pequeña antes de mover fondos mayores.",
            "Lee cada transacción antes de aprobarla.",
            "Usa una wallet aparte para probar apps y tokens nuevos.",
            "Desconéctate de los sitios que ya no uses.",
          ],
        ],
      },
    ],
  },
};
