import { CalculatorGuideItem } from '../types/math';

export const CALCULATOR_GUIDES: Record<string, CalculatorGuideItem> = {
  '10-b1-1': {
    topicId: '10-b1-1',
    casioModel: 'Casio fx-580VN X / fx-880BTG',
    modeKey: 'TABLE',
    modeLabel: 'MENU 8 (Bảng giá trị) & CALC',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=2luVVjwmJ9g',
    defaultVideoTitle: 'Hướng dẫn dùng CALC và TABLE kiểm tra mệnh đề toán học (Casio fx-580VN X)',
    videoSearchQuery: 'Casio fx 580vn x kiem tra menh de voi moi ton tai toan 10',
    videoNote:
      'Sử dụng phím CALC và chức năng Bảng giá trị (MENU 8) để thử nhanh phản ví dụ bác bỏ mệnh đề chứa ∀ hoặc tìm nghiệm chứng minh mệnh đề chứa ∃.',
    workedExampleTitle: 'Kiểm tra tính đúng sai của mệnh đề $\\forall n \\in \\mathbb{N}, n^2 + n + 41$ là số nguyên tố',
    workedExamplePrompt:
      'Dùng chế độ Bảng giá trị (`MENU 8`) lập bảng $f(x) = x^2 + x + 41$ với $x \\in [0; 42]$ để phát hiện phản ví dụ làm mệnh đề $\\forall$ bị sai.',
    keySequence: ['MENU', '8', 'x²', '+', 'x', '+', '41', '=', '=', '35', '=', '42', '=', '1', '=', '='],
    steps: [
      {
        stepTitle: 'Mở chế độ Table và nhập hàm vị từ',
        keys: ['MENU', '8'],
        screenText: 'f(x)=x²+x+41',
        explanation: 'Nhấn MENU 8, nhập biểu thức x² + x + 41 bằng phím biến x.',
      },
      {
        stepTitle: 'Thiết lập miền giá trị nguyên liên tiếp',
        keys: ['=', '=', '35', '=', '42', '=', '1', '='],
        screenText: 'Start:35 | End:42 | Step:1',
        explanation: 'Bỏ qua g(x) bằng dấu =, chọn Start 35, End 42, Step 1 để quét nhanh số tự nhiên.',
      },
      {
        stepTitle: 'Kiểm tra ước bằng SHIFT FACT tại x = 40 và x = 41',
        keys: ['MENU', '1', '1681', '=', 'SHIFT', '°\'"'],
        screenText: '1681 = 41²',
        explanation: 'Tại x = 40 có f(40) = 40² + 40 + 41 = 1681 = 41² (hợp số). Phản ví dụ n = 40 chứng tỏ mệnh đề sai!',
      },
    ],
    workedExampleResult: 'Tìm được phản ví dụ $n = 40 \\implies f(40) = 1681 = 41^2$ (không phải số nguyên tố) $\\Rightarrow$ Mệnh đề SAI.',
    practiceTask: {
      title: 'Thực hành tìm phản ví dụ bằng CALC / TABLE',
      prompt:
        'Cho mệnh đề $P(n)$: "$\\forall n \\in \\mathbb{N}^*, 2^n + 15$ là số nguyên tố". Hãy dùng máy tính ảo chế độ `TABLE` (`2^x + 15`, Start `1`, End `8`, Step `1`) hoặc `CALC` để tìm giá trị hợp số đầu tiên của biểu thức $2^n + 15$ (xảy ra tại $n = 7$).',
      recommendedMode: 'TABLE',
      answerLabel: 'Giá trị hợp số của $2^n + 15$ tại $n = 7$:',
      placeholder: 'Ví dụ: 143',
      acceptedAnswers: ['143'],
      hint: 'Lập bảng giá trị từ 1 đến 8 thấy: n=1→17, n=2→19, n=3→23, n=4→31, n=5→47, n=6→79 (đều nguyên tố), nhưng tại n=7 cho 143 = 11 × 13 là hợp số.',
      solutionSteps: 'Tại chế độ TABLE, nhập f(x) = 2^x + 15, Start = 1, End = 8, Step = 1. Quan sát bảng thấy tại x = 7, f(7) = 143 = 11 × 13 là hợp số (hoặc dùng CALC thay x = 7 thu được 143).',
      prefillPreset: { mode: 'CALC', calcExpr: '2^x + 15', calcX: '7' },
    },
    mistakes: [
      {
        mistake: 'Kết luận mệnh đề $\\forall$ là ĐÚNG chỉ vì thử $5$ giá trị đầu tiên trong Table đều đúng.',
        symptom: 'Học sinh bấm Start=1, End=5 thấy đều đúng nên vội chọn Đúng.',
        fix: 'Table chỉ giúp tìm PHẢN VÍ DỤ để bác bỏ $\\forall$ hoặc tìm nghiệm cho $\\exists$; muốn chứng minh $\\forall$ đúng phải dùng lập luận đại số.',
      },
      {
        mistake: 'Nhập thiếu dấu ngoặc khi tính biểu thức lũy thừa hoặc phân số trong `CALC`.',
        symptom: 'Bấm $2^n+1$ thành $2^n + 1$ hoặc nhập `-3^2` máy hiểu là `-(3^2) = -9` thay vì `(-3)^2 = 9`.',
        fix: 'Luôn đóng mở ngoặc `(-3)^2` khi thay số âm vào biến $x$ trong `CALC` hoặc `TABLE`.',
      },
    ],
  },

  '10-b2-1': {
    topicId: '10-b2-1',
    casioModel: 'Casio fx-580VN X / fx-880BTG',
    modeKey: 'CALC',
    modeLabel: 'MENU 1 (CALC kiểm tra phần tử) & MENU 9',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=NN64mfEETY8',
    defaultVideoTitle: 'Kiểm tra nghiệm & phần tử thuộc tập hợp bằng Casio fx-580VN X',
    videoSearchQuery: 'Casio fx 580vn x tim tap hop nghiem giao hop toan 10',
    videoNote:
      'Dùng MENU 9 (Phương trình) để liệt kê tập hợp viết dưới dạng tính chất đặc trưng và dùng CALC để kiểm tra nhanh phần tử biên thuộc A ∩ B, A \\ B.',
    workedExampleTitle: 'Liệt kê phần tử của $A = \\{x \\in \\mathbb{Z} \\mid (2x^2 - 5x + 2)(x^2 - 9) = 0\\}$',
    workedExamplePrompt:
      'Dùng `MENU 9 → 2 → 2` giải lần lượt hai phương trình bậc 2 để xác định chính xác các phần tử nguyên thuộc tập $A$.',
    keySequence: ['MENU', '9', '2', '2', '2', '=', '-5', '=', '2', '=', '='],
    steps: [
      {
        stepTitle: 'Giải phương trình thứ nhất 2x² - 5x + 2 = 0',
        keys: ['MENU', '9', '2', '2', '2', '=', '-5', '=', '2', '=', '='],
        screenText: 'x1 = 2 | x2 = 1/2',
        explanation: 'Trong 2 nghiệm 2 và 1/2, chỉ có x = 2 là số nguyên (∈ ℤ).',
      },
      {
        stepTitle: 'Giải phương trình thứ hai x² - 9 = 0',
        keys: ['AC', '1', '=', '0', '=', '-9', '=', '='],
        screenText: 'x1 = 3 | x2 = -3',
        explanation: 'Cả 3 và -3 đều thuộc ℤ. Vậy A = {-3; 2; 3}.',
      },
    ],
    workedExampleResult: 'Tập hợp $A = \\{-3; 2; 3\\}$ có $3$ phần tử (loại $\\frac{1}{2}$ vì $\\frac{1}{2} \\notin \\mathbb{Z}$).',
    practiceTask: {
      title: 'Thực hành tìm số phần tử tập hợp bằng Giải PT bậc 2',
      prompt:
        'Cho tập hợp $B = \\{x \\in \\mathbb{N} \\mid 3x^2 - 14x + 8 = 0\\}$ hợp với $\\{x \\in \\mathbb{Z} \\mid x^2 - 4 = 0\\}$. Dùng chế độ `EQN` (Phương trình bậc 2) trên máy tính ảo giải hai phương trình rồi cho biết tổng tất cả các phần tử của tập hợp $B$ bằng bao nhiêu?',
      recommendedMode: 'EQN',
      answerLabel: 'Tổng các phần tử của tập hợp $B$:',
      placeholder: 'Nhập một số nguyên',
      acceptedAnswers: ['4'],
      hint: '3x² - 14x + 8 = 0 có nghiệm x = 4 và x = 2/3 (loại 2/3 vì x ∈ ℕ). Phương trình x² - 4 = 0 có nghiệm x = 2 và x = -2. Vậy B = {-2; 2; 4}.',
      solutionSteps: 'Dùng EQN bậc 2: (1) 3x² - 14x + 8 = 0 -> x = 4 (nhận) và x = 2/3 (loại); (2) x² - 4 = 0 -> x = 2, -2 (nhận). Tập B = {-2; 2; 4}, tổng = (-2) + 2 + 4 = 4.',
      prefillPreset: { mode: 'EQN' },
    },
    mistakes: [
      {
        mistake: 'Lấy cả nghiệm phân số hoặc số âm khi đề bài giới hạn tập nguồn $x \\in \\mathbb{N}$ hoặc $x \\in \\mathbb{Z}$.',
        symptom: 'Thấy máy tính báo $x_2 = \\frac{1}{2}$ hoặc $x = -3$ liền đếm luôn vào tập $A$.',
        fix: 'Luôn đối chiếu nghiệm trên màn hình Casio với điều kiện $x \\in \\mathbb{N}, \\mathbb{Z}, \\mathbb{Q}$ ở đầu đề bài.',
      },
      {
        mistake: 'Đếm trùng phần tử chung khi hợp hai tập hợp $A \\cup B$.',
        symptom: 'Cộng trực tiếp $n(A) + n(B)$ mà quên trừ $n(A \\cap B)$.',
        fix: 'Liệt kê rõ từng phần tử duy nhất hoặc áp dụng công thức $n(A \\cup B) = n(A) + n(B) - n(A \\cap B)$.',
      },
    ],
  },

  '10-b3-1': {
    topicId: '10-b3-1',
    casioModel: 'Casio fx-580VN X / fx-880BTG',
    modeKey: 'CALC',
    modeLabel: 'MENU 1 (Dùng biến X, Y & phím CALC)',
    defaultVideoUrl: 'https://www.youtube.com/shorts/sniYX54Agbw',
    defaultVideoTitle: 'Kiểm tra điểm thuộc miền nghiệm BPT bậc nhất hai ẩn bằng CALC',
    videoSearchQuery: 'Casio fx 580vn x bat phuong trinh bac nhat hai an toan 10',
    videoNote:
      'Nhập vế trái $ax + by$ với biến X, Y rồi nhấn CALC liên tiếp để kiểm tra nhanh các điểm đáp án A, B, C, D trong đề trắc nghiệm.',
    workedExampleTitle: 'Kiểm tra điểm nào thuộc miền nghiệm BPT $3x - 2y < 5$',
    workedExamplePrompt:
      'Nhập biểu thức $3X - 2Y$ vào màn hình `MENU 1` rồi nhấn `CALC` thử lần lượt $M(2; 1)$ và $N(3; 1)$.',
    keySequence: ['MENU', '1', '3', 'X', '-', '2', 'ALPHA', ')', 'CALC', '2', '=', '1', '='],
    steps: [
      {
        stepTitle: 'Nhập biểu thức hai ẩn 3x - 2y',
        keys: ['MENU', '1', '3', 'X', '-', '2', 'ALPHA', 'Y'],
        screenText: '3X-2Y',
        explanation: 'Dùng phím biến X và phím ALPHA Y (phím ngoặc phải) để tạo biểu thức hai ẩn.',
      },
      {
        stepTitle: 'Thử điểm M(2; 1)',
        keys: ['CALC', '2', '=', '1', '='],
        screenText: '3(2)-2(1) = 4 < 5',
        explanation: 'Kết quả là 4 < 5 (đúng), vậy M(2; 1) thuộc miền nghiệm.',
      },
      {
        stepTitle: 'Thử tiếp điểm N(3; 1) mà không cần nhập lại',
        keys: ['CALC', '3', '=', '1', '='],
        screenText: '3(3)-2(1) = 7 (không < 5)',
        explanation: 'Kết quả 7 không nhỏ hơn 5, loại N(3; 1).',
      },
    ],
    workedExampleResult: '$M(2; 1)$ cho $4 < 5$ (thuộc miền nghiệm); $N(3; 1)$ cho $7 > 5$ (không thuộc miền nghiệm).',
    practiceTask: {
      title: 'Thực hành thử điểm vào BPT bậc nhất hai ẩn',
      prompt:
        'Cho bất phương trình $4x - 5y \\ge 7$. Hãy dùng chế độ `CALC` (nhập biểu thức `4*x - 5*y` hoặc tính trực tiếp) để tính giá trị của vế trái $4x - 5y$ tại điểm $P(3; -1)$ và xác nhận điểm $P$ có thuộc miền nghiệm hay không.',
      recommendedMode: 'CALC',
      answerLabel: 'Giá trị của $4x - 5y$ tại $P(3; -1)$:',
      placeholder: 'Nhập giá trị số',
      acceptedAnswers: ['17'],
      hint: 'Thay x = 3, y = -1 vào 4x - 5y: 4×3 - 5×(-1) = 12 + 5 = 17 ≥ 7 (thuộc miền nghiệm).',
      solutionSteps: 'Trong CALC, nhập 4*(3) - 5*(-1) rồi nhấn =. Màn hình hiện 17. Vì 17 ≥ 7 nên P(3; -1) thuộc miền nghiệm.',
      prefillPreset: { mode: 'CALC', calcExpr: '4*(3) - 5*(-1)' },
    },
    mistakes: [
      {
        mistake: 'Nhầm thứ tự nhập giá trị $X$ và $Y$ khi máy hỏi tuần tự `X?` và `Y?`.',
        symptom: 'Đề cho điểm $M(1; 4)$ nhưng lại nhập $X = 4, Y = 1$ do thói quen bấm nhanh.',
        fix: 'Quan sát kỹ chữ `X?` hay `Y?` hiện ở dòng trên màn hình Casio trước khi ấn `=`.',
      },
      {
        mistake: 'Nhầm giữa bất phương trình có dấu $=$ ($\\le, \\ge$) và dấu ngặt ($<, >$) tại điểm nằm trên bờ.',
        symptom: 'Tính ra vế trái bằng vế phải (ví dụ $5 < 5$) vẫn chọn thuộc miền nghiệm.',
        fix: 'Nếu dấu là $<$ hoặc $>$, giá trị bằng nhau tại bờ KHÔNG thuộc miền nghiệm.',
      },
    ],
  },

  '10-b4-1': {
    topicId: '10-b4-1',
    casioModel: 'Casio fx-580VN X / fx-880BTG',
    modeKey: 'EQN',
    modeLabel: 'MENU 9 → 1 → 2 (Giải hệ PT tìm đỉnh đa giác)',
    defaultVideoUrl: 'https://www.youtube.com/shorts/sniYX54Agbw',
    defaultVideoTitle: 'Casio giải hệ PT tìm đỉnh miền đa giác & tối ưu hàm F(x;y)',
    videoSearchQuery: 'Casio fx 580vn x he bat phuong trinh bac nhat hai an toan 10',
    videoNote:
      'Dùng MENU 9 → 1 → 2 giải hệ phương trình 2 ẩn của các cặp đường thẳng bờ để tìm tọa độ đỉnh đa giác nghiệm, sau đó thay vào F(x;y) = mx + ny.',
    workedExampleTitle: 'Tìm giao điểm của hai đường thẳng bờ $2x + y = 8$ và $x + 2y = 7$, rồi tính $F = 3x + 4y$',
    workedExamplePrompt:
      'Giải hệ $\\begin{cases} 2x + y = 8 \\\\ x + 2y = 7 \\end{cases}$ bằng `MENU 9 → 1 → 2` để lấy đỉnh $A(x; y)$ và tính giá trị $F(A)$.',
    keySequence: ['MENU', '9', '1', '2', '2', '=', '1', '=', '8', '=', '1', '=', '2', '=', '7', '=', '='],
    steps: [
      {
        stepTitle: 'Mở trình giải hệ phương trình bậc nhất 2 ẩn',
        keys: ['MENU', '9', '1', '2'],
        screenText: 'a1x + b1y = c1',
        explanation: 'Nhấn MENU → 9 (Equation/Func) → 1 (Simul Equation) → 2 (2 ẩn).',
      },
      {
        stepTitle: 'Nhập hệ số theo đúng dạng ax + by = c',
        keys: ['2', '=', '1', '=', '8', '=', '1', '=', '2', '=', '7', '='],
        screenText: 'x = 3 | y = 2',
        explanation: 'Nhấn = sau khi nhập xong hệ số, máy trả về x = 3 và nhấn = tiếp trả về y = 2.',
      },
      {
        stepTitle: 'Tính giá trị hàm mục tiêu F(3; 2) = 3x + 4y',
        keys: ['MENU', '1', '3', '×', '3', '+', '4', '×', '2', '='],
        screenText: 'F(3;2) = 17',
        explanation: 'Thay (3; 2) vào F(x; y) được 17.',
      },
    ],
    workedExampleResult: 'Đỉnh đa giác là $A(3; 2)$ và $F(A) = 3(3) + 4(2) = 17$.',
    practiceTask: {
      title: 'Thực hành tìm đỉnh đa giác & tối ưu hàm F(x;y)',
      prompt:
        'Trong bài toán tối ưu lợi nhuận, hai đường bờ ràng buộc cắt nhau tạo thành đỉnh $M$: $\\begin{cases} 3x + 2y = 18 \\\\ x + y = 7 \\end{cases}$. Hãy dùng chế độ `EQN` (Hệ PT 2 ẩn) trên máy tính ảo tìm tọa độ đỉnh $M(x_0; y_0)$, sau đó tính giá trị hàm mục tiêu $F = 5x_0 + 4y_0$.',
      recommendedMode: 'EQN',
      answerLabel: 'Giá trị $F = 5x_0 + 4y_0$ tại đỉnh $M$:',
      placeholder: 'Ví dụ: 32',
      acceptedAnswers: ['32'],
      hint: 'Giải hệ 3x + 2y = 18 và x + y = 7 được x₀ = 4, y₀ = 3. Khi đó F = 5(4) + 4(3) = 32.',
      solutionSteps: 'Chọn EQN → Hệ 2 ẩn, nhập a1=3, b1=2, c1=18; a2=1, b2=1, c2=7 -> x = 4, y = 3. Chuyển CALC tính 5×4 + 4×3 = 32.',
      prefillPreset: { mode: 'EQN' },
    },
    mistakes: [
      {
        mistake: 'Chưa chuyển hệ số tự do $c$ sang VẾ PHẢI trước khi nhập vào `MENU 9 → 1 → 2`.',
        symptom: 'Phương trình đề cho là $2x + y - 8 = 0$ nhưng nhập $c_1 = -8$ thay vì $c_1 = 8$.',
        fix: 'Casio giải hệ theo khuôn $a_1x + b_1y = c_1$, nên luôn chuyển hằng số tự do sang vế phải và đổi dấu.',
      },
      {
        mistake: 'Quên kiểm tra xem giao điểm vừa giải có thỏa mãn các bất phương trình còn lại trong hệ hay không.',
        symptom: 'Lấy giao điểm nằm ngoài miền đa giác nghiệm đi thay vào $F(x;y)$ làm sai GTLN/GTNN.',
        fix: 'Mọi giao điểm giải bằng `MENU 9` đều phải thử lại vào tất cả BPT còn lại của hệ.',
      },
    ],
  },

  '10-b5-1': {
    topicId: '10-b5-1',
    casioModel: 'Casio fx-580VN X / fx-880BTG',
    modeKey: 'CALC',
    modeLabel: 'MENU 1 · Đơn vị góc Deg (Độ) & phím lượng giác',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=HvHcM7rNjSs',
    defaultVideoTitle: 'Tổng hợp cách bấm Casio lượng giác lớp 10 (fx-580VN X)',
    videoSearchQuery: 'Casio fx 580vn x gia tri luong giac goc 0 den 180 toan 10',
    videoNote:
      'Luôn kiểm tra chữ D (Degree - Độ) ở mép trên màn hình máy tính. Với cot α, bấm 1 ÷ tan(α) vì máy tính không có phím cot riêng.',
    workedExampleTitle: 'Tính $A = \\sin 150^\\circ + \\cos 120^\\circ - \\cot 135^\\circ$ và tìm $\\alpha \\in [0^\\circ; 180^\\circ]$ biết $\\cos\\alpha = -\\frac{\\sqrt{3}}{2}$',
    workedExamplePrompt:
      'Chuyển máy sang chế độ Độ (`D`), bấm trực tiếp biểu thức $A$ và dùng `SHIFT cos` (`cos⁻¹`) tìm góc $\\alpha$.',
    keySequence: ['SHIFT', 'MENU', '2', '1', 'sin', '150', ')', '+', 'cos', '120', ')', '-', '1', '÷', 'tan', '135', ')', '='],
    steps: [
      {
        stepTitle: 'Thiết lập đơn vị góc là Độ (Degree)',
        keys: ['SHIFT', 'MENU', '2', '1'],
        screenText: '[D]  Angle Unit: Degree',
        explanation: 'Trên màn hình phải hiện chữ D. Nếu hiện R (Radian) kết quả tính sin 150° sẽ sai hoàn toàn.',
      },
      {
        stepTitle: 'Nhập biểu thức có cot 135° dưới dạng 1/tan(135°)',
        keys: ['sin', '150', ')', '+', 'cos', '120', ')', '-', '1', '÷', 'tan', '135', ')', '='],
        screenText: '1/2 + (-1/2) - (-1) = 1',
        explanation: 'Lưu ý đóng ngoặc sau mỗi góc trước khi thực hiện phép cộng trừ tiếp theo.',
      },
      {
        stepTitle: 'Tìm góc tù α khi biết cos α = -√3/2',
        keys: ['SHIFT', 'cos', '-', '√', '3', '÷', '2', ')', '='],
        screenText: '150°',
        explanation: 'Hàm cos⁻¹ trả về trực tiếp góc thuộc [0°; 180°], nên kết quả chính xác là 150°.',
      },
    ],
    workedExampleResult: '$A = 1$, và góc cần tìm là $\\alpha = 150^\\circ$.',
    practiceTask: {
      title: 'Thực hành tính giá trị lượng giác góc tù (Chế độ DEG)',
      prompt:
        'Đảm bảo máy tính ảo đang ở chế độ `DEG`, hãy tính giá trị của biểu thức $T = 2\\sin 120^\\circ \\cdot \\cos 150^\\circ + \\tan 135^\\circ$.',
      recommendedMode: 'CALC',
      answerLabel: 'Giá trị chính xác của $T$ (số thập phân hoặc phân số):',
      placeholder: 'Ví dụ: -2.5 hoặc -5/2',
      acceptedAnswers: ['-2.5', '-5/2', '-2,5'],
      hint: 'sin(120°) = √3/2, cos(150°) = -√3/2, tan(135°) = -1. Tích 2*(√3/2)*(-√3/2) = -3/2 = -1.5, cộng (-1) được -2.5.',
      solutionSteps: 'Bật chế độ DEG, nhập: 2*sin(120)*cos(150)+tan(135) rồi nhấn =. Kết quả hiển thị là -2.5 (hay -5/2).',
      prefillPreset: { mode: 'CALC', angleUnit: 'DEG', calcExpr: '2*sin(120)*cos(150)+tan(135)' },
    },
    mistakes: [
      {
        mistake: 'Để máy tính ở chế độ Radian (`R`) khi tính các góc theo độ ($120^\\circ, 135^\\circ, 150^\\circ$).',
        symptom: 'Bấm `sin(150)` nhưng màn hình ra `-0.714876...` thay vì `0.5`.',
        fix: 'Luôn kiểm tra ký hiệu `D` trên đỉnh màn hình; nếu là `R` bấm ngay `SHIFT MENU → 2 → 1`.',
      },
      {
        mistake: 'Quên đóng ngoặc sau `sin(30` dẫn đến máy hiểu nhầm `sin(30 + cos(60))`.',
        symptom: 'Bấm `sin(30 + cos(60))` khiến giá trị sai lệch hoàn toàn.',
        fix: 'Mỗi hàm `sin(`, `cos(`, `tan(` tự động mở 1 dấu `(`, phải tự bấm đóng `)` ngay sau số đo góc.',
      },
      {
        mistake: 'Dùng `SHIFT sin` (`sin⁻¹`) khi tìm góc tù $\\alpha \\in (90^\\circ; 180^\\circ)$.',
        symptom: 'Máy chỉ trả ra góc nhọn $\\alpha_0$ (vì $\\sin^{-1}$ chỉ nằm trong $[-90^\\circ; 90^\\circ]$).',
        fix: 'Nếu đề cho $\\alpha$ tù và biết $\\sin\\alpha$, sau khi bấm `sin⁻¹` phải lấy $180^\\circ - \\alpha_0$.',
      },
    ],
  },

  '10-b6-1': {
    topicId: '10-b6-1',
    casioModel: 'Casio fx-580VN X / fx-880BTG',
    modeKey: 'CALC',
    modeLabel: 'MENU 1 · Lưu biến STO (A, B, C) giải tam giác & Heron',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=A15UTysHBIw',
    defaultVideoTitle: 'Casio giải tam giác, Định lí Côsin, Sin và công thức Heron Toán 10',
    videoSearchQuery: 'Casio fx 580vn x he thuc luong trong tam giac toan 10',
    videoNote:
      'Khi giải tam giác có độ dài cạnh là số lẻ căn thức, lưu kết quả trung gian vào các biến A, B, C, D bằng phím STO để không bị sai số làm tròn.',
    workedExampleTitle: 'Cho $\\triangle ABC$ có $b = 8, c = 5, \\widehat{A} = 60^\\circ$. Tính cạnh $a$ và diện tích $S$',
    workedExamplePrompt:
      'Áp dụng Định lí Côsin $a = \\sqrt{b^2 + c^2 - 2bc\\cos A}$ rồi lưu vào biến hoặc tính ngay $S = \\frac{1}{2}bc\\sin A$.',
    keySequence: ['SHIFT', 'MENU', '2', '1', '√', '8', 'x²', '+', '5', 'x²', '-', '2', '×', '8', '×', '5', '×', 'cos', '60', ')', '='],
    steps: [
      {
        stepTitle: 'Tính cạnh a theo Định lí Côsin (ở chế độ Độ D)',
        keys: ['√', '8', 'x²', '+', '5', 'x²', '-', '2', '×', '8', '×', '5', '×', 'cos', '60', ')', '='],
        screenText: 'a = 7',
        explanation: 'Kết quả chính xác là 7. Nếu muốn lưu lại dùng cho định lí Sin, nhấn STO A.',
      },
      {
        stepTitle: 'Tính bán kính R = a / (2 sin A)',
        keys: ['7', '÷', '(', '2', '×', 'sin', '60', ')', ')', '='],
        screenText: 'R = 7√3 / 3 ≈ 4.041',
        explanation: 'Chú ý đặt mẫu 2 sin A vào trong dấu ngoặc đơn để tránh bị chia 2 rồi nhân sin A.',
      },
    ],
    workedExampleResult: 'Cạnh $a = 7$, bán kính ngoại tiếp $R = \\frac{7\\sqrt{3}}{3} \\approx 4{,}04$ và $S = 10\\sqrt{3} \\approx 17{,}32$.',
    practiceTask: {
      title: 'Thực hành tính cạnh & diện tích tam giác',
      prompt:
        'Cho tam giác $ABC$ có $a = 5, b = 6, c = 7$. Dùng máy tính ảo ở chế độ `CALC` áp dụng công thức Heron với nửa chu vi $p = \\frac{5+6+7}{2} = 9$ để tính diện tích $S = \\sqrt{p(p-a)(p-b)(p-c)}$ (làm tròn đến 2 chữ số thập phân).',
      recommendedMode: 'CALC',
      answerLabel: 'Diện tích $S$ (làm tròn 2 chữ số thập phân):',
      placeholder: 'Ví dụ: 14.70',
      acceptedAnswers: ['14.7', '14.70', '14,7', '14,70', '6√6'],
      hint: 'p = 9, tính sqrt(9 * (9 - 5) * (9 - 6) * (9 - 7)) = sqrt(9 * 4 * 3 * 2) = sqrt(216) = 6√6 ≈ 14.6969 -> làm tròn 14.70.',
      solutionSteps: 'Nhập biểu thức sqrt(9*(9-5)*(9-6)*(9-7)) trong chế độ CALC và nhấn =. Kết quả ≈ 14.6969..., làm tròn đến 2 chữ số thập phân là 14.70 (hoặc 14.7).',
      prefillPreset: { mode: 'CALC', angleUnit: 'DEG', calcExpr: 'sqrt(9*(9-5)*(9-6)*(9-7))' },
    },
    mistakes: [
      {
        mistake: 'Bấm $R = a \\div 2 \\sin A$ không có ngoặc ở mẫu.',
        symptom: 'Máy hiểu là $\\frac{a}{2} \\cdot \\sin A$ thay vì $\\frac{a}{2\\sin A}$.',
        fix: 'Dùng phím phân số $\\frac{\\square}{\\square}$ hoặc luôn đóng ngoặc `a ÷ (2 × sin(A))`.',
      },
      {
        mistake: 'Làm tròn cạnh $a$ quá sớm ở bước 1 rồi lấy số gần đúng đi tính góc $B$ hoặc bán kính $R$.',
        symptom: 'Góc tính ra bị lệch vài chục phút hoặc sai đáp số trắc nghiệm ở chữ số thập phân thứ hai.',
        fix: 'Lưu thẳng giá trị chính xác vào phím nhớ `STO A`, `STO B` để tính tiếp.',
      },
    ],
  },

  '10-b7-1': {
    topicId: '10-b7-1',
    casioModel: 'Casio fx-580VN X / fx-880BTG',
    modeKey: 'VECTOR',
    modeLabel: 'MENU 5 (Vector) · Chọn Dim = 2 trong Oxy',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=4VjzoHrYc_g',
    defaultVideoTitle: 'Làm quen chế độ Vector MENU 5 trên Casio fx-580VN X (Toán 10)',
    videoSearchQuery: 'Casio fx 580vn x nhap vecto trong mat phang oxy toan 10',
    videoNote:
      'Trong hình học phẳng lớp 10 (Oxy), luôn chọn số chiều (Dimension) là 2 khi khởi tạo vectơ trong MENU 5.',
    workedExampleTitle: 'Tính độ dài vectơ $\\vec{u} = (-3; 4)$ bằng chế độ `MENU 5` và kiểm tra tính cùng phương với $\\vec{v} = (6; -8)$',
    workedExamplePrompt:
      'Khởi tạo `VctA = (-3; 4)` kích thước `2` trong `MENU 5`, dùng hàm `Abs(VctA)` để lấy độ dài.',
    keySequence: ['MENU', '5', '1', '2', '-3', '=', '4', '=', 'AC', 'SHIFT', '(', 'OPTN', '3', ')', '='],
    steps: [
      {
        stepTitle: 'Tạo vectơ A có 2 tọa độ',
        keys: ['MENU', '5', '1', '2', '-3', '=', '4', '='],
        screenText: 'VctA = [ -3   4 ]',
        explanation: 'Chọn Menu 5 → 1 (VctA) → 2 (2 chiều Oxy) rồi nhập -3 và 4.',
      },
      {
        stepTitle: 'Nhấn AC ra màn hình tính toán vectơ và tính độ dài',
        keys: ['AC', 'SHIFT', '(', 'OPTN', '3', ')', '='],
        screenText: 'Abs(VctA) = 5',
        explanation: 'Phím Abs (SHIFT + mở ngoặc) dùng cho VctA trả về chính xác độ dài √((-3)² + 4²) = 5.',
      },
    ],
    workedExampleResult: 'Độ dài $|\\vec{u}| = 5$; lập tỉ số $\\frac{-3}{6} = \\frac{4}{-8} = -\\frac{1}{2}$ nên $\\vec{u}$ và $\\vec{v}$ cùng phương ngược hướng.',
    practiceTask: {
      title: 'Thực hành tính độ dài vectơ trên chế độ VECTOR',
      prompt:
        'Chuyển máy tính ảo sang chế độ `VECTOR` (`MENU 5`), nhập tọa độ vectơ $\\vec{a} = (5; -12)$. Quan sát bảng kết quả của máy để xác định độ dài $|\\vec{a}|$.',
      recommendedMode: 'VECTOR',
      answerLabel: 'Độ dài $|\\vec{a}|$:',
      placeholder: 'Nhập số nguyên',
      acceptedAnswers: ['13'],
      hint: '|a| = √(5² + (-12)²) = √(25 + 144) = √169 = 13.',
      solutionSteps: 'Mở chế độ VECTOR trên máy ảo, nhập a = (5; -12), máy tự tính |a| = 13.',
      prefillPreset: { mode: 'VECTOR' },
    },
    mistakes: [
      {
        mistake: 'Chọn nhầm kích thước vectơ `Dimension = 3` (của lớp 12 Oxyz) thay vì `2` (lớp 10 Oxy).',
        symptom: 'Máy hiện 3 ô nhập liệu `[x, y, z]` khiến học sinh bỏ trống hoặc nhập sai tọa độ.',
        fix: 'Ở lớp 10 (mặt phẳng $Oxy$), khi máy hỏi `Dimension?` luôn bấm phím `2`.',
      },
      {
        mistake: 'Quên bấm `AC` sau khi nhập xong tọa độ vectơ mà bấm thẳng `OPTN`.',
        symptom: 'Đang ở bảng ma trận nhập liệu nên không thực hiện được phép toán giữa các vectơ.',
        fix: 'Sau khi nhập đủ 2 tọa độ của `VctA`, nhấn `AC` rồi mới gọi `OPTN` để tính.',
      },
    ],
  },

  '10-b8-1': {
    topicId: '10-b8-1',
    casioModel: 'Casio fx-580VN X / fx-880BTG',
    modeKey: 'VECTOR',
    modeLabel: 'MENU 5 · Phép cộng trừ VctA + VctB, Abs(VctA - VctB)',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=4VjzoHrYc_g',
    defaultVideoTitle: 'Tính nhanh tổng hiệu và độ dài tổng hiệu hai vectơ bằng Casio 580',
    videoSearchQuery: 'Casio fx 580vn x tong hieu hai vecto toan 10',
    videoNote:
      'Lưu hai vectơ vào VctA và VctB trong MENU 5 rồi gọi thông qua phím OPTN để tính ngay tọa độ và độ dài |a + b| hoặc |a - b|.',
    workedExampleTitle: 'Cho $\\vec{a} = (2; -1)$ và $\\vec{b} = (1; 5)$. Tính độ dài $|\\vec{a} + \\vec{b}|$',
    workedExamplePrompt:
      'Nhập `VctA = (2; -1)`, `VctB = (1; 5)` trong `MENU 5`, sau đó bấm `Abs(VctA + VctB)`.',
    keySequence: ['MENU', '5', '1', '2', '2', '=', '-1', '=', 'OPTN', '1', '2', '2', '1', '=', '5', '=', 'AC', 'SHIFT', '(', 'OPTN', '3', '+', 'OPTN', '4', ')', '='],
    steps: [
      {
        stepTitle: 'Nhập VctA = (2; -1) và VctB = (1; 5)',
        keys: ['MENU', '5', '1', '2', '2', '=', '-1', '=', 'OPTN', '1', '2', '2'],
        screenText: 'VctA=[2  -1] | VctB=[1  5]',
        explanation: 'Dùng OPTN → 1 (Define Vector) → 2 (VctB) → 2 (2 chiều) để tạo tiếp VctB.',
      },
      {
        stepTitle: 'Tính độ dài tổng hai vectơ',
        keys: ['AC', 'SHIFT', '(', 'OPTN', '3', '+', 'OPTN', '4', ')', '='],
        screenText: 'Abs(VctA+VctB) = 5',
        explanation: 'Vì VctA + VctB = (3; 4) nên độ dài Abs = √(3² + 4²) = 5.',
      },
    ],
    workedExampleResult: '$\\vec{a} + \\vec{b} = (3; 4)$ và độ dài $|\\vec{a} + \\vec{b}| = 5$.',
    practiceTask: {
      title: 'Thực hành tính độ dài hiệu hai vectơ',
      prompt:
        'Dùng chế độ `VECTOR` trên máy tính ảo nhập $\\vec{a} = (7; 2)$ và $\\vec{b} = (3; -1)$. Hãy xác định giá trị độ dài của hiệu hai vectơ $|\\vec{a} - \\vec{b}|$.',
      recommendedMode: 'VECTOR',
      answerLabel: 'Độ dài $|\\vec{a} - \\vec{b}|$:',
      placeholder: 'Nhập số nguyên',
      acceptedAnswers: ['5'],
      hint: 'a - b = (7 - 3; 2 - (-1)) = (4; 3). Độ dài |a - b| = √(4² + 3²) = 5.',
      solutionSteps: 'Tại chế độ VECTOR, nhập a = (7; 2) và b = (3; -1). Máy tự tính a - b = (4; 3) và |a - b| = 5.',
      prefillPreset: { mode: 'VECTOR' },
    },
    mistakes: [
      {
        mistake: 'Tính riêng $|\\vec{a}| + |\\vec{b}|$ rồi tưởng đó là $|\\vec{a} + \\vec{b}|$.',
        symptom: 'Bấm `Abs(VctA) + Abs(VctB)` thay vì `Abs(VctA + VctB)`.',
        fix: 'Độ dài của tổng KHÁC tổng các độ dài; dấu trị tuyệt đối `Abs(...)` phải bao trùm cả biểu thức `VctA + VctB`.',
      },
      {
        mistake: 'Bấm nhầm dấu phép toán hoặc đảo thứ tự `VctB - VctA` khi đề hỏi $\\vec{a} - \\vec{b}$.',
        symptom: 'Các tọa độ của hiệu bị đổi dấu hoàn toàn.',
        fix: 'Kiểm tra kỹ hiển thị `VctA - VctB` trên LCD trước khi ấn `=`.',
      },
    ],
  },

  '10-b9-1': {
    topicId: '10-b9-1',
    casioModel: 'Casio fx-580VN X / fx-880BTG',
    modeKey: 'EQN',
    modeLabel: 'MENU 9 → 1 → 2 (Tìm m, n phân tích vectơ c = ma + nb)',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=Z5CQuO4UNVs',
    defaultVideoTitle: 'Bấm Casio phân tích một vectơ theo hai vectơ không cùng phương',
    videoSearchQuery: 'Casio fx 580vn x phan tich vecto theo hai vecto toan 10',
    videoNote:
      'Để biểu thị $\\vec{c} = m\\vec{a} + n\\vec{b}$ trong tọa độ, lập hệ phương trình 2 ẩn $m, n$ và giải nhanh bằng MENU 9 → 1 → 2.',
    workedExampleTitle: 'Phân tích $\\vec{c} = (5; 1)$ theo $\\vec{a} = (1; -2)$ và $\\vec{b} = (2; 3)$',
    workedExamplePrompt:
      'Giải hệ $\\begin{cases} 1m + 2n = 5 \\\\ -2m + 3n = 1 \\end{cases}$ trong `MENU 9 → 1 → 2` để tìm ngay $m, n$.',
    keySequence: ['MENU', '9', '1', '2', '1', '=', '2', '=', '5', '=', '-2', '=', '3', '=', '1', '=', '='],
    steps: [
      {
        stepTitle: 'Chuyển điều kiện vectơ về hệ phương trình theo m, n',
        keys: ['MENU', '9', '1', '2'],
        screenText: 'a1x + b1y = c1',
        explanation: 'Hoành độ là phương trình 1: aₓ·m + bₓ·n = cₓ; tung độ là phương trình 2.',
      },
      {
        stepTitle: 'Nhập cột tọa độ vectơ a, b và vectơ đích c',
        keys: ['1', '=', '2', '=', '5', '=', '-2', '=', '3', '=', '1', '='],
        screenText: 'x (m) = 13/7 | y (n) = 11/7',
        explanation: 'Chú ý nhập theo CỘT (hoành độ của a, b, c thành hàng 1; tung độ của a, b, c thành hàng 2).',
      },
    ],
    workedExampleResult: '$\\vec{c} = \\frac{13}{7}\\vec{a} + \\frac{11}{7}\\vec{b}$.',
    practiceTask: {
      title: 'Thực hành phân tích vectơ qua hệ phương trình',
      prompt:
        'Cho $\\vec{a} = (2; 1)$, $\\vec{b} = (1; -3)$ và $\\vec{c} = (7; 0)$. Biết $\\vec{c} = m\\vec{a} + n\\vec{b}$. Dùng chế độ `EQN` (Hệ PT 2 ẩn) tìm cặp số $(m; n)$, rồi tính tổng $m + n$.',
      recommendedMode: 'EQN',
      answerLabel: 'Tổng $m + n$ bằng:',
      placeholder: 'Nhập số nguyên',
      acceptedAnswers: ['4'],
      hint: 'Lập hệ: 2m + 1n = 7 và 1m - 3n = 0 -> m = 3, n = 1. Tổng m + n = 4.',
      solutionSteps: 'Trong EQN hệ 2 ẩn, nhập (2, 1, 7) và (1, -3, 0). Máy giải ra x = m = 3 và y = n = 1. Do đó m + n = 4.',
      prefillPreset: { mode: 'EQN' },
    },
    mistakes: [
      {
        mistake: 'Nhập nhầm HÀNG của hai vectơ thay vì tách riêng phương trình hoành độ và tung độ.',
        symptom: 'Nhập `x_a m + y_a n = x_c` (trộn lẫn hoành độ và tung độ vào cùng 1 phương trình).',
        fix: 'Luôn ghi rõ: Phương trình 1 toàn HOÀNH ĐỘ ($x_a m + x_b n = x_c$); Phương trình 2 toàn TUNG ĐỘ ($y_a m + y_b n = y_c$).',
      },
      {
        mistake: 'Máy báo `Infinite Sol` hoặc `No Solution` mà không nhận ra $\\vec{a}, \\vec{b}$ đang cùng phương.',
        symptom: 'Hoảng hốt tưởng máy lỗi khi bấm `MENU 9` giải hệ 2 vectơ.',
        fix: 'Khi hệ vô nghiệm/vô số nghiệm chứng tỏ hai vectơ gốc $\\vec{a}, \\vec{b}$ CÙNG PHƯƠNG nên không lập thành cơ sở phân tích.',
      },
    ],
  },

  '10-b10-1': {
    topicId: '10-b10-1',
    casioModel: 'Casio fx-580VN X / fx-880BTG',
    modeKey: 'VECTOR',
    modeLabel: 'MENU 5 (Vector) & MENU 1 (Tính nhanh tọa độ)',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=4VjzoHrYc_g',
    defaultVideoTitle: 'Tính tọa độ điểm, trung điểm, trọng tâm trong Oxy bằng Casio 580',
    videoSearchQuery: 'Casio fx 580vn x toa do trung diem trong tam oxy toan 10',
    videoNote:
      'Sử dụng biến nhớ hoặc phép toán vectơ trong MENU 5 để tìm nhanh điểm thứ tư của hình bình hành: D = A + C - B.',
    workedExampleTitle: 'Cho $A(1; 4), B(-2; 3), C(5; -1)$. Tìm tọa độ đỉnh $D$ để $ABCD$ là hình bình hành',
    workedExamplePrompt:
      'Nhớ công thức nhanh $D = A + C - B$ (tức $\\vec{OD} = \\vec{OA} + \\vec{OC} - \\vec{OB}$) và bấm trực tiếp trong `MENU 5`.',
    keySequence: ['MENU', '5', '1', '2', '1', '=', '4', '=', 'OPTN', '1', '2', '2', '-2', '=', '3', '=', 'OPTN', '1', '3', '2', '5', '=', '-1', '='],
    steps: [
      {
        stepTitle: 'Nhập tọa độ A, B, C vào VctA, VctB, VctC',
        keys: ['MENU', '5', '1', '2'],
        screenText: 'VctA=[1 4] VctB=[-2 3] VctC=[5 -1]',
        explanation: 'Mỗi điểm xem như một vectơ bán kính có cùng tọa độ (Dim = 2).',
      },
      {
        stepTitle: 'Bấm VctA + VctC - VctB',
        keys: ['AC', 'OPTN', '3', '+', 'OPTN', '5', '-', 'OPTN', '4', '='],
        screenText: 'Ans = [ 8   0 ]',
        explanation: 'Hoành độ 1 + 5 - (-2) = 8; tung độ 4 + (-1) - 3 = 0. Vậy D(8; 0).',
      },
    ],
    workedExampleResult: 'Đỉnh thứ tư hình bình hành $ABCD$ là $D(8; 0)$.',
    practiceTask: {
      title: 'Thực hành tìm trọng tâm & đỉnh hình bình hành',
      prompt:
        'Cho tam giác $ABC$ có $A(2; -3), B(4; 5), C(6; 4)$. Hãy dùng chế độ `CALC` trên máy tính ảo tính hoành độ $x_G = \\frac{x_A + x_B + x_C}{3}$ và tung độ $y_G = \\frac{y_A + y_B + y_C}{3}$ của trọng tâm $G$, sau đó tính tổng $x_G + y_G$.',
      recommendedMode: 'CALC',
      answerLabel: 'Giá trị $x_G + y_G$:',
      placeholder: 'Nhập số nguyên',
      acceptedAnswers: ['6'],
      hint: 'x_G = (2 + 4 + 6)/3 = 4; y_G = (-3 + 5 + 4)/3 = 2. Tổng x_G + y_G = 4 + 2 = 6.',
      solutionSteps: 'Trong CALC bấm (2+4+6)/3 = 4 và (-3+5+4)/3 = 2. Vậy G(4; 2), suy ra x_G + y_G = 6.',
      prefillPreset: { mode: 'CALC', calcExpr: '(2+4+6)/3 + (-3+5+4)/3' },
    },
    mistakes: [
      {
        mistake: 'Nhầm thứ tự đỉnh hình bình hành $ABCD$ dẫn đến bấm $A + B - C$ thay vì $A + C - B$.',
        symptom: 'Tạo ra điểm đối xứng sai cạnh chéo khi đề ghi $ABCD$ hay $ABDC$.',
        fix: 'Hai đỉnh đối diện nhau trên đường chéo mang dấu CỘNG ($A+C$), đỉnh đối diện với $D$ mang dấu TRỪ ($-B$).',
      },
      {
        mistake: 'Chia cho $2$ thay vì chia cho $3$ khi tính tọa độ trọng tâm tam giác.',
        symptom: 'Bấm $(x_A + x_B + x_C) \\div 2$ theo quán tính công thức trung điểm.',
        fix: 'Trung điểm có 2 đỉnh chia 2; trọng tâm tam giác có 3 đỉnh chia 3.',
      },
    ],
  },

  '10-b11-1': {
    topicId: '10-b11-1',
    casioModel: 'Casio fx-580VN X / fx-880BTG',
    modeKey: 'VECTOR',
    modeLabel: 'MENU 5 → OPTN (Dot Product & Angle)',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=Z5CQuO4UNVs',
    defaultVideoTitle: 'Casio tính tích vô hướng & góc giữa hai vectơ lớp 10 (fx-580VN X)',
    videoSearchQuery: 'Casio fx 580vn x tich vo huong goc giua hai vecto toan 10',
    videoNote:
      'Trong MENU 5, nhấn OPTN → 2 để lấy lệnh Dot Product (tích vô hướng) và OPTN → ▼ → 3 để lấy lệnh Angle (góc giữa hai vectơ).',
    workedExampleTitle: 'Cho $\\vec{a} = (1; 2)$ và $\\vec{b} = (3; -1)$. Tính tích vô hướng $\\vec{a}\\cdot\\vec{b}$ và góc $(\\vec{a}, \\vec{b})$',
    workedExamplePrompt:
      'Nhập `VctA = (1; 2)` và `VctB = (3; -1)` trong `MENU 5`, gọi `VctA • VctB` và `Angle(VctA, VctB)`.',
    keySequence: ['MENU', '5', '1', '2', '1', '=', '2', '=', 'OPTN', '1', '2', '2', '3', '=', '-1', '=', 'AC', 'OPTN', '3', 'OPTN', '▼', '2', 'OPTN', '4', '='],
    steps: [
      {
        stepTitle: 'Tính tích vô hướng bằng lệnh Dot Product',
        keys: ['AC', 'OPTN', '3', 'OPTN', '▼', '2', 'OPTN', '4', '='],
        screenText: 'VctA • VctB = 1',
        explanation: 'Kết quả 1·3 + 2·(-1) = 1.',
      },
      {
        stepTitle: 'Tính góc giữa hai vectơ (chế độ Độ D)',
        keys: ['OPTN', '▼', '3', 'OPTN', '3', 'SHIFT', ')', 'OPTN', '4', ')', '='],
        screenText: 'Angle(VctA,VctB) = 81.8698°',
        explanation: 'Dùng dấu phẩy (SHIFT + ngoặc phải) để ngăn cách VctA và VctB trong hàm Angle.',
      },
    ],
    workedExampleResult: '$\\vec{a} \\cdot \\vec{b} = 1$ và góc $(\\vec{a}, \\vec{b}) \\approx 81{,}87^\\circ$ ($81^\\circ 52\'$).',
    practiceTask: {
      title: 'Thực hành tính tích vô hướng & góc trên chế độ VECTOR',
      prompt:
        'Bật chế độ `VECTOR` và đơn vị góc `DEG` trên máy tính ảo, nhập $\\vec{a} = (1; \\sqrt{3})$ (gợi ý thử trước với cặp số nguyên $\\vec{a} = (3; 4)$ và $\\vec{b} = (4; -3)$ để kiểm tra góc vuông!). Hãy nhập $\\vec{a} = (2; 2)$ và $\\vec{b} = (0; 5)$, cho biết góc giữa $\\vec{a}$ và $\\vec{b}$ bằng bao nhiêu độ?',
      recommendedMode: 'VECTOR',
      answerLabel: 'Góc $(\\vec{a}, \\vec{b})$ theo độ ($^\\circ$):',
      placeholder: 'Nhập số đo độ',
      acceptedAnswers: ['45', '45°'],
      hint: 'a = (2; 2) và b = (0; 5): a·b = 10, |a| = 2√2, |b| = 5 -> cos φ = 10/(10√2) = √2/2 -> φ = 45°.',
      solutionSteps: 'Chuyển sang chế độ VECTOR trên máy ảo (đơn vị DEG), nhập a = (2; 2) và b = (0; 5). Máy tính hiển thị ngay Tích vô hướng = 10 và Góc = 45°.',
      prefillPreset: { mode: 'VECTOR', angleUnit: 'DEG' },
    },
    mistakes: [
      {
        mistake: 'Bấm nhầm dấu nhân thường `×` giữa `VctA` và `VctB` thay vì dấu chấm `•` (`Dot Product`).',
        symptom: 'Máy báo lỗi `Syntax ERROR` hoặc `Math ERROR` vì không có phép nhân hai vectơ thông thường.',
        fix: 'Phải vào `OPTN → ▼ → 2` để lấy dấu chấm tích vô hướng `•`.',
      },
      {
        mistake: 'Quên chuyển đơn vị góc sang Độ (`D`) khi dùng hàm `Angle(VctA, VctB)`.',
        symptom: 'Đang cần độ ($45^\\circ$) nhưng máy hiện `0.785398` (đơn vị Radian $\\frac{\\pi}{4}$).',
        fix: 'Nhấn `SHIFT MENU → 2 → 1` để chọn Degree trước khi dùng lệnh `Angle`.',
      },
    ],
  },

  '10-b12-1': {
    topicId: '10-b12-1',
    casioModel: 'Casio fx-580VN X / fx-880BTG',
    modeKey: 'CALC',
    modeLabel: 'MENU 1 · SHIFT MENU → 3 (Number Format: Fix / Sci)',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=lO1cy2_SDK0',
    defaultVideoTitle: 'Casio quy tròn số gần đúng với độ chính xác cho trước (Toán 10)',
    videoSearchQuery: 'Casio fx 580vn x quy tron so gan dung sai so toan 10',
    videoNote:
      'Sử dụng tính năng Fix (SHIFT MENU → 3 → 1) để làm tròn nhanh phần thập phân hoặc tính sai số tương đối δ = d / |a|.',
    workedExampleTitle: 'Quy tròn số gần đúng $a = 3{,}1415926$ với độ chính xác $d = 0{,}005$ và tính sai số tương đối ước lượng',
    workedExamplePrompt:
      'Độ chính xác $d = 0{,}005$ ở hàng phần nghìn $\\implies$ quy tròn đến hàng phần trăm (`Fix 2`), sau đó tính $\\frac{d}{|a|}$ theo phần trăm.',
    keySequence: ['SHIFT', 'MENU', '3', '1', '2', '3.1415926', '=', 'SHIFT', 'MENU', '3', '3', '1'],
    steps: [
      {
        stepTitle: 'Xác định hàng quy tròn (trước hàng khác 0 đầu tiên của d)',
        keys: ['SHIFT', 'MENU', '3', '1', '2'],
        screenText: 'Fix 2: 3.14',
        explanation: 'd = 0.005 có chữ số khác 0 đầu tiên ở hàng phần nghìn -> làm tròn đến hàng phần trăm (2 chữ số thập phân = Fix 2).',
      },
      {
        stepTitle: 'Đưa máy về Normal (Norm 1) sau khi xong',
        keys: ['SHIFT', 'MENU', '3', '3', '1'],
        screenText: 'Norm 1',
        explanation: 'Nếu không trả về Norm, mọi phép tính về sau đều bị ép còn 2 chữ số thập phân!',
      },
    ],
    workedExampleResult: 'Số quy tròn là $3{,}14$; sai số tương đối không vượt quá $\\frac{0{,}005}{3{,}1415926} \\approx 0{,}16\\%$.',
    practiceTask: {
      title: 'Thực hành tính sai số tương đối trên CALC',
      prompt:
        'Chiều dài một cây cầu đo được là $\\bar{a} = 152{,}4\\text{ m} \\pm 0{,}3\\text{ m}$. Hãy dùng máy tính ảo ở chế độ `CALC` tính ước lượng sai số tương đối $\\delta_a \\le \\frac{d}{|a|} \\times 100\\%$ (làm tròn đến 2 chữ số thập phân, ví dụ `0.20`).',
      recommendedMode: 'CALC',
      answerLabel: 'Sai số tương đối tính theo % (làm tròn 2 chữ số thập phân):',
      placeholder: 'Ví dụ: 0.20',
      acceptedAnswers: ['0.2', '0.20', '0,2', '0,20'],
      hint: 'Tính (0.3 / 152.4) * 100 ≈ 0.19685% -> làm tròn 2 chữ số thập phân là 0.20.',
      solutionSteps: 'Nhập (0.3 / 152.4) * 100 rồi nhấn =. Kết quả 0.19685... làm tròn 2 chữ số thập phân là 0.20%.',
      prefillPreset: { mode: 'CALC', calcExpr: '(0.3 / 152.4) * 100' },
    },
    mistakes: [
      {
        mistake: 'Làm tròn đúng ngay tới hàng của độ chính xác $d$ (thay vì làm tròn đến hàng liền trước bên trái).',
        symptom: 'Thấy $d = 0{,}005$ liền bật `Fix 3` thay vì `Fix 2`.',
        fix: 'Quy tắc SGK KNTT: chữ số khác $0$ đầu tiên của $d$ ở hàng nào thì quy tròn đến hàng LỚN HƠN liền kề bên trái (chữ số $5$ hàng phần nghìn $\\to$ quy tròn đến hàng phần trăm).',
      },
      {
        mistake: 'Quên tắt chế độ `Fix` sau khi giải xong bài toán quy tròn.',
        symptom: 'Các bài tập lượng giác/xác suất phía sau bị làm tròn mất độ chính xác.',
        fix: 'Luôn khôi phục `SHIFT MENU → 3 → 3 → 1` (`Norm 1`) ngay sau khi xong.',
      },
    ],
  },

  '10-b13-1': {
    topicId: '10-b13-1',
    casioModel: 'Casio fx-580VN X / fx-880BTG',
    modeKey: 'STATS',
    modeLabel: 'MENU 6 → 1 (1-Variable) · Bật/tắt cột tần số FREQ',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=CeinmGTa4zo',
    defaultVideoTitle: 'Bấm máy tính số trung bình, trung vị, tứ phân vị Q1, Q2, Q3 (Casio 580)',
    videoSearchQuery: 'Casio fx 580vn x tinh so trung binh trung vi tu phan vi toan 10',
    videoNote:
      'Máy Casio fx-580VN X tự động xuất trực tiếp x̄ (trung bình), Q₁, Med (trung vị Q₂), và Q₃ trong phần OPTN → 2 (1-Variable Calc)!',
    workedExampleTitle: 'Tìm $\\bar{x}, Q_1, Q_2, Q_3$ cho mẫu số liệu điểm kiểm tra: $5, 6, 7, 7, 8, 8, 9, 10$',
    workedExamplePrompt:
      'Nhập dãy 8 số liệu vào `MENU 6 → 1` và đọc kết quả thống kê 1 biến.',
    keySequence: ['MENU', '6', '1', '5', '=', '6', '=', '7', '=', '7', '=', '8', '=', '8', '=', '9', '=', '10', '=', 'OPTN', '2'],
    steps: [
      {
        stepTitle: 'Mở Thống kê 1 biến và nhập từng giá trị x',
        keys: ['MENU', '6', '1', '5', '=', '6', '...'],
        screenText: '1-Variable: x1=5 ... x8=10',
        explanation: 'Nếu bảng có nhiều giá trị lặp lại, bật cột tần số bằng SHIFT MENU → ▼ → 3 (Statistics) → 1 (On).',
      },
      {
        stepTitle: 'Xem bảng kết quả và cuộn xuống trang 3',
        keys: ['OPTN', '2', '▼', '▼'],
        screenText: 'x̄=7.5 | Q1=6.5 | Med=7.5 | Q3=8.5',
        explanation: 'Mũi tên xuống ▼ sẽ hiển thị minX, Q1, Med (chính là Q2), Q3, maxX.',
      },
    ],
    workedExampleResult: '$\\bar{x} = 7{,}5$; $Q_1 = 6{,}5$; $Q_2 = \\text{Med} = 7{,}5$; $Q_3 = 8{,}5$.',
    practiceTask: {
      title: 'Thực hành tính Trung bình và Tứ phân vị trên STATS',
      prompt:
        'Chuyển máy tính ảo sang chế độ `STATS` (`MENU 6`), nhập mẫu số liệu: `4, 6, 7, 8, 9, 10, 12`. Đọc giá trị Trung vị ($Q_2$) và Tứ phân vị thứ ba ($Q_3$) rồi tính tổng $Q_2 + Q_3$.',
      recommendedMode: 'STATS',
      answerLabel: 'Tổng $Q_2 + Q_3$:',
      placeholder: 'Nhập một số',
      acceptedAnswers: ['18'],
      hint: 'Dãy có 7 phần tử đã sắp xếp: 4, 6, 7, [8], 9, 10, 12. Trung vị Q₂ = 8; nửa trên gồm (9, 10, 12) có Q₃ = 10 -> Q₂ + Q₃ = 18.',
      solutionSteps: 'Mở STATS trên máy ảo, nhập 4, 6, 7, 8, 9, 10, 12 (tần số đều là 1). Đọc kết quả Med (Q₂) = 8 và Q₃ = 10, suy ra Q₂ + Q₃ = 18.',
      prefillPreset: { mode: 'STATS' },
    },
    mistakes: [
      {
        mistake: 'Còn sót cột tần số `FREQ` từ bài trước (hoặc nhập sai tần số) khi nhập bảng số liệu mới.',
        symptom: 'Số mẫu `n` trên máy hiện gấp nhiều lần số phần tử thực tế, dẫn đến $\\bar{x}$ sai hoàn toàn.',
        fix: 'Luôn kiểm tra chỉ số `n` trong `OPTN → 2`; nếu dữ liệu không lặp theo bảng tần số hãy tắt `FREQ` (`SHIFT MENU → ▼ → 3 → 2`).',
      },
      {
        mistake: 'Không xóa dữ liệu cũ trong bảng trước khi bấm bài mới (nếu mở lại `MENU 6 → 1` trực tiếp bằng `OPTN → 3 Data`).',
        symptom: 'Số lượng `n` cộng dồn cả bài cũ lẫn bài mới.',
        fix: 'Luôn nhấn `MENU 6 → 1` để reset sạch bảng thống kê mỗi khi bắt đầu bài mới.',
      },
    ],
  },

  '10-b14-1': {
    topicId: '10-b14-1',
    casioModel: 'Casio fx-580VN X / fx-880BTG',
    modeKey: 'STATS',
    modeLabel: 'MENU 6 → 1 · Phân biệt σ²x (Phương sai SGK) và s²x',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=dZKfA_-S5_0',
    defaultVideoTitle: 'Casio 580VN X tính phương sai, độ lệch chuẩn, khoảng tứ phân vị Toán 10',
    videoSearchQuery: 'Casio fx 580vn x phuong sai do lech chuan toan 10',
    videoNote:
      'Cực kỳ quan trọng: Trong chương trình SGK Toán 10 KNTT, phương sai là σ²x và độ lệch chuẩn là σx (chia cho n), KHÔNG lấy s²x hay sx (chia cho n-1)!',
    workedExampleTitle: 'Tính phương sai $s^2$ (SGK) và độ lệch chuẩn $s$ của mẫu $2, 4, 6, 8, 10$',
    workedExamplePrompt:
      'Nhập 5 số vào `MENU 6 → 1`, mở `OPTN → 2` và đọc dòng `σ²x` và `σx`.',
    keySequence: ['MENU', '6', '1', '2', '=', '4', '=', '6', '=', '8', '=', '10', '=', 'OPTN', '2'],
    steps: [
      {
        stepTitle: 'Nhập 5 số liệu vào chế độ Thống kê 1 biến',
        keys: ['MENU', '6', '1', '2', '=', '4', '=', '6', '=', '8', '=', '10', '='],
        screenText: 'x̄ = 6 | n = 5',
        explanation: 'Máy tự tính giá trị trung bình x̄ = 6.',
      },
      {
        stepTitle: 'Đọc đúng kí hiệu σ²x và σx (KHÔNG đọc s²x, sx)',
        keys: ['OPTN', '2'],
        screenText: 'σ²x = 8 | σx ≈ 2.8284',
        explanation: 'σ²x = [(2-6)²+(4-6)²+0+4+16]/5 = 40/5 = 8; σx = √8 ≈ 2.83.',
      },
    ],
    workedExampleResult: 'Phương sai mẫu (SGK Toán 10) là $\\sigma^2 = 8$, độ lệch chuẩn là $\\sigma = \\sqrt{8} \\approx 2{,}83$, khoảng biến thiên $R = 10 - 2 = 8$.',
    practiceTask: {
      title: 'Thực hành tính Phương sai SGK Toán 10',
      prompt:
        'Dùng chế độ `STATS` trên máy tính ảo nhập mẫu số liệu: `1, 3, 5, 7, 9`. Hãy đọc giá trị **phương sai $\\sigma^2_x$** theo chuẩn SGK Toán 10 (chia cho $n = 5$).',
      recommendedMode: 'STATS',
      answerLabel: 'Phương sai $\\sigma^2_x$ của mẫu số liệu:',
      placeholder: 'Nhập số nguyên',
      acceptedAnswers: ['8'],
      hint: 'Trung bình x̄ = 5. Tổng bình phương độ lệch: (1-5)² + (3-5)² + 0 + (7-5)² + (9-5)² = 16 + 4 + 0 + 4 + 16 = 40. Chia n = 5 được σ²x = 8.',
      solutionSteps: 'Mở STATS trên máy ảo, nhập 1, 3, 5, 7, 9. Nhìn vào mục Phương sai σ²x (KHÔNG nhìn s²x = 10!), giá trị đúng là 8.',
      prefillPreset: { mode: 'STATS' },
    },
    mistakes: [
      {
        mistake: 'Đọc nhầm dòng `s²x` hoặc `sx` (chia $n - 1$) thay vì `σ²x` và `σx` (chia $n$).',
        symptom: 'Với mẫu `1, 3, 5, 7, 9`, đọc ra `10` thay vì `8`, làm lệch toàn bộ đáp án trắc nghiệm.',
        fix: 'Trong SGK Toán 10 KNTT, luôn lấy kí hiệu chữ Hy Lạp sigma: `σ²x` (phương sai) và `σx` (độ lệch chuẩn).',
      },
      {
        mistake: 'Quên điều kiện phát hiện giá trị bất thường (ngoại lệ): $x < Q_1 - 1{,}5\\Delta_Q$ hoặc $x > Q_3 + 1{,}5\\Delta_Q$.',
        symptom: 'Chỉ nhìn cảm quan giá trị lớn nhất/nhỏ nhất mà không kiểm tra ngưỡng $1{,}5\\Delta_Q$.',
        fix: 'Sau khi đọc $Q_1, Q_3$ từ máy tính, bấm `Q3 - Q1` tìm $\\Delta_Q$ rồi tính cụ thể 2 ngưỡng chặn.',
      },
    ],
  },

  '10-b15-1': {
    topicId: '10-b15-1',
    casioModel: 'Casio fx-580VN X / fx-880BTG',
    modeKey: 'TABLE',
    modeLabel: 'MENU 8 (Bảng giá trị f(x)) & CALC tìm Tập xác định',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=fgl6IzANU-U',
    defaultVideoTitle: 'Dùng Bảng giá trị MENU 8 khảo sát sự biến thiên hàm số (Toán 10)',
    videoSearchQuery: 'Casio fx 580vn x khao sat ham so bang gia tri toan 10',
    videoNote:
      'Sử dụng MENU 8 (Table) để kiểm tra chiều tăng/giảm (đồng biến, nghịch biến) trên khoảng K và phát hiện điểm làm hàm số không xác định (Error).',
    workedExampleTitle: 'Kiểm tra tính đồng biến/nghịch biến của $f(x) = x^2 - 4x + 5$ trên $(2; +\\infty)$',
    workedExamplePrompt:
      'Vào `MENU 8`, nhập $f(x) = x^2 - 4x + 5$ với `Start = 2`, `End = 6`, `Step = 0.5`.',
    keySequence: ['MENU', '8', 'x²', '-', '4', 'x', '+', '5', '=', '=', '2', '=', '6', '=', '0.5', '=', '='],
    steps: [
      {
        stepTitle: 'Nhập hàm f(x) và khoảng khảo sát [2; 6]',
        keys: ['MENU', '8', 'x²', '-', '4', 'x', '+', '5', '=', '=', '2', '=', '6', '=', '0.5', '='],
        screenText: 'x=2→1 | x=2.5→1.25 | x=3→2 | x=4→5',
        explanation: 'Quan sát cột f(x) thấy khi x tăng từ 2 đến 6 thì giá trị f(x) tăng liên tục -> hàm số đồng biến.',
      },
      {
        stepTitle: 'Kiểm tra điểm nghi ngờ thuộc Tập xác định bằng CALC',
        keys: ['MENU', '1', '√', 'x', '-', '3', 'CALC', '2', '='],
        screenText: 'Math ERROR (tại x=2)',
        explanation: 'Nếu CALC trả về Math ERROR, giá trị x đó KHÔNG thuộc tập xác định của hàm số.',
      },
    ],
    workedExampleResult: 'Trên $(2; +\\infty)$, $f(x)$ tăng đều nên ĐỒNG BIẾN; điểm nào báo `Math ERROR` nằm ngoài tập xác định.',
    practiceTask: {
      title: 'Thực hành lập bảng giá trị hàm số bậc nhất từng khúc / căn thức',
      prompt:
        'Cho hàm số $f(x) = \\sqrt{2x - 4} + x$. Dùng chế độ `TABLE` (hoặc `CALC`) trên máy tính ảo để tính giá trị của hàm số tại $x = 10$.',
      recommendedMode: 'TABLE',
      answerLabel: 'Giá trị của $f(10)$:',
      placeholder: 'Nhập số nguyên',
      acceptedAnswers: ['14'],
      hint: 'f(10) = √(2×10 - 4) + 10 = √16 + 10 = 4 + 10 = 14.',
      solutionSteps: 'Mở TABLE nhập sqrt(2*x - 4) + x, Start = 2, End = 10, Step = 2 (hoặc dùng CALC x = 10). Đọc dòng x = 10 thấy f(10) = 14.',
      prefillPreset: { mode: 'CALC', calcExpr: 'sqrt(2*x - 4) + x', calcX: '10' },
    },
    mistakes: [
      {
        mistake: 'Chọn bước nhảy `Step` quá lớn (ví dụ `Step = 5`) khi quét bảng giá trị trên khoảng hẹp.',
        symptom: 'Bỏ sót khoảng đổi chiều biến thiên hoặc bỏ lỡ điểm làm mẫu bằng $0$.',
        fix: 'Với khoảng $[a; b]$, thường đặt `Step = (b - a) / 20` để thu đủ ~21 điểm quan sát mịn.',
      },
      {
        mistake: 'Thấy 2 điểm đầu cuối $f(a) < f(b)$ liền kết luận hàm đồng biến trên $[a; b]$.',
        symptom: 'Hàm giảm rồi tăng lại nhưng $f(b)$ vẫn lớn hơn $f(a)$ gây kết luận sai.',
        fix: 'Phải nhìn TOÀN BỘ cột $f(x)$ trong Table đảm bảo tăng ngặt qua từng bước liên tiếp.',
      },
    ],
  },

  '10-b16-1': {
    topicId: '10-b16-1',
    casioModel: 'Casio fx-580VN X / fx-880BTG',
    modeKey: 'EQN',
    modeLabel: 'MENU 9 → 2 → 2 (Đọc trực tiếp Đỉnh Parabol) & Hệ 3 ẩn',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=TBmPpygQGqA',
    defaultVideoTitle: 'Casio fx-580VN X tìm Đỉnh Parabol & xác định hàm số bậc hai (Toán 10)',
    videoSearchQuery: 'Casio fx 580vn x tim dinh parabol ham so bac hai toan 10',
    videoNote:
      'Tính năng cực hay của fx-580VN X: Sau khi giải ax²+bx+c=0 ở MENU 9 → 2 → 2, nhấn thêm = để máy hiển thị trực tiếp tọa độ Đỉnh (Minimum hoặc Maximum)!',
    workedExampleTitle: 'Tìm tọa độ đỉnh Parabol $(P): y = 2x^2 - 8x + 11$ và lập $(P)$ qua 3 điểm',
    workedExamplePrompt:
      'Vào `MENU 9 → 2 → 2` nhập `2, -8, 11`, bỏ qua 2 nghiệm phức (`i`) để xem ngay đỉnh cực tiểu.',
    keySequence: ['MENU', '9', '2', '2', '2', '=', '-8', '=', '11', '=', '=', '=', '='],
    steps: [
      {
        stepTitle: 'Nhập hệ số a, b, c của hàm bậc hai',
        keys: ['MENU', '9', '2', '2', '2', '=', '-8', '=', '11', '='],
        screenText: 'x1=2+...i | x2=2-...i',
        explanation: 'Khi Δ < 0, máy hiện nghiệm ảo i (tức Parabol không cắt trục Ox). Nhấn tiếp dấu =.',
      },
      {
        stepTitle: 'Đọc tọa độ đỉnh và giá trị GTNN / GTLN',
        keys: ['=', '='],
        screenText: 'Min of y=2x²-8x+11: x=2 | y=3',
        explanation: 'Máy trả thẳng hoành độ đỉnh x = 2 và tung độ đỉnh y = 3 (Min = 3 vì a = 2 > 0).',
      },
    ],
    workedExampleResult: 'Đỉnh Parabol $I(2; 3)$, trục đối xứng $x = 2$, giá trị nhỏ nhất $y_{\\min} = 3$.',
    practiceTask: {
      title: 'Thực hành tìm tung độ đỉnh Parabol bằng EQN bậc 2',
      prompt:
        'Cho hàm số bậc hai $y = -x^2 + 6x - 4$. Dùng chế độ `EQN` (Phương trình bậc 2) trên máy tính ảo nhập $a = -1, b = 6, c = -4$ để máy tính xuất tọa độ đỉnh $I(x_I; y_I)$ của Parabol. Giá trị cực đại (tung độ đỉnh $y_I$) bằng bao nhiêu?',
      recommendedMode: 'EQN',
      answerLabel: 'Tung độ đỉnh $y_I$ (Giá trị lớn nhất):',
      placeholder: 'Nhập số nguyên',
      acceptedAnswers: ['5'],
      hint: 'Hoành độ đỉnh x_I = -b/(2a) = -6/(-2) = 3. Thay x = 3 vào: -(3)² + 6(3) - 4 = -9 + 18 - 4 = 5.',
      solutionSteps: 'Mở EQN → Bậc 2 trên máy ảo, nhập a = -1, b = 6, c = -4. Phần thông tin Parabol ở dưới hiển thị Đỉnh I(3; 5), đạt Giá trị lớn nhất y = 5.',
      prefillPreset: { mode: 'EQN' },
    },
    mistakes: [
      {
        mistake: 'Thấy màn hình hiện nghiệm phức `i` liền tưởng đề sai hoặc Parabol không có đỉnh.',
        symptom: 'Bấm `AC` thoát ngay khi thấy `2 + √6/2 i` mà không ấn tiếp `=`.',
        fix: 'Đỉnh Parabol LUÔN tồn tại kể cả khi phương trình vô nghiệm! Cứ bấm tiếp `=` sau phần nghiệm để máy hiện `Min/Max` của $x$ và $y$.',
      },
      {
        mistake: 'Đảo dấu hoặc thiếu hệ số khi tìm Parabol qua đỉnh $I(x_0; y_0)$ và 1 điểm bằng hệ 3 ẩn.',
        symptom: 'Nhập phương trình trục đối xứng $-\\frac{b}{2a} = x_0$ thành $2a x_0 - b = 0$ sai dấu.',
        fix: 'Phương trình trục đối xứng $-\\frac{b}{2a} = x_0 \\iff 2x_0 a + 1b + 0c = 0$ (cùng dấu cộng!).',
      },
    ],
  },

  '10-b17-1': {
    topicId: '10-b17-1',
    casioModel: 'Casio fx-580VN X / fx-880BTG',
    modeKey: 'INEQ',
    modeLabel: 'MENU A → 2 (Giải Bất phương trình bậc hai)',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=NN64mfEETY8',
    defaultVideoTitle: 'Giải nhanh bất phương trình bậc 2 bằng Casio fx-580VN X (MENU A)',
    videoSearchQuery: 'Casio fx 580vn x giai bat phuong trinh bac hai toan 10',
    videoNote:
      'Chế độ Inequality (MENU A) cho phép giải trực tiếp 4 dạng dấu >, <, ≥, ≤ và tự phân biệt khoảng trong hay ngoài hai nghiệm.',
    workedExampleTitle: 'Giải bất phương trình $-x^2 + 5x - 6 \\ge 0$ bằng `MENU A`',
    workedExamplePrompt:
      'Vào `MENU A`, chọn bậc `2`, chọn chiều `3` ($ax^2+bx+c \\ge 0$) và nhập `-1, 5, -6`.',
    keySequence: ['MENU', 'ALPHA', '(-)', '2', '3', '-1', '=', '5', '=', '-6', '=', '='],
    steps: [
      {
        stepTitle: 'Mở ứng dụng Bất phương trình bậc 2',
        keys: ['MENU', 'ALPHA', '(-)', '2'],
        screenText: 'Polynomial Degree: 2~4',
        explanation: 'Phím MENU rồi bấm phím (-) có chữ A màu đỏ ở góc trên để vào nhanh Inequality, sau đó bấm 2.',
      },
      {
        stepTitle: 'Chọn đúng chiều dấu và nhập hệ số',
        keys: ['3', '-1', '=', '5', '=', '-6', '=', '='],
        screenText: '2 ≤ x ≤ 3',
        explanation: 'Chú ý máy hiển thị "2 ≤ x ≤ 3" nghĩa là tập nghiệm đoạn [2; 3]. Nếu hiện "x < 2, 3 < x" thì là (-∞; 2) ∪ (3; +∞).',
      },
    ],
    workedExampleResult: 'Tập nghiệm $S = [2; 3]$.',
    practiceTask: {
      title: 'Thực hành giải BPT bậc 2 trên chế độ INEQ',
      prompt:
        'Chuyển máy tính ảo sang chế độ `INEQ` (`MENU A`), giải bất phương trình $x^2 - 7x + 10 < 0$. Hỏi có bao nhiêu **số nguyên** $x$ thuộc tập nghiệm của bất phương trình này?',
      recommendedMode: 'INEQ',
      answerLabel: 'Số nghiệm nguyên của BPT $x^2 - 7x + 10 < 0$:',
      placeholder: 'Nhập số nguyên',
      acceptedAnswers: ['2'],
      hint: 'Giải trên INEQ với a=1, b=-7, c=10 và dấu < 0 được 2 < x < 5. Các số nguyên nằm giữa 2 và 5 là x = 3 và x = 4 (có 2 số nguyên).',
      solutionSteps: 'Mở INEQ trên máy ảo, chọn dấu "< 0", nhập a = 1, b = -7, c = 10 -> máy hiện 2 < x < 5. Đếm nghiệm nguyên gồm {3; 4}, đáp án là 2.',
      prefillPreset: { mode: 'INEQ' },
    },
    mistakes: [
      {
        mistake: 'Đọc ký hiệu `,` (dấu phẩy) trên màn hình Casio `x < 2, 3 < x` thành phép GIAO thay vì phép HỢP.',
        symptom: 'Tưởng tập nghiệm là rỗng hoặc viết sai ngoặc đoạn.',
        fix: 'Dấu phẩy giữa hai bất đẳng thức rời trên Casio fx-580VN X (`x < a, b < x`) luôn mang nghĩa HOẶC: $(-\\infty; a) \\cup (b; +\\infty)$.',
      },
      {
        mistake: 'Hiểu nhầm thông báo `All Real Numbers` hoặc `No Solution` khi $\\Delta < 0$.',
        symptom: 'Gặp chữ tiếng Anh không biết kết luận $S = \\mathbb{R}$ hay $S = \\emptyset$.',
        fix: '`All Real Numbers` là $S = \\mathbb{R}$ (mọi số thực đều là nghiệm); `No Solution` là $S = \\emptyset$ (vô nghiệm).',
      },
    ],
  },

  '10-b18-1': {
    topicId: '10-b18-1',
    casioModel: 'Casio fx-580VN X / fx-880BTG',
    modeKey: 'CALC',
    modeLabel: 'MENU 1 · SHIFT CALC (SOLVE) & CALC loại nghiệm ngoại lai',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=2luVVjwmJ9g',
    defaultVideoTitle: 'Casio giải phương trình chứa căn lớp 10 và loại nghiệm ngoại lai',
    videoSearchQuery: 'Casio fx 580vn x phuong trinh chua can lop 10',
    videoNote:
      'Sau khi bình phương hai vế để giải phương trình bậc 2, BẮT BUỘC dùng phím CALC thay từng nghiệm vừa tìm được vào phương trình gốc có dấu căn để loại nghiệm ngoại lai.',
    workedExampleTitle: 'Giải và thử lại nghiệm phương trình $\\sqrt{2x^2 - 3x - 5} = x - 1$',
    workedExamplePrompt:
      'Bình phương được $x^2 - x - 6 = 0 \\implies x = 3$ hoặc $x = -2$. Dùng `CALC` thử lại vào $\\sqrt{2x^2 - 3x - 5} - (x - 1)$.',
    keySequence: ['MENU', '1', '√', '2', 'x²', '-', '3', 'x', '-', '5', ')', '-', '(', 'x', '-', '1', ')', 'CALC', '-2', '='],
    steps: [
      {
        stepTitle: 'Giải phương trình hệ quả bậc 2 bằng MENU 9',
        keys: ['MENU', '9', '2', '2', '1', '=', '-1', '=', '-6', '=', '='],
        screenText: 'x1 = 3 | x2 = -2',
        explanation: 'Chú ý mới bình phương 2 vế nên cả 3 và -2 chỉ là nghiệm của PT hệ quả.',
      },
      {
        stepTitle: 'Nhập (VT - VP) và dùng CALC để thử lại nghiệm',
        keys: ['CALC', '-2', '=', 'CALC', '3', '='],
        screenText: 'x=-2 → 6 (Loại!) | x=3 → 0 (Nhận)',
        explanation: 'Tại x = -2, biểu thức VT - VP = 3 - (-3) = 6 ≠ 0 (vì vế phải x-1 = -3 < 0) nên LOẠI ngay x = -2.',
      },
    ],
    workedExampleResult: 'Loại $x = -2$ (ngoại lai), phương trình chỉ có nghiệm duy nhất $x = 3$.',
    practiceTask: {
      title: 'Thực hành thử nghiệm ngoại lai trên CALC',
      prompt:
        'Sau khi bình phương hai vế phương trình $\\sqrt{2x^2 - 4x + 1} = x - 1$, ta giải phương trình hệ quả $x^2 - 2x = 0$ được $x_1 = 2$ và $x_2 = 0$. Hãy dùng máy tính ảo ở chế độ `CALC` thay lần lượt hai giá trị vào biểu thức `sqrt(2*x^2 - 4*x + 1) - (x - 1)` để xác định nghiệm ĐÚNG duy nhất của phương trình.',
      recommendedMode: 'CALC',
      answerLabel: 'Nghiệm đúng duy nhất $x =$',
      placeholder: 'Nhập giá trị x',
      acceptedAnswers: ['2'],
      hint: 'Thử x = 0 thì vế phải x - 1 = -1 < 0 nên VT - VP = 1 - (-1) = 2 ≠ 0 (loại). Thử x = 2 cho kết quả bằng 0 (nhận).',
      solutionSteps: 'Tại chế độ CALC, nhập biểu thức sqrt(2*x^2 - 4*x + 1) - (x - 1). Thử x = 0 được 2 ≠ 0 (loại); thử x = 2 được √(8 - 8 + 1) - (2 - 1) = 0. Nghiệm đúng duy nhất là x = 2.',
      prefillPreset: { mode: 'CALC', calcExpr: 'sqrt(2*x^2 - 4*x + 1) - (x - 1)', calcX: '2' },
    },
    mistakes: [
      {
        mistake: 'Dùng `SHIFT CALC` (`SOLVE`) chỉ dò ra 1 nghiệm gần giá trị mồi rồi kết luận phương trình chỉ có 1 nghiệm.',
        symptom: 'Gặp phương trình có 2 nghiệm (ví dụ $x=1$ và $x=4$) nhưng bấm `SOLVE` máy chỉ hiện $x=1$.',
        fix: 'Đối với phương trình bậc hai sau khi bình phương, phải dùng `MENU 9 → 2 → 2` giải hết cả 2 nghiệm rồi mới dùng `CALC` thử lại.',
      },
      {
        mistake: 'Quên thử lại nghiệm vào biểu thức có chứa căn ban đầu sau khi bình phương hai vế.',
        symptom: 'Giữ cả nghiệm làm vế phải $px + q < 0$, dẫn đến sai đáp số.',
        fix: 'Luôn dùng `CALC` tính `VT - VP`: bằng `0` mới nhận, khác `0` hoặc `Math ERROR` phải loại ngay.',
      },
    ],
  },

  '10-b19-1': {
    topicId: '10-b19-1',
    casioModel: 'Casio fx-580VN X / fx-880BTG',
    modeKey: 'EQN',
    modeLabel: 'MENU 9 → 1 → 2 (Tìm giao điểm & PT đường thẳng qua 2 điểm)',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=heKBk3aMbB4',
    defaultVideoTitle: 'Casio viết nhanh PT đường thẳng qua 2 điểm & tìm giao điểm (Toán 10)',
    videoSearchQuery: 'Casio fx 580vn x phuong trinh duong thang toan 10',
    videoNote:
      'Sử dụng hệ PT 2 ẩn MENU 9 → 1 → 2 để tìm ngay hệ số đường thẳng y = ax + b qua 2 điểm (nếu đường thẳng không song song Oy) hoặc tìm giao điểm hai đường thẳng.',
    workedExampleTitle: 'Tìm giao điểm của $d_1: 2x - y - 1 = 0$ và $d_2: x + 3y - 11 = 0$',
    workedExamplePrompt:
      'Chuyển hằng số sang vế phải ($2x - y = 1$ và $x + 3y = 11$) rồi giải bằng `MENU 9 → 1 → 2`.',
    keySequence: ['MENU', '9', '1', '2', '2', '=', '-1', '=', '1', '=', '1', '=', '3', '=', '11', '=', '='],
    steps: [
      {
        stepTitle: 'Đưa 2 phương trình tổng quát về dạng ax + by = c',
        keys: ['MENU', '9', '1', '2'],
        screenText: '2x - y = 1 | x + 3y = 11',
        explanation: 'Đổi dấu -1 thành 1 và -11 thành 11 khi chuyển vế sang phải.',
      },
      {
        stepTitle: 'Đọc tọa độ giao điểm I(x; y)',
        keys: ['=', '='],
        screenText: 'x = 2 | y = 3',
        explanation: 'Hai đường thẳng cắt nhau tại duy nhất điểm I(2; 3).',
      },
    ],
    workedExampleResult: 'Giao điểm hai đường thẳng là $I(2; 3)$.',
    practiceTask: {
      title: 'Thực hành tìm giao điểm hai đường thẳng trên EQN',
      prompt:
        'Cho hai đường thẳng $d_1: 3x + 2y - 12 = 0$ và $d_2: x - y + 1 = 0$. Chuyển sang dạng $ax + by = c$ và dùng chế độ `EQN` (Hệ PT 2 ẩn) trên máy tính ảo tìm giao điểm $M(x_0; y_0)$. Tính giá trị $x_0^2 + y_0^2$.',
      recommendedMode: 'EQN',
      answerLabel: 'Giá trị $x_0^2 + y_0^2$:',
      placeholder: 'Nhập số nguyên',
      acceptedAnswers: ['13'],
      hint: 'Hệ 3x + 2y = 12 và x - y = -1 giải được x₀ = 2, y₀ = 3. Khi đó 2² + 3² = 4 + 9 = 13.',
      solutionSteps: 'Tại EQN hệ 2 ẩn, nhập (3, 2, 12) và (1, -1, -1) -> nghiệm x = 2, y = 3. Tính 2² + 3² = 13.',
      prefillPreset: { mode: 'EQN' },
    },
    mistakes: [
      {
        mistake: 'Quên chuyển hệ số $c$ trong $ax + by + c = 0$ sang vế phải đổi dấu thành $-c$.',
        symptom: 'Giải tọa độ giao điểm bị ngược dấu hoàn toàn so với đáp án.',
        fix: 'Kiểm tra đúng dạng chuẩn máy tính: `a₁x + b₁y = c₁`.',
      },
      {
        mistake: 'Dùng dạng $y = ax + b$ để tìm đường thẳng đi qua $A(2; 1)$ và $B(2; 5)$.',
        symptom: 'Máy báo `Math ERROR` hoặc `No Solution` vì đường thẳng thẳng đứng $x = 2$ không viết được dưới dạng $y = ax + b$.',
        fix: 'Khi thấy $x_A = x_B$, kết luận ngay phương trình đường thẳng là $x = x_A$.',
      },
    ],
  },

  '10-b20-1': {
    topicId: '10-b20-1',
    casioModel: 'Casio fx-580VN X / fx-880BTG',
    modeKey: 'CALC',
    modeLabel: 'MENU 1 (Công thức khoảng cách Abs) & MENU 5 (Góc giữa 2 VTPT)',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=Z5CQuO4UNVs',
    defaultVideoTitle: 'Casio tính khoảng cách điểm-đường thẳng & góc hai đường thẳng (Toán 10)',
    videoSearchQuery: 'Casio fx 580vn x khoang cach tu diem den duong thang toan 10',
    videoNote:
      'Tính khoảng cách d(M; Δ) nhanh bằng phím trị tuyệt đối Abs (SHIFT + mở ngoặc). Tính góc giữa 2 đường thẳng cần lấy trị tuyệt đối cos góc giữa 2 VTPT (vì góc giữa 2 đường thẳng luôn ≤ 90°).',
    workedExampleTitle: 'Tính khoảng cách từ điểm $M(2; -1)$ đến đường thẳng $\\Delta: 3x - 4y + 5 = 0$',
    workedExamplePrompt:
      'Nhập phân số có tử số `Abs(3×2 - 4×(-1) + 5)` và mẫu số `√(3² + (-4)²)` vào `MENU 1`.',
    keySequence: ['MENU', '1', '□/□', 'SHIFT', '(', '3', '×', '2', '-', '4', '×', '(', '-', '1', ')', '+', '5', ')', '▼', '√', '3', 'x²', '+', '(', '-', '4', ')', 'x²', '='],
    steps: [
      {
        stepTitle: 'Nhập tử số trị tuyệt đối |ax₀ + by₀ + c|',
        keys: ['SHIFT', '(', '3', '×', '2', '-', '4', '×', '-1', '+', '5', ')'],
        screenText: 'Abs(6 + 4 + 5) = 15',
        explanation: 'Dùng SHIFT ( để gõ trị tuyệt đối Abs, đảm bảo khoảng cách luôn dương.',
      },
      {
        stepTitle: 'Nhập mẫu số √(a² + b²) chú ý ngoặc cho số âm',
        keys: ['▼', '√', '3', 'x²', '+', '(', '-', '4', ')', 'x²', '='],
        screenText: '15 / 5 = 3',
        explanation: 'Độ dài VTPT là √(9 + 16) = 5. Khoảng cách d(M; Δ) = 3.',
      },
    ],
    workedExampleResult: 'Khoảng cách $d(M; \\Delta) = 3$.',
    practiceTask: {
      title: 'Thực hành tính khoảng cách điểm đến đường thẳng',
      prompt:
        'Tính khoảng cách từ điểm $A(1; 4)$ đến đường thẳng $d: 5x + 12y - 1 = 0$ bằng máy tính ảo ở chế độ `CALC`.',
      recommendedMode: 'CALC',
      answerLabel: 'Khoảng cách $d(A; d)$:',
      placeholder: 'Nhập số nguyên',
      acceptedAnswers: ['4'],
      hint: 'Tử số: |5(1) + 12(4) - 1| = |5 + 48 - 1| = 52. Mẫu số: √(5² + 12²) = 13. Kết quả 52 / 13 = 4.',
      solutionSteps: 'Trong CALC, nhập abs(5*1 + 12*4 - 1) / sqrt(5^2 + 12^2) rồi bấm =. Kết quả trả về đúng 4.',
      prefillPreset: { mode: 'CALC', calcExpr: 'abs(5*1 + 12*4 - 1) / sqrt(5^2 + 12^2)' },
    },
    mistakes: [
      {
        mistake: 'Bấm góc giữa hai đường thẳng bằng `Angle(n₁, n₂)` ra góc tù (ví dụ $135^\\circ$) rồi lấy luôn làm đáp án.',
        symptom: 'Quên rằng góc giữa 2 đường thẳng chỉ nhận giá trị từ $0^\\circ$ đến $90^\\circ$.',
        fix: 'Nếu `Angle(n₁, n₂) > 90°`, phải lấy $180^\\circ - \\text{Angle}(n_1, n_2)$ để thu về góc nhọn.',
      },
      {
        mistake: 'Bấm `-4²` không có ngoặc ở mẫu số khi tính độ dài vectơ pháp tuyến.',
        symptom: 'Máy tính tính `3² - 4² = -7` rồi lấy căn bậc hai dẫn đến báo `Math ERROR`.',
        fix: 'Luôn bỏ số âm vào ngoặc `(-4)²`, hoặc bỏ luôn dấu trừ vì bình phương luôn dương: `3² + 4²`.',
      },
    ],
  },

  '10-b21-1': {
    topicId: '10-b21-1',
    casioModel: 'Casio fx-580VN X / fx-880BTG',
    modeKey: 'EQN',
    modeLabel: 'MENU 9 → 1 → 3 (Hệ 3 ẩn tìm PT đường tròn qua 3 điểm)',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=EjzVeoQEAGw',
    defaultVideoTitle: 'Tuyệt kỹ Casio fx-580VN X tìm tâm, bán kính & PT đường tròn (Toán 10)',
    videoSearchQuery: 'Casio fx 580vn x phuong trinh duong tron toan 10',
    videoNote:
      'Gọi phương trình đường tròn (C): x² + y² + ax + by + c = 0 (hoặc -2ax - 2by + c = 0), thay 3 điểm để lập hệ 3 ẩn và bấm MENU 9 → 1 → 3 giải ngay a, b, c!',
    workedExampleTitle: 'Tìm phương trình đường tròn đi qua 3 điểm $A(1; 2), B(5; 2), C(1; -3)$',
    workedExamplePrompt:
      'Thay vào $x^2 + y^2 - 2ax - 2by + c = 0$ $\\iff 2x_i a + 2y_i b - c = x_i^2 + y_i^2$, dùng hệ 3 ẩn `MENU 9 → 1 → 3` giải ra tâm $I(a; b)$ và $c$.',
    keySequence: ['MENU', '9', '1', '3', '2', '=', '4', '=', '-1', '=', '5', '=', '10', '=', '4', '=', '-1', '=', '29', '='],
    steps: [
      {
        stepTitle: 'Thiết lập 3 phương trình bậc nhất theo a, b, c',
        keys: ['MENU', '9', '1', '3'],
        screenText: '2x·a + 2y·b - c = x² + y²',
        explanation: 'Điểm A(1;2) -> 2a + 4b - c = 5; B(5;2) -> 10a + 4b - c = 29; C(1;-3) -> 2a - 6b - c = 10.',
      },
      {
        stepTitle: 'Đọc kết quả tâm I(a; b) và c, tính R = √(a² + b² - c)',
        keys: ['=', '=', '='],
        screenText: 'a = 3 | b = -1/2 | c = 1',
        explanation: 'Tâm I(3; -1/2), từ đó R = √(3² + (-1/2)² - (-1)) = √(41)/2.',
      },
    ],
    workedExampleResult: 'Tâm $I(3; -\\frac{1}{2})$, bán kính $R = \\frac{\\sqrt{41}}{2}$.',
    practiceTask: {
      title: 'Thực hành tìm tâm & bán kính đường tròn',
      prompt:
        'Cho đường tròn $(C): x^2 + y^2 - 6x + 8y - 11 = 0$. Biết tâm $I(a; b)$ với $a = 3, b = -4$ và $c = -11$. Hãy dùng máy tính ảo ở chế độ `CALC` tính bán kính $R = \\sqrt{a^2 + b^2 - c}$ của đường tròn $(C)$.',
      recommendedMode: 'CALC',
      answerLabel: 'Bán kính $R$ của đường tròn $(C)$:',
      placeholder: 'Nhập số nguyên',
      acceptedAnswers: ['6'],
      hint: 'Lưu ý dấu trừ trước c: R = √(3² + (-4)² - (-11)) = √(9 + 16 + 11) = √36 = 6.',
      solutionSteps: 'Trong chế độ CALC, nhập sqrt(3^2 + (-4)^2 - (-11)) rồi nhấn =. Máy tính hiển thị đúng 6.',
      prefillPreset: { mode: 'CALC', calcExpr: 'sqrt(3^2 + (-4)^2 - (-11))' },
    },
    mistakes: [
      {
        mistake: 'Chia sai dấu hoặc quên chia cho $-2$ khi tìm tâm từ $x^2 + y^2 + Ax + By + C = 0$.',
        symptom: 'Từ $-6x + 8y$ lấy luôn tâm $I(-6; 8)$ hoặc $I(6; -8)$ (quên chia 2).',
        fix: 'Luôn lấy hệ số trước $x$ và $y$ chia cho $-2$: $a = \\frac{-6}{-2} = 3$, $b = \\frac{8}{-2} = -4$.',
      },
      {
        mistake: 'Bấm $R = \\sqrt{a^2 + b^2 + c}$ thay vì trừ $c$ ($R = \\sqrt{a^2 + b^2 - c}$).',
        symptom: 'Đưa nhầm hệ số tự do mang dấu dương vào cộng thẳng dẫn đến sai bán kính hoặc biểu thức dưới căn bị âm.',
        fix: 'Nhớ công thức chuẩn $R = \\sqrt{a^2 + b^2 - c}$ và kiểm tra điều kiện $a^2 + b^2 - c > 0$.',
      },
    ],
  },

  '10-b22-1': {
    topicId: '10-b22-1',
    casioModel: 'Casio fx-580VN X / fx-880BTG',
    modeKey: 'CALC',
    modeLabel: 'MENU 1 · Tính tiêu cự c, tâm sai & kiểm tra điểm trên Conic',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=EjzVeoQEAGw',
    defaultVideoTitle: 'Tính nhanh các yếu tố Elip, Hypebol, Parabol bằng Casio fx-580VN X',
    videoSearchQuery: 'Casio fx 580vn x ba duong conic elip hypebol parabol toan 10',
    videoNote:
      'Phân biệt kỹ công thức tiêu cự c: Elip dùng c = √(a² - b²), còn Hypebol dùng c = √(a² + b²). Kiểm tra điểm thuộc Conic nhanh bằng phím CALC.',
    workedExampleTitle: 'Cho Elip $(E): \\frac{x^2}{25} + \\frac{y^2}{9} = 1$. Tính nửa tiêu cự $c$, tiêu cự $2c$ và kiểm tra điểm $M(3; \\frac{12}{5})$',
    workedExamplePrompt:
      'Tính $c = \\sqrt{25 - 9}$ và nhập `X²/25 + Y²/9` nhấn `CALC` thử tọa độ điểm $M$.',
    keySequence: ['MENU', '1', '√', '25', '-', '9', '=', 'X', 'x²', '÷', '25', '+', 'ALPHA', 'Y', 'x²', '÷', '9', 'CALC', '3', '=', '12', '÷', '5', '='],
    steps: [
      {
        stepTitle: 'Tính c = √(a² - b²) đối với Elip',
        keys: ['√', '25', '-', '9', '='],
        screenText: 'c = 4 | Tiêu cự 2c = 8',
        explanation: 'Với Elip a² = 25, b² = 9 nên c = 4, hai tiêu điểm F₁(-4; 0) và F₂(4; 0).',
      },
      {
        stepTitle: 'Kiểm tra điểm thuộc Elip bằng CALC',
        keys: ['CALC', '3', '=', '12', '÷', '5', '='],
        screenText: '3²/25 + (12/5)²/9 = 1',
        explanation: 'Vế trái bằng đúng 1 nên M thuộc Elip (E).',
      },
    ],
    workedExampleResult: 'Elip có $c = 4$, tiêu cự $2c = 8$, độ dài trục lớn $2a = 10$, điểm $M \\in (E)$.',
    practiceTask: {
      title: 'Thực hành tính tiêu cự Hypebol bằng CALC',
      prompt:
        'Cho Hypebol $(H): \\frac{x^2}{144} - \\frac{y^2}{25} = 1$. Dùng máy tính ảo ở chế độ `CALC` tính **tiêu cự $2c$** của Hypebol này (với $c = \\sqrt{a^2 + b^2}$).',
      recommendedMode: 'CALC',
      answerLabel: 'Tiêu cự $2c$ của Hypebol $(H)$:',
      placeholder: 'Nhập số nguyên',
      acceptedAnswers: ['26'],
      hint: 'Đối với Hypebol, c = √(a² + b²) = √(144 + 25) = √169 = 13. Chú ý đề hỏi TIÊU CỰ 2c = 2 × 13 = 26!',
      solutionSteps: 'Trong CALC bấm 2 * sqrt(144 + 25) = 26. Tiêu cự của Hypebol là 2c = 26.',
      prefillPreset: { mode: 'CALC', calcExpr: '2 * sqrt(144 + 25)' },
    },
    mistakes: [
      {
        mistake: 'Nhầm công thức $c = \\sqrt{a^2 - b^2}$ của Elip sang Hypebol (hoặc ngược lại).',
        symptom: 'Bấm $\\sqrt{144 - 25} = \\sqrt{119}$ cho Hypebol thay vì $\\sqrt{144 + 25} = 13$.',
        fix: 'Mẹo nhớ theo dấu phương trình chính tắc ngược lại: Elip dấu `+` thì $c^2 = a^2 - b^2$; Hypebol dấu `-` thì $c^2 = a^2 + b^2$.',
      },
      {
        mistake: 'Quên nhân $2$ khi đề hỏi độ dài trục lớn $2a$, độ dài trục nhỏ $2b$ hoặc tiêu cự $2c$.',
        symptom: 'Chỉ đọc ra $c = 13$ thay vì $2c = 26$.',
        fix: 'Đọc kỹ câu hỏi: "nửa tiêu cự" là $c$, còn "tiêu cự" là $2c$.',
      },
    ],
  },

  '10-b23-1': {
    topicId: '10-b23-1',
    casioModel: 'Casio fx-580VN X / fx-880BTG',
    modeKey: 'CALC',
    modeLabel: 'MENU 1 · Quy tắc cộng, quy tắc nhân & lưu biến STO',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=5rxdpTohxv0',
    defaultVideoTitle: 'Bấm máy tính giải toán Quy tắc đếm & Tổ hợp lớp 10 (Casio fx-580VN X)',
    videoSearchQuery: 'Casio fx 580vn x quy tac dem to hop toan 10',
    videoNote:
      'Trong bài toán đếm chia nhiều trường hợp (dùng quy tắc cộng), nên tính từng trường hợp lưu vào biến A, B, C bằng STO rồi bấm A + B + C ở cuối để tránh sai sót dấu ngoặc.',
    workedExampleTitle: 'Đếm số tự nhiên có $3$ chữ số đôi một khác nhau và chia hết cho $5$ lập từ $\\{0, 1, 2, 3, 4, 5\\}$',
    workedExamplePrompt:
      'Chia 2 trường hợp chữ số tận cùng: TH1 (tận cùng $0$): $5 \\times 4$ cách; TH2 (tận cùng $5$): $4 \\times 4$ cách. Bấm cộng 2 tích trực tiếp.',
    keySequence: ['MENU', '1', '5', '×', '4', 'STO', 'A', '4', '×', '4', 'STO', 'B', 'A', '+', 'B', '='],
    steps: [
      {
        stepTitle: 'Tính trường hợp 1 (chữ số cuối là 0) và lưu vào A',
        keys: ['5', '×', '4', 'STO', 'A'],
        screenText: '5 × 4 → A = 20',
        explanation: 'Chữ số hàng trăm khác 0 có 5 cách, hàng chục có 4 cách.',
      },
      {
        stepTitle: 'Tính trường hợp 2 (chữ số cuối là 5) và cộng kết quả',
        keys: ['4', '×', '4', 'STO', 'B', 'ALPHA', 'A', '+', 'ALPHA', 'B', '='],
        screenText: 'A + B = 36',
        explanation: 'Hàng trăm khác 0 và khác 5 có 4 cách, hàng chục có 4 cách (kể cả số 0). Tổng = 20 + 16 = 36.',
      },
    ],
    workedExampleResult: 'Có $20 + 16 = 36$ số thỏa mãn yêu cầu.',
    practiceTask: {
      title: 'Thực hành tính biểu thức Quy tắc cộng và Quy tắc nhân',
      prompt:
        'Từ tập $E = \\{0, 1, 2, 3, 4, 5, 6\\}$, lập các số tự nhiên **chẵn** gồm $3$ chữ số đôi một khác nhau. Biết TH1 (tận cùng $0$) có $6 \\times 5$ số; TH2 (tận cùng $\\in \\{2, 4, 6\\}$) có $3 \\times 5 \\times 5$ số. Dùng máy tính ảo chế độ `CALC` tính tổng số lượng số thỏa mãn.',
      recommendedMode: 'CALC',
      answerLabel: 'Tổng số các số tự nhiên chẵn gồm 3 chữ số khác nhau:',
      placeholder: 'Nhập số nguyên',
      acceptedAnswers: ['105'],
      hint: 'Tính 6*5 + 3*5*5 = 30 + 75 = 105.',
      solutionSteps: 'Trong chế độ CALC nhập 6*5 + 3*5*5 rồi bấm =. Kết quả là 105.',
      prefillPreset: { mode: 'CALC', calcExpr: '6*5 + 3*5*5' },
    },
    mistakes: [
      {
        mistake: 'Gộp chung trường hợp chữ số tận cùng bằng $0$ và khác $0$ vào một phép nhân duy nhất.',
        symptom: 'Bấm $4 \\times 6 \\times 5 = 120$ (với chữ số tận cùng $\\{0, 2, 4, 6\\}$), bỏ sót điều kiện chữ số đầu khác $0$.',
        fix: 'Mỗi khi tập chữ số có mặt chữ số $0$ và chữ số tận cùng có thể bằng $0$, phải tách thành 2 trường hợp rời rồi CỘNG lại.',
      },
      {
        mistake: 'Nhầm phép cộng với phép nhân giữa các công đoạn liên tiếp.',
        symptom: 'Các bước chọn liên tiếp (chọn áo RỒI chọn quần) lại đi cộng số cách.',
        fix: 'Chọn liên tiếp hoàn thành 1 công việc dùng PHÉP NHÂN; các phương án độc lập hoàn thành công việc dùng PHÉP CỘNG.',
      },
    ],
  },

  '10-b24-1': {
    topicId: '10-b24-1',
    casioModel: 'Casio fx-580VN X / fx-880BTG',
    modeKey: 'CALC',
    modeLabel: 'MENU 1 · Phím x! (SHIFT x⁻¹), nPr (SHIFT ×), nCr (SHIFT ÷)',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=5rxdpTohxv0',
    defaultVideoTitle: 'Hướng dẫn bấm Hoán vị, Chỉnh hợp nPr và Tổ hợp nCr trên Casio 580VN X',
    videoSearchQuery: 'Casio fx 580vn x hoan vi chinh hop to hop toan 10',
    videoNote:
      'Trên Casio fx-580VN X: Giai thừa x! ở SHIFT x⁻¹; Chỉnh hợp nPr (ký hiệu P) ở SHIFT ×; Tổ hợp nCr (ký hiệu C) ở SHIFT ÷. Chú ý nhập số lớn n TRƯỚC, số nhỏ k SAU!',
    workedExampleTitle: 'Tính $P_5 + A_6^2 - C_8^3$ và tìm $n$ thỏa mãn $C_n^2 = 28$ bằng `TABLE`',
    workedExamplePrompt:
      'Gõ trực tiếp `5! + 6P2 - 8C3` trên `MENU 1`, và dùng `MENU 8` quét $f(x) = xC2$ tìm $n$.',
    keySequence: ['MENU', '1', '5', 'SHIFT', 'x⁻¹', '+', '6', 'SHIFT', '×', '2', '-', '8', 'SHIFT', '÷', '3', '='],
    steps: [
      {
        stepTitle: 'Bấm x!, nPr (P) và nCr (C) theo đúng thứ tự n trước, k sau',
        keys: ['5', 'SHIFT', 'x⁻¹', '+', '6', 'SHIFT', '×', '2', '-', '8', 'SHIFT', '÷', '3', '='],
        screenText: '120 + 30 - 56 = 94',
        explanation: '5! = 120; A₆² = 6P2 = 30; C₈³ = 8C3 = 56. Kết quả = 94.',
      },
      {
        stepTitle: 'Giải phương trình tìm n bằng TABLE (MENU 8)',
        keys: ['MENU', '8', 'x', 'SHIFT', '÷', '2', '=', '=', '2', '=', '12', '=', '1', '=', '='],
        screenText: 'x=8 → f(8)=28',
        explanation: 'Trong bảng giá trị f(x) = xC2, dò thấy ngay dòng x = 8 cho kết quả 28.',
      },
    ],
    workedExampleResult: '$P_5 + A_6^2 - C_8^3 = 94$; nghiệm của $C_n^2 = 28$ là $n = 8$.',
    practiceTask: {
      title: 'Thực hành bấm Hoán vị, Chỉnh hợp, Tổ hợp trên Casio',
      prompt:
        'Sử dụng các phím `nPr`, `nCr`, `x!` trên máy tính ảo ở chế độ `CALC` (hoặc hàm `nCr(n,k)`, `nPr(n,k)`, `fact(n)`), hãy tính giá trị của biểu thức $S = A_7^3 + C_{10}^4 - 4!$.',
      recommendedMode: 'CALC',
      answerLabel: 'Giá trị của $S$:',
      placeholder: 'Nhập số nguyên',
      acceptedAnswers: ['396'],
      hint: 'A₇³ = 7P3 = 210; C₁₀⁴ = 10C4 = 210; 4! = 24. Vậy S = 210 + 210 - 24 = 396.',
      solutionSteps: 'Trên bàn phím máy ảo, bấm 7 nPr 3 + 10 nCr 4 - 4 x! rồi nhấn =. Màn hình trả về 396.',
      prefillPreset: { mode: 'CALC', calcExpr: 'nPr(7,3) + nCr(10,4) - fact(4)' },
    },
    mistakes: [
      {
        mistake: 'Bấm ngược thứ tự $k$ trước $n$ (ví dụ tính $C_{10}^3$ lại bấm `3 C 10`).',
        symptom: 'Máy báo `Math ERROR` (vì $k > n$) hoặc cho ra giá trị sai hoàn toàn.',
        fix: 'Chữ `C` trên máy tính hiểu là `nCr` nên luôn bấm số TỔNG $n$ ở bên TRÁI, số chọn $k$ ở bên PHẢI (`10 C 3`).',
      },
      {
        mistake: 'Nhầm nút `nPr` (Chỉnh hợp $A_n^k$) và `nCr` (Tổ hợp $C_n^k$).',
        symptom: 'Bài toán chọn nhóm không phân biệt thứ tự (Tổ hợp) lại bấm `SHIFT ×` (`P`), làm kết quả gấp $k!$ lần.',
        fix: 'Chọn có SẮP XẾP THỨ TỰ dùng `P` (`SHIFT ×`); chọn TẬP CON không kể thứ tự dùng `C` (`SHIFT ÷`).',
      },
    ],
  },

  '10-b25-1': {
    topicId: '10-b25-1',
    casioModel: 'Casio fx-580VN X / fx-880BTG',
    modeKey: 'TABLE',
    modeLabel: 'MENU 8 (Bảng giá trị liệt kê hệ số Nhị thức Newton)',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=e9ijXIQCtPc',
    defaultVideoTitle: 'Casio khai triển Nhị thức Newton & tìm hệ số x^k lớp 10 (fx-580VN X)',
    videoSearchQuery: 'Casio fx 580vn x khai trien nhi thuc newton toan 10',
    videoNote:
      'Với chương trình Toán 10 KNTT (n = 4 hoặc n = 5), nhập số hạng tổng quát f(x) = nCx · a^(n-x) · b^x vào MENU 8 với Start = 0, End = n, Step = 1 để đọc trọn vẹn các hệ số.',
    workedExampleTitle: 'Khai triển $(2x - 3)^4$ và tìm hệ số của $x^2$ bằng `MENU 8`',
    workedExamplePrompt:
      'Nhập $f(x) = 4Cx \\cdot 2^{4-x} \\cdot (-3)^x$ vào Table với `Start = 0`, `End = 4`, `Step = 1`.',
    keySequence: ['MENU', '8', '4', 'SHIFT', '÷', 'x', '×', '2', '^', '(', '4', '-', 'x', ')', '×', '(', '-3', ')', '^', 'x', '=', '=', '0', '=', '4', '=', '1', '=', '='],
    steps: [
      {
        stepTitle: 'Nhập công thức phần hệ số của số hạng thứ k+1',
        keys: ['MENU', '8', '4', 'SHIFT', '÷', 'x', '×', '2', '^', '(', '4', '-', 'x', ')', '×', '(', '-3', ')', '^', 'x'],
        screenText: 'f(x)=4Cx·2^(4-x)·(-3)^x',
        explanation: 'Ở đây biến x đóng vai trò chỉ số k chạy từ 0 đến 4.',
      },
      {
        stepTitle: 'Đọc bảng 5 hệ số từ x = 0 đến x = 4',
        keys: ['=', '=', '0', '=', '4', '=', '1', '=', '='],
        screenText: '0→16 | 1→-96 | 2→216 | 3→-216 | 4→81',
        explanation: 'Lần lượt là hệ số của x⁴, x³, x², x¹, x⁰. Tại x=2 ứng với (2x)²·(-3)², hệ số của x² là 216.',
      },
    ],
    workedExampleResult: '$(2x - 3)^4 = 16x^4 - 96x^3 + 216x^2 - 216x + 81$; hệ số của $x^2$ là $216$.',
    practiceTask: {
      title: 'Thực hành tìm hệ số khai triển Nhị thức Newton',
      prompt:
        'Dùng chế độ `TABLE` (`MENU 8`) trên máy tính ảo nhập $f(x) = C_5^x \\cdot 1^{5-x} \\cdot (-2)^x$ (`nCr(5, x) * (-2)^x`) với `Start = 0`, `End = 5`, `Step = 1` cho khai triển $(x - 2)^5$. Hãy xác định hệ số của $x^2$ (ứng với chỉ số $k = 3$ trong bảng).',
      recommendedMode: 'TABLE',
      answerLabel: 'Hệ số của $x^2$ trong khai triển $(x - 2)^5$:',
      placeholder: 'Nhập số nguyên (có dấu nếu âm)',
      acceptedAnswers: ['-80'],
      hint: 'Số hạng chứa x² ứng với x^(5-k) = x² => k = 3. Khi đó f(3) = C₅³ · (-2)³ = 10 × (-8) = -80.',
      solutionSteps: 'Mở TABLE trên máy ảo, nhập nCr(5, x)*(-2)^x, Start 0, End 5, Step 1. Nhìn dòng x = 3 thấy f(3) = -80.',
      prefillPreset: { mode: 'CALC', calcExpr: 'nCr(5, 3) * (-2)^3' },
    },
    mistakes: [
      {
        mistake: 'Quên đặt cơ số âm trong dấu ngoặc đơn `(-3)^x` khi nhập công thức tổng quát.',
        symptom: 'Bấm `-3^x` khiến mọi số hạng đều mang dấu trừ, mất quy luật đan dấu `+ - + -`.',
        fix: 'Luôn đóng ngoặc số âm trước khi lũy thừa: `(-3)^x`, `(-2)^x`.',
      },
      {
        mistake: 'Nhầm giữa "hệ số" của $x^k$ với "số hạng" chứa $x^k$, hoặc quên lũy thừa hệ số của $a$ (như $2^{4-k}$).',
        symptom: 'Chỉ tính $C_4^2 \\cdot (-3)^2 = 54$ mà quên nhân $2^2 = 4$.',
        fix: 'Tách cả hệ số đứng trước $x$ trong $a$ và $b$ vào công thức $C_n^k a^{n-k} b^k$.',
      },
    ],
  },

  '10-b26-1': {
    topicId: '10-b26-1',
    casioModel: 'Casio fx-580VN X / fx-880BTG',
    modeKey: 'CALC',
    modeLabel: 'MENU 1 · Phân số tối giản □/□ & Biến cố đối 1 - P(Ā)',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=5rxdpTohxv0',
    defaultVideoTitle: 'Tính nhanh xác suất cổ điển phân số tối giản & S⇔D (Casio 580VN X)',
    videoSearchQuery: 'Casio fx 580vn x tinh xac suat co dien toan 10',
    videoNote:
      'Sử dụng phím phân số □/□ trên MENU 1 để máy tự động rút gọn phân số tối giản n(A)/n(Ω), và dùng phím S⇔D chuyển đổi linh hoạt giữa phân số với số thập phân.',
    workedExampleTitle: 'Gieo $2$ con xúc xắc cân đối. Tính xác suất để tổng số chấm không nhỏ hơn $10$ và xác suất biến cố đối',
    workedExamplePrompt:
      'Không gian mẫu $n(\\Omega) = 6^2 = 36$; biến cố $A$ có $6$ kết quả $(4;6),(6;4),(5;5),(5;6),(6;5),(6;6)$. Tính $P(A)$ và $P(\\overline{A}) = 1 - P(A)$.',
    keySequence: ['MENU', '1', '□/□', '6', '▼', '6', 'x²', '=', '1', '-', 'Ans', '='],
    steps: [
      {
        stepTitle: 'Nhập phân số n(A) / n(Ω) để tự động rút gọn',
        keys: ['□/□', '6', '▼', '6', 'x²', '='],
        screenText: '1 / 6 (≈ 0.1667)',
        explanation: 'Máy tự rút gọn 6/36 thành phân số tối giản 1/6. Nhấn S⇔D nếu cần xem dạng thập phân.',
      },
      {
        stepTitle: 'Tính xác suất biến cố đối nhanh bằng 1 - Ans',
        keys: ['1', '-', 'Ans', '='],
        screenText: '5 / 6',
        explanation: 'Biến cố đối (tổng số chấm nhỏ hơn 10) có xác suất 1 - 1/6 = 5/6.',
      },
    ],
    workedExampleResult: '$P(A) = \\frac{1}{6}$, xác suất biến cố đối $P(\\overline{A}) = \\frac{5}{6}$.',
    practiceTask: {
      title: 'Thực hành tính xác suất cổ điển phân số tối giản',
      prompt:
        'Tung một đồng xu cân đối đồng chất liên tiếp $4$ lần ($n(\\Omega) = 2^4 = 16$). Dùng biến cố đối: chỉ có đúng $1$ kết quả tất cả các lần đều là mặt Ngửa $(N,N,N,N)$. Dùng chế độ `CALC` tính xác suất để có **ít nhất một lần xuất hiện mặt Sấp** (nhập kết quả dưới dạng phân số tối giản `a/b`).',
      recommendedMode: 'CALC',
      answerLabel: 'Xác suất $P(A) = 1 - \\frac{1}{2^4}$ (dạng phân số `a/b`):',
      placeholder: 'Ví dụ: 15/16',
      acceptedAnswers: ['15/16', '0.9375', '0,9375'],
      hint: 'Tính 1 - 1/(2^4) = 1 - 1/16 = 15/16.',
      solutionSteps: 'Trong CALC bấm 1 - 1/(2^4) = 0.9375, nhấn S⇔D hiện 15/16.',
      prefillPreset: { mode: 'CALC', calcExpr: '1 - 1/(2^4)' },
    },
    mistakes: [
      {
        mistake: 'Bấm nhầm số lần tung đồng xu/xúc xắc thành phép nhân `2 × 4 = 8` thay vì lũy thừa `2⁴ = 16`.',
        symptom: 'Không gian mẫu khi tung 4 đồng xu bấm thành `8`, dẫn tới xác suất lớn hơn `1` hoặc sai mẫu số.',
        fix: 'Gieo $n$ đồng xu độc lập: $n(\\Omega) = 2^n$; gieo $n$ con xúc xắc: $n(\\Omega) = 6^n$.',
      },
      {
        mistake: 'Làm tròn xác suất quá sớm khi lấy kết quả trung gian từ phép tính trước đi trừ cho $1$.',
        symptom: 'Ví dụ bấm `1 - 0.16` ra `0.84` thay vì `5/6`.',
        fix: 'Luôn giữ nguyên dạng phân số hoặc dùng `1 - Ans` trực tiếp trên máy tính.',
      },
    ],
  },

  '10-b27-1': {
    topicId: '10-b27-1',
    casioModel: 'Casio fx-580VN X / fx-880BTG',
    modeKey: 'CALC',
    modeLabel: 'MENU 1 · Phân số kết hợp nhiều phím nCr trong bài toán xác suất',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=5rxdpTohxv0',
    defaultVideoTitle: 'Casio tính nhanh xác suất tổ hợp & biến cố đối (Toán 10 KNTT)',
    videoSearchQuery: 'Casio fx 580vn x bai toan xac suat to hop toan 10',
    videoNote:
      'Viết trọn vẹn công thức phân số (tử gồm tích các C, mẫu là C tổng) vào phím □/□ trên MENU 1 để hạn chế tối đa sai số và nhận ngay phân số tối giản.',
    workedExampleTitle: 'Hộp có $6$ bi xanh và $4$ bi đỏ. Lấy ngẫu nhiên $3$ bi. Tính xác suất lấy được **ít nhất 1 bi đỏ**',
    workedExamplePrompt:
      'Dùng biến cố đối $\\overline{A}$ ("cả 3 bi đều xanh") bấm một dòng duy nhất: `1 - (6C3) / (10C3)`.',
    keySequence: ['MENU', '1', '1', '-', '□/□', '6', 'SHIFT', '÷', '3', '▼', '10', 'SHIFT', '÷', '3', '='],
    steps: [
      {
        stepTitle: 'Xác định nhanh biến cố đối và nhập vào phân số',
        keys: ['1', '-', '□/□', '6', 'SHIFT', '÷', '3', '▼', '10', 'SHIFT', '÷', '3'],
        screenText: '1 - (6C3 / 10C3)',
        explanation: 'Lấy 3 bi bất kỳ là 10C3 = 120; lấy 3 bi đều xanh là 6C3 = 20.',
      },
      {
        stepTitle: 'Nhấn = thu kết quả tối giản ngay lập tức',
        keys: ['='],
        screenText: '5 / 6',
        explanation: 'Không cần tính nhẩm rời từng số C rồi chia tay, tránh nhầm lẫn.',
      },
    ],
    workedExampleResult: 'Xác suất lấy được ít nhất $1$ bi đỏ là $P(A) = 1 - \\frac{C_6^3}{C_{10}^3} = \\frac{5}{6}$.',
    practiceTask: {
      title: 'Thực hành bấm xác suất tổ hợp một dòng trên CALC',
      prompt:
        'Một tổ có $5$ học sinh nam và $4$ học sinh nữ. Chọn ngẫu nhiên $3$ học sinh đi trực nhật. Dùng máy tính ảo ở chế độ `CALC` bấm phân số $P = \\frac{C_5^2 \\cdot C_4^1}{C_9^3}$ để tính xác suất chọn được đúng $2$ nam và $1$ nữ (nhập dưới dạng phân số tối giản `a/b`).',
      recommendedMode: 'CALC',
      answerLabel: 'Xác suất chọn được 2 nam, 1 nữ (dạng phân số `a/b`):',
      placeholder: 'Ví dụ: 10/21',
      acceptedAnswers: ['10/21'],
      hint: 'C₅² = 10, C₄¹ = 4 nên tử = 40; C₉³ = 84. Rút gọn 40/84 chia cho 4 được 10/21.',
      solutionSteps: 'Trong CALC bấm (nCr(5,2) * nCr(4,1)) / nCr(9,3) rồi bấm = (chuyển phân số S⇔D). Kết quả là 10/21.',
      prefillPreset: { mode: 'CALC', calcExpr: '(nCr(5,2) * nCr(4,1)) / nCr(9,3)' },
    },
    mistakes: [
      {
        mistake: 'Đặt cả phép tính chia `6 C 3 ÷ 10 C 3` trên cùng một dòng mà không dùng dấu ngoặc hoặc phân số.',
        symptom: 'Máy hiểu sai thứ tự ưu tiên giữa `nCr` và `÷`, ra số âm hoặc `Math ERROR`.',
        fix: 'Luôn bọc phép tính tổ hợp ở tử/mẫu trong mẫu phân số `□/□` hoặc trong ngoặc `(6C3) ÷ (10C3)`.',
      },
      {
        mistake: 'Tính thừa trường hợp hoặc cộng thay vì nhân khi chọn đồng thời ở các nhóm khác nhau.',
        symptom: 'Chọn $2$ nam VÀ $1$ nữ lại bấm `5C2 + 4C1` thay vì `5C2 × 4C1`.',
        fix: 'Liên từ "VÀ" (chọn đủ cả 2 nhóm mới xong một lần rút) luôn dùng PHÉP NHÂN.',
      },
    ],
  },
};

export function getCalculatorGuide(topicId: string): CalculatorGuideItem {
  return CALCULATOR_GUIDES[topicId] || CALCULATOR_GUIDES['10-b1-1'];
}
