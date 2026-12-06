import type { LearnText } from "./types";

/** Learn pages in Brazilian Portuguese. */
export const pt: LearnText = {
  ui: {
    onThisPage: "Nesta página",
    language: "Idioma",
    popupTitle: "Escolha seu idioma",
    popupText: "Leia as páginas do Learn no seu idioma. Você pode mudar quando quiser.",
    englishArticles: "Os artigos de outros sites estão em inglês.",
    checkToken: "Verificar um token",
    learnSolana: "Conheça a Solana",
    walletsGuide: "Guia de carteiras",
  },
  index: {
    metaTitle: "Aprenda cripto",
    metaDescription: "O básico das criptomoedas em palavras simples, com guias atualizados.",
    title: "Aprenda cripto,",
    accent: "do jeito simples.",
    lead: "Oito lições curtas que explicam o que o Gumshoe verifica e por que isso importa. Depois, continue aprendendo com guias atualizados.",
    lessons: [
      { title: "O que é um token?", text: "Um token é um ativo digital que vive em uma blockchain. Qualquer pessoa pode criar um em minutos, por isso existem milhões, e por isso muitos não valem nada ou são golpes." },
      { title: "O que é uma carteira?", text: "Uma carteira (wallet) guarda as chaves que controlam seus tokens. Quem tem sua frase-semente (seed phrase) tem o seu dinheiro. Nunca digite essa frase em um site nem a entregue a ninguém, nem ao suporte." },
      { title: "Capitalização e preço", text: "Um preço baixo não quer dizer que o token está barato. O que importa é a capitalização de mercado: preço vezes quantidade. Um token de US$ 0,0001 com um trilhão de unidades vale US$ 100 milhões." },
      { title: "Liquidez: dá para vender?", text: "Os tokens são negociados em pools de dinheiro. Se o pool é pequeno, até uma venda pequena mexe muito no preço, e você pode receber bem menos do que o gráfico mostra." },
      { title: "Holders: quem tem o token?", text: "Se poucas carteiras têm a maior parte dos tokens, elas podem vender a qualquer momento e derrubar o preço. Uma distribuição ampla costuma ser mais saudável." },
      { title: "Poderes do criador", text: "Na Solana, o criador de um token pode manter o poder de emitir mais tokens (mint authority) ou congelar carteiras (freeze authority). Em geral, os dois deveriam estar desativados." },
      { title: "Rug pulls e honeypots", text: "Rug pull é quando os criadores esvaziam o pool ou vendem seus tokens. Honeypot deixa você comprar, mas impede a venda. O Gumshoe verifica os sinais dos dois." },
      { title: "Como ficar seguro", text: "Confira o endereço do token, não só o ticker. Arrisque apenas o que você pode perder. Desconfie de tokens que sobem muito sem nenhuma notícia. Se parece bom demais para ser verdade, não é." },
    ],
    askQuestion: "Explique em palavras simples como identificar um rug pull",
    guides: "Guias",
    guidesUnavailable: "Os guias não estão disponíveis agora.",
    noGuides: "Nenhum guia no momento.",
  },
  blockchain: {
    metaTitle: "Aprenda blockchain",
    metaDescription: "O que é uma blockchain, como funciona e para que serve, explicado passo a passo.",
    eyebrow: "Aprenda · Blockchain",
    title: "Como as blockchains funcionam,",
    accent: "do zero.",
    lead: "Tudo o que você precisa para entender blockchains: blocos e hashes, nós e consenso, chaves e carteiras, tokens, DeFi e os riscos. Nenhum termo técnico sem explicação.",
    next: "Próximo: Conheça a Solana",
    askQuestion: "Explique em palavras bem simples como funciona uma blockchain",
    sections: [
      {
        id: "what-is",
        title: "O que é uma blockchain?",
        body: [
          "Uma blockchain é um livro de registros compartilhado, mantido ao mesmo tempo por milhares de computadores. Em vez de um banco ou uma empresa guardar a lista oficial de quem tem o quê, cada participante tem uma cópia, e todos concordam sobre o que vai na próxima página.",
          "O livro é dividido em páginas chamadas blocos. Cada bloco contém um grupo de transações, como \"Alice enviou 2 moedas para Bob\". Quando um bloco fica cheio e é aprovado, ele é adicionado ao final da cadeia de blocos anteriores. Daí o nome: uma cadeia de blocos.",
          "Duas coisas tornam isso útil. Primeiro, ninguém consegue alterar em silêncio as páginas antigas, porque todas as outras cópias deixariam de bater. Segundo, ninguém precisa de permissão para ler o livro ou registrar nele uma transação válida. Por isso se diz que as blockchains são \"trustless\": você confia na matemática e em uma multidão de computadores independentes, não em uma única empresa.",
        ],
      },
      {
        id: "why",
        title: "Por que as blockchains existem",
        body: [
          "Antes das blockchains, o dinheiro digital tinha um problema básico: arquivos podem ser copiados. Se dinheiro é só um arquivo, o que impede alguém de gastar a mesma moeda duas vezes? Os bancos resolvem isso com um registro central. As blockchains resolvem sem um dono central.",
          [
            "Gasto duplo: cada nó verifica se uma moeda já não foi gasta antes de aceitar a transação.",
            "Sem um único ponto de controle: nenhuma empresa consegue congelar o sistema inteiro, mudar as regras sozinha ou desligá-lo.",
            "Acesso aberto: qualquer pessoa com internet pode guardar e enviar ativos, a qualquer hora, para qualquer país.",
            "Transparência: toda transação é pública e qualquer um pode conferi-la em um explorador de blocos.",
          ],
          "O primeiro exemplo que funcionou foi o Bitcoin, publicado em 2008 pelo pseudônimo Satoshi Nakamoto e lançado em janeiro de 2009. Desde então surgiram milhares de blockchains, cada uma com suas próprias escolhas.",
        ],
      },
      {
        id: "blocks",
        title: "Blocos, hashes e a cadeia",
        body: [
          "Cada bloco contém três coisas principais: uma lista de transações, um registro de data e hora e uma impressão digital do bloco anterior. Essa impressão digital se chama hash.",
          "Uma função hash transforma qualquer dado em uma sequência curta de tamanho fixo, como uma impressão digital. Mude uma única letra da entrada e a impressão muda completamente. E ela só funciona em um sentido: não dá para reconstruir os dados a partir da impressão.",
          "Como cada bloco inclui o hash do bloco anterior, os blocos ficam encadeados. Se alguém editar uma transação antiga, o hash daquele bloco muda, o que quebra a ligação com o próximo bloco, e com o seguinte, até o fim. Qualquer nó honesto veria na hora que aquela cópia não bate.",
          <div className="callout" key="c1">
            Imagine uma pilha de envelopes lacrados em que cada envelope também guarda uma foto do lacre do anterior. Abra um, e nenhuma das fotos seguintes volta a bater.
          </div>,
        ],
      },
      {
        id: "nodes",
        title: "Nós e descentralização",
        body: [
          "Um nó é qualquer computador que roda o software da blockchain e guarda uma cópia do registro. Os nós repassam entre si as novas transações e blocos, verificam se tudo segue as regras e rejeitam o que não segue.",
          [
            "Nós completos: guardam todo o histórico e verificam cada regra por conta própria.",
            "Validadores ou mineradores: nós especiais que também propõem e aprovam novos blocos, e recebem recompensas por isso.",
            "Clientes leves: celulares e carteiras que verificam só o que precisam e confiam nos nós completos para o resto.",
          ],
          "Descentralização significa que o controle está dividido entre muitos operadores independentes em vários países. Quanto mais nós independentes, mais difícil é para um governo, uma empresa ou um atacante censurar transações ou reescrever a história.",
        ],
      },
      {
        id: "consensus",
        title: "Consenso: como todos concordam",
        body: [
          "Com milhares de cópias, a rede precisa de uma forma de concordar sobre qual bloco vem depois. Esse método se chama mecanismo de consenso. Ele precisa funcionar mesmo que alguns participantes estejam offline ou sejam desonestos.",
          <h3 key="h-pow">Proof of Work</h3>,
          "Usado pelo Bitcoin. Os mineradores competem para resolver um problema matemático difícil testando trilhões de palpites. O vencedor adiciona o próximo bloco e ganha moedas novas. Trapacear exigiria mais poder de computação do que o resto da rede somado, o que é caríssimo. A desvantagem é o alto consumo de energia e blocos mais lentos (cerca de 10 minutos no Bitcoin).",
          <h3 key="h-pos">Proof of Stake</h3>,
          "Usado pelo Ethereum, pela Solana e pela maioria das redes mais novas. Os validadores bloqueiam (fazem stake de) moedas como garantia. A rede escolhe validadores para propor e votar em blocos, de acordo com o stake. Validadores que trapaceiam podem perder parte do stake, o que se chama slashing. Proof of Stake gasta muito menos energia e permite blocos mais rápidos.",
          <h3 key="h-poh">Proof of History (Solana)</h3>,
          "A Solana adiciona um relógio criptográfico ao Proof of Stake. Uma sequência contínua de hashes prova que o tempo passou entre os eventos, então os validadores concordam sobre a ordem das transações sem longas trocas de mensagens. Isso explica boa parte de por que a Solana confirma transações em bem menos de um segundo.",
          "Finalidade é o momento em que uma transação não pode mais ser revertida. Cada rede chega lá em uma velocidade diferente, de menos de um segundo até cerca de uma hora.",
        ],
      },
      {
        id: "keys",
        title: "Chaves, endereços e assinaturas",
        body: [
          "Em uma blockchain, a posse é comprovada com criptografia, não com nomes ou senhas. Cada conta tem um par de chaves.",
          [
            "Chave privada: um número secreto que controla a conta. Quem tem essa chave pode mover tudo o que está nela.",
            "Chave pública: derivada da chave privada e segura para compartilhar. Na Solana, sua chave pública é o seu endereço.",
            "Frase-semente: 12 ou 24 palavras comuns que podem recriar suas chaves privadas. É o backup principal da sua carteira.",
            "Assinatura: quando você envia uma transação, a carteira a assina com sua chave privada. Qualquer um pode verificar a assinatura com sua chave pública, mas ninguém consegue falsificá-la.",
          ],
          <div className="callout warn" key="c2">
            Ninguém consegue recuperar uma frase-semente perdida, e ninguém legítimo vai pedir a sua. Um site, um atendente ou um “airdrop” que pede sua frase-semente é golpe, sempre.
          </div>,
        ],
      },
      {
        id: "transactions",
        title: "Transações e taxas",
        body: [
          "Uma transação é uma instrução assinada, como \"enviar 1 SOL deste endereço para aquele\" ou \"trocar 10 USDC por BONK neste pool\". Sua carteira prepara a transação, você aprova e ela é enviada para a rede.",
          [
            "Taxas: você paga uma pequena taxa aos validadores que processam sua transação. No Ethereum isso se chama gas e pode custar alguns dólares; na Solana costuma ser uma fração de centavo.",
            "Taxas de prioridade: você pode adicionar uma pequena gorjeta para os validadores incluírem sua transação antes quando a rede está movimentada.",
            "Confirmação: quando sua transação está em um bloco e a rede concorda, ela está confirmada. Depois da finalidade, não pode mais ser desfeita.",
            "Sem estorno: não existe banco para ligar. Enviar para o endereço errado geralmente significa perder o dinheiro.",
          ],
          "Toda transação é pública. Um explorador de blocos (como o Solscan para a Solana ou o Etherscan para o Ethereum) permite consultar qualquer endereço, transação ou token.",
        ],
      },
      {
        id: "smart-contracts",
        title: "Contratos inteligentes e programas",
        body: [
          "Um contrato inteligente (smart contract) é um programa que vive na blockchain e roda exatamente como foi escrito. A Solana os chama de programas. Depois de publicados, eles seguem o código automaticamente: se acontecer isto, faça aquilo.",
          "Os contratos inteligentes movem quase tudo além de pagamentos simples: corretoras, empréstimos, tokens, NFTs, jogos. Como o código é público, qualquer pessoa pode conferir o que ele faz.",
          [
            "Atualizáveis ou imutáveis: alguns contratos podem ser alterados pelos donos; outros ficam fixos para sempre. Os dois têm riscos.",
            "Erros são permanentes: uma falha em um contrato pode ser explorada, e ataques hackers já roubaram bilhões de dólares ao longo dos anos.",
            "Auditorias ajudam, mas não garantem segurança.",
          ],
        ],
      },
      {
        id: "tokens",
        title: "Moedas, tokens e NFTs",
        body: [
          "Uma moeda (coin) é a moeda nativa de uma blockchain: BTC no Bitcoin, ETH no Ethereum, SOL na Solana. Ela paga as taxas e protege a rede.",
          "Um token é um ativo criado por um programa em cima de uma blockchain. Qualquer pessoa pode criar um em minutos, por isso existem milhões.",
          [
            "Stablecoins: tokens feitos para valer US$ 1, como USDC e USDT, normalmente lastreados em dinheiro e títulos.",
            "Tokens de utilidade e de governança: dão acesso a um produto ou direito de voto nas decisões de um projeto.",
            "Memecoins: tokens movidos principalmente por comunidade e hype, sem produto por trás. A maioria vai a zero.",
            "Ativos tokenizados: tokens que acompanham ações, ETFs ou ouro, mantidos por um emissor.",
            "NFTs: tokens não fungíveis, cada um único; usados para arte, colecionáveis, ingressos ou itens de jogos.",
          ],
          "Na Solana, cada token tem um endereço de mint e um criador que pode manter poderes especiais: emitir mais tokens (mint authority) ou congelar carteiras (freeze authority). O Gumshoe verifica os dois para você.",
        ],
      },
      {
        id: "wallets",
        title: "Carteiras e custódia",
        body: [
          "Uma carteira, na verdade, não guarda moedas. As moedas vivem na blockchain. A carteira guarda suas chaves e permite assinar transações.",
          [
            "Autocustódia (non-custodial): você tem as chaves. Controle total, responsabilidade total. Exemplos: Phantom, Solflare e Backpack.",
            "Custódia de terceiros (custodial): uma corretora guarda as chaves para você. Mais fácil, mas você depende de a empresa continuar honesta e solvente.",
            "Hot wallets: apps e extensões de navegador conectados à internet. Práticos para o dia a dia.",
            "Carteiras de hardware: pequenos dispositivos que guardam as chaves offline. O melhor para valores altos.",
          ],
          "Veja o guia de carteiras para saber como escolher uma e se manter seguro.",
        ],
      },
      {
        id: "defi",
        title: "DeFi: corretoras, pools e empréstimos",
        body: [
          "DeFi (finanças descentralizadas) recria serviços financeiros com contratos inteligentes em vez de bancos.",
          [
            "Corretoras descentralizadas (DEX): negocie tokens direto da sua carteira. Na Solana existem Raydium, Orca e Meteora, e o Jupiter distribui as operações entre elas para você ter o melhor preço.",
            "Pools de liquidez: em vez de casar compradores e vendedores, as pessoas depositam pares de tokens em um pool e os traders negociam contra ele. Quanto maior o pool, menos cada operação mexe no preço.",
            "Slippage e impacto no preço: em pools pequenos, sua própria operação empurra o preço contra você. Por isso o Gumshoe mostra quanto uma venda de US$ 500 mexeria no preço.",
            "Empréstimos: deposite tokens para render juros ou tome emprestado dando garantia. Se a garantia perder valor, ela pode ser vendida automaticamente (liquidação).",
            "Staking: bloqueie moedas para ajudar a proteger uma rede Proof of Stake e ganhe recompensas.",
            "Futuros perpétuos (perps): apostas alavancadas no preço sem ter o ativo. Ganhos rápidos, perdas ainda mais rápidas.",
          ],
        ],
      },
      {
        id: "oracles-bridges",
        title: "Oráculos, pontes e camadas",
        body: [
          [
            "Oráculos: as blockchains não enxergam o mundo de fora sozinhas. Os oráculos trazem dados como preços para que os contratos possam reagir.",
            "Pontes (bridges): movem ativos entre blockchains, geralmente bloqueando tokens em uma rede e emitindo uma cópia em outra. As pontes já foram alvo frequente de grandes ataques.",
            "Layer 1: uma blockchain base, como Bitcoin, Ethereum ou Solana.",
            "Layer 2: redes construídas sobre uma Layer 1 para deixar as transações mais baratas e rápidas, que depois são liquidadas na rede base. Comuns no Ethereum.",
          ],
          "A Solana segue outro caminho: quer ser rápida e barata já na camada base, então a maioria dos apps roda direto na Layer 1.",
        ],
      },
      {
        id: "trilemma",
        title: "As escolhas: velocidade, segurança, descentralização",
        body: [
          "Quem projeta blockchains costuma falar de um trilema: é difícil maximizar ao mesmo tempo segurança, descentralização e escalabilidade. Cada rede escolhe o seu equilíbrio.",
          [
            "Bitcoin: prioriza segurança e descentralização; mais lento e limitado no que consegue fazer.",
            "Ethereum: muito seguro e descentralizado; escala por meio de redes Layer 2.",
            "Solana: prioriza velocidade e baixo custo em uma única camada; rodar um validador exige hardware mais forte.",
          ],
          "Nenhuma é simplesmente \"a melhor\". Elas foram feitas para trabalhos diferentes.",
        ],
      },
      {
        id: "risks",
        title: "Riscos e golpes que você precisa conhecer",
        body: [
          [
            "Rug pulls: os criadores esvaziam o pool de liquidez ou vendem seus tokens para os compradores.",
            "Honeypots: tokens que deixam você comprar, mas bloqueiam a venda.",
            "Tokens falsos: cópias com o mesmo nome e ticker de um projeto real. Sempre confira o endereço de mint.",
            "Phishing: sites e mensagens falsos que enganam você para assinar uma transação prejudicial ou revelar sua frase-semente.",
            "Wallet drainers: transações maliciosas que parecem inofensivas, mas entregam o controle dos seus tokens. Leia o que você assina.",
            "Pump and dump: compras combinadas para subir o preço e depois vender para quem chegou tarde.",
            "Falhas e ataques em contratos inteligentes.",
            "Volatilidade: os preços podem cair 50% ou mais em um dia, principalmente em tokens pequenos.",
          ],
          <div className="callout" key="c3">
            Regras simples: verifique antes de comprar, nunca compartilhe sua frase-semente, teste primeiro com um valor pequeno e nunca invista dinheiro que você não pode perder.
          </div>,
        ],
      },
      {
        id: "glossary",
        title: "Glossário",
        body: [
          [
            "Endereço: o identificador público de uma conta, como um número de conta.",
            "Airdrop: tokens grátis enviados para carteiras, muitas vezes como marketing. Também é uma isca comum de golpes.",
            "Explorador de blocos: um site para consultar transações e endereços.",
            "DEX: corretora descentralizada.",
            "FDV: valuation totalmente diluído (fully diluted valuation), o valor se todos os tokens possíveis existissem.",
            "Gas: taxa de transação, principalmente no Ethereum.",
            "Liquidez: quanto dinheiro está disponível para negociar um token sem mexer no preço.",
            "Capitalização de mercado: preço vezes a quantidade em circulação.",
            "Mint: criar novos tokens; também o endereço que define um token da Solana.",
            "Rug pull: golpe em que os criadores pegam o dinheiro e somem.",
            "Frase-semente: as palavras que fazem o backup das chaves da sua carteira.",
            "Slippage: a diferença entre o preço esperado e o preço real de uma operação.",
            "Stablecoin: um token feito para manter um valor estável, normalmente US$ 1.",
            "Validador: um nó que ajuda a produzir e confirmar blocos.",
          ],
        ],
      },
    ],
  },
  solana: {
    metaTitle: "Conheça a Solana",
    metaDescription: "Uma série de 10 partes sobre a Solana para iniciantes, com dados do SOL ao vivo, guias e notícias.",
    eyebrow: "Aprenda · Solana · série de 10 partes",
    title: "Conheça a",
    accent: "Solana.",
    lead: "Dez lições curtas para ir do zero até usar a Solana com confiança: carteiras, taxas, staking, tokens, DeFi, apps e segurança. Dados do SOL ao vivo.",
    links: { whatIs: "Ler: O que é a Solana?", wallets: "Ler: Guia de carteiras", tokens: "Verificar um token", safety: "Ler: Riscos e golpes" },
    stats: { aria: "Dados de mercado do SOL ao vivo", price: "Preço do SOL", days7: "7 dias", marketCap: "Capitalização", rank: "Posição", volume: "Volume 24 h", ath: "Máxima histórica", h24: "24 h" },
    explore: "Explorar tokens da Solana",
    perps: "Perps de SOL",
    askQuestion: "Explique a Solana para um iniciante e o que observar",
    guides: "Guias da Solana",
    news: "Notícias da Solana",
    guidesUnavailable: "Os guias não estão disponíveis agora.",
    noGuides: "Nenhum guia no momento.",
    newsUnavailable: "As notícias não estão disponíveis agora.",
    noNews: "Nenhuma notícia da Solana no momento.",
    official: "Recursos oficiais:",
    sections: [
      {
        id: "what-is-solana",
        title: "O que é a Solana?",
        body: [
          "A Solana é uma blockchain pública feita para ser rápida e barata o bastante para o uso diário. Nela rodam pagamentos, trading, jogos e apps, e as transações costumam ser confirmadas em menos de um segundo por uma fração de centavo.",
          "A rede principal funciona desde 2020. Em vez de levar a atividade para camadas extras, a Solana tenta fazer tudo na camada base, o que deixa os apps simples e as taxas baixas.",
        ],
      },
      {
        id: "wallet",
        title: "O que é uma carteira?",
        body: [
          "Uma carteira é o app que guarda suas chaves e permite aprovar transações. Seus SOL e tokens vivem na blockchain; a carteira prova que são seus.",
          [
            "Seu endereço: público, pode ser compartilhado, serve para receber fundos.",
            "Sua frase-semente: secreta, nunca compartilhe, controla tudo.",
            "Aprovar uma transação: sempre leia o que a carteira mostra antes de confirmar.",
          ],
        ],
      },
      {
        id: "fees",
        title: "Entendendo as taxas",
        body: [
          "Toda transação na Solana paga uma pequena taxa base, normalmente bem abaixo de um centavo. Um pouco de SOL cobre centenas ou milhares de transações.",
          [
            "Taxa base: uma taxa fixa minúscula por assinatura.",
            "Taxa de prioridade: uma gorjeta opcional que ajuda sua transação a entrar antes quando a rede está movimentada.",
            "Rent: um pequeno depósito em SOL, reembolsável, que mantém aberta na rede uma conta nova (como uma conta de token).",
          ],
          "Mantenha sempre um pouco de SOL na carteira. Sem ele, você não consegue mover seus outros tokens.",
        ],
      },
      {
        id: "send-receive",
        title: "Enviar e receber SOL",
        body: [
          "Para receber, compartilhe o endereço da sua carteira ou o QR code. Para enviar, cole o endereço do destinatário, digite o valor e aprove.",
          [
            "Confira duas vezes os primeiros e os últimos caracteres do endereço.",
            "Envie primeiro um valor pequeno de teste quando pagar alguém novo.",
            "As corretoras às vezes pedem um memo ou só aceitam certas redes. Leia com atenção a página de depósito.",
            "Transferências não podem ser revertidas.",
          ],
        ],
      },
      {
        id: "staking",
        title: "O que é staking?",
        body: [
          "A Solana usa Proof of Stake. Os validadores mantêm a rede funcionando, e quem tem SOL pode delegar (fazer stake de) SOL para eles. Em troca, recebe recompensas da inflação da rede e das taxas.",
          [
            "Staking nativo: delegue SOL a um validador direto da sua carteira. Seus SOL continuam sendo seus, mas a retirada leva cerca de uma época (uns dois dias).",
            "Staking líquido: deposite SOL e receba um token (um LST) que continua rendendo enquanto você pode usá-lo ou negociá-lo.",
            "Escolha validadores com boa disponibilidade e comissão justa, e distribua seu stake para apoiar a descentralização.",
          ],
        ],
      },
      {
        id: "tokens",
        title: "Introdução aos tokens da Solana",
        body: [
          "Os tokens na Solana são criados com o Token Program (ou o programa mais novo Token Extensions). Cada token tem um endereço de mint que o identifica.",
          [
            "Endereço de mint: a identidade real de um token. Tickers como BONK podem ser copiados; endereços de mint, não.",
            "Mint authority: se continuar ativa, o criador pode emitir mais tokens.",
            "Freeze authority: se continuar ativa, o criador pode congelar os tokens de qualquer holder.",
            "Token Extensions: recursos opcionais como taxas de transferência ou saldos confidenciais. Alguns podem ser usados contra os holders, então confira.",
          ],
          "O Gumshoe lê essas configurações para você em cada relatório de token.",
        ],
      },
      {
        id: "nfts",
        title: "O que são NFTs?",
        body: [
          "Um NFT é um token único. Na Solana, os NFTs são usados para arte, colecionáveis, ingressos de eventos, assinaturas e itens de jogos. Os NFTs comprimidos permitem criar milhões por muito pouco.",
          "Assim como com os tokens, confira a coleção antes de comprar. Coleções falsas copiam nomes e imagens.",
        ],
      },
      {
        id: "defi",
        title: "Introdução ao DeFi na Solana",
        body: [
          [
            "Swaps: troque tokens por agregadores como o Jupiter, que buscam nos pools da Raydium, Orca, Meteora e outros.",
            "Pools de liquidez: ganhe taxas depositando pares de tokens, mas cuidado com a perda impermanente.",
            "Empréstimos: renda juros ou tome emprestado usando seus tokens como garantia; se a garantia cair, ela pode ser liquidada.",
            "Perpétuos: trading alavancado. Risco alto.",
          ],
          "Blocos rápidos e taxas baixas fazem o DeFi na Solana parecer instantâneo, o que também facilita agir sem pensar. Vá com calma antes de assinar.",
        ],
      },
      {
        id: "apps",
        title: "Explorando apps da Solana",
        body: [
          "Além do trading, a Solana tem apps de pagamento, jogos, apps sociais, redes DePIN (hardware real, como redes sem fio e de mapeamento) e apps móveis para o celular da Solana.",
          "Os Blinks permitem que qualquer uma dessas ações apareça como um link dentro de um post em rede social, para você agir sem sair do feed. O Gumshoe usa um Blink para verificar tokens direto no X.",
        ],
      },
      {
        id: "safety",
        title: "Segurança na Solana",
        body: [
          [
            "Nunca compartilhe sua frase-semente, com ninguém, nunca.",
            "Use o site oficial de cada app; salve nos favoritos em vez de clicar em links de mensagens.",
            "Leia cada transação antes de aprovar. Se um simples \"claim\" pede aprovação de muitos tokens, pare.",
            "Ignore airdrops e NFTs que você não pediu na sua carteira; mexer neles pode ser uma armadilha.",
            "Verifique um token antes de comprar: holders, liquidez, poderes do criador, atividade.",
            "Use uma carteira de hardware para valores altos.",
          ],
        ],
      },
    ],
  },
  whatIs: {
    metaTitle: "O que é a Solana?",
    metaDescription: "O que é a Solana, como funciona, para que serve o SOL e como ela se compara a outras blockchains.",
    eyebrow: "Aprenda · Solana",
    title: "O que é a",
    accent: "Solana?",
    lead: "Uma blockchain pública rápida e barata para pagamentos, trading, apps e jogos. Veja como ela funciona e por que as pessoas a usam.",
    fullSeries: "A série completa da Solana",
    getWallet: "Arranje uma carteira",
    askQuestion: "O que um iniciante precisa saber antes de usar a Solana?",
    officialBefore: "Quer a versão oficial? Leia",
    officialLink: "What is Solana em solana.com",
    sections: [
      {
        id: "overview",
        title: "A Solana em um minuto",
        body: [
          "A Solana é uma blockchain pública e sem permissão. Qualquer pessoa pode usá-la, construir nela ou ajudar a mantê-la. Ela foi feita para velocidade e baixo custo, para que ações do dia a dia, como pagar um amigo, trocar um token ou jogar, sejam tão rápidas quanto em um app comum.",
          [
            "Velocidade: as transações costumam ser confirmadas em bem menos de um segundo.",
            "Custo: uma taxa típica é uma fração minúscula de centavo.",
            "Escala: a rede processa milhares de transações por segundo.",
            "Global: funciona igual em qualquer lugar, 24 horas por dia, sem precisar de conta bancária.",
          ],
        ],
      },
      {
        id: "history",
        title: "De onde vem a Solana",
        body: [
          "A Solana foi descrita pela primeira vez em um whitepaper de 2017 de Anatoly Yakovenko, que apresentou a ideia de Proof of History. O projeto virou a Solana Labs, e a rede principal foi lançada em beta em março de 2020. Hoje a Solana Foundation, uma organização sem fins lucrativos, apoia o ecossistema, e muitas equipes independentes constroem nele.",
        ],
      },
      {
        id: "how-it-works",
        title: "Como a Solana funciona (de forma simples)",
        body: [
          "Como outras blockchains, a Solana mantém um registro compartilhado sobre o qual muitos computadores concordam. O que a diferencia é a rapidez com que eles chegam a esse acordo.",
          [
            "Proof of History: um relógio criptográfico que marca a hora dos eventos, para que os validadores saibam a ordem das transações sem longas discussões.",
            "Proof of Stake: os validadores bloqueiam SOL e votam nos blocos. Comportamento desonesto coloca o stake deles em risco.",
            "Calendário de líderes: os validadores se revezam para produzir blocos em janelas curtas conhecidas com antecedência, então as transações podem ir direto para o próximo líder.",
            "Execução paralela: transações que mexem em contas diferentes rodam ao mesmo tempo, usando todos os núcleos do hardware moderno.",
          ],
          "O resultado é uma rede que confirma blocos a cada poucas centenas de milissegundos.",
        ],
      },
      {
        id: "validators",
        title: "Validadores e descentralização",
        body: [
          "A Solana é mantida por mais de mil validadores independentes em vários países. Eles produzem blocos, conferem o trabalho uns dos outros e recebem recompensas. Qualquer pessoa pode rodar um, mas isso exige hardware forte e uma conexão confiável.",
          "O stake se distribui entre os validadores graças a quem tem SOL e delega para eles. Espalhar o stake entre muitos operadores deixa a rede mais difícil de censurar ou atacar.",
        ],
      },
      {
        id: "sol",
        title: "Para que serve o SOL",
        body: [
          [
            "Pagar as taxas das transações.",
            "Fazer staking para ajudar a proteger a rede e ganhar recompensas.",
            "Depósitos de rent que mantêm as contas abertas na rede.",
            "Trading, e como moeda comum dentro dos apps da Solana.",
          ],
        ],
      },
      {
        id: "what-you-can-do",
        title: "O que você pode fazer na Solana",
        body: [
          [
            "Enviar dinheiro para o mundo todo em segundos, inclusive stablecoins como USDC.",
            "Trocar tokens em corretoras descentralizadas.",
            "Colecionar e negociar NFTs.",
            "Jogar jogos em blockchain.",
            "Ganhar rendimento com staking ou empréstimos.",
            "Participar de comunidades que usam tokens para acesso ou votação.",
          ],
        ],
      },
      {
        id: "concepts",
        title: "Conceitos-chave",
        body: [
          [
            "Conta (account): tudo na Solana, incluindo sua carteira, um saldo de token ou um programa, fica guardado em contas.",
            "Programa: o nome que a Solana dá a um contrato inteligente.",
            "Mint: a conta que define um token e sua quantidade.",
            "Conta de token: guarda seu saldo de um token específico.",
            "Época: um período de cerca de dois dias após o qual as recompensas de staking são pagas.",
          ],
        ],
      },
      {
        id: "compare",
        title: "Como a Solana se compara",
        body: [
          [
            "Bitcoin: a primeira e mais segura blockchain, focada em ser dinheiro digital. Mais lenta e pouco programável.",
            "Ethereum: a maior plataforma de contratos inteligentes. Muito descentralizada; escala principalmente com redes Layer 2.",
            "Solana: uma única camada rápida com taxas baixas, popular para trading, pagamentos e apps de consumo.",
          ],
        ],
      },
      {
        id: "faq",
        title: "Perguntas frequentes",
        body: [
          [
            "A Solana é segura? A rede em si é protegida por muitos validadores. A maioria das perdas vem de golpes, tokens ruins e frases-semente roubadas, não da rede.",
            "Preciso de conhecimento técnico? Não. Um app de carteira já basta para começar.",
            "E se eu enviar para o endereço errado? As transações não podem ser revertidas. Confira sempre duas vezes.",
            "A Solana já teve problemas? Sim. Nos primeiros anos a rede teve várias quedas, e desde então as equipes trabalham na estabilidade.",
          ],
        ],
      },
    ],
  },
  wallets: {
    metaTitle: "Carteiras da Solana",
    metaDescription: "O que é uma carteira, quais tipos de carteira da Solana existem e como escolher e usar uma com segurança.",
    eyebrow: "Aprenda · Carteiras",
    title: "Carteiras da Solana,",
    accent: "explicadas.",
    lead: "Uma carteira é como você guarda, envia e usa cripto na Solana. Aqui você vê o que as carteiras fazem, os tipos diferentes, como escolher uma e como mantê-la segura.",
    noteBefore: "Lista apenas informativa, não é uma recomendação. Para o diretório completo de carteiras da Solana, veja",
    cards: [
      { kind: "Celular · Extensão de navegador", text: "A carteira da Solana mais usada. Simples, com swaps, staking e NFTs integrados." },
      { kind: "Celular · Extensão de navegador · Compatível com hardware", text: "Uma carteira feita para a Solana, com ótimos recursos de staking e suporte a carteiras de hardware." },
      { kind: "Celular · Extensão de navegador", text: "Uma carteira com corretora integrada opcional e suporte a várias blockchains." },
      { kind: "Hardware", text: "Um dispositivo que guarda suas chaves offline. Funciona junto com Phantom ou Solflare." },
    ],
    sections: [
      {
        id: "what",
        title: "O que uma carteira faz",
        body: [
          "Uma carteira é seu login, sua conta e sua assinatura em um só lugar. Ela guarda as chaves do seu endereço, mostra seus saldos e permite aprovar transações e se conectar a apps.",
          "Seus fundos ficam na blockchain da Solana, não dentro do app. Por isso você pode restaurar a mesma carteira em outro app com sua frase-semente.",
        ],
      },
      {
        id: "types",
        title: "Tipos de carteira",
        body: [
          [
            "Apps de celular: o mais fácil para o dia a dia e pagamentos.",
            "Extensões de navegador: para se conectar a apps web no computador.",
            "Carteiras de hardware: dispositivos físicos que guardam as chaves offline. O melhor para poupança.",
            "Contas em corretoras (custodial): a corretora guarda suas chaves. Prático, mas se as chaves não são suas, as moedas também não.",
            "Carteiras inteligentes e multiassinatura: exigem várias aprovações ou adicionam limites de gasto. Úteis para equipes e valores altos.",
          ],
        ],
      },
      {
        id: "custody",
        title: "Autocustódia e recuperação",
        body: [
          [
            "Frase-semente: o backup clássico. Escreva em papel, guarde offline e nunca tire foto dela.",
            "Recuperação social ou por e-mail: algumas carteiras deixam contatos de confiança ou um login por e-mail ajudarem você a recuperar o acesso. Mais fácil, mas você depende do sistema da carteira.",
            "Carteiras MPC: a chave é dividida em partes guardadas em lugares diferentes, então nenhuma parte sozinha consegue mover os fundos.",
          ],
          <div className="callout warn" key="w1">
            Quem tem sua frase-semente pode esvaziar sua carteira. Nenhum suporte de verdade, airdrop ou “validação de carteira” vai pedir essa frase.
          </div>,
        ],
      },
      {
        id: "choose",
        title: "Como escolher uma carteira",
        body: [
          [
            "Dispositivo: celular, computador ou os dois.",
            "Segurança: suporte a carteira de hardware, código aberto, prévia clara das transações.",
            "Recursos: swaps, staking, NFTs, suporte a Blinks.",
            "Reputação: há quanto tempo existe e quanto é usada.",
          ],
        ],
      },
      {
        id: "popular",
        title: "Carteiras populares da Solana",
        body: ["Estas são algumas das opções mais usadas. Baixe sempre pelo site oficial ou pela loja de apps oficial do seu celular."],
      },
      {
        id: "safety",
        title: "Checklist de segurança da carteira",
        body: [
          [
            "Confirme que está no site oficial da carteira antes de baixar.",
            "Anote sua frase-semente offline e guarde em um lugar seguro.",
            "Teste com um valor pequeno antes de mover quantias maiores.",
            "Leia cada transação antes de aprovar.",
            "Use uma carteira separada para testar apps e tokens novos.",
            "Desconecte dos sites que você não usa mais.",
          ],
        ],
      },
    ],
  },
};
