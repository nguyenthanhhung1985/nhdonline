export interface LessonSyllabusRule {
  focus: string;
  subSkills: string[];
  avoidOutOfScope: string;
}

export const KNTT_10_SYLLABUS: Record<string, LessonSyllabusRule> = {
  '10-b1-1': {
    focus: 'Bài 1 (Chương I): Mệnh đề, mệnh đề chứa biến, mệnh đề phủ định, mệnh đề kéo theo P => Q, mệnh đề đảo, mệnh đề tương đương P <=> Q, điều kiện cần/đủ và mệnh đề chứa ký hiệu ∀, ∃.',
    subSkills: [
      'Phân biệt câu nào là mệnh đề, câu nào là mệnh đề chứa biến hoặc không phải mệnh đề',
      'Xác định tính đúng/sai của mệnh đề toán học cơ bản',
      'Lập mệnh đề phủ định của mệnh đề thường và mệnh đề chứa ∀, ∃',
      'Phát biểu mệnh đề kéo theo P => Q, mệnh đề đảo và xét tính đúng sai',
      'Sử dụng thuật ngữ điều kiện cần, điều kiện đủ, điều kiện cần và đủ',
    ],
    avoidOutOfScope: 'Không dùng bảng chân trị logic đại học phức tạp hay kiến thức giải tích lớp 11-12.',
  },
  '10-b2-1': {
    focus: 'Bài 2 (Chương I): Tập hợp, cách cho tập hợp, tập hợp con, hai tập hợp bằng nhau, các tập con của ℝ (khoảng, đoạn, nửa khoảng) và các phép toán giao, hợp, hiệu, phần bù.',
    subSkills: [
      'Liệt kê phần tử tập hợp và nhận biết quan hệ ∈, ⊂',
      'Tìm giao A ∩ B, hợp A ∪ B, hiệu A \\ B trên tập hữu hạn và trên khoảng/đoạn số thực',
      'Tìm phần bù C_ℝ A trên trục số',
      'Bài toán đếm phần tử hai/ba tập hợp bằng sơ đồ Ven n(A ∪ B) = n(A) + n(B) - n(A ∩ B)',
      'Tìm tham số m để A ∩ B = ∅ hoặc A ⊂ B',
    ],
    avoidOutOfScope: 'Chỉ sử dụng kiến thức đại số lớp 10 (phương trình bậc nhất, bậc hai cơ bản) để xác định tập hợp.',
  },
  '10-b3-1': {
    focus: 'Bài 3 (Chương II): Bất phương trình bậc nhất hai ẩn dạng ax + by < c (≤, >, ≥) với a² + b² ≠ 0; kiểm tra cặp số (x₀; y₀) là nghiệm và biểu diễn miền nghiệm là nửa mặt phẳng.',
    subSkills: [
      'Nhận dạng bất phương trình bậc nhất hai ẩn',
      'Kiểm tra một điểm M(x₀; y₀) có thuộc miền nghiệm hay không',
      'Xác định nửa mặt phẳng bờ ax + by = c (bờ nét liền hay nét đứt)',
      'Đọc bất phương trình từ hình vẽ nửa mặt phẳng cho trước',
    ],
    avoidOutOfScope: 'Chưa dùng bất phương trình bậc hai hai ẩn hay quy hoạch tuyến tính phức tạp nhiều hơn 4 biến.',
  },
  '10-b4-1': {
    focus: 'Bài 4 (Chương II): Hệ bất phương trình bậc nhất hai ẩn, xác định miền đa giác nghiệm và tìm GTLN/GTNN của biểu thức F(x; y) = mx + ny trên miền đa giác nghiệm.',
    subSkills: [
      'Kiểm tra điểm thuộc miền nghiệm của hệ bất phương trình',
      'Tìm tọa độ các đỉnh của miền đa giác nghiệm',
      'Tìm giá trị lớn nhất hoặc nhỏ nhất của F = ax + by tại các đỉnh đa giác',
      'Mô hình hóa và giải bài toán thực tế lập kế hoạch sản xuất, pha chế, dinh dưỡng (2 ẩn x, y)',
    ],
    avoidOutOfScope: 'Chỉ sử dụng 2 biến x, y và phương pháp kiểm tra các đỉnh miền nghiệm theo đúng SGK Toán 10.',
  },
  '10-b5-1': {
    focus: 'Bài 5 (Chương III): Giá trị lượng giác của góc α ∈ [0°; 180°] trên nửa đường tròn đơn vị; bảng giá trị lượng giác các góc đặc biệt; quan hệ hai góc bù nhau, phụ nhau; hệ thức sin²α + cos²α = 1.',
    subSkills: [
      'Xác định dấu của sinα, cosα, tanα, cotα với α nhọn hoặc α tù (0° ≤ α ≤ 180°)',
      'Tính giá trị lượng giác góc đặc biệt (0°, 30°, 45°, 60°, 90°, 120°, 135°, 150°, 180°)',
      'Áp dụng công thức hai góc bù nhau sin(180°-α)=sinα, cos(180°-α)=-cosα',
      'Biết một giá trị lượng giác (vd: sinα hoặc cosα hoặc tanα), tính các giá trị còn lại',
    ],
    avoidOutOfScope: 'CHỈ xét góc α từ 0° đến 180° theo đơn vị ĐỘ. KHÔNG dùng radian, không dùng góc âm hoặc > 180°, không dùng công thức cộng/nhân đôi của lớp 11.',
  },
  '10-b6-1': {
    focus: 'Bài 6 (Chương III): Định lí Côsin, Định lí Sin, công thức tính diện tích tam giác (1/2 bc sinA, Heron, abc/(4R), pr), giải tam giác và ứng dụng đo đạc chiều cao, khoảng cách thực tế.',
    subSkills: [
      'Tính cạnh hoặc góc bằng Định lí Côsin',
      'Tính cạnh, góc hoặc bán kính đường tròn ngoại tiếp R bằng Định lí Sin',
      'Tính diện tích tam giác và bán kính đường tròn nội tiếp r',
      'Bài toán thực tế đo khoảng cách giữa hai điểm không thể đo trực tiếp, chiều cao tháp/núi',
    ],
    avoidOutOfScope: 'Không dùng kiến thức hình học không gian lớp 11 hay tích phân.',
  },
  '10-b7-1': {
    focus: 'Bài 7 (Chương IV): Khái niệm vectơ, giá của vectơ, hai vectơ cùng phương, cùng hướng, ngược hướng, độ dài vectơ, hai vectơ bằng nhau và vectơ-không.',
    subSkills: [
      'Phân biệt đại lượng vô hướng và đại lượng vectơ',
      'Đếm số vectơ khác vectơ-không tạo từ các điểm phân biệt',
      'Xác định các vectơ cùng phương, cùng hướng, bằng nhau trên hình bình hành, tam giác, lục giác đều',
      'Tính độ dài vectơ dựa vào định lí Pythagore hoặc tam giác đều/vuông',
    ],
    avoidOutOfScope: 'Chưa dùng phép cộng/trừ/tọa độ/tích vô hướng ở mức độ nâng cao nếu là câu nhận biết của Bài 7.',
  },
  '10-b8-1': {
    focus: 'Bài 8 (Chương IV): Tổng và hiệu của hai vectơ, quy tắc ba điểm, quy tắc hình bình hành, quy tắc hiệu, vectơ đối và tính chất trung điểm đoạn thẳng, trọng tâm tam giác.',
    subSkills: [
      'Rút gọn tổng/hiệu vectơ bằng quy tắc ba điểm và quy tắc hình bình hành',
      'Áp dụng hệ thức trung điểm IA + IB = 0 và trọng tâm GA + GB + GC = 0',
      'Tính độ dài tổng hoặc hiệu hai vectơ |AB + AD|, |AB - AD| trong hình chữ nhật, hình vuông, tam giác đều',
    ],
    avoidOutOfScope: 'Không dùng tọa độ Oxyz không gian 3D.',
  },
  '10-b9-1': {
    focus: 'Bài 9 (Chương IV): Tích của một vectơ với một số thực k, tính chất, phân tích một vectơ theo hai vectơ không cùng phương, chứng minh ba điểm thẳng hàng.',
    subSkills: [
      'Xác định hướng và độ dài của k·a⃗',
      'Biểu thị vectơ trung tuyến, trọng tâm, điểm chia đoạn thẳng theo tỉ lệ',
      'Chứng minh ba điểm thẳng hàng bằng điều kiện AB⃗ = k·AC⃗',
      'Bài toán tổng hợp lực cơ học đơn giản',
    ],
    avoidOutOfScope: 'Chỉ xét hình học phẳng, không dùng hệ thức tọa độ không gian Oxyz.',
  },
  '10-b10-1': {
    focus: 'Bài 10 (Chương IV): Tọa độ của vectơ và điểm trong mặt phẳng Oxy, biểu thức tọa độ các phép toán vectơ, tọa độ trung điểm, trọng tâm và điều kiện hai vectơ cùng phương.',
    subSkills: [
      'Biểu diễn vectơ theo hai vectơ đơn vị i⃗, j⃗',
      'Tính tọa độ vectơ AB⃗ và độ dài đoạn thẳng AB',
      'Tính tọa độ của tổng, hiệu, tích số với vectơ',
      'Tìm tọa độ trung điểm I, trọng tâm G, đỉnh thứ 4 của hình bình hành',
      'Xét ba điểm thẳng hàng hoặc hai vectơ cùng phương qua tỉ lệ tọa độ',
    ],
    avoidOutOfScope: 'Chỉ trong mặt phẳng Oxy (2 tọa độ), tuyệt đối không dùng Oxyz (3 tọa độ).',
  },
  '10-b11-1': {
    focus: 'Bài 11 (Chương IV): Góc giữa hai vectơ, định nghĩa tích vô hướng u⃗·v⃗ = |u⃗||v⃗|cos(u⃗, v⃗), biểu thức tọa độ x₁x₂ + y₁y₂, điều kiện vuông góc u⃗ ⊥ v⃗ và ứng dụng tính công cơ học.',
    subSkills: [
      'Xác định góc giữa hai vectơ (đưa về chung điểm đầu)',
      'Tính tích vô hướng theo định nghĩa hình học và theo tọa độ',
      'Tính góc giữa hai vectơ trong hệ trục Oxy',
      'Tìm tham số để hai vectơ vuông góc hoặc chứng minh tam giác vuông',
    ],
    avoidOutOfScope: 'Chỉ trong mặt phẳng Oxy, dùng dấu chấm phẩy (x; y) cho tọa độ.',
  },
  '10-b12-1': {
    focus: 'Bài 12 (Chương V): Số gần đúng, sai số tuyệt đối Δ_a, sai số tương đối δ_a, độ chính xác d và quy tắc quy tròn số gần đúng theo độ chính xác d.',
    subSkills: [
      'Tính sai số tuyệt đối hoặc ước lượng chặn trên của sai số tuyệt đối',
      'Tính sai số tương đối và so sánh độ chính xác hai phép đo',
      'Quy tròn số gần đúng theo hàng cho trước hoặc theo độ chính xác d',
    ],
    avoidOutOfScope: 'Không dùng mẫu số liệu ghép nhóm (thuộc Toán 11).',
  },
  '10-b13-1': {
    focus: 'Bài 13 (Chương V): Các số đặc trưng đo xu thế trung tâm của mẫu số liệu KHÔNG GHÉP NHÓM: Số trung bình cộng, Trung vị M_e, Tứ phân vị Q₁, Q₂, Q₃ và Mốt M_o.',
    subSkills: [
      'Tính số trung bình cộng từ bảng tần số hoặc dãy số liệu rời rạc',
      'Sắp xếp mẫu và tìm Trung vị M_e (cả trường hợp n lẻ và n chẵn)',
      'Tìm ba tứ phân vị Q₁, Q₂, Q₃',
      'Tìm Mốt M_o và lựa chọn số đặc trưng phù hợp khi có giá trị ngoại lệ',
    ],
    avoidOutOfScope: 'BẮT BUỘC dùng mẫu số liệu KHÔNG GHÉP NHÓM (số liệu rời rạc hoặc bảng tần số đơn). TUYỆT ĐỐI KHÔNG ra bảng chia lớp ghép nhóm [a; b) của Toán 11.',
  },
  '10-b14-1': {
    focus: 'Bài 14 (Chương V): Các số đặc trưng đo độ phân tán của mẫu số liệu KHÔNG GHÉP NHÓM: Khoảng biến thiên R, Khoảng tứ phân vị Δ_Q = Q₃ - Q₁, Phương sai s², Độ lệch chuẩn s và phát hiện giá trị bất thường.',
    subSkills: [
      'Tính khoảng biến thiên R và khoảng tứ phân vị Δ_Q',
      'Tính phương sai s² và độ lệch chuẩn s (chia cho n theo chuẩn SGK KNTT 10)',
      'Xác định giá trị bất thường bằng ngưỡng Q₁ - 1.5Δ_Q và Q₃ + 1.5Δ_Q',
      'So sánh mức độ ổn định/đồng đều của hai mẫu số liệu qua độ lệch chuẩn',
    ],
    avoidOutOfScope: 'CHỈ dùng mẫu số liệu không ghép nhóm. Công thức phương sai SGK Toán 10 KNTT chia cho n (không chia n-1).',
  },
  '10-b15-1': {
    focus: 'Bài 15 (Chương VI): Khái niệm hàm số, tập xác định, tập giá trị, đồ thị hàm số, hàm số cho bởi nhiều công thức và khoảng đồng biến, nghịch biến của hàm số.',
    subSkills: [
      'Tìm tập xác định của hàm phân thức và hàm chứa căn bậc hai',
      'Tính giá trị f(x₀) với hàm số cho bởi nhiều công thức',
      'Xác định khoảng đồng biến, nghịch biến từ đồ thị hoặc bảng biến thiên',
      'Kiểm tra điểm thuộc đồ thị hàm số',
    ],
    avoidOutOfScope: 'TUYỆT ĐỐI KHÔNG dùng đạo hàm y\' (Toán 11-12) hay giới hạn lim.',
  },
  '10-b16-1': {
    focus: 'Bài 16 (Chương VI): Hàm số bậc hai y = ax² + bx + c (a ≠ 0), tọa độ đỉnh I(-b/2a; -Δ/4a), trục đối xứng, bảng biến thiên, tương giao và ứng dụng thực tế cổng parabol, quỹ đạo ném.',
    subSkills: [
      'Tìm tọa độ đỉnh, trục đối xứng, giao điểm với Ox, Oy của Parabol',
      'Xác định khoảng đồng biến, nghịch biến và GTLN/GTNN của hàm bậc hai',
      'Xác định hệ số a, b, c khi biết đỉnh hoặc các điểm đi qua',
      'Bài toán thực tế chiều cao cổng vòm Parabol, quỹ đạo bóng, tối ưu doanh thu bậc hai',
    ],
    avoidOutOfScope: 'Không dùng đạo hàm để tìm đỉnh parabol; dùng công thức x_I = -b/(2a).',
  },
  '10-b17-1': {
    focus: 'Bài 17 (Chương VI): Dấu của tam thức bậc hai f(x) = ax² + bx + c (a ≠ 0), giải bất phương trình bậc hai một ẩn và bài toán tìm tham số m để f(x) ≥ 0 (hoặc > 0, ≤ 0, < 0) với mọi x ∈ ℝ.',
    subSkills: [
      'Nhận biết biệt thức Δ và bảng xét dấu tam thức bậc hai',
      'Giải bất phương trình bậc hai một ẩn',
      'Tìm tham số m để phương trình bậc hai có 2 nghiệm phân biệt/vô nghiệm hoặc f(x) không đổi dấu trên ℝ',
      'Ứng dụng bất phương trình bậc hai vào bài toán độ cao, lợi nhuận thực tế',
    ],
    avoidOutOfScope: 'Không dùng định lí Vi-ét đảo kết hợp khảo sát hàm bậc 3 của lớp 12.',
  },
  '10-b18-1': {
    focus: 'Bài 18 (Chương VI): Phương trình quy về phương trình bậc hai (chính xác 2 dạng trong SGK KNTT 10: √(ax²+bx+c) = √(dx²+ex+f) và √(ax²+bx+c) = dx + e).',
    subSkills: [
      'Tìm điều kiện xác định hoặc thực hiện bình phương hai vế rồi thử lại nghiệm',
      'Giải phương trình dạng √(ax²+bx+c) = √(dx²+ex+f)',
      'Giải phương trình dạng √(ax²+bx+c) = dx + e (kiểm tra điều kiện dx + e ≥ 0)',
      'Bài toán thực tế dẫn đến phương trình chứa căn quy về bậc hai (tính quãng đường ngắn nhất/thời gian)',
    ],
    avoidOutOfScope: 'CHỈ ra đúng 2 dạng phương trình vô tỉ của SGK Toán 10 KNTT (không ra phương trình chứa 2-3 căn phải đặt ẩn phụ bậc cao kiểu thi ĐH cũ).',
  },
  '10-b19-1': {
    focus: 'Bài 19 (Chương VII): Phương trình tổng quát ax + by + c = 0 (VTPT n⃗) và phương trình tham số (VTCP u⃗) của đường thẳng trong mặt phẳng Oxy; chuyển đổi qua lại giữa PTTQ và PTTS.',
    subSkills: [
      'Tìm VTPT từ PTTQ và VTCP từ PTTS, đổi qua lại giữa n⃗ và u⃗',
      'Viết PTTQ hoặc PTTS đường thẳng đi qua 2 điểm hoặc qua 1 điểm và song song/vuông góc đường cho trước',
      'Viết phương trình đường trung trực đoạn thẳng, đường cao hoặc trung tuyến tam giác',
    ],
    avoidOutOfScope: 'Chỉ trong mặt phẳng Oxy, không dùng phương trình mặt phẳng hay đường thẳng Oxyz lớp 12.',
  },
  '10-b20-1': {
    focus: 'Bài 20 (Chương VII): Vị trí tương đối giữa hai đường thẳng (cắt nhau, song song, trùng nhau), góc giữa hai đường thẳng (0° đến 90°) và khoảng cách từ một điểm đến một đường thẳng.',
    subSkills: [
      'Xét vị trí tương đối và tìm tọa độ giao điểm hai đường thẳng',
      'Tính góc giữa hai đường thẳng qua cos(Δ₁, Δ₂)',
      'Tính khoảng cách d(M₀; Δ) và khoảng cách giữa hai đường thẳng song song',
      'Tìm điểm thuộc đường thẳng thỏa mãn khoảng cách cho trước',
    ],
    avoidOutOfScope: 'Chỉ trong Oxy.',
  },
  '10-b21-1': {
    focus: 'Bài 21 (Chương VII): Phương trình đường tròn tâm I(a; b) bán kính R: (x-a)² + (y-b)² = R² và dạng khai triển x² + y² - 2ax - 2by + c = 0; phương trình tiếp tuyến của đường tròn tại điểm M₀.',
    subSkills: [
      'Tìm tâm I và bán kính R từ phương trình đường tròn',
      'Xác định điều kiện phương trình x²+y²-2ax-2by+c=0 là đường tròn (a²+b²-c > 0)',
      'Viết phương trình đường tròn đi qua 3 điểm hoặc có đường kính AB hoặc tiếp xúc đường thẳng Δ',
      'Viết phương trình tiếp tuyến tại điểm M₀ ∈ (C)',
    ],
    avoidOutOfScope: 'Không dùng phương trình mặt cầu Oxyz.',
  },
  '10-b22-1': {
    focus: 'Bài 22 (Chương VII): Ba đường conic: Elip x²/a² + y²/b² = 1 (a>b>0), Hypebol x²/a² - y²/b² = 1 (a,b>0), Parabol y² = 2px (p>0). Tiêu điểm, tiêu cự, bán trục, phương trình đường chuẩn Parabol và ứng dụng gương parabol/quỹ đạo.',
    subSkills: [
      'Tìm tọa độ tiêu điểm, tiêu cự, độ dài trục lớn/trục nhỏ của Elip',
      'Tìm tọa độ tiêu điểm, tiêu cự, trục thực/trục ảo của Hypebol',
      'Tìm tham số tiêu p, tiêu điểm F(p/2; 0) và đường chuẩn x = -p/2 của Parabol',
      'Lập phương trình chính tắc Elip/Hypebol/Parabol và ứng dụng thực tế (cổng chào elip, chảo parabol)',
    ],
    avoidOutOfScope: 'Theo đúng SGK Toán 10 KNTT: chỉ dùng phương trình chính tắc tâm O (Elip/Hypebol nằm ngang, Parabol y² = 2px với p > 0), chưa xoay trục.',
  },
  '10-b23-1': {
    focus: 'Bài 23 (Chương VIII): Quy tắc cộng, quy tắc nhân và sơ đồ hình cây trong bài toán đếm.',
    subSkills: [
      'Phân biệt khi nào dùng quy tắc cộng, khi nào dùng quy tắc nhân',
      'Đếm số cách chọn trang phục, thực đơn, đường đi',
      'Đếm số tự nhiên có k chữ số thỏa mãn điều kiện chia hết, chẵn/lẻ, khác nhau',
    ],
    avoidOutOfScope: 'Chưa dùng hoán vị/chỉnh hợp/tổ hợp ở các câu nhận biết của Bài 23 nếu có thể đếm bằng quy tắc cộng/nhân.',
  },
  '10-b24-1': {
    focus: 'Bài 24 (Chương VIII): Hoán vị P_n = n!, Chỉnh hợp A_n^k và Tổ hợp C_n^k; phân biệt có thứ tự và không thứ tự; bài toán chọn đội, lập số, đếm đa giác/đoạn thẳng.',
    subSkills: [
      'Tính giá trị P_n, A_n^k, C_n^k và giải phương trình tổ hợp đơn giản',
      'Bài toán xếp hàng ngang (buộc cạnh nhau hoặc không đứng cạnh nhau)',
      'Bài toán chọn nhóm người có ràng buộc số lượng nam/nữ',
      'Đếm số đoạn thẳng, tam giác, đường chéo đa giác từ n điểm',
    ],
    avoidOutOfScope: 'Không dùng hoán vị lặp hay tổ hợp lặp vượt chương trình SGK.',
  },
  '10-b25-1': {
    focus: 'Bài 25 (Chương VIII): Nhị thức Newton theo đúng chuẩn SGK Toán 10 KNTT mới: CHỈ khai triển (a + b)^n với n = 4 và n = 5 (dựa trên tam giác Pascal), tìm hệ số của x^k và tính tổng hệ số.',
    subSkills: [
      'Khai triển đầy đủ (ax + b)^4 và (ax + b)^5',
      'Tìm hệ số hoặc số hạng chứa x^k trong khai triển bậc 4 hoặc bậc 5',
      'Tính tổng hệ số bằng cách thay x = 1 vào khai triển bậc 4, 5',
    ],
    avoidOutOfScope: 'CỰC KỲ QUAN TRỌNG: Theo SGK Toán 10 KNTT (CT 2018), Nhị thức Newton CHỈ dạy bậc n = 4 và n = 5. TUYỆT ĐỐI KHÔNG ra khai triển (a+b)^n với n ≥ 6 hay tìm hệ số trong khai triển bậc 10, 12, 20 hay tổng tổ hợp bậc n tổng quát của chương trình 2006 cũ!',
  },
  '10-b26-1': {
    focus: 'Bài 26 (Chương IX): Phép thử ngẫu nhiên, không gian mẫu Ω, biến cố A, biến cố đối Ā và định nghĩa cổ điển của xác suất P(A) = n(A)/n(Ω), P(Ā) = 1 - P(A).',
    subSkills: [
      'Mô tả không gian mẫu Ω và đếm n(Ω) khi tung đồng xu, xúc xắc, rút thẻ',
      'Xác định tập kết quả thuận lợi của biến cố và biến cố đối',
      'Tính xác suất cơ bản P(A) = n(A)/n(Ω)',
    ],
    avoidOutOfScope: 'TUYỆT ĐỐI KHÔNG dùng xác suất có điều kiện, công thức Bayes (Toán 12) hay quy tắc nhân xác suất biến cố độc lập/hợp (Toán 11).',
  },
  '10-b27-1': {
    focus: 'Bài 27 (Chương IX): Thực hành tính xác suất theo định nghĩa cổ điển kết hợp quy tắc đếm, hoán vị, chỉnh hợp, tổ hợp và phương pháp biến cố đối P(A) = 1 - P(Ā).',
    subSkills: [
      'Tính xác suất chọn bi/thẻ/học sinh bằng tổ hợp C_n^k',
      'Tính xác suất xếp hàng hoặc lập số ngẫu nhiên',
      'Dùng biến cố đối cho bài toán "có ít nhất 1..."',
    ],
    avoidOutOfScope: 'CHỈ dùng định nghĩa cổ điển P(A) = n(A)/n(Ω) và biến cố đối của Toán 10. KHÔNG dùng xác suất có điều kiện hay công thức nhân xác suất của Toán 11-12.',
  },
};
