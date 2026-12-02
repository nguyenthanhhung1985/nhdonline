import { GradeCurriculum, MathTopic } from '../types/math';

export const CURRICULUM: GradeCurriculum[] = [
  {
    grade: 10,
    label: 'Lớp 10',
    textbook: 'SGK Toán 10 — Kết nối tri thức với cuộc sống',
    chapters: [
      {
        id: '10-c1',
        title: 'Chương I: Mệnh đề và Tập hợp',
        lessons: [
          {
            id: '10-b1',
            title: 'Bài 1: Mệnh đề',
            topics: [
              {
                id: '10-b1-1',
                title: 'Mệnh đề, phủ định, kéo theo, tương đương & ký hiệu $\\forall, \\exists$',
                summary: 'Nhận biết mệnh đề toán học, lập mệnh đề phủ định, mệnh đề đảo và xét tính đúng/sai với lượng từ $\\forall, \\exists$.',
                defaultVideoUrl: 'https://www.youtube.com/watch?v=edVegk01ZsA',
                defaultVideoTitle: 'Toán 10 Bài 1: Mệnh đề | Kết nối tri thức (VietJack)',
                defaultVideoNote: 'Bài giảng trọng tâm Bài 1: Phân biệt mệnh đề, mệnh đề chứa biến và cách phủ định ký hiệu $\\forall, \\exists$.',
                videoSummaryPoints: [
                  'Mệnh đề là câu khẳng định có tính đúng hoặc sai rõ ràng (không thể vừa đúng vừa sai).',
                  'Phủ định của $\\forall x \\in X, P(x)$ là $\\exists x \\in X, \\overline{P(x)}$ và ngược lại.',
                  'Mệnh đề kéo theo $P \\Rightarrow Q$ chỉ sai khi $P$ đúng và $Q$ sai.',
                ],
                theorems: [
                  {
                    title: 'Phủ định mệnh đề chứa lượng từ',
                    formula: '$$\\overline{\\forall x \\in X, P(x)} \\equiv \\exists x \\in X, \\overline{P(x)}$$',
                    note: 'Đổi ký hiệu $\\forall \\leftrightarrow \\exists$ và phủ định vị từ $P(x)$.',
                  },
                  {
                    title: 'Mệnh đề tương đương',
                    formula: '$$P \\Leftrightarrow Q \\iff (P \\Rightarrow Q) \\text{ và } (Q \\Rightarrow P)$$',
                    note: '$P$ là điều kiện cần và đủ để có $Q$.',
                  },
                ],
                quickMethods: [
                  'Để bác bỏ mệnh đề $\\forall x \\in X, P(x)$, chỉ cần tìm 1 phản ví dụ $x_0 \\in X$ làm $P(x_0)$ sai.',
                  'Để chứng minh $\\exists x \\in X, P(x)$ đúng, chỉ cần chỉ ra 1 giá trị $x_0$ thỏa mãn.',
                ],
                commonMistakes: [
                  {
                    mistake: 'Quên đổi lượng từ $\\forall \\leftrightarrow \\exists$ khi lập mệnh đề phủ định.',
                    wrongExample: 'Sai: $\\overline{\\forall x \\in \\mathbb{R}, x^2 > 0} \\equiv \\forall x \\in \\mathbb{R}, x^2 \\le 0$ $\\to$ Đúng: $\\exists x \\in \\mathbb{R}, x^2 \\le 0$',
                    correction: 'Luôn đổi đồng thời ký hiệu $\\forall \\leftrightarrow \\exists$ và phủ định điều kiện đi sau.',
                  },
                  {
                    mistake: 'Nhầm mệnh đề kéo theo $P \\Rightarrow Q$ với mệnh đề đảo $Q \\Rightarrow P$, hoặc quên dấu $=$ khi phủ định $>$ thành $\\le$.',
                    wrongExample: 'Sai: Phủ định của $x > 2$ là $x < 2$ $\\to$ Đúng: $x \\le 2$',
                    correction: '$P \\Rightarrow Q$ chỉ sai duy nhất khi $P$ đúng và $Q$ sai; phủ định của $>$ là $\\le$.',
                  },
                ],
                svgDiagram: 'logic_venn',
                svgCaption: 'Minh họa quan hệ kéo theo $P \\Rightarrow Q$ dưới dạng bao hàm tập hợp.',
                simulationKind: 'logic_truth',
                simulationTitle: 'Bảng chân trị Mệnh đề $P \\Rightarrow Q, P \\Leftrightarrow Q$ & Lượng từ $\\forall, \\exists$',
                relatedSimulations: ['set_venn', 'quadratic_sign'],
              },
            ],
          },
          {
            id: '10-b2',
            title: 'Bài 2: Tập hợp và các phép toán trên tập hợp',
            topics: [
              {
                id: '10-b2-1',
                title: 'Tập hợp con, giao, hợp, hiệu & phần bù trên khoảng/đoạn',
                summary: 'Biểu diễn tập hợp số thực trên trục số và thực hiện các phép toán $A \\cap B, A \\cup B, A \\setminus B, C_E A$.',
                defaultVideoUrl: 'https://www.youtube.com/watch?v=mBrs8r__qjI',
                defaultVideoTitle: 'Toán 10 Bài 2: Tập hợp và các phép toán trên tập hợp | Kết nối tri thức (VietJack)',
                defaultVideoNote: 'Kỹ thuật biểu diễn trục số tìm giao, hợp, hiệu và biện luận tham số $m$ trên các khoảng/đoạn.',
                videoSummaryPoints: [
                  'Giao $A \\cap B$: gồm các phần tử thuộc cả $A$ và $B$.',
                  'Hợp $A \\cup B$: gồm các phần tử thuộc $A$ hoặc thuộc $B$.',
                  'Hiệu $A \\setminus B$: thuộc $A$ nhưng không thuộc $B$.',
                ],
                theorems: [
                  {
                    title: 'Công thức cộng số phần tử',
                    formula: '$$n(A \\cup B) = n(A) + n(B) - n(A \\cap B)$$',
                    note: 'Ứng dụng giải nhanh các bài toán đếm số học sinh tham gia câu lạc bộ, học giỏi các môn.',
                  },
                  {
                    title: 'Phần bù trên tập số thực',
                    formula: '$$C_{\\mathbb{R}} A = \\mathbb{R} \\setminus A$$',
                    note: 'Chú ý đổi ngoặc $[ \\leftrightarrow ($ khi lấy phần bù trên trục số.',
                  },
                ],
                quickMethods: [
                  'Vẽ trục số, tô đậm phần giữ lại và kiểm tra kỹ dấu bằng tại các đầu mút.',
                  'Hai đoạn $[a;b]$ và $(c;d)$ không giao nhau khi $b \\le c$ hoặc $d \\le a$.',
                ],
                commonMistakes: [
                  {
                    mistake: 'Đổi nhầm ngoặc vuông $[$ và ngoặc tròn $($ tại các đầu mút khi lấy hiệu $A \\setminus B$ hoặc phần bù $C_{\\mathbb{R}} A$.',
                    wrongExample: 'Sai: $\\mathbb{R} \\setminus [1; 3) = (-\\infty; 1] \\cup (3; +\\infty)$ $\\to$ Đúng: $(-\\infty; 1) \\cup [3; +\\infty)$',
                    correction: 'Phần tử nào nằm trong tập bị trừ thì BỎ đi (ngoặc tròn); chưa nằm trong tập bị trừ thì GIỮ lại (ngoặc vuông).',
                  },
                  {
                    mistake: 'Quên kiểm tra dấu bằng ở các điểm mút khi biện luận $A \\cap B = \\emptyset$ hoặc $A \\subset B$.',
                    wrongExample: 'Sai: $[m; m+2] \\cap [1; 5] = \\emptyset \\implies m+2 \\le 1$ hoặc $m \\ge 5$',
                    correction: 'Vẽ trục số và thử trực tiếp dấu $=$ vào hai tập hợp để xem có chung điểm mút hay không.',
                  },
                ],
                svgDiagram: 'logic_venn',
                svgCaption: 'Sơ đồ Ven biểu diễn phép giao $A \\cap B$ và phép hợp của hai tập hợp.',
                simulationKind: 'set_venn',
                simulationTitle: 'Trục số Giao, Hợp, Hiệu, Phần bù & Biểu đồ Ven trực quan',
                relatedSimulations: ['logic_truth', 'inequality2d'],
              },
            ],
          },
        ],
      },
      {
        id: '10-c2',
        title: 'Chương II: Bất phương trình và hệ bất phương trình bậc nhất hai ẩn',
        lessons: [
          {
            id: '10-b3',
            title: 'Bài 3: Bất phương trình bậc nhất hai ẩn',
            topics: [
              {
                id: '10-b3-1',
                title: 'Xác định và biểu diễn miền nghiệm của $ax + by \\le c$',
                summary: 'Vẽ đường thẳng bờ $ax+by=c$, chọn điểm thử $O(0;0)$ và xác định nửa mặt phẳng nghiệm trên $Oxy$.',
                defaultVideoUrl: 'https://www.youtube.com/watch?v=Fq6GQvRW6XI',
                defaultVideoTitle: 'Toán 10 Bài 3: Bất phương trình bậc nhất hai ẩn | Kết nối tri thức',
                defaultVideoNote: 'Quy tắc 3 bước biểu diễn miền nghiệm bất phương trình bậc nhất hai ẩn.',
                videoSummaryPoints: [
                  'Bất phương trình có dạng $ax + by \\le c$ (hoặc $<, \\ge, >$) với $a^2 + b^2 \\ne 0$.',
                  'Đường thẳng $ax + by = c$ chia mặt phẳng thành hai nửa mặt phẳng.',
                ],
                theorems: [
                  {
                    title: 'Phương pháp điểm thử tìm miền nghiệm',
                    formula: '$$ax_0 + by_0 \\le c \\implies \\text{Lấy nửa mặt phẳng chứa } M_0(x_0; y_0)$$',
                    note: 'Nếu $c \\ne 0$, ưu tiên chọn gốc tọa độ $O(0;0)$ làm điểm thử.',
                  },
                ],
                quickMethods: [
                  'Dấu $\\le, \\ge$ vẽ bờ đường thẳng bằng nét liền; dấu $<, >$ vẽ bờ bằng nét đứt.',
                ],
                commonMistakes: [
                  {
                    mistake: 'Vẽ đường thẳng bờ bằng nét liền đối với bất phương trình nghiêm ngặt ($<$ hoặc $>$).',
                    wrongExample: 'Sai: BPT $2x + y < 4$ lại vẽ bờ $2x + y = 4$ bằng nét liền',
                    correction: 'Dấu $<, >$ vẽ bờ bằng NÉT ĐỨT; chỉ dấu $\\le, \\ge$ mới vẽ NÉT LIỀN.',
                  },
                  {
                    mistake: 'Chọn gốc tọa độ $O(0;0)$ làm điểm thử ngay cả khi đường thẳng đi qua $O(0;0)$ ($c = 0$).',
                    wrongExample: 'Sai: Thay $O(0;0)$ vào $x - 2y > 0$ không xác định được nửa mặt phẳng',
                    correction: 'Khi $c = 0$, hãy chọn điểm thử nằm ngoài đường thẳng như $M(1; 0)$ hoặc $M(0; 1)$.',
                  },
                ],
                svgDiagram: 'half_plane',
                svgCaption: 'Miền nghiệm của bất phương trình bậc nhất hai ẩn $ax + by \\le c$.',
                simulationKind: 'inequality2d',
                simulationTitle: 'Miền nghiệm BPT bậc nhất hai ẩn $ax + by \\le c$ & Điểm thử $M_0$',
                relatedSimulations: ['linear_program', 'line_2d'],
              },
            ],
          },
          {
            id: '10-b4',
            title: 'Bài 4: Hệ bất phương trình bậc nhất hai ẩn',
            topics: [
              {
                id: '10-b4-1',
                title: 'Miền đa giác nghiệm & Bài toán tối ưu tuyến tính thực tế',
                summary: 'Tìm giao miền nghiệm của hệ BPT và tính GTLN/GTNN của biểu thức $F(x;y) = mx + ny$ trên miền đa giác.',
                defaultVideoUrl: 'https://www.youtube.com/watch?v=0xWriKx7erc',
                defaultVideoTitle: 'Toán 10 Bài 4: Hệ bất phương trình bậc nhất hai ẩn | Kết nối tri thức (VietJack)',
                defaultVideoNote: 'Bài toán quy hoạch tuyến tính lớp 10: Lập mô hình, tìm các đỉnh đa giác và kết luận phương án tối ưu.',
                videoSummaryPoints: [
                  'Miền nghiệm của hệ là giao các miền nghiệm của từng bất phương trình.',
                  'Giá trị lớn nhất/nhỏ nhất của $F(x;y) = mx + ny$ luôn đạt tại một trong các đỉnh của đa giác nghiệm.',
                ],
                theorems: [
                  {
                    title: 'Định lý tối ưu tại các đỉnh đa giác',
                    formula: '$$\\max / \\min_{(x;y) \\in \\Omega} (mx + ny) = \\max / \\min_{i} F(A_i)$$',
                    note: 'Tìm tọa độ từng đỉnh $A_i$ bằng cách giải hệ phương trình hai đường thẳng bờ cắt nhau.',
                  },
                ],
                quickMethods: [
                  'Đặt ẩn $x, y$ kèm điều kiện $x \\ge 0, y \\ge 0$ (nếu là số lượng sản phẩm, diện tích, thời gian).',
                  'Kiểm tra tất cả các đỉnh của miền đa giác rồi thay vào hàm $F(x;y)$.',
                ],
                commonMistakes: [
                  {
                    mistake: 'Quên đặt điều kiện $x \\ge 0, y \\ge 0$ khi mô hình hóa bài toán sản xuất, kinh tế thực tế.',
                    wrongExample: 'Sai: Chỉ viết 2 BPT ràng buộc nguyên liệu mà bỏ sót $x \\ge 0, y \\ge 0$',
                    correction: 'Số lượng sản phẩm, diện tích, thời gian luôn không âm nên phải có $x \\ge 0, y \\ge 0$ để khép kín miền đa giác.',
                  },
                  {
                    mistake: 'Lấy nhầm giao điểm của hai đường thẳng nằm ngoài miền nghiệm làm đỉnh đa giác.',
                    wrongExample: 'Sai: Tìm giao điểm 2 đường bất kỳ rồi thay ngay vào hàm $F(x; y)$',
                    correction: 'Mọi giao điểm tìm được đều phải thay kiểm tra lại vào TẤT CẢ các bất phương trình trong hệ.',
                  },
                ],
                svgDiagram: 'half_plane',
                svgCaption: 'Miền đa giác nghiệm giới hạn bởi các đường thẳng bờ trong mặt phẳng $Oxy$.',
                simulationKind: 'linear_program',
                simulationTitle: 'Đa giác nghiệm & Tối ưu hàm mục tiêu $F(x; y) = mx + ny$',
                relatedSimulations: ['inequality2d', 'line_rel_dist'],
              },
            ],
          },
        ],
      },
      {
        id: '10-c3',
        title: 'Chương III: Hệ thức lượng trong tam giác',
        lessons: [
          {
            id: '10-b5',
            title: 'Bài 5: Giá trị lượng giác của một góc từ 0° đến 180°',
            topics: [
              {
                id: '10-b5-1',
                title: 'Giá trị lượng giác sin, cos, tan, cot & hai góc bù nhau',
                summary: 'Tính giá trị lượng giác các góc đặc biệt, rút gọn biểu thức bằng tính chất góc bù nhau và phụ nhau.',
                defaultVideoUrl: 'https://www.youtube.com/watch?v=VTnESgEXhhs',
                defaultVideoTitle: 'Toán 10 Bài 5: Giá trị lượng giác của góc từ 0° đến 180° | Kết nối tri thức (VietJack)',
                defaultVideoNote: 'Nửa đường tròn đơn vị từ $0^\\circ$ đến $180^\\circ$ và dấu của $\\sin\\alpha, \\cos\\alpha, \\tan\\alpha, \\cot\\alpha$.',
                videoSummaryPoints: [
                  'Với mọi $\\alpha \\in [0^\\circ; 180^\\circ]$ thì $\\sin\\alpha \\ge 0$.',
                  'Với $\\alpha$ tù ($90^\\circ < \\alpha < 180^\\circ$) thì $\\cos\\alpha < 0, \\tan\\alpha < 0, \\cot\\alpha < 0$.',
                ],
                theorems: [
                  {
                    title: 'Hệ thức lượng giác cơ bản & Góc bù nhau',
                    formula: '$$\\sin^2\\alpha + \\cos^2\\alpha = 1, \\quad \\sin(180^\\circ - \\alpha) = \\sin\\alpha, \\quad \\cos(180^\\circ - \\alpha) = -\\cos\\alpha$$',
                    note: 'Công thức $1 + \\tan^2\\alpha = \\frac{1}{\\cos^2\\alpha}$ ($\\alpha \\ne 90^\\circ$).',
                  },
                ],
                quickMethods: [
                  'Hai góc phụ nhau: $\\sin(90^\\circ - \\alpha) = \\cos\\alpha$; hai góc bù nhau: chỉ có $\\sin$ giữ nguyên dấu!',
                ],
                commonMistakes: [
                  {
                    mistake: 'Nhầm dấu $\\cos\\alpha, \\tan\\alpha, \\cot\\alpha$ của góc tù ($90^\\circ < \\alpha < 180^\\circ$) thành dấu dương.',
                    wrongExample: 'Sai: $\\alpha$ tù, $\\sin\\alpha = \\frac{3}{5} \\implies \\cos\\alpha = \\frac{4}{5}$ $\\to$ Đúng: $\\cos\\alpha = -\\frac{4}{5}$',
                    correction: 'Với góc tù: $\\sin\\alpha > 0$ nhưng $\\cos\\alpha, \\tan\\alpha, \\cot\\alpha$ đều mang dấu ÂM.',
                  },
                  {
                    mistake: 'Nhầm tính chất hai góc bù nhau $180^\\circ - \\alpha$ khiến giữ nguyên dấu $\\cos$ hoặc $\\tan$.',
                    wrongExample: 'Sai: $\\cos 120^\\circ = \\cos 60^\\circ = \\frac{1}{2}$ $\\to$ Đúng: $-\\frac{1}{2}$',
                    correction: 'Hai góc bù nhau chỉ có $\\sin(180^\\circ - \\alpha) = \\sin\\alpha$, còn $\\cos, \\tan, \\cot$ đều đổi dấu.',
                  },
                ],
                svgDiagram: 'trig_circle',
                svgCaption: 'Biểu diễn $\\cos\\alpha$ và $\\sin\\alpha$ trên đường tròn đơn vị.',
                simulationKind: 'trig_halfcircle',
                simulationTitle: 'Nửa đường tròn đơn vị $0^\\circ \\to 180^\\circ$ & Góc bù $180^\\circ - \\alpha$',
                relatedSimulations: ['triangle_solve', 'vector_dot'],
              },
            ],
          },
          {
            id: '10-b6',
            title: 'Bài 6: Hệ thức lượng trong tam giác',
            topics: [
              {
                id: '10-b6-1',
                title: 'Định lí Côsin, Định lí Sin, giải tam giác & tính diện tích',
                summary: 'Áp dụng Định lí Côsin, Định lí Sin và 5 công thức diện tích để giải tam giác và bài toán đo đạc thực tế.',
                defaultVideoUrl: 'https://www.youtube.com/watch?v=VnO-rYmv6hM',
                defaultVideoTitle: 'Toán 10 Bài 6: Hệ thức lượng trong tam giác | Kết nối tri thức (VietJack)',
                defaultVideoNote: 'Cách nhận diện bài toán dùng định lí Côsin, định lí Sin và công thức Heron.',
                videoSummaryPoints: [
                  'Biết 2 cạnh + góc xen giữa hoặc 3 cạnh $\\to$ Định lí Côsin.',
                  'Biết 1 cạnh + 2 góc $\\to$ Định lí Sin.',
                ],
                theorems: [
                  {
                    title: 'Định lí Côsin và Định lí Sin',
                    formula: '$$a^2 = b^2 + c^2 - 2bc\\cos A, \\qquad \\frac{a}{\\sin A} = \\frac{b}{\\sin B} = \\frac{c}{\\sin C} = 2R$$',
                    note: 'Bán kính đường tròn ngoại tiếp $R$ và diện tích $S = \\frac{1}{2}bc\\sin A = \\frac{abc}{4R} = pr = \\sqrt{p(p-a)(p-b)(p-c)}$.',
                  },
                ],
                quickMethods: [
                  'Tam giác có góc $A$ tù $\\iff b^2 + c^2 - a^2 < 0$.',
                  'Độ dài đường trung tuyến: $m_a^2 = \\frac{2(b^2+c^2) - a^2}{4}$.',
                ],
                commonMistakes: [
                  {
                    mistake: 'Nhầm dấu cộng thành dấu trừ hoặc quên nhân $2$ trong Định lí Côsin.',
                    wrongExample: 'Sai: $a^2 = b^2 + c^2 + 2bc\\cos A$ $\\to$ Đúng: $a^2 = b^2 + c^2 - 2bc\\cos A$',
                    correction: 'Luôn dùng dấu TRỪ trước $2bc\\cos A$; khi góc $A$ tù thì $\\cos A < 0$ tự làm vế phải tăng lên.',
                  },
                  {
                    mistake: 'Quên hệ số $2$ trong công thức bán kính đường tròn ngoại tiếp $R$ theo Định lí Sin.',
                    wrongExample: 'Sai: $R = \\frac{a}{\\sin A}$ $\\to$ Đúng: $R = \\frac{a}{2\\sin A}$',
                    correction: 'Tỉ số $\\frac{a}{\\sin A}$ bằng ĐƯỜNG KÍNH $2R$, không phải bán kính $R$.',
                  },
                ],
                svgDiagram: 'triangle_law',
                svgCaption: 'Tam giác $ABC$ với ba cạnh $a, b, c$ và đường cao ứng với cạnh đáy.',
                simulationKind: 'triangle_solve',
                simulationTitle: 'Giải tam giác $ABC$ · Định lí Côsin, Định lí Sin & Bán kính $R$',
                relatedSimulations: ['trig_halfcircle', 'vector_dot'],
              },
            ],
          },
        ],
      },
      {
        id: '10-c4',
        title: 'Chương IV: Vectơ',
        lessons: [
          {
            id: '10-b7',
            title: 'Bài 7: Các khái niệm mở đầu',
            topics: [
              {
                id: '10-b7-1',
                title: 'Vectơ cùng phương, cùng hướng, bằng nhau & độ dài vectơ',
                summary: 'Phân biệt vectơ với đoạn thẳng, xác định hai vectơ cùng phương, cùng hướng và hai vectơ bằng nhau.',
                defaultVideoUrl: 'https://www.youtube.com/watch?v=iubQiAGhoW0',
                defaultVideoTitle: 'Toán 10 Bài 7: Các khái niệm mở đầu | Kết nối tri thức (VietJack)',
                defaultVideoNote: 'Nắm vững khái niệm giá của vectơ, hướng, độ dài và vectơ-không.',
                videoSummaryPoints: [
                  'Hai vectơ cùng phương khi giá của chúng song song hoặc trùng nhau.',
                  'Hai vectơ bằng nhau khi chúng CÙNG HƯỚNG và CÙNG ĐỘ DÀI.',
                ],
                theorems: [
                  {
                    title: 'Điều kiện hai vectơ bằng nhau',
                    formula: '$$\\vec{AB} = \\vec{CD} \\iff ABDC \\text{ là hình bình hành (nếu A, B, C không thẳng hàng)}$$',
                    note: 'Vectơ-không $\\vec{0}$ cùng phương, cùng hướng với mọi vectơ và có độ dài bằng $0$.',
                  },
                ],
                quickMethods: [
                  'Từ $n$ điểm phân biệt tạo được $n(n-1)$ vectơ khác $\\vec{0}$.',
                ],
                commonMistakes: [
                  {
                    mistake: 'Đánh đồng "cùng phương" với "cùng hướng", hoặc nghĩ hai vectơ bằng nhau chỉ cần cùng độ dài.',
                    wrongExample: 'Sai: $|\\vec{AB}| = |\\vec{CD}| \\implies \\vec{AB} = \\vec{CD}$',
                    correction: 'Hai vectơ bằng nhau cần ĐỒNG THỜI cả hai điều kiện: CÙNG HƯỚNG và CÙNG ĐỘ DÀI.',
                  },
                  {
                    mistake: 'Đếm số vectơ khác $\\vec{0}$ từ $n$ điểm bằng tổ hợp $C_n^2$ (bỏ sót chiều ngược lại).',
                    wrongExample: 'Sai: $4$ điểm phân biệt tạo $C_4^2 = 6$ vectơ $\\to$ Đúng: $A_4^2 = 12$ vectơ',
                    correction: 'Mỗi cặp điểm $(A, B)$ tạo ra 2 vectơ ngược hướng nhau là $\\vec{AB}$ và $\\vec{BA}$.',
                  },
                ],
                svgDiagram: 'vector_sum',
                svgCaption: 'Vectơ có hướng mũi tên xác định rõ điểm đầu và điểm cuối.',
                simulationKind: 'vector_ops',
                simulationTitle: 'Trực quan hóa hướng, độ dài và tổng hiệu hai vectơ $\\vec{u}, \\vec{v}$',
                relatedSimulations: ['vector_scale', 'vector_dot'],
              },
            ],
          },
          {
            id: '10-b8',
            title: 'Bài 8: Tổng và hiệu của hai vectơ',
            topics: [
              {
                id: '10-b8-1',
                title: 'Quy tắc ba điểm, quy tắc hình bình hành & tính chất trung điểm',
                summary: 'Vận dụng quy tắc cộng, quy tắc trừ và quy tắc hình bình hành để rút gọn biểu thức vectơ.',
                defaultVideoUrl: 'https://www.youtube.com/watch?v=fWc2zQr5t0c',
                defaultVideoTitle: 'Toán 10 Bài 8: Tổng và hiệu của hai vectơ | Kết nối tri thức (VietJack)',
                defaultVideoNote: 'Thành thạo phép nối đuôi (ba điểm) và phép chèn điểm trong chứng minh đẳng thức vectơ.',
                videoSummaryPoints: [
                  'Quy tắc 3 điểm: $\\vec{AB} + \\vec{BC} = \\vec{AC}$.',
                  'Quy tắc hiệu: $\\vec{OB} - \\vec{OA} = \\vec{AB}$.',
                  'Hình bình hành $ABCD$: $\\vec{AB} + \\vec{AD} = \\vec{AC}$.',
                ],
                theorems: [
                  {
                    title: 'Hệ thức trung điểm & trọng tâm',
                    formula: '$$I \\text{ là trung điểm } AB \\iff \\vec{IA} + \\vec{IB} = \\vec{0}; \\quad G \\text{ là trọng tâm } \\triangle ABC \\iff \\vec{GA} + \\vec{GB} + \\vec{GC} = \\vec{0}$$',
                    note: 'Với điểm $M$ bất kỳ: $\\vec{MA} + \\vec{MB} = 2\\vec{MI}$.',
                  },
                ],
                quickMethods: [
                  'Muốn biến đổi $\\vec{AB}$, hãy chèn điểm $O$ ở giữa: $\\vec{AB} = \\vec{OB} - \\vec{OA}$ hoặc $\\vec{AO} + \\vec{OB}$.',
                ],
                commonMistakes: [
                  {
                    mistake: 'Ngược thứ tự điểm trong quy tắc hiệu hai vectơ chung gốc.',
                    wrongExample: 'Sai: $\\vec{OA} - \\vec{OB} = \\vec{AB}$ $\\to$ Đúng: $\\vec{OA} - \\vec{OB} = \\vec{BA}$',
                    correction: 'Mũi tên luôn hướng về ngọn của vectơ đứng trước: $\\vec{OA} - \\vec{OB} = \\vec{BA}$.',
                  },
                  {
                    mistake: 'Cộng trực tiếp độ dài hai vectơ thay vì dựng vectơ tổng rồi mới tính độ dài.',
                    wrongExample: 'Sai: $|\\vec{AB} + \\vec{AD}| = AB + AD$',
                    correction: 'Phải dùng quy tắc hình bình hành tìm vectơ tổng $\\vec{AC}$ trước rồi tính độ dài $AC$.',
                  },
                ],
                svgDiagram: 'vector_sum',
                svgCaption: 'Quy tắc hình bình hành tổng hợp hai vectơ $\\vec{u} + \\vec{v}$.',
                simulationKind: 'vector_ops',
                simulationTitle: 'Quy tắc hình bình hành, Quy tắc 3 điểm & Quy tắc hiệu $\\vec{u} - \\vec{v}$',
                relatedSimulations: ['vector_scale', 'vector_dot'],
              },
            ],
          },
          {
            id: '10-b9',
            title: 'Bài 9: Tích của một vectơ với một số',
            topics: [
              {
                id: '10-b9-1',
                title: 'Phân tích vectơ và chứng minh ba điểm thẳng hàng',
                summary: 'Sử dụng phép nhân số thực $k\\vec{a}$ để biểu thị một vectơ qua hai vectơ không cùng phương và chứng minh thẳng hàng.',
                defaultVideoUrl: 'https://www.youtube.com/watch?v=hhlBV0oCfLc',
                defaultVideoTitle: 'Toán 10 Bài 9: Tích của một vectơ với một số | Kết nối tri thức (VietJack)',
                defaultVideoNote: 'Cách dùng hệ thức $\\vec{AB} = k\\vec{AC}$ để chứng minh $A, B, C$ thẳng hàng hoặc tìm tỉ số đoạn thẳng.',
                videoSummaryPoints: [
                  'Nếu $k > 0$, $k\\vec{a}$ cùng hướng với $\\vec{a}$; nếu $k < 0$, $k\\vec{a}$ ngược hướng với $\\vec{a}$.',
                  'Độ dài: $|k\\vec{a}| = |k|\\cdot|\\vec{a}|$.',
                ],
                theorems: [
                  {
                    title: 'Điều kiện thẳng hàng & Trung điểm',
                    formula: '$$A, B, C \\text{ thẳng hàng} \\iff \\exists k \\in \\mathbb{R}: \\vec{AB} = k\\vec{AC}$$',
                    note: 'Với trọng tâm $G$ của $\\triangle ABC$ và điểm $M$ bất kỳ: $\\vec{MA} + \\vec{MB} + \\vec{MC} = 3\\vec{MG}$.',
                  },
                ],
                quickMethods: [
                  'Đưa hai vectơ $\\vec{MN}, \\vec{MP}$ cùng biểu diễn theo hai vectơ gốc $(\\vec{AB}, \\vec{AC})$ rồi so sánh tỉ lệ hệ số.',
                ],
                commonMistakes: [
                  {
                    mistake: 'Quên dấu giá trị tuyệt đối $|k|$ khi tính độ dài $|k\\vec{a}|$ với $k < 0$.',
                    wrongExample: 'Sai: $|-3\\vec{a}| = -3|\\vec{a}|$ $\\to$ Đúng: $|-3\\vec{a}| = 3|\\vec{a}|$',
                    correction: 'Độ dài luôn không âm nên phải viết $|k\\vec{a}| = |k|\\cdot|\\vec{a}|$.',
                  },
                  {
                    mistake: 'Nhầm hệ số trong đẳng thức trọng tâm $\\triangle ABC$.',
                    wrongExample: 'Sai: $\\vec{MA} + \\vec{MB} + \\vec{MC} = \\vec{MG}$ $\\to$ Đúng: $3\\vec{MG}$',
                    correction: 'Trung điểm $I$ nhân $2$ ($2\\vec{MI}$), trọng tâm $G$ của $3$ đỉnh phải nhân $3$ ($3\\vec{MG}$).',
                  },
                ],
                svgDiagram: 'vector_sum',
                svgCaption: 'Co giãn và hợp hai vectơ theo hệ số tỉ lệ $k$.',
                simulationKind: 'vector_scale',
                simulationTitle: 'Tích $k\\vec{a}$, phân tích $\\vec{OC} = m\\vec{OA} + n\\vec{OB}$ & 3 điểm thẳng hàng',
                relatedSimulations: ['vector_ops', 'vector_dot'],
              },
            ],
          },
          {
            id: '10-b10',
            title: 'Bài 10: Vectơ trong mặt phẳng tọa độ',
            topics: [
              {
                id: '10-b10-1',
                title: 'Tọa độ điểm, tọa độ vectơ, trung điểm và trọng tâm trong Oxy',
                summary: 'Tính tọa độ $\\vec{AB}$, tọa độ trung điểm $I$, trọng tâm $G$, độ dài đoạn thẳng và xét hai vectơ cùng phương.',
                defaultVideoUrl: 'https://www.youtube.com/watch?v=6NpDvZnXbrQ',
                defaultVideoTitle: 'Toán 10 Bài 10: Vectơ trong mặt phẳng tọa độ | Kết nối tri thức (VietJack)',
                defaultVideoNote: 'Công thức tọa độ điểm, tọa độ vectơ và điều kiện $3$ điểm thẳng hàng trong $Oxy$.',
                videoSummaryPoints: [
                  'Với $A(x_A; y_A), B(x_B; y_B) \\implies \\vec{AB} = (x_B - x_A; y_B - y_A)$.',
                  'Độ dài $AB = \\sqrt{(x_B - x_A)^2 + (y_B - y_A)^2}$.',
                ],
                theorems: [
                  {
                    title: 'Tọa độ trung điểm, trọng tâm & cùng phương',
                    formula: '$$I\\left(\\frac{x_A+x_B}{2}; \\frac{y_A+y_B}{2}\\right), \\quad G\\left(\\frac{x_A+x_B+x_C}{3}; \\frac{y_A+y_B+y_C}{3}\\right)$$',
                    note: 'Hai vectơ $\\vec{u}=(x_1;y_1)$ và $\\vec{v}=(x_2;y_2)$ cùng phương $\\iff x_1 y_2 - x_2 y_1 = 0$.',
                  },
                ],
                quickMethods: [
                  'Tìm đỉnh $D$ để $ABCD$ là hình bình hành: dùng $\\vec{AB} = \\vec{DC} \\implies D = A + C - B$.',
                ],
                commonMistakes: [
                  {
                    mistake: 'Tính tọa độ $\\vec{AB}$ bị ngược dấu (lấy điểm đầu trừ điểm cuối).',
                    wrongExample: 'Sai: $\\vec{AB} = (x_A - x_B; y_A - y_B)$ $\\to$ Đúng: $(x_B - x_A; y_B - y_A)$',
                    correction: 'Ghi nhớ quy tắc "sau trừ trước": tọa độ điểm cuối $B$ trừ tọa độ điểm đầu $A$.',
                  },
                  {
                    mistake: 'Nhầm điều kiện hai vectơ cùng phương ($x_1y_2 - x_2y_1 = 0$) với điều kiện vuông góc ($x_1x_2 + y_1y_2 = 0$).',
                    wrongExample: 'Sai: $\\vec{u} \\parallel \\vec{v} \\iff x_1x_2 + y_1y_2 = 0$',
                    correction: 'Cùng phương là nhân chéo bằng nhau ($x_1 y_2 = x_2 y_1$); vuông góc mới là tích vô hướng bằng $0$.',
                  },
                ],
                svgDiagram: 'vector_sum',
                svgCaption: 'Tọa độ các vectơ trong hệ trục vuông góc $Oxy$.',
                simulationKind: 'vector_dot',
                simulationTitle: 'Tọa độ vectơ trong $Oxy$, Trung điểm $I$ & Trọng tâm $G$ của $\\triangle ABC$',
                relatedSimulations: ['vector_ops', 'vector_scale', 'line_2d'],
              },
            ],
          },
          {
            id: '10-b11',
            title: 'Bài 11: Tích vô hướng của hai vectơ',
            topics: [
              {
                id: '10-b11-1',
                title: 'Tính tích vô hướng, góc giữa hai vectơ & điều kiện vuông góc',
                summary: 'Vận dụng định nghĩa $\\vec{u}\\cdot\\vec{v} = |\\vec{u}||\\vec{v}|\\cos(\\vec{u},\\vec{v})$ và biểu thức tọa độ $x_1x_2+y_1y_2$.',
                defaultVideoUrl: 'https://www.youtube.com/watch?v=wn5anPQIvF8',
                defaultVideoTitle: 'Toán 10 Bài 11: Tích vô hướng của hai vectơ (Full) | Kết nối tri thức',
                defaultVideoNote: 'Cách xác định góc giữa hai vectơ (chú ý đưa về chung gốc) và chứng minh vuông góc bằng tích vô hướng.',
                videoSummaryPoints: [
                  'Tích vô hướng của hai vectơ là một SỐ THỰC.',
                  '$\\vec{u} \\perp \\vec{v} \\iff \\vec{u}\\cdot\\vec{v} = 0 \\iff x_1 x_2 + y_1 y_2 = 0$.',
                ],
                theorems: [
                  {
                    title: 'Biểu thức tọa độ và góc giữa hai vectơ',
                    formula: '$$\\vec{u}\\cdot\\vec{v} = x_1 x_2 + y_1 y_2, \\qquad \\cos(\\vec{u}, \\vec{v}) = \\frac{x_1 x_2 + y_1 y_2}{\\sqrt{x_1^2+y_1^2}\\sqrt{x_2^2+y_2^2}}$$',
                    note: 'Bình phương vô hướng: $(\\vec{a})^2 = |\\vec{a}|^2$.',
                  },
                ],
                quickMethods: [
                  'Khi tính góc $(\\vec{AB}, \\vec{BC})$, cẩn thận góc giữa hai vectơ này bằng $180^\\circ - \\widehat{B}$, không phải $\\widehat{B}$!',
                ],
                commonMistakes: [
                  {
                    mistake: 'Đọc sai góc $(\\vec{AB}, \\vec{BC})$ thành $\\widehat{B}$ mà không đưa hai vectơ về chung điểm gốc.',
                    wrongExample: 'Sai: Trong $\\triangle ABC$ đều, $(\\vec{AB}, \\vec{BC}) = 60^\\circ$ $\\to$ Đúng: $120^\\circ$',
                    correction: 'Đổi $\\vec{AB} = -\\vec{BA}$ hoặc vẽ tịnh tiến chung gốc để xác định đúng góc $180^\\circ - \\widehat{B}$.',
                  },
                  {
                    mistake: 'Thêm dấu giá trị tuyệt đối vào tử số $\\cos(\\vec{u}, \\vec{v})$ (nhầm sang góc giữa 2 đường thẳng).',
                    wrongExample: 'Sai: Góc giữa hai vectơ luôn nhọn ($\\le 90^\\circ$)',
                    correction: 'Góc giữa hai vectơ thuộc $[0^\\circ; 180^\\circ]$ nên khi $\\vec{u}\\cdot\\vec{v} < 0$ góc là góc TÙ.',
                  },
                ],
                svgDiagram: 'vector_sum',
                svgCaption: 'Góc giữa hai vectơ chung gốc và tích vô hướng.',
                simulationKind: 'vector_dot',
                simulationTitle: 'Tích vô hướng $\\vec{u}\\cdot\\vec{v}$, Hình chiếu & Góc $(\\vec{u}, \\vec{v})$',
                relatedSimulations: ['vector_ops', 'line_rel_dist'],
              },
            ],
          },
        ],
      },
      {
        id: '10-c5',
        title: 'Chương V: Các số đặc trưng của mẫu số liệu không ghép nhóm',
        lessons: [
          {
            id: '10-b12',
            title: 'Bài 12: Số gần đúng và sai số',
            topics: [
              {
                id: '10-b12-1',
                title: 'Sai số tuyệt đối, sai số tương đối & quy tròn số gần đúng',
                summary: 'Ước lượng sai số tuyệt đối $\\Delta_a$, sai số tương đối $\\delta_a$ và quy tròn số theo độ chính xác $d$ cho trước.',
                defaultVideoUrl: 'https://www.youtube.com/watch?v=kbgg05MSXr0',
                defaultVideoTitle: 'Toán 10 Bài 12: Số gần đúng và sai số | Kết nối tri thức (VietJack)',
                defaultVideoNote: 'Phân biệt hàng quy tròn khi biết độ chính xác $d$: luôn quy tròn đến hàng cao hơn hàng của $d$ một bậc.',
                videoSummaryPoints: [
                  'Sai số tuyệt đối: $\\Delta_a = |\\overline{a} - a| \\le d$.',
                  'Sai số tương đối: $\\delta_a = \\frac{\\Delta_a}{|a|} \\le \\frac{d}{|a|}$.',
                ],
                theorems: [
                  {
                    title: 'Quy tắc quy tròn số gần đúng',
                    formula: '$$\\overline{a} = a \\pm d \\implies \\text{Quy tròn } a \\text{ đến hàng liền trước hàng khác 0 đầu tiên của } d$$',
                    note: 'Ví dụ $d = 0{,}02$ (hàng phần trăm) $\\to$ quy tròn $a$ đến hàng phần chục.',
                  },
                ],
                quickMethods: [
                  'Càng nhỏ giá trị sai số tương đối $\\delta_a$ thì phép đo càng chính xác.',
                ],
                commonMistakes: [
                  {
                    mistake: 'Quy tròn số đến đúng hàng của độ chính xác $d$ thay vì hàng cao hơn một bậc.',
                    wrongExample: 'Sai: $a = 12{,}346$ với $d = 0{,}02$ quy tròn thành $12{,}35$ $\\to$ Đúng: $12{,}3$',
                    correction: 'Chữ số khác $0$ đầu tiên của $d$ ở hàng phần trăm $\\to$ quy tròn $a$ đến hàng PHẦN CHỤC.',
                  },
                  {
                    mistake: 'So sánh độ chính xác của hai phép đo bằng sai số tuyệt đối $\\Delta_a$ thay vì sai số tương đối $\\delta_a$.',
                    wrongExample: 'Sai: Sai số tuyệt đối nhỏ hơn thì phép đo luôn chính xác hơn',
                    correction: 'Phải so sánh sai số tương đối $\\delta_a \\le \\frac{d}{|a|}$ để đánh giá độ chính xác của phép đo.',
                  },
                ],
                svgDiagram: 'stats_boxplot',
                svgCaption: 'Biểu diễn khoảng sai số và giá trị mẫu số liệu.',
                simulationKind: 'approx_error',
                simulationTitle: 'Số gần đúng, Khoảng tin cậy $[a-d; a+d]$ & Quy tắc quy tròn',
                relatedSimulations: ['stats_center', 'stats_spread'],
              },
            ],
          },
          {
            id: '10-b13',
            title: 'Bài 13: Các số đặc trưng đo xu thế trung tâm',
            topics: [
              {
                id: '10-b13-1',
                title: 'Số trung bình, trung vị, tứ phân vị và mốt',
                summary: 'Tính $\\overline{x}$, trung vị $M_e$, các tứ phân vị $Q_1, Q_2, Q_3$ và mốt $M_o$ của mẫu số liệu không ghép nhóm.',
                defaultVideoUrl: 'https://www.youtube.com/watch?v=eCVISQi9HgA',
                defaultVideoTitle: 'Toán 10 Bài 13: Các số đặc trưng đo xu thế trung tâm | Kết nối tri thức (VietJack)',
                defaultVideoNote: 'Nhớ sắp xếp mẫu số liệu theo thứ tự KHÔNG GIẢM trước khi tìm trung vị và tứ phân vị!',
                videoSummaryPoints: [
                  'Số trung bình $\\overline{x} = \\frac{x_1 + x_2 + \\dots + x_n}{n}$.',
                  'Trung vị $M_e = Q_2$ chia mẫu đã sắp xếp thành 2 nửa đều nhau.',
                ],
                theorems: [
                  {
                    title: 'Tứ phân vị $Q_1, Q_2, Q_3$',
                    formula: '$$Q_2 = M_e, \\quad Q_1 = \\text{trung vị nửa dưới}, \\quad Q_3 = \\text{trung vị nửa trên}$$',
                    note: 'Mốt $M_o$ là giá trị có tần số xuất hiện lớn nhất trong mẫu.',
                  },
                ],
                quickMethods: [
                  'Nếu mẫu có giá trị ngoại lệ (quá lớn hoặc quá bé), hãy dùng Trung vị $M_e$ thay cho Số trung bình $\\overline{x}$.',
                ],
                commonMistakes: [
                  {
                    mistake: 'Quên sắp xếp mẫu số liệu theo thứ tự không giảm trước khi tìm trung vị $M_e$ và tứ phân vị $Q_1, Q_3$.',
                    wrongExample: 'Sai: Lấy trực tiếp giá trị ở giữa bảng số liệu chưa sắp xếp làm $M_e$',
                    correction: 'Bước đầu tiên luôn phải sắp xếp dãy số từ bé đến lớn rồi mới chia vị trí.',
                  },
                  {
                    mistake: 'Khi cỡ mẫu $n$ lẻ, đưa nhầm phần tử trung vị $Q_2$ vào nửa dưới/nửa trên để tính $Q_1, Q_3$.',
                    wrongExample: 'Sai: Mẫu $7$ số lại lấy $4$ số đầu để tìm $Q_1$ $\\to$ Đúng: Bỏ $Q_2$, tìm trung vị của $3$ số đầu',
                    correction: 'Với $n$ lẻ, loại bỏ số chính giữa $Q_2$ trước khi tách thành hai nửa đều nhau tìm $Q_1, Q_3$.',
                  },
                ],
                svgDiagram: 'stats_boxplot',
                svgCaption: 'Biểu đồ hộp thể hiện $Q_1$, Trung vị $Q_2$, $Q_3$ và khoảng phân bố mẫu.',
                simulationKind: 'stats_center',
                simulationTitle: 'Số trung bình $\\overline{x}$, Trung vị $M_e$, Tứ phân vị & Biểu đồ hộp',
                relatedSimulations: ['stats_spread', 'approx_error'],
              },
            ],
          },
          {
            id: '10-b14',
            title: 'Bài 14: Các số đặc trưng đo độ phân tán',
            topics: [
              {
                id: '10-b14-1',
                title: 'Khoảng biến thiên, khoảng tứ phân vị, phương sai & độ lệch chuẩn',
                summary: 'Tính $R$, $\\Delta_Q = Q_3 - Q_1$, phương sai $s^2$, độ lệch chuẩn $s$ và phát hiện giá trị bất thường.',
                defaultVideoUrl: 'https://www.youtube.com/watch?v=kShYkMWGTSg',
                defaultVideoTitle: 'Toán 10 Bài 14: Các số đặc trưng đo độ phân tán | Kết nối tri thức (VietJack)',
                defaultVideoNote: 'Công thức phát hiện giá trị ngoại lệ bằng $\\Delta_Q$ và ý nghĩa so sánh độ ổn định qua độ lệch chuẩn $s$.',
                videoSummaryPoints: [
                  'Khoảng biến thiên: $R = x_{\\max} - x_{\\min}$; Khoảng tứ phân vị: $\\Delta_Q = Q_3 - Q_1$.',
                  'Độ lệch chuẩn $s = \\sqrt{s^2}$ càng nhỏ thì số liệu càng đồng đều, ổn định.',
                ],
                theorems: [
                  {
                    title: 'Phương sai & Giá trị bất thường',
                    formula: '$$s^2 = \\frac{1}{n}\\sum_{i=1}^n (x_i - \\overline{x})^2 = \\frac{1}{n}\\sum_{i=1}^n x_i^2 - \\overline{x}^2$$',
                    note: 'Giá trị $x$ là bất thường nếu $x > Q_3 + 1{,}5\\Delta_Q$ hoặc $x < Q_1 - 1{,}5\\Delta_Q$.',
                  },
                ],
                quickMethods: [
                  'Dùng công thức $\\frac{1}{n}\\sum x_i^2 - \\overline{x}^2$ tính phương sai nhanh hơn nhiều khi $\\overline{x}$ lẻ.',
                ],
                commonMistakes: [
                  {
                    mistake: 'Nhầm Phương sai $s^2$ với Độ lệch chuẩn $s$ (quên khai căn bậc hai khi kết luận độ lệch chuẩn).',
                    wrongExample: 'Sai: Tính $s^2 = 9$ rồi kết luận độ lệch chuẩn $s = 9$ $\\to$ Đúng: $s = 3$',
                    correction: 'Luôn nhớ $s = \\sqrt{s^2}$; độ lệch chuẩn mới cùng đơn vị đo với số liệu ban đầu.',
                  },
                  {
                    mistake: 'Dùng nhầm khoảng biến thiên $R$ thay cho khoảng tứ phân vị $\\Delta_Q$ trong công thức tìm giá trị bất thường.',
                    wrongExample: 'Sai: $x > Q_3 + 1{,}5 R$ $\\to$ Đúng: $x > Q_3 + 1{,}5\\Delta_Q$ hoặc $x < Q_1 - 1{,}5\\Delta_Q$',
                    correction: 'Ngưỡng phát hiện ngoại lệ dùng khoảng tứ phân vị $\\Delta_Q = Q_3 - Q_1$.',
                  },
                ],
                svgDiagram: 'stats_boxplot',
                svgCaption: 'Khoảng tứ phân vị $\\Delta_Q = Q_3 - Q_1$ và độ trải rộng mẫu số liệu.',
                simulationKind: 'stats_spread',
                simulationTitle: 'Khoảng biến thiên, Phương sai $s^2$, Độ lệch chuẩn $s$ & Ngoại lệ',
                relatedSimulations: ['stats_center', 'approx_error'],
              },
            ],
          },
        ],
      },
      {
        id: '10-c6',
        title: 'Chương VI: Hàm số, đồ thị và ứng dụng',
        lessons: [
          {
            id: '10-b15',
            title: 'Bài 15: Hàm số',
            topics: [
              {
                id: '10-b15-1',
                title: 'Tập xác định, sự biến thiên và đồ thị của hàm số',
                summary: 'Tìm tập xác định của hàm phân thức, hàm chứa căn thức, xét khoảng đồng biến/nghịch biến trên đồ thị.',
                defaultVideoUrl: 'https://www.youtube.com/watch?v=uQKUzf1tMNo',
                defaultVideoTitle: 'Toán 10 Bài 15: Hàm số | Kết nối tri thức (VietJack)',
                defaultVideoNote: 'Phân biệt điều kiện xác định mẫu số $\\ne 0$, biểu thức trong căn bậc hai $\\ge 0$ và vừa nằm ở mẫu.',
                videoSummaryPoints: [
                  '$\\frac{1}{B(x)}$ xác định khi $B(x) \\ne 0$; $\\sqrt{A(x)}$ xác định khi $A(x) \\ge 0$.',
                  'Đồ thị đi lên từ trái sang phải $\\to$ đồng biến; đi xuống $\\to$ nghịch biến.',
                ],
                theorems: [
                  {
                    title: 'Định nghĩa đồng biến, nghịch biến trên khoảng K',
                    formula: '$$\\forall x_1 < x_2 \\in K: \\; f(x_1) < f(x_2) \\implies \\text{Đồng biến}; \\quad f(x_1) > f(x_2) \\implies \\text{Nghịch biến}$$',
                    note: 'Hàm số $y = f(x)$ chỉ đồng biến hoặc nghịch biến trên từng khoảng xác định.',
                  },
                ],
                quickMethods: [
                  'Chú ý $\\frac{1}{\\sqrt{A(x)}}$ có điều kiện chặt là $A(x) > 0$ (không lấy dấu bằng).',
                ],
                commonMistakes: [
                  {
                    mistake: 'Lấy dấu bằng ($\\ge 0$) cho biểu thức trong căn nằm ở mẫu số $\\frac{1}{\\sqrt{A(x)}}$.',
                    wrongExample: 'Sai: $\\frac{1}{\\sqrt{x-2}}$ có ĐKXĐ $x \\ge 2$ $\\to$ Đúng: $x > 2$',
                    correction: 'Căn ở tử lấy $\\ge 0$, nhưng căn nằm dưới MẪU phải đặt điều kiện chặt $> 0$.',
                  },
                  {
                    mistake: 'Dùng ký hiệu hợp $\\cup$ để gộp các khoảng đồng biến/nghịch biến rời nhau.',
                    wrongExample: 'Sai: "Đồng biến trên $(-\\infty; 0) \\cup (0; +\\infty)$" $\\to$ Đúng: "trên mỗi khoảng $(-\\infty; 0)$ và $(0; +\\infty)$"',
                    correction: 'Chỉ kết luận đồng biến/nghịch biến trên TỪNG khoảng riêng lẻ, không nối bằng dấu $\\cup$.',
                  },
                ],
                svgDiagram: 'parabola',
                svgCaption: 'Nhận biết khoảng nghịch biến (đồ thị đi xuống) và đồng biến (đồ thị đi lên).',
                simulationKind: 'function_var',
                simulationTitle: 'Tập xác định & Sự biến thiên của hàm số (căn thức, phân thức, bậc hai)',
                relatedSimulations: ['quadratic', 'radical_eq'],
              },
            ],
          },
          {
            id: '10-b16',
            title: 'Bài 16: Hàm số bậc hai',
            topics: [
              {
                id: '10-b16-1',
                title: 'Khảo sát Parabol $y = ax^2 + bx + c$, đỉnh, trục đối xứng & tương giao',
                summary: 'Xác định đỉnh $I$, trục đối xứng, lập bảng biến thiên, tìm hàm số bậc hai và giải bài toán thực tế Parabol.',
                defaultVideoUrl: 'https://www.youtube.com/watch?v=Cy0C_WYdHl4',
                defaultVideoTitle: 'Toán 10 Bài 16: Hàm số bậc hai | Kết nối tri thức (VietJack)',
                defaultVideoNote: 'Mẹo đọc dấu hệ số $a, b, c$ từ hình dạng đồ thị Parabol và xác định phương trình Parabol.',
                videoSummaryPoints: [
                  'Đỉnh $I\\left(-\\frac{b}{2a}; -\\frac{\\Delta}{4a}\\right)$, trục đối xứng $x = -\\frac{b}{2a}$.',
                  '$a > 0$: bề lõm quay lên (có GTNN); $a < 0$: bề lõm quay xuống (có GTLN).',
                ],
                theorems: [
                  {
                    title: 'Tọa độ đỉnh và giá trị cực trị Parabol',
                    formula: '$$x_I = -\\frac{b}{2a}, \\qquad y_I = -\\frac{b^2 - 4ac}{4a}$$',
                    note: 'Nếu Parabol đi qua điểm $M(x_0;y_0)$ thì $y_0 = ax_0^2 + bx_0 + c$.',
                  },
                ],
                quickMethods: [
                  'Đỉnh $I$ nằm bên trái $Oy \\implies x_I < 0 \\implies a, b$ cùng dấu; nằm bên phải $Oy \\implies a, b$ trái dấu.',
                ],
                commonMistakes: [
                  {
                    mistake: 'Nhầm dấu hoành độ đỉnh $x_I = \\frac{b}{2a}$ (thiếu dấu trừ) khi $b < 0$.',
                    wrongExample: 'Sai: $y = x^2 - 4x + 1$ có $x_I = -2$ $\\to$ Đúng: $x_I = -\\frac{-4}{2} = 2$',
                    correction: 'Tính $x_I = -\\frac{b}{2a}$ thật cẩn thận dấu, sau đó thay thẳng $x_I$ vào hàm số để tìm $y_I$.',
                  },
                  {
                    mistake: 'Quên đổi chiều đồng biến/nghịch biến khi hệ số $a < 0$.',
                    wrongExample: 'Sai: Parabol $y = -x^2 + 2x$ nghịch biến trên $(-\\infty; 1)$ $\\to$ Đúng: Đồng biến trên $(-\\infty; 1)$',
                    correction: 'Khi $a < 0$, bề lõm quay xuống nên đồ thị đi LÊN trước đỉnh rồi mới đi XUỐNG sau đỉnh.',
                  },
                ],
                svgDiagram: 'parabola',
                svgCaption: 'Đồ thị Parabol $y = ax^2 + bx + c$ với đỉnh $I$ và trục đối xứng nét đứt.',
                simulationKind: 'quadratic',
                simulationTitle: 'Đồ thị Parabol $y = ax^2 + bx + c$, Đỉnh $I$ & Tương giao $y = m$',
                relatedSimulations: ['quadratic_sign', 'function_var'],
              },
            ],
          },
          {
            id: '10-b17',
            title: 'Bài 17: Dấu của tam thức bậc hai',
            topics: [
              {
                id: '10-b17-1',
                title: 'Định lí dấu tam thức bậc hai & Giải BPT bậc hai chứa tham số m',
                summary: 'Xét dấu $f(x)=ax^2+bx+c$, giải bất phương trình bậc hai và tìm $m$ để $f(x) \\ge 0$ nghiệm đúng với mọi $x \\in \\mathbb{R}$.',
                defaultVideoUrl: 'https://www.youtube.com/watch?v=Q9vXDtV_G7M',
                defaultVideoTitle: 'Toán 10 Bài 17: Dấu của tam thức bậc hai | Kết nối tri thức (VietJack)',
                defaultVideoNote: 'Quy tắc "trong trái - ngoài cùng" và điều kiện tam thức bậc hai không đổi dấu trên $\\mathbb{R}$.',
                videoSummaryPoints: [
                  '$\\Delta < 0$: $f(x)$ luôn cùng dấu với $a$ với mọi $x \\in \\mathbb{R}$.',
                  '$\\Delta > 0$: trong khoảng $(x_1; x_2)$ trái dấu $a$, ngoài khoảng cùng dấu $a$.',
                ],
                theorems: [
                  {
                    title: 'Điều kiện bất phương trình nghiệm đúng ∀x ∈ ℝ',
                    formula: '$$ax^2 + bx + c \\ge 0 \\; (\\forall x \\in \\mathbb{R}) \\iff \\begin{cases} a > 0 \\\\ \\Delta \\le 0 \\end{cases}$$',
                    note: 'Nếu $a$ chứa tham số $m$, BẮT BUỘC xét riêng trường hợp $a = 0$ trước!',
                  },
                ],
                quickMethods: [
                  'Nếu gặp $ax^2 + bx + c < 0$ với mọi $x \\in \\mathbb{R}$ thì điều kiện là $a < 0$ và $\\Delta < 0$.',
                ],
                commonMistakes: [
                  {
                    mistake: 'Quên xét trường hợp $a = 0$ khi hệ số của $x^2$ chứa tham số $m$.',
                    wrongExample: 'Sai: $(m-1)x^2 + 2(m-1)x + 3 > 0 \\; (\\forall x) \\implies m - 1 > 0$ (bỏ sót $m = 1$!)',
                    correction: 'Khi hệ số trước $x^2$ chứa $m$, LUÔN xét riêng trường hợp $a = 0$ trước rồi mới dùng định lí dấu tam thức.',
                  },
                  {
                    mistake: 'Nhầm chiều dấu của $\\Delta$ thành $\\Delta > 0$ khi giải điều kiện $f(x) > 0, \\forall x \\in \\mathbb{R}$.',
                    wrongExample: 'Sai: $ax^2+bx+c > 0 \\; (\\forall x) \\iff a > 0, \\Delta > 0$ $\\to$ Đúng: $a > 0, \\Delta < 0$',
                    correction: 'Muốn tam thức giữ nguyên một dấu trên $\\mathbb{R}$, đồ thị không được cắt $Ox$ nên phải có $\\Delta < 0$ (hoặc $\\Delta \\le 0$ nếu có dấu $=$).',
                  },
                ],
                svgDiagram: 'parabola',
                svgCaption: 'Ý nghĩa hình học của $f(x) > 0, \\forall x$: Parabol nằm hoàn toàn phía trên $Ox$.',
                simulationKind: 'quadratic_sign',
                simulationTitle: 'Dấu tam thức bậc hai $f(x) = ax^2 + bx + c$ & Trục xét dấu đồng bộ',
                relatedSimulations: ['quadratic', 'radical_eq'],
              },
            ],
          },
          {
            id: '10-b18',
            title: 'Bài 18: Phương trình quy về phương trình bậc hai',
            topics: [
              {
                id: '10-b18-1',
                title: 'Phương trình $\\sqrt{ax^2+bx+c} = \\sqrt{dx^2+ex+f}$ và $\\sqrt{ax^2+bx+c} = px + q$',
                summary: 'Nắm vững phép biến đổi hệ quả và điều kiện thử lại nghiệm (hoặc bình phương hai vế kèm điều kiện không âm).',
                defaultVideoUrl: 'https://www.youtube.com/watch?v=CLrI6rHJACE',
                defaultVideoTitle: 'Toán 10 Bài 18: Phương trình quy về phương trình bậc hai | Kết nối tri thức (VietJack)',
                defaultVideoNote: 'Phân biệt hai dạng phương trình chứa căn thức chuẩn SGK Toán 10 và lỗi hay mắc khi quên thử nghiệm.',
                videoSummaryPoints: [
                  'Dạng 1: $\\sqrt{f(x)} = \\sqrt{g(x)} \\iff f(x) = g(x)$ và $f(x) \\ge 0$ (hoặc $g(x) \\ge 0$).',
                  'Dạng 2: $\\sqrt{f(x)} = g(x) \\iff g(x) \\ge 0$ và $f(x) = [g(x)]^2$.',
                ],
                theorems: [
                  {
                    title: 'Hai phương trình vô tỉ cơ bản',
                    formula: '$$\\sqrt{ax^2+bx+c} = dx + e \\iff \\begin{cases} dx + e \\ge 0 \\\\ ax^2+bx+c = (dx+e)^2 \\end{cases}$$',
                    note: 'Có thể bình phương suy ra phương trình bậc hai rồi thay từng nghiệm vào phương trình gốc để thử lại.',
                  },
                ],
                quickMethods: [
                  'Thử lại trực tiếp nghiệm vào phương trình ban đầu là cách an toàn nhất tránh nghiệm ngoại lai!',
                ],
                commonMistakes: [
                  {
                    mistake: 'Bình phương hai vế $\\sqrt{f(x)} = px + q$ rồi nhận hết nghiệm của phương trình bậc hai mà quên thử lại.',
                    wrongExample: 'Sai: $\\sqrt{x^2+3} = x - 1$ bình phương ra nghiệm làm $x - 1 < 0$ vẫn nhận',
                    correction: 'Phải đặt điều kiện $px + q \\ge 0$ hoặc thay từng nghiệm vào phương trình gốc để loại nghiệm ngoại lai.',
                  },
                  {
                    mistake: 'Khai triển thiếu hạng tử $2ab$ khi bình phương nhị thức $(px + q)^2$.',
                    wrongExample: 'Sai: $(2x - 1)^2 = 4x^2 + 1$ $\\to$ Đúng: $4x^2 - 4x + 1$',
                    correction: 'Luôn kiểm tra đủ 3 hạng tử $p^2 x^2 + 2pq x + q^2$ trước khi rút gọn phương trình bậc hai.',
                  },
                ],
                svgDiagram: 'parabola',
                svgCaption: 'Giao điểm đồ thị bậc hai minh họa nghiệm của phương trình quy về bậc hai.',
                simulationKind: 'radical_eq',
                simulationTitle: 'Đồ thị phương trình chứa căn & Phân biệt nghiệm ngoại lai',
                relatedSimulations: ['quadratic_sign', 'function_var'],
              },
            ],
          },
        ],
      },
      {
        id: '10-c7',
        title: 'Chương VII: Phương pháp tọa độ trong mặt phẳng',
        lessons: [
          {
            id: '10-b19',
            title: 'Bài 19: Phương trình đường thẳng',
            topics: [
              {
                id: '10-b19-1',
                title: 'Phương trình tổng quát và phương trình tham số của đường thẳng',
                summary: 'Chuyển đổi linh hoạt giữa VTPT $\\vec{n}(a;b)$ và VTCP $\\vec{u}(u_1;u_2)$, viết PTTQ và PTTS đường thẳng.',
                defaultVideoUrl: 'https://www.youtube.com/watch?v=GuDzDFroYLA',
                defaultVideoTitle: 'Toán 10 Bài 19: Phương trình đường thẳng (Full) | Kết nối tri thức',
                defaultVideoNote: 'Cách lập nhanh phương trình tổng quát, phương trình tham số và phương trình đoạn chắn.',
                videoSummaryPoints: [
                  'PTTQ qua $M_0(x_0;y_0)$ có VTPT $\\vec{n}=(a;b)$: $a(x-x_0)+b(y-y_0)=0$.',
                  'PTTS qua $M_0(x_0;y_0)$ có VTCP $\\vec{u}=(u_1;u_2)$: $\\begin{cases} x=x_0+u_1 t \\\\ y=y_0+u_2 t \\end{cases}$.',
                ],
                theorems: [
                  {
                    title: 'Liên hệ VTPT & VTCP và Phương trình đoạn chắn',
                    formula: '$$\\vec{u}=(u_1; u_2) \\implies \\vec{n}=(-u_2; u_1), \\qquad \\frac{x}{a} + \\frac{y}{b} = 1$$',
                    note: 'Phương trình đoạn chắn áp dụng khi đường thẳng cắt $Ox$ tại $(a;0)$ và $Oy$ tại $(0;b)$.',
                  },
                ],
                quickMethods: [
                  'Đường thẳng trung trực đoạn $AB$ đi qua trung điểm $I$ của $AB$ và nhận $\\vec{AB}$ làm VTPT.',
                ],
                commonMistakes: [
                  {
                    mistake: 'Lắp nhầm tọa độ VTCP $\\vec{u}(u_1; u_2)$ vào công thức phương trình tổng quát (vốn cần VTPT).',
                    wrongExample: 'Sai: Đường thẳng qua $M(1;2)$ có VTCP $\\vec{u}=(3;4)$ viết thành $3(x-1)+4(y-2)=0$',
                    correction: 'Nếu đề cho VTCP $\\vec{u}(u_1; u_2)$ phải chuyển sang VTPT $\\vec{n}(-u_2; u_1)$ rồi mới viết PTTQ.',
                  },
                  {
                    mistake: 'Đọc sai giao điểm trục tọa độ trong phương trình đoạn chắn $\\frac{x}{a} + \\frac{y}{b} = 1$.',
                    wrongExample: 'Sai: $2x + 3y = 6 \\implies \\frac{x}{2} + \\frac{y}{3} = 1$ $\\to$ Đúng: $\\frac{x}{3} + \\frac{y}{2} = 1$',
                    correction: 'Chia cả hai vế cho $6$ để vế phải bằng $1$ trước khi đọc hai mẫu số $a = 3, b = 2$.',
                  },
                ],
                svgDiagram: 'line_coord_10',
                svgCaption: 'Đường thẳng $\\Delta: ax + by + c = 0$ với VTPT $\\vec{n}(a;b)$ và VTCP $\\vec{u}(-b;a)$.',
                simulationKind: 'line_2d',
                simulationTitle: 'Phương trình đường thẳng, VTPT $\\vec{n} \\perp$ VTCP $\\vec{u}$ & Điểm $M(t)$',
                relatedSimulations: ['line_rel_dist', 'vector_dot'],
              },
            ],
          },
          {
            id: '10-b20',
            title: 'Bài 20: Vị trí tương đối, góc và khoảng cách',
            topics: [
              {
                id: '10-b20-1',
                title: 'Xét vị trí tương đối, tính góc giữa 2 đường thẳng & khoảng cách',
                summary: 'Xét cắt nhau/song song/trùng nhau, tính $\\cos(\\Delta_1, \\Delta_2)$ và công thức khoảng cách $d(M_0; \\Delta)$.',
                defaultVideoUrl: 'https://www.youtube.com/watch?v=46YZYmoDi8Q',
                defaultVideoTitle: 'Toán 10 Bài 20: Vị trí tương đối, góc và khoảng cách (Full) | Kết nối tri thức',
                defaultVideoNote: 'Chú ý dấu giá trị tuyệt đối trong cả công thức góc và công thức khoảng cách!',
                videoSummaryPoints: [
                  'Góc giữa hai đường thẳng luôn là góc nhọn hoặc vuông: $0^\\circ \\le (\\Delta_1, \\Delta_2) \\le 90^\\circ$.',
                  'Hai đường thẳng vuông góc $\\iff \\vec{n}_1 \\cdot \\vec{n}_2 = 0$.',
                ],
                theorems: [
                  {
                    title: 'Góc và Khoảng cách từ điểm đến đường thẳng',
                    formula: '$$\\cos(\\Delta_1, \\Delta_2) = \\frac{|a_1a_2+b_1b_2|}{\\sqrt{a_1^2+b_1^2}\\sqrt{a_2^2+b_2^2}}, \\qquad d(M_0; \\Delta) = \\frac{|ax_0+by_0+c|}{\\sqrt{a^2+b^2}}$$',
                    note: 'Khoảng cách giữa hai đường thẳng song song bằng khoảng cách từ 1 điểm bất kỳ trên đường này tới đường kia.',
                  },
                ],
                quickMethods: [
                  'Đường thẳng song song với $ax+by+c=0$ luôn có dạng $ax+by+m=0$ ($m \\ne c$).',
                ],
                commonMistakes: [
                  {
                    mistake: 'Quên dấu giá trị tuyệt đối ở tử số trong công thức khoảng cách và công thức góc giữa hai đường thẳng.',
                    wrongExample: 'Sai: Tính ra khoảng cách âm hoặc góc giữa 2 đường thẳng lớn hơn $90^\\circ$',
                    correction: 'Khoảng cách luôn $\\ge 0$ và góc giữa 2 đường thẳng thuộc $[0^\\circ; 90^\\circ]$ nên tử số BẮT BUỘC có $|\\dots|$.',
                  },
                  {
                    mistake: 'Chưa chuyển hằng số $c$ sang cùng vế trái ($ax+by+c=0$) trước khi tính khoảng cách $d(M_0; \\Delta)$.',
                    wrongExample: 'Sai: Với $3x - 4y = 5$, thay $+5$ vào công thức $\\to$ Đúng: Phải viết $3x - 4y - 5 = 0$',
                    correction: 'Luôn đưa phương trình đường thẳng về dạng chuẩn $ax + by + c = 0$ rồi mới thay tọa độ $M_0$.',
                  },
                ],
                svgDiagram: 'vector_sum',
                svgCaption: 'Xác định góc giữa hai đường thẳng thông qua góc giữa hai vectơ pháp tuyến.',
                simulationKind: 'line_rel_dist',
                simulationTitle: 'Vị trí tương đối, Góc $(\\Delta_1, \\Delta_2)$ & Khoảng cách $d(M_0; \\Delta_1)$',
                relatedSimulations: ['line_2d', 'circle_tangent'],
              },
            ],
          },
          {
            id: '10-b21',
            title: 'Bài 21: Đường tròn trong mặt phẳng tọa độ',
            topics: [
              {
                id: '10-b21-1',
                title: 'Phương trình đường tròn & Phương trình tiếp tuyến đường tròn',
                summary: 'Tìm tâm và bán kính đường tròn từ phương trình chính tắc hoặc khai triển; viết phương trình tiếp tuyến tại điểm hoặc tiếp xúc đường thẳng.',
                defaultVideoUrl: 'https://www.youtube.com/watch?v=7g0KsKuzIXc',
                defaultVideoTitle: 'Toán 10 Bài 21: Đường tròn trong mặt phẳng tọa độ | Kết nối tri thức (VietJack)',
                defaultVideoNote: 'Điều kiện tồn tại đường tròn $a^2+b^2-c > 0$ và công thức tiếp tuyến đường tròn tại điểm $M_0$.',
                videoSummaryPoints: [
                  'Tâm $I(a;b)$, bán kính $R$: $(x-a)^2 + (y-b)^2 = R^2$.',
                  'Dạng khai triển $x^2+y^2-2ax-2by+c=0$ có $R = \\sqrt{a^2+b^2-c}$.',
                ],
                theorems: [
                  {
                    title: 'Phương trình tiếp tuyến tại điểm M₀(x₀; y₀) ∈ (C)',
                    formula: '$$(x_0 - a)(x - x_0) + (y_0 - b)(y - y_0) = 0$$',
                    note: 'Đường thẳng $\\Delta$ tiếp xúc với $(C)$ tâm $I$, bán kính $R \\iff d(I; \\Delta) = R$.',
                  },
                ],
                quickMethods: [
                  'Tìm tâm $(a;b)$ từ $x^2+y^2+Ax+By+C=0$: chia hệ số của $x, y$ cho $-2$!',
                ],
                commonMistakes: [
                  {
                    mistake: 'Quên chia cho $-2$ (hoặc sai dấu) khi đọc tâm $I(a; b)$ từ dạng khai triển $x^2+y^2+Ax+By+C=0$.',
                    wrongExample: 'Sai: $x^2+y^2-4x+6y-3=0$ có tâm $(-4; 6)$ $\\to$ Đúng: $I(2; -3)$',
                    correction: 'Lấy hệ số của $x$ và $y$ chia cho $-2$: $a = -\\frac{A}{2}, b = -\\frac{B}{2}$.',
                  },
                  {
                    mistake: 'Nhầm điều kiện tồn tại đường tròn thành $a^2+b^2-c \\ge 0$ hoặc quên lấy căn khi tính bán kính $R$.',
                    wrongExample: 'Sai: $a^2+b^2-c = 0$ vẫn coi là đường tròn $\\to$ Đúng: Phải có $a^2+b^2-c > 0$',
                    correction: 'Đường tròn phải có bán kính $R = \\sqrt{a^2+b^2-c} > 0$ nên bất đẳng thức phải chặt ($> 0$).',
                  },
                ],
                svgDiagram: 'conic_ellipse',
                svgCaption: 'Đường tròn là trường hợp đặc biệt của Elip khi hai bán trục $a = b = R$.',
                simulationKind: 'circle_tangent',
                simulationTitle: 'Đường tròn $(I; R)$, Tiếp tuyến tại $M_0$ & Vị trí tương đối $d(I; \\Delta)$',
                relatedSimulations: ['line_rel_dist', 'conic_sections'],
              },
            ],
          },
          {
            id: '10-b22',
            title: 'Bài 22: Ba đường conic',
            topics: [
              {
                id: '10-b22-1',
                title: 'Elip, Hypebol, Parabol: Phương trình chính tắc và các yếu tố',
                summary: 'Xác định độ dài trục lớn/nhỏ, tiêu điểm, tiêu cự $2c$, đường chuẩn của Elip, Hypebol và Parabol.',
                defaultVideoUrl: 'https://www.youtube.com/watch?v=ZRbKhSrUgdY',
                defaultVideoTitle: 'Toán 10 Bài 22: Ba đường conic | Kết nối tri thức (VietJack)',
                defaultVideoNote: 'Phân biệt hệ thức liên hệ $a, b, c$ của Elip ($c^2 = a^2 - b^2$) và Hypebol ($c^2 = a^2 + b^2$).',
                videoSummaryPoints: [
                  'Elip: $\\frac{x^2}{a^2} + \\frac{y^2}{b^2} = 1$ ($a>b>0$), $c^2 = a^2 - b^2$.',
                  'Hypebol: $\\frac{x^2}{a^2} - \\frac{y^2}{b^2} = 1$, $c^2 = a^2 + b^2$.',
                  'Parabol: $y^2 = 2px$ ($p > 0$), tiêu điểm $F\\left(\\frac{p}{2}; 0\\right)$.',
                ],
                theorems: [
                  {
                    title: 'Định nghĩa hình học Elip & Hypebol',
                    formula: '$$\\text{Elip: } MF_1 + MF_2 = 2a, \\qquad \\text{Hypebol: } |MF_1 - MF_2| = 2a$$',
                    note: 'Tiêu cự luôn là $F_1 F_2 = 2c$.',
                  },
                ],
                quickMethods: [
                  'Nhớ nhanh: Elip dấu $+$ thì $a^2 = b^2 + c^2$ ($a$ lớn nhất); Hypebol dấu $-$ thì $c^2 = a^2 + b^2$ ($c$ lớn nhất).',
                ],
                commonMistakes: [
                  {
                    mistake: 'Nhầm công thức liên hệ $a, b, c$ giữa Elip và Hypebol.',
                    wrongExample: 'Sai: Elip tính $c^2 = a^2 + b^2$ $\\to$ Đúng: Elip $c^2 = a^2 - b^2$; Hypebol $c^2 = a^2 + b^2$',
                    correction: 'Nhớ mẹo: Elip phương trình dấu $+$ thì $a$ lớn nhất ($a^2=b^2+c^2$); Hypebol dấu $-$ thì $c$ lớn nhất ($c^2=a^2+b^2$).',
                  },
                  {
                    mistake: 'Đọc nhầm tham số tiêu $p$ của Parabol $y^2 = 2px$ bằng hệ số trước $x$.',
                    wrongExample: 'Sai: $y^2 = 8x \\implies p = 8 \\implies F(4;0)$ $\\to$ Đúng: $2p = 8 \\implies p = 4 \\implies F(2; 0)$',
                    correction: 'Hoành độ tiêu điểm của $y^2 = 2px$ bằng một phần tư hệ số của $x$: $F\\left(\\frac{2p}{4}; 0\\right)$.',
                  },
                ],
                svgDiagram: 'conic_ellipse',
                svgCaption: 'Elip với hai tiêu điểm $F_1(-c;0), F_2(c;0)$ và tính chất $MF_1 + MF_2 = 2a$.',
                simulationKind: 'conic_sections',
                simulationTitle: 'Ba đường Conic: Elip, Hypebol, Parabol & Định nghĩa tiêu điểm',
                relatedSimulations: ['circle_tangent', 'quadratic'],
              },
            ],
          },
        ],
      },
      {
        id: '10-c8',
        title: 'Chương VIII: Đại số tổ hợp',
        lessons: [
          {
            id: '10-b23',
            title: 'Bài 23: Quy tắc đếm',
            topics: [
              {
                id: '10-b23-1',
                title: 'Quy tắc cộng, quy tắc nhân và sơ đồ hình cây',
                summary: 'Phân biệt bài toán chia trường hợp (quy tắc cộng) và chia công đoạn liên tiếp (quy tắc nhân).',
                defaultVideoUrl: 'https://www.youtube.com/watch?v=WTAu7ztA7vQ',
                defaultVideoTitle: 'Toán 10 Bài 23: Quy tắc đếm | Kết nối tri thức (VietJack)',
                defaultVideoNote: 'Cách đếm số tự nhiên có nhiều chữ số, đếm đường đi và sử dụng sơ đồ cây không bỏ sót.',
                videoSummaryPoints: [
                  'Quy tắc cộng: công việc hoàn thành bởi một trong các phương án độc lập.',
                  'Quy tắc nhân: công việc gồm nhiều bước liên tiếp mới hoàn thành.',
                ],
                theorems: [
                  {
                    title: 'Nguyên lý cộng và nguyên lý nhân',
                    formula: '$$N_{\\text{cộng}} = n_1 + n_2 + \\dots + n_k, \\qquad N_{\\text{nhân}} = n_1 \\cdot n_2 \\cdots n_k$$',
                    note: 'Trong đếm số tự nhiên có $k$ chữ số đôi một khác nhau, luôn ưu tiên chọn chữ số đầu tiên ($a_1 \\ne 0$) hoặc chữ số cuối (nếu xét chẵn/lẻ) trước!',
                  },
                ],
                quickMethods: [
                  'Nếu số cần lập vừa có điều kiện $\\ne 0$ ở đầu vừa có điều kiện chẵn/lẻ ở cuối, hãy chia trường hợp theo chữ số cuối trước.',
                ],
                commonMistakes: [
                  {
                    mistake: 'Nhầm lẫn giữa Quy tắc cộng và Quy tắc nhân khi đếm số phương án.',
                    wrongExample: 'Sai: Chọn $1$ áo từ $4$ áo và $1$ quần từ $3$ quần tính $4 + 3 = 7$ $\\to$ Đúng: $4 \\times 3 = 12$',
                    correction: 'Nếu chọn xong 1 món vẫn chưa hoàn thành công việc (cần bước tiếp) $\\to$ NHÂN; xong ngay $\\to$ CỘNG.',
                  },
                  {
                    mistake: 'Quên điều kiện chữ số đầu tiên $a_1 \\ne 0$ hoặc không tách trường hợp chữ số tận cùng bằng $0$ khi đếm số chẵn.',
                    wrongExample: 'Sai: Lập số chẵn có $3$ chữ số khác nhau từ $\\{0;1;2;3;4\\}$ mà gộp chung chữ số cuối',
                    correction: 'Khi vừa có điều kiện $a_1 \\ne 0$ vừa ràng buộc chữ số cuối, LUÔN chia $2$ trường hợp: tận cùng $= 0$ và tận cùng $\\ne 0$.',
                  },
                ],
                svgDiagram: 'counting_pascal_10',
                svgCaption: 'Sơ đồ hệ số tổ hợp và tam giác Pascal ứng với quy tắc đếm.',
                simulationKind: 'counting_tree',
                simulationTitle: 'Quy tắc cộng, Quy tắc nhân & Sơ đồ hình cây phân nhánh',
                relatedSimulations: ['combinatorics_lab', 'prob_coin_dice'],
              },
            ],
          },
          {
            id: '10-b24',
            title: 'Bài 24: Hoán vị, chỉnh hợp và tổ hợp',
            topics: [
              {
                id: '10-b24-1',
                title: 'Phân biệt Hoán vị Pn, Chỉnh hợp Ank và Tổ hợp Cnk',
                summary: 'Nhận dạng đúng bài toán sắp xếp thứ tự ($P_n, A_n^k$) hay chọn nhóm không thứ tự ($C_n^k$) và giải phương trình tổ hợp.',
                defaultVideoUrl: 'https://www.youtube.com/watch?v=ooG2G7KB6bo',
                defaultVideoTitle: 'Toán 10 Bài 24: Hoán vị, chỉnh hợp và tổ hợp | Kết nối tri thức (VietJack)',
                defaultVideoNote: 'Quy tắc vàng: Có xếp thứ tự $\\to A_n^k$, Không xếp thứ tự $\\to C_n^k$.',
                videoSummaryPoints: [
                  'Hoán vị $P_n = n!$: sắp xếp toàn bộ $n$ phần tử.',
                  'Chỉnh hợp $A_n^k = \\frac{n!}{(n-k)!}$: chọn $k$ từ $n$ và có sắp thứ tự.',
                  'Tổ hợp $C_n^k = \\frac{n!}{k!(n-k)!}$: chọn $k$ từ $n$, không phân biệt thứ tự.',
                ],
                theorems: [
                  {
                    title: 'Tính chất đối xứng của Tổ hợp',
                    formula: '$$C_n^k = C_n^{n-k}, \\qquad C_n^k + C_n^{k+1} = C_{n+1}^{k+1}$$',
                    note: 'Điều kiện tồn tại $A_n^k, C_n^k$: $n, k \\in \\mathbb{N}$ và $0 \\le k \\le n$.',
                  },
                ],
                quickMethods: [
                  'Bài toán "xếp hai người luôn đứng cạnh nhau": buộc hai người thành 1 phần tử kép rồi nhân thêm $2!$ hoán vị nội bộ.',
                ],
                commonMistakes: [
                  {
                    mistake: 'Nhầm giữa Chỉnh hợp $A_n^k$ (có xếp thứ tự) và Tổ hợp $C_n^k$ (không phân biệt thứ tự).',
                    wrongExample: 'Sai: Chọn $3$ học sinh đi trực nhật dùng $A_{10}^3$ $\\to$ Đúng: Dùng $C_{10}^3$',
                    correction: 'Vai trò các thành viên như nhau $\\to C_n^k$; phân công chức vụ/vị trí khác nhau $\\to A_n^k$.',
                  },
                  {
                    mistake: 'Giải phương trình tổ hợp nhưng quên điều kiện $n, k \\in \\mathbb{N}$ và $n \\ge k$.',
                    wrongExample: 'Sai: Nhận nghiệm $n = 1$ cho phương trình chứa $C_n^3$',
                    correction: 'Viết ngay điều kiện nguyên và $n \\ge k$ trước khi biến đổi giai thừa.',
                  },
                ],
                svgDiagram: 'counting_pascal_10',
                svgCaption: 'Quy luật hệ số tổ hợp $C_n^k$ trên tam giác Pascal.',
                simulationKind: 'combinatorics_lab',
                simulationTitle: 'Phòng thí nghiệm Hoán vị $P_n$, Chỉnh hợp $A_n^k$ & Tổ hợp $C_n^k$',
                relatedSimulations: ['counting_tree', 'newton_pascal', 'prob_urn'],
              },
            ],
          },
          {
            id: '10-b25',
            title: 'Bài 25: Nhị thức Newton',
            topics: [
              {
                id: '10-b25-1',
                title: 'Khai triển $(a + b)^n$ với $n = 4, 5$ và tìm hệ số của $x^k$',
                summary: 'Viết khai triển Nhị thức Newton theo SGK mới (tập trung bậc 4, 5), tìm số hạng chứa $x^k$ và tính tổng hệ số.',
                defaultVideoUrl: 'https://www.youtube.com/watch?v=lS17THBBJYs',
                defaultVideoTitle: 'Toán 10 Bài 25: Nhị thức Newton | Kết nối tri thức (VietJack)',
                defaultVideoNote: 'Sử dụng tam giác Pascal và công thức số hạng tổng quát $T_{k+1} = C_n^k a^{n-k} b^k$.',
                videoSummaryPoints: [
                  'Khai triển $(a+b)^n$ có $n + 1$ số hạng.',
                  'Tam giác Pascal cho bậc 4: $1, 4, 6, 4, 1$; bậc 5: $1, 5, 10, 10, 5, 1$.',
                ],
                theorems: [
                  {
                    title: 'Công thức Nhị thức Newton (n = 4, 5)',
                    formula: '$$(a+b)^n = \\sum_{k=0}^n C_n^k a^{n-k} b^k$$',
                    note: 'Để tính tổng tất cả hệ số trong khai triển $P(x) = (ax+b)^n$, chỉ cần thay $x = 1$ vào $P(1)$!',
                  },
                ],
                quickMethods: [
                  'Luôn viết cẩn thận dấu trừ bên trong $b$ (ví dụ $(2x - 3)^4 = (2x + (-3))^4$) để không sai dấu.',
                ],
                commonMistakes: [
                  {
                    mistake: 'Quên dấu trừ ở hạng tử $b$ khi khai triển $(ax - b)^n$.',
                    wrongExample: 'Sai: Số hạng của $(2x - 3)^4$ viết thành $C_4^k (2x)^{4-k} 3^k$ $\\to$ Đúng: $C_4^k (2x)^{4-k} (-3)^k$',
                    correction: 'Luôn đóng ngoặc dấu trừ $(-3)^k$ để giữ đúng dấu âm ở các số hạng ứng với $k$ lẻ.',
                  },
                  {
                    mistake: 'Quên nâng lũy thừa hệ số đi kèm biến $x$ trong $(2x)^{4-k}$.',
                    wrongExample: 'Sai: $(2x)^3 = 2x^3$ $\\to$ Đúng: $2^3 x^3 = 8x^3$',
                    correction: 'Phải tách $(ax)^{n-k} = a^{n-k} \\cdot x^{n-k}$ rồi mới nhân ghép với $C_n^k$.',
                  },
                ],
                svgDiagram: 'counting_pascal_10',
                svgCaption: 'Các hệ số nhị thức đối xứng theo tam giác Pascal ($n = 4, 5$).',
                simulationKind: 'newton_pascal',
                simulationTitle: 'Tam giác Pascal & Khai triển Nhị thức Newton $(ax + b)^n$',
                relatedSimulations: ['combinatorics_lab', 'counting_tree'],
              },
            ],
          },
        ],
      },
      {
        id: '10-c9',
        title: 'Chương IX: Tính xác suất theo định nghĩa cổ điển',
        lessons: [
          {
            id: '10-b26',
            title: 'Bài 26: Biến cố và định nghĩa cổ điển của xác suất',
            topics: [
              {
                id: '10-b26-1',
                title: 'Không gian mẫu $\\Omega$, biến cố đối và công thức $P(A) = \\frac{n(A)}{n(\\Omega)}$',
                summary: 'Xác định số phần tử không gian mẫu $n(\\Omega)$, biến cố $A$, biến cố đối $\\overline{A}$ và tính xác suất cổ điển.',
                defaultVideoUrl: 'https://www.youtube.com/watch?v=-J-Bh8BfdOo',
                defaultVideoTitle: 'Toán 10 Bài 26: Biến cố và định nghĩa cổ điển của xác suất | Kết nối tri thức (VietJack)',
                defaultVideoNote: 'Cách đếm $n(\\Omega)$ và $n(A)$ đồng nhất (cùng dùng Tổ hợp hoặc cùng dùng Quy tắc nhân).',
                videoSummaryPoints: [
                  'Xác suất luôn thỏa mãn $0 \\le P(A) \\le 1$.',
                  '$P(\\emptyset) = 0$ (biến cố không thể), $P(\\Omega) = 1$ (biến cố chắc chắn).',
                ],
                theorems: [
                  {
                    title: 'Định nghĩa cổ điển & Biến cố đối',
                    formula: '$$P(A) = \\frac{n(A)}{n(\\Omega)}, \\qquad P(\\overline{A}) = 1 - P(A)$$',
                    note: 'Hai biến cố $A$ và $\\overline{A}$ đối nhau khi và chỉ khi chúng không cùng xảy ra và hợp lại bằng $\\Omega$.',
                  },
                ],
                quickMethods: [
                  'Trong phép thử tung đồng xu/xúc xắc nhiều lần, $n(\\Omega) = 2^k$ hoặc $6^k$.',
                ],
                commonMistakes: [
                  {
                    mistake: 'Liệt kê không gian mẫu $\\Omega$ gồm các phần tử KHÔNG đồng khả năng rồi áp dụng $P(A) = \\frac{n(A)}{n(\\Omega)}$.',
                    wrongExample: 'Sai: Tung 2 đồng xu coi $\\Omega = \\{SS, SN, NN\\}$ ($n(\\Omega)=3$) $\\to$ Đúng: $n(\\Omega) = 4$ ($SN$ và $NS$ khác nhau)',
                    correction: 'Phải đảm bảo mọi kết quả trong $\\Omega$ có xác suất xảy ra như nhau (đồng khả năng).',
                  },
                  {
                    mistake: 'Kết luận xác suất $P(A) > 1$ hoặc $< 0$ do đếm không đồng nhất giữa $n(A)$ và $n(\\Omega)$.',
                    wrongExample: 'Sai: Mẫu dùng $C_n^k$ (không thứ tự) nhưng tử lại dùng $A_n^k$ (có thứ tự)',
                    correction: 'Luôn kiểm tra $0 \\le P(A) \\le 1$ và đảm bảo cách đếm ở tử và mẫu đồng nhất.',
                  },
                ],
                svgDiagram: 'prob_classical_10',
                svgCaption: 'Không gian mẫu $\\Omega$, biến cố $A$ và biến cố đối $\\overline{A}$.',
                simulationKind: 'prob_coin_dice',
                simulationTitle: 'Không gian mẫu $\\Omega$ & Thực nghiệm tung đồng xu / xúc xắc',
                relatedSimulations: ['prob_urn', 'counting_tree'],
              },
            ],
          },
          {
            id: '10-b27',
            title: 'Bài 27: Thực hành tính xác suất theo định nghĩa cổ điển',
            topics: [
              {
                id: '10-b27-1',
                title: 'Bài toán xác suất kết hợp Tổ hợp & Phương pháp biến cố đối',
                summary: 'Giải các bài toán chọn bi, chọn học sinh, xếp hàng, chia bài bằng tổ hợp và kỹ thuật tính gián tiếp qua biến cố đối.',
                defaultVideoUrl: 'https://www.youtube.com/watch?v=BK81xMNTZdw',
                defaultVideoTitle: 'Toán 10 Bài 27: Thực hành tính xác suất theo định nghĩa cổ điển | Kết nối tri thức (VietJack)',
                defaultVideoNote: 'Nhận diện dấu hiệu "có ít nhất một..." để chuyển sang tính biến cố đối nhanh gấp 3 lần.',
                videoSummaryPoints: [
                  'Khi đề yêu cầu "có ít nhất 1..." hoặc "không quá...", hãy xét biến cố đối $\\overline{A}$.',
                  'Kiểm tra xem $n(\\Omega)$ và $n(A)$ đã đồng nhất cách đếm (có thứ tự hay không) chưa.',
                ],
                theorems: [
                  {
                    title: 'Quy trình giải bài toán xác suất tổ hợp',
                    formula: '$$n(\\Omega) = C_N^k \\implies P(A) = 1 - \\frac{n(\\overline{A})}{C_N^k}$$',
                    note: 'Ví dụ: Chọn $k$ viên bi sao cho có ít nhất 1 bi đỏ $\\to$ biến cố đối là "không có bi đỏ nào".',
                  },
                ],
                quickMethods: [
                  'Phủ định của "có ít nhất 1 phần tử loại X" là "không có phần tử nào loại X".',
                  'Phủ định của "có cả 2 màu" là "chỉ có đúng 1 màu".',
                ],
                commonMistakes: [
                  {
                    mistake: 'Lập sai biến cố đối $\\overline{A}$ của các phát biểu "có ít nhất 2...", "có cả 2 màu...".',
                    wrongExample: 'Sai: Phủ định của "ít nhất 2 bi đỏ" là "không có bi đỏ nào" $\\to$ Đúng: "Có $0$ bi đỏ hoặc $1$ bi đỏ"',
                    correction: 'Liệt kê toàn bộ các trường hợp có thể của số lượng, gạch bỏ phần của $A$ để thấy phần còn lại là $\\overline{A}$.',
                  },
                  {
                    mistake: 'Đếm trùng lặp khi chọn "1 viên thỏa mãn điều kiện rồi chọn tiếp 1 viên bất kỳ trong phần còn lại".',
                    wrongExample: 'Sai: Chọn $2$ bi từ $4$ đỏ, $5$ xanh có ít nhất $1$ đỏ lại tính $C_4^1 \\cdot C_8^1 = 32$ $\\to$ Đúng: $C_9^2 - C_5^2 = 26$',
                    correction: 'Tuyệt đối không dùng cách "chọn 1 rồi chọn bất kỳ" vì sẽ đếm lặp cặp cùng loại làm 2 lần; hãy chia trường hợp rời nhau hoặc dùng biến cố đối.',
                  },
                ],
                svgDiagram: 'prob_classical_10',
                svgCaption: 'Biểu đồ Ven biểu diễn biến cố $A$ và biến cố đối $\\overline{A}$ trong $\\Omega$.',
                simulationKind: 'prob_urn',
                simulationTitle: 'Xác suất tổ hợp rút bi & Kỹ thuật biến cố đối $P(A) = 1 - P(\\overline{A})$',
                relatedSimulations: ['prob_coin_dice', 'combinatorics_lab'],
              },
            ],
          },
        ],
      },
    ],
  },
];

