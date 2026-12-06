import type { LearnText } from "./types";

/** Learn pages in Vietnamese. */
export const vi: LearnText = {
  ui: {
    onThisPage: "Trên trang này",
    language: "Ngôn ngữ",
    popupTitle: "Chọn ngôn ngữ",
    popupText: "Đọc các trang Learn bằng ngôn ngữ của bạn. Bạn có thể đổi bất cứ lúc nào.",
    englishArticles: "Các bài viết từ trang web khác bằng tiếng Anh.",
    checkToken: "Kiểm tra token",
    learnSolana: "Tìm hiểu Solana",
    walletsGuide: "Hướng dẫn về ví",
  },
  index: {
    metaTitle: "Tìm hiểu tiền mã hóa",
    metaDescription: "Kiến thức cơ bản về tiền mã hóa bằng lời lẽ đơn giản, kèm hướng dẫn cập nhật.",
    title: "Tìm hiểu tiền mã hóa,",
    accent: "thật đơn giản.",
    lead: "Tám bài học ngắn giải thích Gumshoe kiểm tra những gì và vì sao điều đó quan trọng. Sau đó, hãy tiếp tục học với các hướng dẫn cập nhật.",
    lessons: [
      { title: "Token là gì?", text: "Token là một tài sản số tồn tại trên blockchain. Ai cũng có thể tạo một token chỉ trong vài phút, vì thế có hàng triệu token, và cũng vì thế mà nhiều token vô giá trị hoặc là lừa đảo." },
      { title: "Ví là gì?", text: "Ví (wallet) giữ các khóa kiểm soát token của bạn. Ai có cụm từ khôi phục (seed phrase) của bạn thì người đó có tiền của bạn. Đừng bao giờ nhập nó vào một trang web hay đưa cho bất kỳ ai, kể cả bộ phận hỗ trợ." },
      { title: "Vốn hóa thị trường và giá", text: "Giá thấp không có nghĩa là token rẻ. Điều quan trọng là vốn hóa thị trường: giá nhân với số lượng. Một token giá 0,0001 đô la với một nghìn tỷ đơn vị có giá trị 100 triệu đô la." },
      { title: "Thanh khoản: bạn có bán được không?", text: "Token được giao dịch trong các bể tiền (pool). Nếu bể nhỏ, ngay cả một lệnh bán nhỏ cũng làm giá biến động mạnh, và bạn có thể nhận được ít hơn nhiều so với biểu đồ hiển thị." },
      { title: "Người nắm giữ: ai đang giữ nó?", text: "Nếu một vài ví nắm phần lớn token, họ có thể bán bất cứ lúc nào và làm giá sụp đổ. Quyền sở hữu phân tán rộng thường lành mạnh hơn." },
      { title: "Quyền của người tạo", text: "Trên Solana, người tạo token có thể giữ quyền phát hành thêm token (mint authority) hoặc đóng băng ví (freeze authority). Thông thường cả hai quyền này nên được tắt." },
      { title: "Rug pull và honeypot", text: "Rug pull là khi người tạo rút cạn bể thanh khoản hoặc bán tháo token của họ. Honeypot cho bạn mua nhưng không cho bán. Gumshoe kiểm tra dấu hiệu của cả hai." },
      { title: "Cách giữ an toàn", text: "Hãy kiểm tra địa chỉ token, không chỉ mã ký hiệu (ticker). Chỉ mạo hiểm số tiền bạn có thể mất. Hãy cảnh giác với token tăng vọt mà không có tin tức gì. Nếu điều gì đó nghe quá tốt để là sự thật, thì nó không phải sự thật." },
    ],
    askQuestion: "Giải thích đơn giản cách nhận biết một vụ rug pull",
    guides: "Hướng dẫn",
    guidesUnavailable: "Hiện không tải được hướng dẫn.",
    noGuides: "Hiện chưa có hướng dẫn.",
  },
  blockchain: {
    metaTitle: "Tìm hiểu blockchain",
    metaDescription: "Blockchain là gì, hoạt động ra sao và dùng để làm gì, giải thích từng bước.",
    eyebrow: "Học · Blockchain",
    title: "Blockchain hoạt động thế nào,",
    accent: "từ con số không.",
    lead: "Mọi thứ bạn cần để hiểu blockchain: khối và hash, nút và đồng thuận, khóa và ví, token, DeFi và các rủi ro. Không thuật ngữ nào bị bỏ qua mà không giải thích.",
    next: "Tiếp theo: Tìm hiểu Solana",
    askQuestion: "Giải thích thật đơn giản blockchain hoạt động như thế nào",
    sections: [
      {
        id: "what-is",
        title: "Blockchain là gì?",
        body: [
          "Blockchain là một cuốn sổ cái chung được hàng nghìn máy tính cùng lưu giữ. Thay vì một ngân hàng hay công ty giữ danh sách chính thức ai sở hữu cái gì, mỗi người tham gia đều có một bản sao, và tất cả cùng thống nhất về nội dung của trang tiếp theo.",
          "Cuốn sổ được chia thành các trang gọi là khối (block). Mỗi khối chứa một nhóm giao dịch, chẳng hạn “Alice đã gửi 2 đồng cho Bob”. Khi một khối đầy và được chấp thuận, nó được nối vào cuối chuỗi các khối trước đó. Vì thế mới có tên: chuỗi khối.",
          "Có hai điều khiến nó hữu ích. Thứ nhất, không ai có thể lặng lẽ sửa các trang cũ, vì mọi bản sao khác sẽ không còn khớp. Thứ hai, không ai cần xin phép để đọc sổ cái hay ghi vào đó một giao dịch hợp lệ. Vì vậy người ta nói blockchain là “trustless”: bạn tin vào toán học và vào rất nhiều máy tính độc lập, chứ không phải vào một công ty duy nhất.",
        ],
      },
      {
        id: "why",
        title: "Vì sao blockchain ra đời",
        body: [
          "Trước khi có blockchain, tiền số có một vấn đề cơ bản: tệp tin có thể sao chép. Nếu tiền chỉ là một tệp, điều gì ngăn bạn tiêu cùng một đồng hai lần? Ngân hàng giải quyết bằng một sổ cái trung tâm. Blockchain giải quyết mà không cần chủ sở hữu trung tâm.",
          [
            "Chi tiêu hai lần: mỗi nút kiểm tra xem đồng tiền đã được tiêu chưa trước khi chấp nhận giao dịch.",
            "Không có điểm kiểm soát duy nhất: không công ty nào có thể đóng băng toàn bộ hệ thống, tự ý đổi luật hay tắt nó đi.",
            "Truy cập mở: bất kỳ ai có internet đều có thể giữ và gửi tài sản, vào bất cứ lúc nào, qua mọi biên giới.",
            "Minh bạch: mọi giao dịch đều công khai và ai cũng có thể kiểm tra trên trình khám phá khối.",
          ],
          "Ví dụ hoạt động đầu tiên là Bitcoin, được công bố năm 2008 dưới bút danh Satoshi Nakamoto và ra mắt vào tháng 1 năm 2009. Từ đó đến nay đã xuất hiện hàng nghìn blockchain, mỗi cái có những đánh đổi riêng.",
        ],
      },
      {
        id: "blocks",
        title: "Khối, hash và chuỗi",
        body: [
          "Mỗi khối chứa ba thứ chính: danh sách giao dịch, dấu thời gian và dấu vân tay của khối trước. Dấu vân tay này gọi là hash.",
          "Hàm băm biến bất kỳ dữ liệu nào thành một chuỗi ngắn có độ dài cố định, giống như dấu vân tay. Chỉ cần đổi một chữ cái ở đầu vào, dấu vân tay sẽ thay đổi hoàn toàn. Và nó chỉ đi một chiều: không thể dựng lại dữ liệu từ dấu vân tay.",
          "Vì mỗi khối chứa hash của khối trước, các khối được khóa vào nhau. Nếu ai đó sửa một giao dịch cũ, hash của khối đó thay đổi, làm đứt liên kết với khối tiếp theo, rồi khối sau nữa, cho đến tận cuối. Bất kỳ nút trung thực nào cũng sẽ thấy ngay bản sao đó không khớp.",
          <div className="callout" key="c1">
            Hãy tưởng tượng một chồng phong bì niêm phong, trong mỗi phong bì còn có ảnh chụp con dấu của phong bì trước. Mở một cái ra, và không tấm ảnh nào phía sau còn khớp nữa.
          </div>,
        ],
      },
      {
        id: "nodes",
        title: "Nút và phi tập trung",
        body: [
          "Nút (node) là bất kỳ máy tính nào chạy phần mềm blockchain và lưu một bản sao sổ cái. Các nút chuyển giao dịch và khối mới cho nhau, kiểm tra mọi thứ có đúng luật không, và từ chối những gì sai luật.",
          [
            "Nút đầy đủ: lưu toàn bộ lịch sử và tự kiểm tra mọi quy tắc.",
            "Trình xác thực hoặc thợ đào: những nút đặc biệt còn đề xuất và chấp thuận khối mới, và được thưởng vì việc đó.",
            "Máy khách nhẹ: điện thoại và ví chỉ kiểm tra những gì cần, còn lại dựa vào các nút đầy đủ.",
          ],
          "Phi tập trung nghĩa là quyền kiểm soát được chia cho nhiều nhà vận hành độc lập ở nhiều quốc gia. Càng nhiều nút độc lập, chính phủ, công ty hay kẻ tấn công càng khó kiểm duyệt giao dịch hoặc viết lại lịch sử.",
        ],
      },
      {
        id: "consensus",
        title: "Đồng thuận: làm sao mọi người thống nhất",
        body: [
          "Với hàng nghìn bản sao, mạng lưới cần một cách để thống nhất khối nào đến tiếp theo. Phương pháp đó gọi là cơ chế đồng thuận. Nó phải hoạt động ngay cả khi một số người tham gia ngoại tuyến hoặc không trung thực.",
          <h3 key="h-pow">Proof of Work</h3>,
          "Bitcoin sử dụng cơ chế này. Thợ đào cạnh tranh giải một bài toán khó bằng cách thử hàng nghìn tỷ lần. Người thắng thêm khối tiếp theo và nhận đồng tiền mới. Gian lận đòi hỏi sức mạnh tính toán lớn hơn toàn bộ phần còn lại của mạng cộng lại, vô cùng tốn kém. Nhược điểm là tiêu thụ nhiều năng lượng và khối chậm hơn (khoảng 10 phút trên Bitcoin).",
          <h3 key="h-pos">Proof of Stake</h3>,
          "Ethereum, Solana và hầu hết các mạng mới hơn sử dụng cơ chế này. Trình xác thực khóa (stake) tiền làm tài sản đảm bảo. Mạng chọn trình xác thực để đề xuất và bỏ phiếu cho khối dựa trên lượng stake. Trình xác thực gian lận có thể mất một phần stake, gọi là slashing. Proof of Stake tốn ít năng lượng hơn nhiều và cho phép khối nhanh hơn.",
          <h3 key="h-poh">Proof of History (Solana)</h3>,
          "Solana bổ sung một chiếc đồng hồ mật mã bên cạnh Proof of Stake. Một chuỗi hash liên tục chứng minh thời gian đã trôi qua giữa các sự kiện, nên trình xác thực thống nhất thứ tự giao dịch mà không cần trao đổi qua lại nhiều. Đó là phần lớn lý do Solana xác nhận giao dịch trong chưa tới một giây.",
          "Tính chung cuộc (finality) là thời điểm một giao dịch không thể đảo ngược nữa. Mỗi mạng đạt đến điểm này với tốc độ khác nhau, từ dưới một giây đến khoảng một giờ.",
        ],
      },
      {
        id: "keys",
        title: "Khóa, địa chỉ và chữ ký",
        body: [
          "Trên blockchain, quyền sở hữu được chứng minh bằng mật mã, không phải bằng tên hay mật khẩu. Mỗi tài khoản có một cặp khóa.",
          [
            "Khóa riêng tư: một con số bí mật kiểm soát tài khoản. Ai có nó thì có thể chuyển mọi thứ trong tài khoản.",
            "Khóa công khai: được suy ra từ khóa riêng tư và có thể chia sẻ an toàn. Trên Solana, khóa công khai chính là địa chỉ của bạn.",
            "Seed phrase: 12 hoặc 24 từ thông dụng có thể tạo lại khóa riêng tư của bạn. Đây là bản sao lưu chính của ví.",
            "Chữ ký: khi bạn gửi giao dịch, ví sẽ ký bằng khóa riêng tư. Ai cũng có thể kiểm tra chữ ký bằng khóa công khai của bạn, nhưng không ai giả mạo được.",
          ],
          <div className="callout warn" key="c2">
            Không ai có thể khôi phục một seed phrase đã mất, và không tổ chức chính đáng nào sẽ hỏi seed phrase của bạn. Trang web, nhân viên hỗ trợ hay “airdrop” nào yêu cầu seed phrase đều là lừa đảo, luôn luôn như vậy.
          </div>,
        ],
      },
      {
        id: "transactions",
        title: "Giao dịch và phí",
        body: [
          "Giao dịch là một chỉ thị đã ký, chẳng hạn “gửi 1 SOL từ địa chỉ này sang địa chỉ kia” hoặc “đổi 10 USDC lấy BONK trong bể này”. Ví chuẩn bị giao dịch, bạn chấp thuận, và nó được gửi lên mạng.",
          [
            "Phí: bạn trả một khoản phí nhỏ cho các trình xác thực xử lý giao dịch. Trên Ethereum gọi là gas và có thể tốn vài đô la; trên Solana thường chỉ là một phần nhỏ của một xu.",
            "Phí ưu tiên: bạn có thể thêm một chút tiền boa để trình xác thực xử lý giao dịch sớm hơn khi mạng đông.",
            "Xác nhận: khi giao dịch đã vào khối và mạng đồng ý, nó được xác nhận. Sau khi đạt tính chung cuộc, không thể hoàn tác.",
            "Không hoàn tiền: không có ngân hàng nào để gọi. Gửi nhầm địa chỉ thường đồng nghĩa với mất tiền.",
          ],
          "Mọi giao dịch đều công khai. Trình khám phá khối (như Solscan cho Solana hay Etherscan cho Ethereum) cho phép bạn tra cứu bất kỳ địa chỉ, giao dịch hay token nào.",
        ],
      },
      {
        id: "smart-contracts",
        title: "Hợp đồng thông minh và chương trình",
        body: [
          "Hợp đồng thông minh (smart contract) là một chương trình nằm trên blockchain và chạy đúng như được viết. Solana gọi chúng là chương trình (program). Sau khi triển khai, chúng tự động làm theo mã: nếu điều này xảy ra, hãy làm điều kia.",
          "Hợp đồng thông minh vận hành gần như mọi thứ ngoài thanh toán đơn giản: sàn giao dịch, cho vay, token, NFT, trò chơi. Vì mã công khai, ai cũng có thể kiểm tra nó làm gì.",
          [
            "Có thể nâng cấp hoặc bất biến: một số hợp đồng có thể được chủ sở hữu thay đổi; số khác cố định mãi mãi. Cả hai đều có rủi ro.",
            "Lỗi là vĩnh viễn: lỗi trong hợp đồng có thể bị khai thác, và các vụ hack đã đánh cắp hàng tỷ đô la qua nhiều năm.",
            "Kiểm toán giúp ích, nhưng không đảm bảo an toàn.",
          ],
        ],
      },
      {
        id: "tokens",
        title: "Coin, token và NFT",
        body: [
          "Coin là đồng tiền gốc của một blockchain: BTC trên Bitcoin, ETH trên Ethereum, SOL trên Solana. Nó dùng để trả phí và bảo vệ mạng.",
          "Token là tài sản do một chương trình trên blockchain tạo ra. Ai cũng có thể tạo một token trong vài phút, nên có hàng triệu token.",
          [
            "Stablecoin: token được thiết kế để có giá 1 đô la, như USDC và USDT, thường được đảm bảo bằng tiền mặt và trái phiếu.",
            "Token tiện ích và token quản trị: cho quyền truy cập sản phẩm hoặc quyền bỏ phiếu trong các quyết định của dự án.",
            "Memecoin: token chủ yếu dựa vào cộng đồng và sự cường điệu, không có sản phẩm phía sau. Phần lớn về không.",
            "Tài sản được token hóa: token theo dõi cổ phiếu, ETF hoặc vàng do một bên phát hành nắm giữ.",
            "NFT: token không thể thay thế, mỗi cái là duy nhất; dùng cho nghệ thuật, đồ sưu tầm, vé hoặc vật phẩm trong game.",
          ],
          "Trên Solana, mỗi token có một địa chỉ mint và một người tạo có thể giữ các quyền đặc biệt: phát hành thêm token (mint authority) hoặc đóng băng ví (freeze authority). Gumshoe kiểm tra cả hai cho bạn.",
        ],
      },
      {
        id: "wallets",
        title: "Ví và lưu ký",
        body: [
          "Ví thực ra không chứa đồng tiền nào. Tiền nằm trên blockchain. Ví giữ khóa của bạn và cho phép bạn ký giao dịch.",
          [
            "Tự lưu ký (non-custodial): bạn giữ khóa. Toàn quyền kiểm soát, toàn bộ trách nhiệm. Ví dụ: Phantom, Solflare và Backpack.",
            "Lưu ký (custodial): sàn giao dịch giữ khóa thay bạn. Dễ hơn, nhưng bạn phụ thuộc vào việc công ty đó tiếp tục trung thực và có khả năng thanh toán.",
            "Ví nóng: ứng dụng và tiện ích trình duyệt kết nối internet. Tiện cho việc dùng hằng ngày.",
            "Ví phần cứng: thiết bị nhỏ giữ khóa ngoại tuyến. Tốt nhất cho số tiền lớn.",
          ],
          "Xem hướng dẫn về ví để biết cách chọn ví và giữ an toàn.",
        ],
      },
      {
        id: "defi",
        title: "DeFi: sàn giao dịch, bể và cho vay",
        body: [
          "DeFi (tài chính phi tập trung) xây dựng lại các dịch vụ tài chính bằng hợp đồng thông minh thay cho ngân hàng.",
          [
            "Sàn giao dịch phi tập trung (DEX): giao dịch token trực tiếp từ ví của bạn. Trên Solana có Raydium, Orca và Meteora, còn Jupiter chia lệnh giữa các sàn đó để bạn có giá tốt nhất.",
            "Bể thanh khoản: thay vì ghép người mua với người bán, mọi người gửi các cặp token vào bể và nhà giao dịch hoán đổi với bể. Bể càng lớn, mỗi giao dịch càng ít làm giá biến động.",
            "Trượt giá (slippage) và tác động giá: trong bể nhỏ, chính giao dịch của bạn đẩy giá theo hướng bất lợi cho bạn. Vì vậy Gumshoe cho thấy một lệnh bán 500 đô la sẽ làm giá thay đổi bao nhiêu.",
            "Cho vay: gửi token để nhận lãi hoặc vay có tài sản đảm bảo. Nếu tài sản đảm bảo mất giá, nó có thể bị bán tự động (thanh lý).",
            "Staking: khóa tiền để giúp bảo vệ mạng Proof of Stake và nhận phần thưởng.",
            "Hợp đồng vĩnh cửu (perps): đặt cược có đòn bẩy vào giá mà không sở hữu tài sản. Lãi nhanh, lỗ còn nhanh hơn.",
          ],
        ],
      },
      {
        id: "oracles-bridges",
        title: "Oracle, cầu nối và các lớp",
        body: [
          [
            "Oracle: blockchain tự nó không nhìn thấy thế giới bên ngoài. Oracle đưa dữ liệu như giá cả vào để hợp đồng có thể phản ứng.",
            "Cầu nối (bridge): chuyển tài sản giữa các blockchain, thường bằng cách khóa token trên một mạng và phát hành bản sao trên mạng khác. Cầu nối thường là mục tiêu của các vụ hack lớn.",
            "Layer 1: blockchain nền tảng như Bitcoin, Ethereum hoặc Solana.",
            "Layer 2: các mạng xây trên Layer 1 để giao dịch rẻ và nhanh hơn, sau đó quyết toán trên mạng nền. Phổ biến trên Ethereum.",
          ],
          "Solana đi theo hướng khác: nó muốn nhanh và rẻ ngay ở lớp nền, nên hầu hết ứng dụng chạy trực tiếp trên Layer 1.",
        ],
      },
      {
        id: "trilemma",
        title: "Những đánh đổi: tốc độ, bảo mật, phi tập trung",
        body: [
          "Những người thiết kế blockchain hay nói về bộ ba bất khả thi: rất khó tối đa hóa đồng thời bảo mật, phi tập trung và khả năng mở rộng. Mỗi mạng chọn sự cân bằng riêng.",
          [
            "Bitcoin: ưu tiên bảo mật và phi tập trung; chậm hơn và hạn chế về những gì có thể làm.",
            "Ethereum: rất an toàn và phi tập trung; mở rộng nhờ các mạng Layer 2.",
            "Solana: ưu tiên tốc độ và chi phí thấp trên một lớp duy nhất; chạy trình xác thực cần phần cứng mạnh hơn.",
          ],
          "Không cái nào đơn giản là “tốt nhất”. Chúng được tạo ra cho những công việc khác nhau.",
        ],
      },
      {
        id: "risks",
        title: "Những rủi ro và lừa đảo bạn cần biết",
        body: [
          [
            "Rug pull: người tạo rút cạn bể thanh khoản hoặc bán tháo token cho người mua.",
            "Honeypot: token cho bạn mua nhưng chặn bán.",
            "Token giả: hàng nhái trùng tên và mã ký hiệu với một dự án thật. Luôn kiểm tra địa chỉ mint.",
            "Lừa đảo giả mạo (phishing): trang web và tin nhắn giả lừa bạn ký giao dịch độc hại hoặc tiết lộ seed phrase.",
            "Wallet drainer: giao dịch độc hại trông vô hại nhưng trao quyền kiểm soát token của bạn. Hãy đọc kỹ những gì bạn ký.",
            "Pump and dump: mua có tổ chức để đẩy giá, rồi bán cho người đến muộn.",
            "Lỗi hợp đồng thông minh và các vụ hack.",
            "Biến động: giá có thể giảm 50% hoặc hơn trong một ngày, nhất là với token nhỏ.",
          ],
          <div className="callout" key="c3">
            Quy tắc đơn giản: kiểm tra trước khi mua, không bao giờ chia sẻ seed phrase, thử trước với số tiền nhỏ, và không bao giờ đầu tư số tiền bạn không thể mất.
          </div>,
        ],
      },
      {
        id: "glossary",
        title: "Thuật ngữ",
        body: [
          [
            "Địa chỉ: mã định danh công khai của một tài khoản, giống số tài khoản.",
            "Airdrop: token miễn phí gửi vào ví, thường để quảng bá. Cũng là mồi nhử lừa đảo phổ biến.",
            "Trình khám phá khối: trang web để tra cứu giao dịch và địa chỉ.",
            "DEX: sàn giao dịch phi tập trung.",
            "FDV: định giá pha loãng hoàn toàn (fully diluted valuation), giá trị nếu mọi token có thể có đều tồn tại.",
            "Gas: phí giao dịch, chủ yếu trên Ethereum.",
            "Thanh khoản: lượng tiền sẵn có để giao dịch một token mà không làm giá biến động.",
            "Vốn hóa thị trường: giá nhân với số lượng đang lưu hành.",
            "Mint: tạo token mới; cũng là địa chỉ xác định một token trên Solana.",
            "Rug pull: trò lừa đảo mà người tạo ôm tiền rồi biến mất.",
            "Seed phrase: các từ dùng để sao lưu khóa ví của bạn.",
            "Trượt giá: chênh lệch giữa giá dự kiến và giá thực tế của một giao dịch.",
            "Stablecoin: token được thiết kế để giữ giá trị ổn định, thường là 1 đô la.",
            "Trình xác thực: nút giúp tạo và xác nhận khối.",
          ],
        ],
      },
    ],
  },
  solana: {
    metaTitle: "Tìm hiểu Solana",
    metaDescription: "Loạt bài 10 phần về Solana cho người mới, kèm dữ liệu SOL trực tiếp, hướng dẫn và tin tức.",
    eyebrow: "Học · Solana · loạt bài 10 phần",
    title: "Tìm hiểu",
    accent: "Solana.",
    lead: "Mười bài học ngắn đưa bạn từ con số không đến tự tin dùng Solana: ví, phí, staking, token, DeFi, ứng dụng và an toàn. Kèm dữ liệu SOL trực tiếp.",
    links: { whatIs: "Đọc: Solana là gì?", wallets: "Đọc: Hướng dẫn về ví", tokens: "Kiểm tra token", safety: "Đọc: Rủi ro và lừa đảo" },
    stats: { aria: "Dữ liệu thị trường SOL trực tiếp", price: "Giá SOL", days7: "7 ngày", marketCap: "Vốn hóa", rank: "Xếp hạng", volume: "Khối lượng 24 giờ", ath: "Đỉnh mọi thời đại", h24: "24 giờ" },
    explore: "Khám phá token Solana",
    perps: "SOL perps",
    askQuestion: "Giải thích Solana cho người mới và những điều cần lưu ý",
    guides: "Hướng dẫn Solana",
    news: "Tin tức Solana",
    guidesUnavailable: "Hiện không tải được hướng dẫn.",
    noGuides: "Hiện chưa có hướng dẫn.",
    newsUnavailable: "Hiện không tải được tin tức.",
    noNews: "Hiện chưa có tin tức về Solana.",
    official: "Tài nguyên chính thức:",
    sections: [
      {
        id: "what-is-solana",
        title: "Solana là gì?",
        body: [
          "Solana là một blockchain công khai được thiết kế đủ nhanh và rẻ để dùng hằng ngày. Thanh toán, giao dịch, trò chơi và ứng dụng chạy trên đó, và giao dịch thường được xác nhận trong chưa đến một giây với chi phí chỉ một phần nhỏ của một xu.",
          "Mạng chính của Solana hoạt động từ năm 2020. Thay vì đẩy hoạt động sang các lớp bổ sung, Solana cố gắng làm mọi thứ ngay trên lớp nền, giúp ứng dụng đơn giản và phí thấp.",
        ],
      },
      {
        id: "wallet",
        title: "Ví là gì?",
        body: [
          "Ví là ứng dụng giữ khóa của bạn và cho phép bạn chấp thuận giao dịch. SOL và token của bạn nằm trên blockchain; ví chứng minh chúng thuộc về bạn.",
          [
            "Địa chỉ của bạn: công khai, có thể chia sẻ, dùng để nhận tiền.",
            "Seed phrase của bạn: bí mật, không bao giờ chia sẻ, nó kiểm soát mọi thứ.",
            "Chấp thuận giao dịch: luôn đọc những gì ví hiển thị trước khi xác nhận.",
          ],
        ],
      },
      {
        id: "fees",
        title: "Hiểu về phí",
        body: [
          "Mỗi giao dịch trên Solana trả một khoản phí cơ bản nhỏ, thường thấp hơn nhiều so với một xu. Một ít SOL đủ cho hàng trăm hoặc hàng nghìn giao dịch.",
          [
            "Phí cơ bản: một khoản phí cố định rất nhỏ cho mỗi chữ ký.",
            "Phí ưu tiên: tiền boa tùy chọn giúp giao dịch của bạn được xử lý sớm hơn khi mạng đông.",
            "Rent: một khoản đặt cọc SOL nhỏ, có thể hoàn lại, giữ cho một tài khoản mới (như tài khoản token) luôn mở trên mạng.",
          ],
          "Luôn giữ một ít SOL trong ví. Không có nó, bạn không thể chuyển các token khác.",
        ],
      },
      {
        id: "send-receive",
        title: "Gửi và nhận SOL",
        body: [
          "Để nhận, hãy chia sẻ địa chỉ ví hoặc mã QR. Để gửi, dán địa chỉ người nhận, nhập số tiền và chấp thuận.",
          [
            "Kiểm tra kỹ vài ký tự đầu và cuối của địa chỉ.",
            "Khi trả tiền cho người mới, hãy gửi thử một khoản nhỏ trước.",
            "Sàn giao dịch đôi khi yêu cầu memo hoặc chỉ hỗ trợ một số mạng nhất định. Hãy đọc kỹ trang nạp tiền của họ.",
            "Chuyển khoản không thể đảo ngược.",
          ],
        ],
      },
      {
        id: "staking",
        title: "Staking là gì?",
        body: [
          "Solana dùng Proof of Stake. Trình xác thực vận hành mạng, và người nắm giữ SOL có thể ủy quyền (stake) SOL cho họ. Đổi lại, họ nhận phần thưởng từ lạm phát của mạng và từ phí.",
          [
            "Staking gốc: ủy quyền SOL cho một trình xác thực ngay từ ví. SOL vẫn là của bạn, nhưng rút ra mất khoảng một epoch (khoảng hai ngày).",
            "Staking thanh khoản: gửi SOL và nhận một token (LST) vẫn tiếp tục sinh lời trong khi bạn có thể dùng hoặc giao dịch nó.",
            "Chọn trình xác thực có thời gian hoạt động tốt và mức hoa hồng hợp lý, và phân tán stake để hỗ trợ phi tập trung.",
          ],
        ],
      },
      {
        id: "tokens",
        title: "Giới thiệu về token trên Solana",
        body: [
          "Token trên Solana được tạo bằng Token Program (hoặc chương trình mới hơn là Token Extensions). Mỗi token có một địa chỉ mint để nhận diện.",
          [
            "Địa chỉ mint: danh tính thật của một token. Mã ký hiệu như BONK có thể bị sao chép; địa chỉ mint thì không.",
            "Mint authority: nếu vẫn bật, người tạo có thể phát hành thêm token.",
            "Freeze authority: nếu vẫn bật, người tạo có thể đóng băng token của bất kỳ người nắm giữ nào.",
            "Token Extensions: các tính năng tùy chọn như phí chuyển hoặc số dư bí mật. Một số có thể bị dùng để chống lại người nắm giữ, nên hãy kiểm tra.",
          ],
          "Gumshoe đọc các thiết lập này cho bạn trong mỗi báo cáo token.",
        ],
      },
      {
        id: "nfts",
        title: "NFT là gì?",
        body: [
          "NFT là một token duy nhất. Trên Solana, NFT được dùng cho nghệ thuật, đồ sưu tầm, vé sự kiện, tư cách thành viên và vật phẩm trong game. NFT nén cho phép tạo hàng triệu cái với chi phí rất thấp.",
          "Cũng như với token, hãy xác minh bộ sưu tập trước khi mua. Bộ sưu tập giả sao chép tên và hình ảnh.",
        ],
      },
      {
        id: "defi",
        title: "Giới thiệu DeFi trên Solana",
        body: [
          [
            "Hoán đổi (swap): đổi token qua các công cụ tổng hợp như Jupiter, vốn tìm kiếm trong các bể của Raydium, Orca, Meteora và nhiều nơi khác.",
            "Bể thanh khoản: kiếm phí bằng cách gửi các cặp token, nhưng hãy để ý tổn thất tạm thời (impermanent loss).",
            "Cho vay: nhận lãi hoặc vay với token làm tài sản đảm bảo; nếu tài sản đảm bảo giảm giá, nó có thể bị thanh lý.",
            "Hợp đồng vĩnh cửu: giao dịch có đòn bẩy. Rủi ro cao.",
          ],
          "Khối nhanh và phí thấp khiến DeFi trên Solana gần như tức thì, nhưng cũng khiến bạn dễ hành động thiếu suy nghĩ. Hãy chậm lại trước khi ký.",
        ],
      },
      {
        id: "apps",
        title: "Khám phá ứng dụng Solana",
        body: [
          "Ngoài giao dịch, Solana còn có ứng dụng thanh toán, trò chơi, ứng dụng mạng xã hội, mạng DePIN (phần cứng thật như mạng không dây và mạng bản đồ) và ứng dụng di động cho điện thoại Solana.",
          "Blinks cho phép bất kỳ hành động nào trong số này hiển thị dưới dạng một liên kết trong bài đăng mạng xã hội, để bạn thao tác mà không rời khỏi bảng tin. Gumshoe dùng một Blink để kiểm tra token ngay trên X.",
        ],
      },
      {
        id: "safety",
        title: "Giữ an toàn trên Solana",
        body: [
          [
            "Không bao giờ chia sẻ seed phrase, với bất kỳ ai, bất cứ lúc nào.",
            "Dùng trang web chính thức của từng ứng dụng; lưu dấu trang thay vì bấm vào liên kết trong tin nhắn.",
            "Đọc mọi giao dịch trước khi chấp thuận. Nếu một thao tác “claim” đơn giản lại yêu cầu chấp thuận nhiều token, hãy dừng lại.",
            "Bỏ qua airdrop và NFT không mong muốn trong ví; tương tác với chúng có thể là cái bẫy.",
            "Kiểm tra token trước khi mua: người nắm giữ, thanh khoản, quyền của người tạo, hoạt động.",
            "Dùng ví phần cứng cho số tiền lớn.",
          ],
        ],
      },
    ],
  },
  whatIs: {
    metaTitle: "Solana là gì?",
    metaDescription: "Solana là gì, hoạt động thế nào, SOL dùng để làm gì và so với các blockchain khác ra sao.",
    eyebrow: "Học · Solana",
    title: "Solana",
    accent: "là gì?",
    lead: "Một blockchain công khai nhanh và rẻ cho thanh toán, giao dịch, ứng dụng và trò chơi. Đây là cách nó hoạt động và vì sao mọi người dùng nó.",
    fullSeries: "Toàn bộ loạt bài về Solana",
    getWallet: "Tạo ví",
    askQuestion: "Người mới cần biết gì trước khi dùng Solana?",
    officialBefore: "Muốn xem bản chính thức? Hãy đọc",
    officialLink: "What is Solana trên solana.com",
    sections: [
      {
        id: "overview",
        title: "Solana trong một phút",
        body: [
          "Solana là một blockchain công khai, không cần cấp phép. Ai cũng có thể dùng, xây dựng trên đó hoặc giúp vận hành nó. Nó được thiết kế cho tốc độ và chi phí thấp, để những việc hằng ngày như trả tiền cho bạn bè, đổi token hay chơi game nhanh như một ứng dụng bình thường.",
          [
            "Tốc độ: giao dịch thường được xác nhận trong chưa tới một giây.",
            "Chi phí: một khoản phí điển hình chỉ là một phần rất nhỏ của một xu.",
            "Quy mô: mạng xử lý hàng nghìn giao dịch mỗi giây.",
            "Toàn cầu: hoạt động như nhau ở mọi nơi, 24/7, không cần tài khoản ngân hàng.",
          ],
        ],
      },
      {
        id: "history",
        title: "Solana đến từ đâu",
        body: [
          "Solana lần đầu được mô tả trong sách trắng năm 2017 của Anatoly Yakovenko, giới thiệu ý tưởng Proof of History. Dự án trở thành Solana Labs, và mạng chính ra mắt bản beta vào tháng 3 năm 2020. Ngày nay tổ chức phi lợi nhuận Solana Foundation hỗ trợ hệ sinh thái, và nhiều nhóm độc lập xây dựng trên đó.",
        ],
      },
      {
        id: "how-it-works",
        title: "Solana hoạt động thế nào (nói đơn giản)",
        body: [
          "Giống các blockchain khác, Solana duy trì một sổ cái chung mà nhiều máy tính cùng thống nhất. Điều khác biệt là chúng có thể thống nhất nhanh đến mức nào.",
          [
            "Proof of History: một chiếc đồng hồ mật mã đóng dấu thời gian cho các sự kiện, để trình xác thực biết thứ tự giao dịch mà không cần bàn bạc lâu.",
            "Proof of Stake: trình xác thực khóa SOL và bỏ phiếu cho các khối. Hành vi không trung thực khiến stake của họ gặp rủi ro.",
            "Lịch trưởng nhóm: trình xác thực thay phiên tạo khối trong các khung thời gian ngắn được biết trước, nên giao dịch có thể gửi thẳng đến người dẫn đầu tiếp theo.",
            "Thực thi song song: các giao dịch tác động đến tài khoản khác nhau chạy cùng lúc, tận dụng mọi lõi của phần cứng hiện đại.",
          ],
          "Kết quả là một mạng xác nhận khối sau mỗi vài trăm mili giây.",
        ],
      },
      {
        id: "validators",
        title: "Trình xác thực và phi tập trung",
        body: [
          "Solana được vận hành bởi hơn một nghìn trình xác thực độc lập ở nhiều quốc gia. Họ tạo khối, kiểm tra công việc của nhau và nhận phần thưởng. Ai cũng có thể chạy một trình xác thực, nhưng cần phần cứng mạnh và kết nối ổn định.",
          "Stake được phân bổ giữa các trình xác thực nhờ người nắm giữ SOL ủy quyền cho họ. Phân tán stake cho nhiều nhà vận hành giúp mạng khó bị kiểm duyệt hoặc tấn công hơn.",
        ],
      },
      {
        id: "sol",
        title: "SOL dùng để làm gì",
        body: [
          [
            "Trả phí giao dịch.",
            "Staking để giúp bảo vệ mạng và nhận phần thưởng.",
            "Đặt cọc rent để giữ các tài khoản luôn mở trên mạng.",
            "Giao dịch, và làm đồng tiền phổ biến trong các ứng dụng Solana.",
          ],
        ],
      },
      {
        id: "what-you-can-do",
        title: "Bạn có thể làm gì trên Solana",
        body: [
          [
            "Gửi tiền đi khắp thế giới trong vài giây, kể cả stablecoin như USDC.",
            "Đổi token trên các sàn giao dịch phi tập trung.",
            "Sưu tầm và giao dịch NFT.",
            "Chơi game trên blockchain.",
            "Kiếm lợi suất từ staking hoặc cho vay.",
            "Tham gia các cộng đồng dùng token để cấp quyền truy cập hoặc bỏ phiếu.",
          ],
        ],
      },
      {
        id: "concepts",
        title: "Khái niệm chính",
        body: [
          [
            "Tài khoản (account): mọi thứ trên Solana, kể cả ví, số dư token hay một chương trình, đều được lưu trong tài khoản.",
            "Chương trình: tên Solana dùng cho hợp đồng thông minh.",
            "Mint: tài khoản xác định một token và số lượng của nó.",
            "Tài khoản token: giữ số dư của bạn cho một token cụ thể.",
            "Epoch: một khoảng thời gian khoảng hai ngày, sau đó phần thưởng staking được trả.",
          ],
        ],
      },
      {
        id: "compare",
        title: "Solana so với các mạng khác",
        body: [
          [
            "Bitcoin: blockchain đầu tiên và an toàn nhất, tập trung vào vai trò tiền số. Chậm hơn và khả năng lập trình hạn chế.",
            "Ethereum: nền tảng hợp đồng thông minh lớn nhất. Rất phi tập trung; mở rộng chủ yếu nhờ các mạng Layer 2.",
            "Solana: một lớp duy nhất, nhanh, phí thấp, phổ biến cho giao dịch, thanh toán và ứng dụng tiêu dùng.",
          ],
        ],
      },
      {
        id: "faq",
        title: "Câu hỏi thường gặp",
        body: [
          [
            "Solana có an toàn không? Bản thân mạng được nhiều trình xác thực bảo vệ. Phần lớn thiệt hại đến từ lừa đảo, token xấu và seed phrase bị đánh cắp, chứ không phải từ mạng.",
            "Tôi có cần kiến thức kỹ thuật không? Không. Một ứng dụng ví là đủ để bắt đầu.",
            "Nếu tôi gửi nhầm địa chỉ thì sao? Giao dịch không thể đảo ngược. Luôn kiểm tra kỹ hai lần.",
            "Solana đã từng gặp sự cố chưa? Rồi. Trong những năm đầu, mạng đã ngừng hoạt động vài lần, và từ đó các nhóm phát triển đã tập trung vào tính ổn định.",
          ],
        ],
      },
    ],
  },
  wallets: {
    metaTitle: "Ví Solana",
    metaDescription: "Ví là gì, có những loại ví Solana nào, và cách chọn và dùng ví an toàn.",
    eyebrow: "Học · Ví",
    title: "Ví Solana,",
    accent: "giải thích rõ ràng.",
    lead: "Ví là cách bạn giữ, gửi và dùng tiền mã hóa trên Solana. Tại đây bạn sẽ biết ví làm gì, các loại ví khác nhau, cách chọn và cách giữ an toàn.",
    noteBefore: "Danh sách chỉ mang tính tham khảo, không phải lời khuyên. Để xem danh mục đầy đủ các ví Solana, hãy xem",
    cards: [
      { kind: "Di động · Tiện ích trình duyệt", text: "Ví Solana được dùng rộng rãi nhất. Đơn giản, tích hợp sẵn hoán đổi, staking và NFT." },
      { kind: "Di động · Tiện ích trình duyệt · Hỗ trợ ví phần cứng", text: "Ví được làm riêng cho Solana, có tính năng staking mạnh và hỗ trợ ví phần cứng." },
      { kind: "Di động · Tiện ích trình duyệt", text: "Ví có sàn giao dịch tích hợp tùy chọn và hỗ trợ nhiều blockchain." },
      { kind: "Phần cứng", text: "Thiết bị giữ khóa của bạn ngoại tuyến. Dùng cùng với Phantom hoặc Solflare." },
    ],
    sections: [
      {
        id: "what",
        title: "Ví làm gì",
        body: [
          "Ví là thông tin đăng nhập, tài khoản và chữ ký của bạn gộp làm một. Nó giữ khóa của địa chỉ, hiển thị số dư, cho phép bạn chấp thuận giao dịch và kết nối với ứng dụng.",
          "Tiền của bạn nằm trên blockchain Solana, không nằm trong ứng dụng. Vì vậy bạn có thể khôi phục cùng một ví trên ứng dụng khác bằng seed phrase.",
        ],
      },
      {
        id: "types",
        title: "Các loại ví",
        body: [
          [
            "Ứng dụng di động: dễ nhất cho việc dùng hằng ngày và thanh toán.",
            "Tiện ích trình duyệt: để kết nối với ứng dụng web trên máy tính.",
            "Ví phần cứng: thiết bị vật lý giữ khóa ngoại tuyến. Tốt nhất cho tiền tiết kiệm.",
            "Tài khoản sàn giao dịch (custodial): sàn giữ khóa của bạn. Tiện lợi, nhưng nếu khóa không phải của bạn thì tiền cũng không phải của bạn.",
            "Ví thông minh và ví đa chữ ký: cần nhiều lần chấp thuận hoặc thêm giới hạn chi tiêu. Hữu ích cho nhóm và số tiền lớn.",
          ],
        ],
      },
      {
        id: "custody",
        title: "Tự lưu ký và khôi phục",
        body: [
          [
            "Seed phrase: cách sao lưu cổ điển. Viết ra giấy, cất ngoại tuyến và không bao giờ chụp ảnh.",
            "Khôi phục qua người thân hoặc email: một số ví cho phép người liên hệ tin cậy hoặc đăng nhập email giúp bạn lấy lại quyền truy cập. Dễ hơn, nhưng bạn phụ thuộc vào hệ thống của ví.",
            "Ví MPC: khóa được chia thành nhiều phần lưu ở những nơi khác nhau, nên không phần nào một mình có thể chuyển tiền.",
          ],
          <div className="callout warn" key="w1">
            Ai có seed phrase của bạn thì có thể rút sạch ví của bạn. Không bộ phận hỗ trợ thật, airdrop hay “xác minh ví” nào sẽ hỏi bạn điều đó.
          </div>,
        ],
      },
      {
        id: "choose",
        title: "Cách chọn ví",
        body: [
          [
            "Thiết bị: điện thoại, máy tính hoặc cả hai.",
            "Bảo mật: hỗ trợ ví phần cứng, mã nguồn mở, xem trước giao dịch rõ ràng.",
            "Tính năng: hoán đổi, staking, NFT, hỗ trợ Blinks.",
            "Uy tín: đã tồn tại bao lâu và được dùng rộng rãi đến mức nào.",
          ],
        ],
      },
      {
        id: "popular",
        title: "Các ví Solana phổ biến",
        body: ["Đây là một số lựa chọn được dùng rộng rãi nhất. Luôn tải về từ trang web chính thức hoặc kho ứng dụng chính thức trên điện thoại của bạn."],
      },
      {
        id: "safety",
        title: "Danh sách kiểm tra an toàn cho ví",
        body: [
          [
            "Xác nhận bạn đang ở trang chính thức của ví trước khi tải về.",
            "Ghi seed phrase ra ngoại tuyến và cất ở nơi an toàn.",
            "Thử với số tiền nhỏ trước khi chuyển khoản lớn hơn.",
            "Đọc mọi giao dịch trước khi chấp thuận.",
            "Dùng một ví riêng để thử ứng dụng và token mới.",
            "Ngắt kết nối với các trang bạn không còn dùng.",
          ],
        ],
      },
    ],
  },
};
