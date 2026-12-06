import type { LearnText } from "./types";

/** Learn pages in Turkish. */
export const tr: LearnText = {
  ui: {
    onThisPage: "Bu sayfada",
    language: "Dil",
    popupTitle: "Dilini seç",
    popupText: "Learn sayfalarını kendi dilinde oku. İstediğin zaman değiştirebilirsin.",
    englishArticles: "Diğer sitelerden gelen makaleler İngilizcedir.",
    checkToken: "Token kontrol et",
    learnSolana: "Solana'yı öğren",
    walletsGuide: "Cüzdan rehberi",
  },
  index: {
    metaTitle: "Kripto öğren",
    metaDescription: "Kripto paraların temelleri, sade bir dille ve güncel rehberlerle.",
    title: "Kriptoyu öğren,",
    accent: "kolayca.",
    lead: "Gumshoe'nun neyi kontrol ettiğini ve bunun neden önemli olduğunu anlatan sekiz kısa ders. Sonra güncel rehberlerle öğrenmeye devam et.",
    lessons: [
      { title: "Token nedir?", text: "Token, bir blokzincir üzerinde yaşayan dijital bir varlıktır. Herkes birkaç dakikada bir tane oluşturabilir; bu yüzden milyonlarca token var ve bu yüzden birçoğu değersiz ya da dolandırıcılık." },
      { title: "Cüzdan nedir?", text: "Cüzdan (wallet), token'larını kontrol eden anahtarları saklar. Gizli kurtarma ifadene (seed phrase) sahip olan, paranın sahibidir. Onu asla bir siteye yazma ve kimseye verme, destek ekibine bile." },
      { title: "Piyasa değeri ve fiyat", text: "Düşük fiyat, token'ın ucuz olduğu anlamına gelmez. Önemli olan piyasa değeridir: fiyat çarpı miktar. Bir trilyon adet olan 0,0001 dolarlık bir token 100 milyon dolar eder." },
      { title: "Likidite: satabilir misin?", text: "Token'lar para havuzlarında (pool) işlem görür. Havuz küçükse küçük bir satış bile fiyatı çok oynatır ve grafikte gördüğünden çok daha azını alabilirsin." },
      { title: "Sahipler: kimin elinde?", text: "Token'ların çoğu birkaç cüzdandaysa, bu cüzdanlar istedikleri an satıp fiyatı çökertebilir. Geniş dağılmış sahiplik genellikle daha sağlıklıdır." },
      { title: "Oluşturucunun yetkileri", text: "Solana'da bir token'ın oluşturucusu yeni token basma yetkisini (mint authority) ya da cüzdanları dondurma yetkisini (freeze authority) elinde tutabilir. Normalde ikisinin de kapalı olması gerekir." },
      { title: "Rug pull ve honeypot", text: "Rug pull, oluşturucuların havuzu boşaltması ya da token'larını satmasıdır. Honeypot almana izin verir ama satmanı engeller. Gumshoe ikisinin de işaretlerini kontrol eder." },
      { title: "Nasıl güvende kalırsın", text: "Sadece kısaltmayı (ticker) değil, token adresini kontrol et. Yalnızca kaybetmeyi göze alabileceğin parayla risk al. Hiçbir haber yokken hızla yükselen token'lara karşı dikkatli ol. Gerçek olamayacak kadar iyi görünüyorsa, gerçek değildir." },
    ],
    askQuestion: "Bir rug pull'un nasıl anlaşılacağını sade bir dille açıkla",
    guides: "Rehberler",
    guidesUnavailable: "Rehberler şu anda kullanılamıyor.",
    noGuides: "Şu anda rehber yok.",
  },
  blockchain: {
    metaTitle: "Blokzinciri öğren",
    metaDescription: "Blokzincir nedir, nasıl çalışır ve ne için kullanılır, adım adım anlatım.",
    eyebrow: "Öğren · Blokzincir",
    title: "Blokzincirler nasıl çalışır,",
    accent: "sıfırdan.",
    lead: "Blokzincirleri anlamak için gereken her şey: bloklar ve hash'ler, düğümler ve mutabakat, anahtarlar ve cüzdanlar, token'lar, DeFi ve riskler. Açıklanmadan bırakılan tek bir terim yok.",
    next: "Sonraki: Solana'yı öğren",
    askQuestion: "Bir blokzincirin nasıl çalıştığını çok sade bir dille açıkla",
    sections: [
      {
        id: "what-is",
        title: "Blokzincir nedir?",
        body: [
          "Blokzincir, aynı anda binlerce bilgisayar tarafından tutulan ortak bir defterdir. Kimin neye sahip olduğunun resmi listesini bir banka ya da şirket tutmak yerine, her katılımcının bir kopyası vardır ve herkes bir sonraki sayfaya ne yazılacağı konusunda anlaşır.",
          "Defter, blok adı verilen sayfalara bölünür. Her blok, “Alice, Bob'a 2 coin gönderdi” gibi bir grup işlem içerir. Bir blok dolup onaylandığında, önceki blokların oluşturduğu zincirin sonuna eklenir. Adı da buradan gelir: blokların zinciri.",
          "Onu yararlı kılan iki şey var. Birincisi, kimse eski sayfaları sessizce değiştiremez, çünkü diğer tüm kopyalar artık eşleşmez. İkincisi, defteri okumak ya da ona geçerli bir işlem yazmak için kimsenin izni gerekmez. Bu yüzden blokzincirlere “trustless” denir: tek bir şirkete değil, matematiğe ve çok sayıda bağımsız bilgisayara güvenirsin.",
        ],
      },
      {
        id: "why",
        title: "Blokzincirler neden var",
        body: [
          "Blokzincirlerden önce dijital paranın temel bir sorunu vardı: dosyalar kopyalanabilir. Para sadece bir dosyaysa, aynı coin'i iki kez harcamayı ne engeller? Bankalar bunu merkezi bir kayıtla çözer. Blokzincirler ise merkezi bir sahip olmadan çözer.",
          [
            "Çifte harcama: her düğüm, bir işlemi kabul etmeden önce coin'in zaten harcanmadığını kontrol eder.",
            "Tek bir kontrol noktası yok: hiçbir şirket tüm sistemi donduramaz, kuralları tek başına değiştiremez ya da kapatamaz.",
            "Açık erişim: internete bağlı herkes, istediği zaman, her sınırın ötesine varlık tutabilir ve gönderebilir.",
            "Şeffaflık: her işlem herkese açıktır ve herkes bir blok gezgininde kontrol edebilir.",
          ],
          "İlk çalışan örnek Bitcoin oldu; 2008'de Satoshi Nakamoto takma adıyla yayımlandı ve Ocak 2009'da başlatıldı. O zamandan beri her biri kendi ödünleşimlerine sahip binlerce blokzincir ortaya çıktı.",
        ],
      },
      {
        id: "blocks",
        title: "Bloklar, hash'ler ve zincir",
        body: [
          "Her blok üç ana şey içerir: bir işlem listesi, bir zaman damgası ve önceki bloğun parmak izi. Bu parmak izine hash denir.",
          "Bir hash fonksiyonu, her türlü veriyi parmak izi gibi kısa ve sabit uzunlukta bir dizgeye dönüştürür. Girdideki tek bir harfi değiştirirsen parmak izi tamamen değişir. Ve yalnızca tek yönde çalışır: parmak izinden veriyi geri elde edemezsin.",
          "Her blok önceki bloğun hash'ini içerdiği için bloklar birbirine kilitlenir. Biri eski bir işlemi değiştirirse, o bloğun hash'i değişir; bu da sonraki blokla, ondan sonrakiyle ve sonuna kadar olan bağlantıyı koparır. Her dürüst düğüm, o kopyanın eşleşmediğini anında görür.",
          <div className="callout" key="c1">
            Her zarfın içinde bir öncekinin mührünün fotoğrafı da bulunan bir yığın mühürlü zarf düşün. Birini aç, sonraki fotoğrafların hiçbiri artık eşleşmez.
          </div>,
        ],
      },
      {
        id: "nodes",
        title: "Düğümler ve merkeziyetsizlik",
        body: [
          "Düğüm (node), blokzincir yazılımını çalıştıran ve defterin bir kopyasını tutan her bilgisayardır. Düğümler yeni işlemleri ve blokları birbirine iletir, her şeyin kurallara uyup uymadığını kontrol eder ve uymayanı reddeder.",
          [
            "Tam düğümler: tüm geçmişi saklar ve her kuralı kendileri doğrular.",
            "Doğrulayıcılar veya madenciler: yeni bloklar da öneren ve onaylayan, bunun için ödül alan özel düğümler.",
            "Hafif istemciler: yalnızca ihtiyaç duyduklarını kontrol eden, gerisi için tam düğümlere güvenen telefonlar ve cüzdanlar.",
          ],
          "Merkeziyetsizlik, kontrolün birçok ülkedeki çok sayıda bağımsız operatör arasında paylaşılması demektir. Bağımsız düğüm ne kadar çoksa, bir hükümetin, şirketin veya saldırganın işlemleri sansürlemesi ya da geçmişi yeniden yazması o kadar zorlaşır.",
        ],
      },
      {
        id: "consensus",
        title: "Mutabakat: herkes nasıl anlaşır",
        body: [
          "Binlerce kopya varken, ağın bir sonraki bloğun hangisi olacağında anlaşması için bir yönteme ihtiyacı vardır. Bu yönteme mutabakat mekanizması denir. Bazı katılımcılar çevrimdışı ya da dürüst olmasa bile çalışmalıdır.",
          <h3 key="h-pow">Proof of Work</h3>,
          "Bitcoin kullanır. Madenciler, trilyonlarca tahminde bulunarak zor bir matematik bulmacasını çözmek için yarışır. Kazanan bir sonraki bloğu ekler ve yeni coin kazanır. Hile yapmak, ağın geri kalanının toplamından daha fazla işlem gücü gerektirir ki bu son derece pahalıdır. Dezavantajı yüksek enerji tüketimi ve daha yavaş bloklardır (Bitcoin'de yaklaşık 10 dakika).",
          <h3 key="h-pos">Proof of Stake</h3>,
          "Ethereum, Solana ve çoğu yeni ağ kullanır. Doğrulayıcılar teminat olarak coin kilitler (stake eder). Ağ, stake miktarına göre blok önerecek ve oy verecek doğrulayıcıları seçer. Hile yapan doğrulayıcılar stake'lerinin bir kısmını kaybedebilir; buna slashing denir. Proof of Stake çok daha az enerji harcar ve daha hızlı blokları mümkün kılar.",
          <h3 key="h-poh">Proof of History (Solana)</h3>,
          "Solana, Proof of Stake'in üzerine kriptografik bir saat ekler. Sürekli bir hash dizisi, olaylar arasında zaman geçtiğini kanıtlar; böylece doğrulayıcılar uzun mesajlaşmalar olmadan işlemlerin sırası üzerinde anlaşır. Solana'nın işlemleri bir saniyenin çok altında onaylamasının büyük bir nedeni budur.",
          "Kesinlik (finality), bir işlemin artık geri alınamadığı andır. Ağlar buna farklı hızlarda ulaşır; bir saniyenin altından yaklaşık bir saate kadar.",
        ],
      },
      {
        id: "keys",
        title: "Anahtarlar, adresler ve imzalar",
        body: [
          "Bir blokzincirde sahiplik isimlerle ya da şifrelerle değil, kriptografiyle kanıtlanır. Her hesabın bir anahtar çifti vardır.",
          [
            "Özel anahtar: hesabı kontrol eden gizli bir sayı. Ona sahip olan, hesaptaki her şeyi taşıyabilir.",
            "Açık anahtar: özel anahtardan türetilir ve paylaşılması güvenlidir. Solana'da açık anahtarın, adresindir.",
            "Seed phrase: özel anahtarlarını yeniden oluşturabilen 12 veya 24 sıradan kelime. Cüzdanının ana yedeğidir.",
            "İmza: bir işlem gönderdiğinde cüzdanın onu özel anahtarınla imzalar. Herkes imzayı açık anahtarınla doğrulayabilir, ama kimse onu taklit edemez.",
          ],
          <div className="callout warn" key="c2">
            Kaybedilen bir seed phrase’i kimse sıfırlayamaz ve hiçbir meşru kişi ya da kurum onu senden istemez. Seed phrase’ini isteyen bir site, destek temsilcisi ya da “airdrop” her zaman dolandırıcılıktır.
          </div>,
        ],
      },
      {
        id: "transactions",
        title: "İşlemler ve ücretler",
        body: [
          "İşlem, “bu adresten şu adrese 1 SOL gönder” ya da “bu havuzda 10 USDC'yi BONK ile takas et” gibi imzalı bir talimattır. Cüzdanın işlemi hazırlar, sen onaylarsın ve ağa gönderilir.",
          [
            "Ücretler: işlemini işleyen doğrulayıcılara küçük bir ücret ödersin. Ethereum'da buna gas denir ve birkaç dolar tutabilir; Solana'da genellikle bir sentin çok küçük bir kısmıdır.",
            "Öncelik ücretleri: ağ yoğunken doğrulayıcıların işlemini daha erken alması için küçük bir bahşiş ekleyebilirsin.",
            "Onay: işlemin bir bloğa girip ağ anlaştığında onaylanmış olur. Kesinlikten sonra geri alınamaz.",
            "İade yok: arayabileceğin bir banka yoktur. Yanlış adrese göndermek genellikle paranın gitmesi demektir.",
          ],
          "Her işlem herkese açıktır. Bir blok gezgini (Solana için Solscan ya da Ethereum için Etherscan gibi) herhangi bir adresi, işlemi veya token'ı görmeni sağlar.",
        ],
      },
      {
        id: "smart-contracts",
        title: "Akıllı sözleşmeler ve programlar",
        body: [
          "Akıllı sözleşme (smart contract), blokzincirde yaşayan ve tam olarak yazıldığı gibi çalışan bir programdır. Solana bunlara program der. Yayımlandıktan sonra kodlarını otomatik olarak izlerler: şu olursa, bunu yap.",
          "Basit ödemelerin ötesindeki neredeyse her şeyi akıllı sözleşmeler yürütür: borsalar, borç verme, token'lar, NFT'ler, oyunlar. Kod herkese açık olduğundan, herkes ne yaptığını kontrol edebilir.",
          [
            "Güncellenebilir veya değiştirilemez: bazı sözleşmeler sahipleri tarafından değiştirilebilir, bazıları sonsuza kadar sabittir. İkisinin de riskleri var.",
            "Hatalar kalıcıdır: bir sözleşmedeki hata istismar edilebilir ve hack'ler yıllar içinde milyarlarca dolar çaldı.",
            "Denetimler yardımcı olur ama güvenliği garanti etmez.",
          ],
        ],
      },
      {
        id: "tokens",
        title: "Coin'ler, token'lar ve NFT'ler",
        body: [
          "Coin, bir blokzincirin kendi parasıdır: Bitcoin'de BTC, Ethereum'da ETH, Solana'da SOL. Ücretleri öder ve ağı korur.",
          "Token, bir blokzincir üzerindeki bir program tarafından oluşturulan varlıktır. Herkes birkaç dakikada bir tane oluşturabilir, bu yüzden milyonlarca token var.",
          [
            "Stablecoin'ler: 1 dolar değerinde olacak şekilde tasarlanmış token'lar, örneğin USDC ve USDT; genellikle nakit ve tahvillerle desteklenir.",
            "Kullanım ve yönetişim token'ları: bir ürüne erişim ya da bir projenin kararlarında oy hakkı verir.",
            "Memecoin'ler: arkasında ürün olmadan, çoğunlukla topluluk ve heyecanla hareket eden token'lar. Çoğu sıfıra gider.",
            "Tokenleştirilmiş varlıklar: bir ihraççının elinde tuttuğu, hisseleri, ETF'leri veya altını takip eden token'lar.",
            "NFT'ler: her biri benzersiz, değiştirilemez token'lar; sanat, koleksiyon, bilet veya oyun eşyaları için kullanılır.",
          ],
          "Solana'da her token'ın bir mint adresi ve özel yetkileri elinde tutabilen bir oluşturucusu vardır: yeni token basmak (mint authority) ya da cüzdanları dondurmak (freeze authority). Gumshoe ikisini de senin için kontrol eder.",
        ],
      },
      {
        id: "wallets",
        title: "Cüzdanlar ve saklama",
        body: [
          "Cüzdan aslında coin saklamaz. Coin'ler blokzincirde yaşar. Cüzdan anahtarlarını saklar ve işlemleri imzalamanı sağlar.",
          [
            "Kendi saklamalı (non-custodial): anahtarlar sende. Tam kontrol, tam sorumluluk. Örnekler: Phantom, Solflare ve Backpack.",
            "Emanetli (custodial): anahtarları senin yerine bir borsa tutar. Daha kolay, ama şirketin dürüst ve ödeme gücü olan bir şirket olarak kalmasına bağlısın.",
            "Sıcak cüzdanlar: internete bağlı uygulamalar ve tarayıcı eklentileri. Günlük kullanım için pratik.",
            "Donanım cüzdanları: anahtarları çevrimdışı saklayan küçük cihazlar. Büyük miktarlar için en iyisi.",
          ],
          "Nasıl cüzdan seçeceğini ve nasıl güvende kalacağını öğrenmek için cüzdan rehberine bak.",
        ],
      },
      {
        id: "defi",
        title: "DeFi: borsalar, havuzlar ve borç verme",
        body: [
          "DeFi (merkeziyetsiz finans), finansal hizmetleri bankalar yerine akıllı sözleşmelerle yeniden kurar.",
          [
            "Merkeziyetsiz borsalar (DEX): token'ları doğrudan cüzdanından al-sat. Solana'da Raydium, Orca ve Meteora var; Jupiter ise en iyi fiyatı alman için işlemleri bunlar arasında dağıtır.",
            "Likidite havuzları: alıcılarla satıcıları eşleştirmek yerine insanlar havuza token çiftleri yatırır ve trader'lar havuza karşı takas yapar. Havuz ne kadar büyükse, her işlem fiyatı o kadar az oynatır.",
            "Kayma (slippage) ve fiyat etkisi: küçük havuzlarda kendi işlemin fiyatı aleyhine iter. Bu yüzden Gumshoe, 500 dolarlık bir satışın fiyatı ne kadar oynatacağını gösterir.",
            "Borç verme: faiz kazanmak için token yatır ya da teminat karşılığı borç al. Teminatın değeri düşerse otomatik olarak satılabilir (likidasyon).",
            "Staking: bir Proof of Stake ağını korumaya yardım etmek için coin kilitle ve ödül kazan.",
            "Vadesiz vadeli işlemler (perps): varlığa sahip olmadan fiyata kaldıraçlı bahis. Hızlı kazanç, daha da hızlı kayıp.",
          ],
        ],
      },
      {
        id: "oracles-bridges",
        title: "Oracle'lar, köprüler ve katmanlar",
        body: [
          [
            "Oracle'lar: blokzincirler dış dünyayı kendi başlarına göremez. Oracle'lar, sözleşmelerin tepki verebilmesi için fiyat gibi verileri zincire getirir.",
            "Köprüler (bridges): varlıkları blokzincirler arasında taşır; genellikle bir ağda token kilitleyip diğerinde bir kopya basarak. Köprüler büyük hack'lerin sık hedefi oldu.",
            "Layer 1: Bitcoin, Ethereum veya Solana gibi temel bir blokzincir.",
            "Layer 2: işlemleri daha ucuz ve hızlı yapmak için bir Layer 1'in üzerine kurulan, sonra temel ağda uzlaşan ağlar. Ethereum'da yaygındır.",
          ],
          "Solana farklı bir yol izler: daha temel katmanda hızlı ve ucuz olmayı hedefler, bu yüzden çoğu uygulama doğrudan Layer 1'de çalışır.",
        ],
      },
      {
        id: "trilemma",
        title: "Ödünleşimler: hız, güvenlik, merkeziyetsizlik",
        body: [
          "Blokzincir tasarımcıları sık sık bir üçlemden söz eder: güvenliği, merkeziyetsizliği ve ölçeklenebilirliği aynı anda en üst düzeye çıkarmak zordur. Her ağ kendi dengesini seçer.",
          [
            "Bitcoin: güvenliği ve merkeziyetsizliği öne alır; daha yavaştır ve yapabilecekleri sınırlıdır.",
            "Ethereum: çok güvenli ve merkeziyetsiz; Layer 2 ağlarıyla ölçeklenir.",
            "Solana: tek katmanda hızı ve düşük maliyeti öne alır; doğrulayıcı çalıştırmak daha güçlü donanım gerektirir.",
          ],
          "Hiçbiri basitçe “en iyisi” değildir. Farklı işler için yapılmışlardır.",
        ],
      },
      {
        id: "risks",
        title: "Bilmen gereken riskler ve dolandırıcılıklar",
        body: [
          [
            "Rug pull: oluşturucular likidite havuzunu boşaltır ya da token'larını alıcılara satar.",
            "Honeypot: almana izin veren ama satışı engelleyen token'lar.",
            "Taklit token'lar: gerçek bir projeyle aynı isim ve kısaltmaya sahip sahteler. Her zaman mint adresini kontrol et.",
            "Oltalama (phishing): seni zararlı bir işlemi imzalamaya ya da seed phrase'ini vermeye kandıran sahte siteler ve mesajlar.",
            "Wallet drainer'lar: zararsız görünen ama token'larının kontrolünü devreden kötü amaçlı işlemler. İmzaladığını oku.",
            "Pump and dump: fiyatı yükseltmek için koordineli alım, ardından geç gelenlere satış.",
            "Akıllı sözleşme hataları ve hack'ler.",
            "Oynaklık: fiyatlar bir günde %50 veya daha fazla düşebilir, özellikle küçük token'larda.",
          ],
          <div className="callout" key="c3">
            Basit kurallar: almadan önce kontrol et, seed phrase’ini asla paylaşma, önce küçük bir miktarla dene ve kaybetmeyi göze alamayacağın parayı asla yatırma.
          </div>,
        ],
      },
      {
        id: "glossary",
        title: "Sözlük",
        body: [
          [
            "Adres: bir hesabın herkese açık kimliği, hesap numarası gibi.",
            "Airdrop: cüzdanlara gönderilen ücretsiz token'lar, çoğu zaman pazarlama amaçlı. Aynı zamanda yaygın bir dolandırıcılık yemi.",
            "Blok gezgini: işlemleri ve adresleri görüntülemek için bir site.",
            "DEX: merkeziyetsiz borsa.",
            "FDV: tamamen seyreltilmiş değerleme (fully diluted valuation), olası tüm token'lar var olsaydı ulaşılacak değer.",
            "Gas: işlem ücreti, özellikle Ethereum'da.",
            "Likidite: bir token'ı fiyatı oynatmadan alıp satmak için ne kadar para olduğu.",
            "Piyasa değeri: fiyat çarpı dolaşımdaki miktar.",
            "Mint: yeni token oluşturmak; aynı zamanda bir Solana token'ını tanımlayan adres.",
            "Rug pull: oluşturucuların parayı alıp kaybolduğu dolandırıcılık.",
            "Seed phrase: cüzdan anahtarlarını yedekleyen kelimeler.",
            "Kayma (slippage): beklenen fiyat ile bir işlemin gerçek fiyatı arasındaki fark.",
            "Stablecoin: sabit bir değeri, genellikle 1 doları koruyacak şekilde tasarlanmış token.",
            "Doğrulayıcı: blok üretmeye ve onaylamaya yardım eden düğüm.",
          ],
        ],
      },
    ],
  },
  solana: {
    metaTitle: "Solana'yı öğren",
    metaDescription: "Yeni başlayanlar için 10 bölümlük Solana serisi; canlı SOL verileri, rehberler ve haberlerle.",
    eyebrow: "Öğren · Solana · 10 bölümlük seri",
    title: "Solana'yı",
    accent: "öğren.",
    lead: "Sıfırdan Solana'yı güvenle kullanmaya kadar on kısa ders: cüzdanlar, ücretler, staking, token'lar, DeFi, uygulamalar ve güvenlik. Canlı SOL verileriyle.",
    links: { whatIs: "Oku: Solana nedir?", wallets: "Oku: Cüzdan rehberi", tokens: "Token kontrol et", safety: "Oku: Riskler ve dolandırıcılıklar" },
    stats: { aria: "Canlı SOL piyasa verileri", price: "SOL fiyatı", days7: "7 gün", marketCap: "Piyasa değeri", rank: "Sıra", volume: "24 saatlik hacim", ath: "Tüm zamanların zirvesi", h24: "24 saat" },
    explore: "Solana token'larını keşfet",
    perps: "SOL perps",
    askQuestion: "Solana'yı yeni başlayan birine ve nelere dikkat etmesi gerektiğini anlat",
    guides: "Solana rehberleri",
    news: "Solana haberleri",
    guidesUnavailable: "Rehberler şu anda kullanılamıyor.",
    noGuides: "Şu anda rehber yok.",
    newsUnavailable: "Haberler şu anda kullanılamıyor.",
    noNews: "Şu anda Solana haberi yok.",
    official: "Resmi kaynaklar:",
    sections: [
      {
        id: "what-is-solana",
        title: "Solana nedir?",
        body: [
          "Solana, günlük kullanım için yeterince hızlı ve ucuz olacak şekilde tasarlanmış herkese açık bir blokzincirdir. Üzerinde ödemeler, al-sat, oyunlar ve uygulamalar çalışır; işlemler genellikle bir sentin çok küçük bir kısmına bir saniyeden kısa sürede onaylanır.",
          "Ana ağı 2020'den beri çalışıyor. Solana, etkinliği ek katmanlara taşımak yerine her şeyi temel katmanda yapmaya çalışır; bu da uygulamaları basit ve ücretleri düşük tutar.",
        ],
      },
      {
        id: "wallet",
        title: "Cüzdan nedir?",
        body: [
          "Cüzdan, anahtarlarını saklayan ve işlemleri onaylamanı sağlayan uygulamadır. SOL'ün ve token'ların blokzincirde yaşar; cüzdan onların senin olduğunu kanıtlar.",
          [
            "Adresin: herkese açık, paylaşılabilir, para almak için kullanılır.",
            "Seed phrase'in: gizli, asla paylaşma, her şeyi o kontrol eder.",
            "İşlem onaylama: onaylamadan önce cüzdanın gösterdiğini her zaman oku.",
          ],
        ],
      },
      {
        id: "fees",
        title: "Ücretleri anlamak",
        body: [
          "Solana'daki her işlem, genellikle bir sentin çok altında olan küçük bir temel ücret öder. Biraz SOL yüzlerce ya da binlerce işlemi karşılar.",
          [
            "Temel ücret: imza başına çok küçük sabit bir ücret.",
            "Öncelik ücreti: ağ yoğunken işleminin daha erken girmesine yardım eden isteğe bağlı bir bahşiş.",
            "Rent: yeni bir hesabı (örneğin bir token hesabını) ağda açık tutan, iade edilebilir küçük bir SOL depozitosu.",
          ],
          "Cüzdanında her zaman biraz SOL tut. O olmadan diğer token'larını taşıyamazsın.",
        ],
      },
      {
        id: "send-receive",
        title: "SOL gönderme ve alma",
        body: [
          "Almak için cüzdan adresini ya da QR kodunu paylaş. Göndermek için alıcının adresini yapıştır, miktarı gir ve onayla.",
          [
            "Adresin ilk ve son karakterlerini iki kez kontrol et.",
            "Yeni birine ödeme yaparken önce küçük bir deneme tutarı gönder.",
            "Borsalar bazen memo ister ya da yalnızca belirli ağları kabul eder. Para yatırma sayfalarını dikkatle oku.",
            "Transferler geri alınamaz.",
          ],
        ],
      },
      {
        id: "staking",
        title: "Staking nedir?",
        body: [
          "Solana, Proof of Stake kullanır. Doğrulayıcılar ağı çalıştırır, SOL sahipleri de onlara SOL devredebilir (stake edebilir). Karşılığında ağ enflasyonundan ve ücretlerden ödül alırlar.",
          [
            "Yerel staking: SOL'ü doğrudan cüzdanından bir doğrulayıcıya devret. SOL'ün senin kalır ama çekmek yaklaşık bir epoch (aşağı yukarı iki gün) sürer.",
            "Likit staking: SOL yatır ve kullanabileceğin ya da alıp satabileceğin, getiri kazanmaya devam eden bir token (LST) al.",
            "Çalışma süresi iyi ve komisyonu makul doğrulayıcılar seç; merkeziyetsizliği desteklemek için stake'ini dağıt.",
          ],
        ],
      },
      {
        id: "tokens",
        title: "Solana token'larına giriş",
        body: [
          "Solana'daki token'lar Token Program (ya da daha yeni Token Extensions programı) ile oluşturulur. Her token'ın onu tanımlayan bir mint adresi vardır.",
          [
            "Mint adresi: bir token'ın gerçek kimliği. BONK gibi kısaltmalar kopyalanabilir; mint adresleri kopyalanamaz.",
            "Mint authority: hâlâ etkinse, oluşturucu daha fazla token basabilir.",
            "Freeze authority: hâlâ etkinse, oluşturucu herhangi bir sahibin token'larını dondurabilir.",
            "Token Extensions: transfer ücretleri veya gizli bakiyeler gibi isteğe bağlı özellikler. Bazıları sahiplere karşı kullanılabilir, bu yüzden kontrol et.",
          ],
          "Gumshoe bu ayarları her token raporunda senin için okur.",
        ],
      },
      {
        id: "nfts",
        title: "NFT nedir?",
        body: [
          "NFT, benzersiz bir token'dır. Solana'da NFT'ler sanat, koleksiyon, etkinlik biletleri, üyelikler ve oyun eşyaları için kullanılır. Sıkıştırılmış NFT'ler milyonlarcasını çok düşük maliyetle basmayı mümkün kılar.",
          "Token'larda olduğu gibi, satın almadan önce koleksiyonu doğrula. Sahte koleksiyonlar isimleri ve görselleri kopyalar.",
        ],
      },
      {
        id: "defi",
        title: "Solana'da DeFi'ye giriş",
        body: [
          [
            "Takaslar (swaps): Raydium, Orca, Meteora ve diğerlerinin havuzlarını tarayan Jupiter gibi toplayıcılarla token takası yap.",
            "Likidite havuzları: token çiftleri yatırarak ücret kazan, ama geçici kayba (impermanent loss) dikkat et.",
            "Borç verme: faiz kazan ya da token'larını teminat göstererek borç al; teminatın değeri düşerse likide edilebilir.",
            "Vadesiz vadeli işlemler: kaldıraçlı işlem. Yüksek risk.",
          ],
          "Hızlı bloklar ve düşük ücretler Solana'daki DeFi'yi anlık hissettirir; bu da düşünmeden hareket etmeyi kolaylaştırır. İmzalamadan önce acele etme.",
        ],
      },
      {
        id: "apps",
        title: "Solana uygulamalarını keşfetmek",
        body: [
          "Al-satın ötesinde, Solana'da ödeme uygulamaları, oyunlar, sosyal uygulamalar, DePIN ağları (kablosuz ve haritalama ağları gibi gerçek donanımlar) ve Solana telefonu için mobil uygulamalar var.",
          "Blink'ler, bu eylemlerden herhangi birinin bir sosyal medya gönderisinde bağlantı olarak görünmesini sağlar; böylece akışından ayrılmadan işlem yaparsın. Gumshoe, token'ları doğrudan X üzerinde kontrol etmek için bir Blink kullanır.",
        ],
      },
      {
        id: "safety",
        title: "Solana'da güvende kalmak",
        body: [
          [
            "Seed phrase'ini asla kimseyle, hiçbir zaman paylaşma.",
            "Her uygulamanın resmi sitesini kullan; mesajlardaki bağlantılara tıklamak yerine yer imlerine ekle.",
            "Onaylamadan önce her işlemi oku. Basit bir “claim” çok sayıda token için onay istiyorsa, dur.",
            "Cüzdanındaki istenmeyen airdrop'ları ve NFT'leri görmezden gel; onlarla etkileşim tuzak olabilir.",
            "Satın almadan önce token'ı kontrol et: sahipler, likidite, oluşturucu yetkileri, etkinlik.",
            "Büyük miktarlar için donanım cüzdanı kullan.",
          ],
        ],
      },
    ],
  },
  whatIs: {
    metaTitle: "Solana nedir?",
    metaDescription: "Solana nedir, nasıl çalışır, SOL ne işe yarar ve diğer blokzincirlerle nasıl karşılaştırılır.",
    eyebrow: "Öğren · Solana",
    title: "Solana",
    accent: "nedir?",
    lead: "Ödemeler, al-sat, uygulamalar ve oyunlar için hızlı ve ucuz, herkese açık bir blokzincir. İşte nasıl çalıştığı ve insanların onu neden kullandığı.",
    fullSeries: "Tüm Solana serisi",
    getWallet: "Cüzdan edin",
    askQuestion: "Yeni başlayan biri Solana'yı kullanmadan önce neleri bilmeli?",
    officialBefore: "Resmi sürümü mü istiyorsun? Oku:",
    officialLink: "solana.com'da What is Solana",
    sections: [
      {
        id: "overview",
        title: "Bir dakikada Solana",
        body: [
          "Solana, herkese açık ve izin gerektirmeyen bir blokzincirdir. Herkes kullanabilir, üzerine geliştirme yapabilir ya da çalışmasına yardım edebilir. Hız ve düşük maliyet için tasarlandı; böylece bir arkadaşına ödeme yapmak, token takas etmek ya da oyun oynamak gibi günlük işler sıradan bir uygulama kadar hızlı olur.",
          [
            "Hız: işlemler genellikle bir saniyenin çok altında onaylanır.",
            "Maliyet: tipik bir ücret, bir sentin çok küçük bir kısmıdır.",
            "Ölçek: ağ saniyede binlerce işlem işler.",
            "Küresel: her yerde aynı şekilde, 7/24, banka hesabı gerekmeden çalışır.",
          ],
        ],
      },
      {
        id: "history",
        title: "Solana nereden geliyor",
        body: [
          "Solana ilk kez Anatoly Yakovenko'nun Proof of History fikrini ortaya koyan 2017 tarihli teknik belgesinde (whitepaper) tanımlandı. Proje Solana Labs'e dönüştü ve ana ağ Mart 2020'de beta olarak başlatıldı. Bugün kâr amacı gütmeyen Solana Foundation ekosistemi destekliyor ve birçok bağımsız ekip üzerine geliştirme yapıyor.",
        ],
      },
      {
        id: "how-it-works",
        title: "Solana nasıl çalışır (sade anlatım)",
        body: [
          "Diğer blokzincirler gibi Solana da birçok bilgisayarın üzerinde anlaştığı ortak bir defter tutar. Onu farklı kılan, bu anlaşmaya ne kadar hızlı varabildikleridir.",
          [
            "Proof of History: olaylara zaman damgası vuran kriptografik bir saat; böylece doğrulayıcılar uzun tartışmalar olmadan işlemlerin sırasını bilir.",
            "Proof of Stake: doğrulayıcılar SOL kilitler ve bloklar üzerinde oy verir. Dürüst olmayan davranış stake'lerini riske atar.",
            "Lider takvimi: doğrulayıcılar önceden bilinen kısa zaman dilimlerinde sırayla blok üretir, bu yüzden işlemler doğrudan bir sonraki lidere gönderilebilir.",
            "Paralel yürütme: farklı hesaplara dokunan işlemler aynı anda çalışır ve modern donanımın tüm çekirdeklerini kullanır.",
          ],
          "Sonuç, birkaç yüz milisaniyede bir blok onaylayan bir ağdır.",
        ],
      },
      {
        id: "validators",
        title: "Doğrulayıcılar ve merkeziyetsizlik",
        body: [
          "Solana, birçok ülkede binden fazla bağımsız doğrulayıcı tarafından çalıştırılır. Blok üretir, birbirlerinin işini kontrol eder ve ödül alırlar. Herkes doğrulayıcı çalıştırabilir, ancak güçlü donanım ve güvenilir bir bağlantı gerekir.",
          "Stake, onlara devreden SOL sahipleri sayesinde doğrulayıcılar arasında dağılır. Stake'i birçok operatöre yaymak ağı sansürlemeyi ya da saldırmayı zorlaştırır.",
        ],
      },
      {
        id: "sol",
        title: "SOL ne işe yarar",
        body: [
          [
            "İşlem ücretlerini ödemek.",
            "Ağı korumaya yardım etmek ve ödül kazanmak için staking.",
            "Hesapları ağda açık tutan rent depozitoları.",
            "Al-sat ve Solana uygulamalarında yaygın bir para birimi olarak kullanım.",
          ],
        ],
      },
      {
        id: "what-you-can-do",
        title: "Solana'da neler yapabilirsin",
        body: [
          [
            "USDC gibi stablecoin'ler dahil, saniyeler içinde dünyanın her yerine para gönder.",
            "Merkeziyetsiz borsalarda token takas et.",
            "NFT topla ve al-sat.",
            "Blokzincir oyunları oyna.",
            "Staking veya borç vermeyle getiri elde et.",
            "Erişim veya oylama için token kullanan topluluklara katıl.",
          ],
        ],
      },
      {
        id: "concepts",
        title: "Temel kavramlar",
        body: [
          [
            "Hesap (account): cüzdanın, bir token bakiyesi ya da bir program dahil, Solana'daki her şey hesaplarda saklanır.",
            "Program: Solana'nın akıllı sözleşmeye verdiği ad.",
            "Mint: bir token'ı ve miktarını tanımlayan hesap.",
            "Token hesabı: belirli bir token'daki bakiyeni tutar.",
            "Epoch: sonunda staking ödüllerinin ödendiği, yaklaşık iki günlük dönem.",
          ],
        ],
      },
      {
        id: "compare",
        title: "Solana nasıl karşılaştırılır",
        body: [
          [
            "Bitcoin: dijital para olmaya odaklanan ilk ve en güvenli blokzincir. Daha yavaş ve sınırlı programlanabilir.",
            "Ethereum: en büyük akıllı sözleşme platformu. Çok merkeziyetsiz; çoğunlukla Layer 2 ağlarıyla ölçeklenir.",
            "Solana: düşük ücretli, hızlı tek katmanlı ağ; al-sat, ödemeler ve tüketici uygulamaları için popüler.",
          ],
        ],
      },
      {
        id: "faq",
        title: "Sık sorulan sorular",
        body: [
          [
            "Solana güvenli mi? Ağın kendisi birçok doğrulayıcı tarafından korunur. Kayıpların çoğu ağdan değil, dolandırıcılıklardan, kötü token'lardan ve çalınan seed phrase'lerden gelir.",
            "Teknik bilgiye ihtiyacım var mı? Hayır. Başlamak için bir cüzdan uygulaması yeterli.",
            "Yanlış adrese gönderirsem ne olur? İşlemler geri alınamaz. Her zaman iki kez kontrol et.",
            "Solana'nın sorunları oldu mu? Evet. İlk yıllarında ağ birkaç kez kesinti yaşadı; o zamandan beri ekipler istikrar üzerinde çalışıyor.",
          ],
        ],
      },
    ],
  },
  wallets: {
    metaTitle: "Solana cüzdanları",
    metaDescription: "Cüzdan nedir, hangi tür Solana cüzdanları vardır ve bir cüzdan nasıl seçilir ve güvenle kullanılır.",
    eyebrow: "Öğren · Cüzdanlar",
    title: "Solana cüzdanları,",
    accent: "anlaşılır şekilde.",
    lead: "Cüzdan, Solana'da kripto tutma, gönderme ve kullanma yoludur. Burada cüzdanların ne yaptığını, farklı türlerini, nasıl seçileceğini ve nasıl güvende tutulacağını öğrenirsin.",
    noteBefore: "Bu liste yalnızca bilgi amaçlıdır, tavsiye değildir. Solana cüzdanlarının tam listesi için bkz.",
    cards: [
      { kind: "Mobil · Tarayıcı eklentisi", text: "En yaygın kullanılan Solana cüzdanı. Basit; takas, staking ve NFT özellikleri yerleşik." },
      { kind: "Mobil · Tarayıcı eklentisi · Donanım desteği", text: "Solana için yapılmış, güçlü staking özellikleri ve donanım cüzdanı desteği olan bir cüzdan." },
      { kind: "Mobil · Tarayıcı eklentisi", text: "İsteğe bağlı yerleşik borsası olan ve birden fazla blokzinciri destekleyen bir cüzdan." },
      { kind: "Donanım", text: "Anahtarlarını çevrimdışı saklayan bir cihaz. Phantom veya Solflare ile birlikte çalışır." },
    ],
    sections: [
      {
        id: "what",
        title: "Cüzdan ne yapar",
        body: [
          "Cüzdan, girişin, hesabın ve imzan tek bir yerde. Adresinin anahtarlarını saklar, bakiyelerini gösterir, işlemleri onaylamanı ve uygulamalara bağlanmanı sağlar.",
          "Paran uygulamanın içinde değil, Solana blokzincirindedir. Bu yüzden seed phrase'inle aynı cüzdanı başka bir uygulamada geri yükleyebilirsin.",
        ],
      },
      {
        id: "types",
        title: "Cüzdan türleri",
        body: [
          [
            "Mobil uygulamalar: günlük kullanım ve ödemeler için en kolayı.",
            "Tarayıcı eklentileri: bilgisayarda web uygulamalarına bağlanmak için.",
            "Donanım cüzdanları: anahtarları çevrimdışı saklayan fiziksel cihazlar. Birikimler için en iyisi.",
            "Borsa hesapları (custodial): anahtarlarını borsa tutar. Pratik, ama anahtarlar senin değilse coin'ler de senin değildir.",
            "Akıllı cüzdanlar ve çoklu imza (multisig): birden fazla onay gerektirir ya da harcama limitleri ekler. Ekipler ve büyük miktarlar için kullanışlı.",
          ],
        ],
      },
      {
        id: "custody",
        title: "Kendi saklaman ve kurtarma",
        body: [
          [
            "Seed phrase: klasik yedek. Kâğıda yaz, çevrimdışı sakla ve asla fotoğrafını çekme.",
            "Sosyal veya e-posta ile kurtarma: bazı cüzdanlar güvendiğin kişilerin ya da bir e-posta girişinin erişimi geri kazanmana yardım etmesine izin verir. Daha kolay, ama cüzdanın sistemine güvenirsin.",
            "MPC cüzdanları: anahtar, farklı yerlerde saklanan parçalara bölünür; böylece hiçbir parça tek başına fonları taşıyamaz.",
          ],
          <div className="callout warn" key="w1">
            Seed phrase’ine sahip olan herkes cüzdanını boşaltabilir. Hiçbir gerçek destek ekibi, airdrop ya da “cüzdan doğrulama” onu senden istemez.
          </div>,
        ],
      },
      {
        id: "choose",
        title: "Cüzdan nasıl seçilir",
        body: [
          [
            "Cihaz: telefon, bilgisayar ya da ikisi birden.",
            "Güvenlik: donanım cüzdanı desteği, açık kaynak, net işlem önizlemesi.",
            "Özellikler: takaslar, staking, NFT'ler, Blink desteği.",
            "İtibar: ne kadar süredir var olduğu ve ne kadar yaygın kullanıldığı.",
          ],
        ],
      },
      {
        id: "popular",
        title: "Popüler Solana cüzdanları",
        body: ["Bunlar en yaygın kullanılan seçeneklerden bazıları. Her zaman resmi web sitesinden ya da telefonunun resmi uygulama mağazasından indir."],
      },
      {
        id: "safety",
        title: "Cüzdan güvenliği kontrol listesi",
        body: [
          [
            "İndirmeden önce cüzdanın resmi sitesinde olduğunu doğrula.",
            "Seed phrase'ini çevrimdışı yaz ve güvenli bir yerde sakla.",
            "Büyük tutarları taşımadan önce küçük bir tutarla dene.",
            "Onaylamadan önce her işlemi oku.",
            "Yeni uygulamaları ve token'ları denemek için ayrı bir cüzdan kullan.",
            "Artık kullanmadığın sitelerle bağlantıyı kes.",
          ],
        ],
      },
    ],
  },
};
