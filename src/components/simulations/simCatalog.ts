import { SimulationKind } from '../../types/math';

export interface SimState {
  p1: number;
  p2: number;
  p3: number;
  p4: number;
  p5: number;
  mode: number;
  flag: boolean;
  trialsTotal: number;
  trialsHit: number;
  lastSample: string[];
}

export interface SliderSpec {
  key: 'p1' | 'p2' | 'p3' | 'p4' | 'p5';
  label: string;
  min: number;
  max: number;
  step: number;
  unit?: string;
}

export interface ModeOption {
  value: number;
  label: string;
}

export interface SimMeta {
  kind: SimulationKind;
  title: string;
  chapter: string;
  shortDesc: string;
  supportsAnimation: boolean;
  defaults: Omit<SimState, 'trialsTotal' | 'trialsHit' | 'lastSample'>;
}

export const SIMULATION_META: Record<SimulationKind, SimMeta> = {
  logic_truth: {
    kind: 'logic_truth',
    title: 'Bảng chân trị Mệnh đề & Lượng từ ∀, ∃',
    chapter: 'Chương I · Bài 1',
    shortDesc: 'Kiểm tra P ⇒ Q, P ⇔ Q và ý nghĩa lượng từ ∀x, ∃x trên đồ thị.',
    supportsAnimation: false,
    defaults: { p1: 1, p2: 1, p3: 2, p4: 0, p5: 0, mode: 0, flag: true },
  },
  set_venn: {
    kind: 'set_venn',
    title: 'Trục số Tập hợp & Biểu đồ Ven',
    chapter: 'Chương I · Bài 2',
    shortDesc: 'Trực quan hóa A ∩ B, A ∪ B, A \\ B, B \\ A và phần bù trên ℝ.',
    supportsAnimation: false,
    defaults: { p1: -2, p2: 3, p3: 1, p4: 5, p5: 0, mode: 0, flag: true },
  },
  inequality2d: {
    kind: 'inequality2d',
    title: 'Miền nghiệm BPT bậc nhất hai ẩn',
    chapter: 'Chương II · Bài 3',
    shortDesc: 'Đổi dấu ≤, <, ≥, >, kéo điểm thử M₀ để kiểm tra nửa mặt phẳng nghiệm.',
    supportsAnimation: false,
    defaults: { p1: 2, p2: 1, p3: 4, p4: 1, p5: 1, mode: 0, flag: true },
  },
  linear_program: {
    kind: 'linear_program',
    title: 'Đa giác nghiệm & Tối ưu F(x; y) = mx + ny',
    chapter: 'Chương II · Bài 4',
    shortDesc: 'Dịch chuyển đường mức F(x; y) tìm GTLN/GTNN tại các đỉnh đa giác.',
    supportsAnimation: true,
    defaults: { p1: 6, p2: 8, p3: 2, p4: 3, p5: 2, mode: 0, flag: true },
  },
  trig_halfcircle: {
    kind: 'trig_halfcircle',
    title: 'Nửa đường tròn đơn vị (0° → 180°)',
    chapter: 'Chương III · Bài 5',
    shortDesc: 'Quan sát sin α, cos α, tan α, cot α và tính chất góc bù 180° − α.',
    supportsAnimation: true,
    defaults: { p1: 60, p2: 1, p3: 0, p4: 0, p5: 0, mode: 0, flag: true },
  },
  triangle_solve: {
    kind: 'triangle_solve',
    title: 'Giải tam giác · Định lí Côsin, Sin & Đường tròn ngoại tiếp',
    chapter: 'Chương III · Bài 6',
    shortDesc: 'Thay đổi cạnh b, c và góc A để tính cạnh a, bán kính R, diện tích S.',
    supportsAnimation: true,
    defaults: { p1: 4.5, p2: 3.6, p3: 65, p4: 0, p5: 0, mode: 0, flag: true },
  },
  vector_ops: {
    kind: 'vector_ops',
    title: 'Vectơ · Quy tắc Tổng & Hiệu (Hình bình hành / 3 điểm)',
    chapter: 'Chương IV · Bài 7–8',
    shortDesc: 'Quan sát tổng u⃗ + v⃗ và hiệu u⃗ − v⃗ theo quy tắc hình bình hành và nối đuôi.',
    supportsAnimation: false,
    defaults: { p1: 3, p2: 1, p3: 1, p4: 2.5, p5: 0, mode: 0, flag: true },
  },
  vector_scale: {
    kind: 'vector_scale',
    title: 'Tích số k·a⃗ & Điều kiện 3 điểm thẳng hàng',
    chapter: 'Chương IV · Bài 9',
    shortDesc: 'Co giãn, đổi hướng k·a⃗ và phân tích vectơ v⃗ = m·a⃗ + n·b⃗.',
    supportsAnimation: true,
    defaults: { p1: 1.5, p2: 2.5, p3: 1, p4: 0.6, p5: 0.4, mode: 0, flag: true },
  },
  vector_dot: {
    kind: 'vector_dot',
    title: 'Tọa độ Oxy, Tích vô hướng & Góc giữa hai vectơ',
    chapter: 'Chương IV · Bài 10–11',
    shortDesc: 'Tính u⃗·v⃗, hình chiếu vuông góc, điều kiện vuông góc và trọng tâm tam giác.',
    supportsAnimation: false,
    defaults: { p1: 3, p2: 2, p3: -1, p4: 3, p5: 0, mode: 0, flag: true },
  },
  approx_error: {
    kind: 'approx_error',
    title: 'Số gần đúng, Khoảng sai số & Quy tròn',
    chapter: 'Chương V · Bài 12',
    shortDesc: 'Biểu diễn khoảng [a − d; a + d], tính sai số tuyệt đối và sai số tương đối.',
    supportsAnimation: false,
    defaults: { p1: 3.1416, p2: 3.14, p3: 0.02, p4: 0, p5: 0, mode: 0, flag: true },
  },
  stats_center: {
    kind: 'stats_center',
    title: 'Số trung bình, Trung vị, Tứ phân vị & Biểu đồ hộp',
    chapter: 'Chương V · Bài 13',
    shortDesc: 'Quan sát độ nhạy của x̄ so với trung vị Mₑ khi xuất hiện giá trị ngoại lệ.',
    supportsAnimation: false,
    defaults: { p1: 5, p2: 7, p3: 8, p4: 9, p5: 10, mode: 0, flag: true },
  },
  stats_spread: {
    kind: 'stats_spread',
    title: 'Độ phân tán, Phương sai s², Độ lệch chuẩn & Ngoại lệ',
    chapter: 'Chương V · Bài 14',
    shortDesc: 'Quan sát độ lệch quanh trung bình x̄ và ranh giới ngoại lệ Q₁ − 1,5ΔQ, Q₃ + 1,5ΔQ.',
    supportsAnimation: false,
    defaults: { p1: 1.2, p2: 14, p3: 0, p4: 0, p5: 0, mode: 0, flag: true },
  },
  function_var: {
    kind: 'function_var',
    title: 'Tập xác định & Sự biến thiên của hàm số',
    chapter: 'Chương VI · Bài 15',
    shortDesc: 'Khảo sát hàm căn thức, phân thức, bậc hai và kiểm tra f(x₁) với f(x₂).',
    supportsAnimation: true,
    defaults: { p1: 1, p2: -2, p3: 1, p4: 2.5, p5: 0, mode: 0, flag: true },
  },
  quadratic: {
    kind: 'quadratic',
    title: 'Hàm số bậc hai · Parabol y = ax² + bx + c',
    chapter: 'Chương VI · Bài 16',
    shortDesc: 'Điều chỉnh a, b, c, quan sát đỉnh I, trục đối xứng và tương giao y = m.',
    supportsAnimation: true,
    defaults: { p1: 1, p2: -2, p3: -3, p4: 1, p5: 0, mode: 0, flag: true },
  },
  quadratic_sign: {
    kind: 'quadratic_sign',
    title: 'Dấu tam thức bậc hai & Bảng xét dấu',
    chapter: 'Chương VI · Bài 17',
    shortDesc: 'Minh họa "trong trái - ngoài cùng", các trường hợp Δ < 0, Δ = 0, Δ > 0.',
    supportsAnimation: false,
    defaults: { p1: 1, p2: -1, p3: -2, p4: 0, p5: 0, mode: 0, flag: true },
  },
  radical_eq: {
    kind: 'radical_eq',
    title: 'Đồ thị phương trình chứa căn quy về bậc hai',
    chapter: 'Chương VI · Bài 18',
    shortDesc: 'Phân biệt nghiệm thực và nghiệm ngoại lai bằng giao điểm đồ thị.',
    supportsAnimation: false,
    defaults: { p1: 2, p2: 3, p3: 1, p4: 1, p5: 0, mode: 0, flag: true },
  },
  line_2d: {
    kind: 'line_2d',
    title: 'Phương trình đường thẳng · VTPT & VTCP',
    chapter: 'Chương VII · Bài 19',
    shortDesc: 'Chuyển đổi PTTQ – PTTS, quan sát cặp vectơ trực giao n⃗ ⊥ u⃗ và điểm M(t).',
    supportsAnimation: true,
    defaults: { p1: 2, p2: -1, p3: 2, p4: 0.8, p5: 0, mode: 0, flag: true },
  },
  line_rel_dist: {
    kind: 'line_rel_dist',
    title: 'Vị trí tương đối, Góc & Khoảng cách điểm – đường thẳng',
    chapter: 'Chương VII · Bài 20',
    shortDesc: 'Xét cắt nhau/song song/vuông góc, tính góc nhọn và độ dài đoạn vuông góc M₀H.',
    supportsAnimation: false,
    defaults: { p1: 1, p2: -1, p3: 1, p4: 2, p5: 1, mode: 0, flag: true },
  },
  circle_tangent: {
    kind: 'circle_tangent',
    title: 'Đường tròn trong Oxy & Phương trình tiếp tuyến',
    chapter: 'Chương VII · Bài 21',
    shortDesc: 'Xoay tiếp điểm M₀ quanh tâm I(a; b) hoặc kiểm tra điều kiện tiếp xúc d(I; Δ) = R.',
    supportsAnimation: true,
    defaults: { p1: 0.5, p2: 0.5, p3: 3, p4: 45, p5: 3, mode: 0, flag: true },
  },
  conic_sections: {
    kind: 'conic_sections',
    title: 'Ba đường Conic: Elip, Hypebol & Parabol',
    chapter: 'Chương VII · Bài 22',
    shortDesc: 'Kiểm chứng định nghĩa tiêu điểm MF₁ + MF₂ = 2a, |MF₁ − MF₂| = 2a, MF = d(M; Δ).',
    supportsAnimation: true,
    defaults: { p1: 4, p2: 2.5, p3: 45, p4: 1.5, p5: 0, mode: 0, flag: true },
  },
  counting_tree: {
    kind: 'counting_tree',
    title: 'Quy tắc cộng, Quy tắc nhân & Sơ đồ hình cây',
    chapter: 'Chương VIII · Bài 23',
    shortDesc: 'Vẽ sơ đồ nhánh tự động theo số bước và số phương án mỗi bước.',
    supportsAnimation: false,
    defaults: { p1: 3, p2: 3, p3: 2, p4: 0, p5: 0, mode: 0, flag: true },
  },
  combinatorics_lab: {
    kind: 'combinatorics_lab',
    title: 'Phòng thí nghiệm Hoán vị Pₙ, Chỉnh hợp Aₙᵏ & Tổ hợp Cₙᵏ',
    chapter: 'Chương VIII · Bài 24',
    shortDesc: 'Liệt kê cấu hình trực quan để phân biệt chọn có thứ tự vs không thứ tự.',
    supportsAnimation: false,
    defaults: { p1: 4, p2: 2, p3: 0, p4: 0, p5: 0, mode: 2, flag: true },
  },
  newton_pascal: {
    kind: 'newton_pascal',
    title: 'Tam giác Pascal & Khai triển Nhị thức Newton',
    chapter: 'Chương VIII · Bài 25',
    shortDesc: 'Làm nổi bật hàng n = 4, 5 trên tam giác Pascal và số hạng tổng quát Tₖ₊₁.',
    supportsAnimation: false,
    defaults: { p1: 4, p2: 2, p3: 1, p4: -2, p5: 0, mode: 0, flag: true },
  },
  prob_coin_dice: {
    kind: 'prob_coin_dice',
    title: 'Phép thử ngẫu nhiên, Không gian mẫu & Tần suất thực nghiệm',
    chapter: 'Chương IX · Bài 26',
    shortDesc: 'Mô phỏng tung đồng xu / xúc xắc thực tế và so sánh với P(A) = n(A)/n(Ω).',
    supportsAnimation: false,
    defaults: { p1: 0, p2: 0, p3: 0, p4: 0, p5: 0, mode: 0, flag: true },
  },
  prob_urn: {
    kind: 'prob_urn',
    title: 'Xác suất tổ hợp rút bi & Kỹ thuật biến cố đối',
    chapter: 'Chương IX · Bài 27',
    shortDesc: 'Thay đổi số bi đỏ/xanh, thực nghiệm rút bi và kiểm chứng P(A) = 1 − P(Ā).',
    supportsAnimation: false,
    defaults: { p1: 4, p2: 5, p3: 3, p4: 0, p5: 0, mode: 0, flag: true },
  },
};

export const ALL_SIMULATIONS: SimMeta[] = Object.values(SIMULATION_META);

export function createInitialSimState(kind: SimulationKind): SimState {
  const meta = SIMULATION_META[kind];
  return {
    ...meta.defaults,
    trialsTotal: 0,
    trialsHit: 0,
    lastSample: [],
  };
}