export function findTopicById(topicId: string): {
  grade: GradeCurriculum;
  chapterTitle: string;
  lessonTitle: string;
  topic: MathTopic;
} | null {
  for (const grade of CURRICULUM) {
    for (const chapter of grade.chapters) {
      for (const lesson of chapter.lessons) {
        for (const topic of lesson.topics) {
          if (topic.id === topicId) {
            return {
              grade,
              chapterTitle: chapter.title,
              lessonTitle: lesson.title,
              topic,
            };
          }
        }
      }
    }
  }
  return null;
}

export function getAllTopics(): Array<{
  grade: 10 | 11 | 12;
  chapterId: string;
  chapterTitle: string;
  lessonTitle: string;
  topic: MathTopic;
}> {
  const list: Array<{
    grade: 10 | 11 | 12;
    chapterId: string;
    chapterTitle: string;
    lessonTitle: string;
    topic: MathTopic;
  }> = [];
  for (const g of CURRICULUM) {
    for (const ch of g.chapters) {
      for (const ls of ch.lessons) {
        for (const t of ls.topics) {
          list.push({
            grade: g.grade,
            chapterId: ch.id,
            chapterTitle: ch.title,
            lessonTitle: ls.title,
            topic: t,
          });
        }
      }
    }
  }
  return list;
}
