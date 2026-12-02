export type GradeNumber = 10 | 11 | 12;

export type SimulationKind =
  | 'logic_truth'       // Bài 1: Bảng chân trị mệnh đề & lượng từ ∀, ∃
  | 'set_venn'          // Bài 2: Trục số giao/hợp/hiệu/phần bù & Biểu đồ Ven
  | 'inequality2d'      // Bài 3: Miền nghiệm BPT bậc nhất hai ẩn
  | 'linear_program'    // Bài 4: Hệ BPT bậc nhất hai ẩn & tối ưu đa giác nghiệm
  | 'trig_halfcircle'   // Bài 5: Nửa đường tròn đơn vị từ 0° đến 180°
  | 'triangle_solve'    // Bài 6: Định lí Côsin, Định lí Sin & giải tam giác
  | 'vector_ops'        // Bài 7 & 8: Vectơ, quy tắc tổng/hiệu & hình bình hành
  | 'vector_scale'      // Bài 9: Tích k.a, phân tích vectơ & 3 điểm thẳng hàng
  | 'vector_dot'        // Bài 10 & 11: Tọa độ Oxy, tích vô hướng & góc giữa 2 vectơ
  | 'approx_error'      // Bài 12: Số gần đúng, khoảng sai số & quy tròn
  | 'stats_center'      // Bài 13: Số trung bình, trung vị, tứ phân vị & boxplot
  | 'stats_spread'      // Bài 14: Khoảng tứ phân vị, phương sai, độ lệch chuẩn & ngoại lệ
  | 'function_var'      // Bài 15: Tập xác định & sự biến thiên hàm số
  | 'quadratic'         // Bài 16: Parabol y = ax^2 + bx + c, đỉnh & trục đối xứng
  | 'quadratic_sign'    // Bài 17: Dấu của tam thức bậc hai & BPT bậc hai
  | 'radical_eq'        // Bài 18: Đồ thị phương trình chứa căn quy về bậc hai
  | 'line_2d'           // Bài 19: Phương trình đường thẳng, VTPT & VTCP
  | 'line_rel_dist'     // Bài 20: Vị trí tương đối, góc & khoảng cách điểm-đường thẳng
  | 'circle_tangent'    // Bài 21: Đường tròn, vị trí tương đối & tiếp tuyến
  | 'conic_sections'    // Bài 22: Ba đường Conic (Elip, Hypebol, Parabol)
  | 'counting_tree'     // Bài 23: Quy tắc cộng, quy tắc nhân & sơ đồ cây
  | 'combinatorics_lab' // Bài 24: Hoán vị Pn, Chỉnh hợp Ank & Tổ hợp Cnk
  | 'newton_pascal'     // Bài 25: Tam giác Pascal & Nhị thức Newton (n = 4, 5)
  | 'prob_coin_dice'    // Bài 26: Phép thử ngẫu nhiên, tần suất & xác suất cổ điển
  | 'prob_urn';         // Bài 27: Xác suất rút bi tổ hợp & biến cố đối

export type SvgDiagramKind =
  | 'parabola'
  | 'cubic_extrema'
  | 'asymptote'
  | 'trig_circle'
  | 'exp_log'
  | 'integral_area'
  | 'vector_sum'
  | 'half_plane'
  | 'conic_ellipse'
  | 'pyramid_3d'
  | 'prism_3d'
  | 'sphere_oxyz'
  | 'triangle_law'
  | 'logic_venn'
  | 'sequence_bars'
  | 'bayes_tree'
  | 'stats_boxplot'
  | 'line_coord_10'
  | 'counting_pascal_10'
  | 'prob_classical_10';

export interface CoreKnowledgeItem {
  title: string;
  formula: string;
  note: string;
}

export interface CommonMistakeItem {
  mistake: string;
  wrongExample?: string;
  correction: string;
}

export interface MathTopic {
  id: string;
  title: string;
  summary: string;
  defaultVideoUrl: string;
  defaultVideoTitle: string;
  defaultVideoNote: string;
  videoSummaryPoints: string[];
  theorems: CoreKnowledgeItem[];
  quickMethods: string[];
  commonMistakes: CommonMistakeItem[];
  svgDiagram: SvgDiagramKind;
  svgCaption: string;
  simulationKind: SimulationKind;
  simulationTitle: string;
  relatedSimulations?: SimulationKind[];
}

export interface MathLesson {
  id: string;
  title: string;
  topics: MathTopic[];
}

export interface MathChapter {
  id: string;
  title: string;
  lessons: MathLesson[];
}

export interface GradeCurriculum {
  grade: GradeNumber;
  label: string;
  textbook: string;
  chapters: MathChapter[];
}

export interface McqQuestion {
  id: string;
  index: number;
  level: 'Biết' | 'Nhận biết' | 'Thông hiểu';
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number; // 0..3
  explanation: string;
}

export interface TrueFalseSubItem {
  key: 'a' | 'b' | 'c' | 'd';
  statement: string;
  isTrue: boolean;
}

export interface TrueFalseQuestion {
  id: string;
  index: number;
  level: 'Biết & Hiểu' | 'Thông hiểu' | 'Vận dụng';
  prompt: string;
  items: [TrueFalseSubItem, TrueFalseSubItem, TrueFalseSubItem, TrueFalseSubItem];
  explanation: string;
}

export interface ShortAnswerQuestion {
  id: string;
  index: number;
  level: 'Hiểu & Vận dụng' | 'Vận dụng';
  prompt: string;
  correctAnswer: string;
  acceptedForms: string[];
  unit?: string;
  explanation: string;
}

export interface EssayLineFeedback {
  lineNumber: number;
  content: string;
  status: 'correct' | 'incorrect' | 'partial';
  comment: string;
}

export interface EssayRubricItem {
  criterion: string;
  maxScore: number;
  earnedScore: number;
  comment: string;
}

export interface EssayGradeResult {
  transcribedWork: string;
  scoreOutOf10: number;
  isFullyCorrect: boolean;
  lines: EssayLineFeedback[];
  rubricBreakdown?: EssayRubricItem[];
  strengths?: string[];
  detailedGuidance: string;
}

export interface EssayQuestion {
  id: string;
  index: number;
  level: 'Vận dụng';
  prompt: string;
  referenceSolution: string;
  gradingRubric: string;
}

export interface ExamPaper {
  examId: string;
  topicId: string;
  topicTitle: string;
  grade: GradeNumber;
  variationSeed: number;
  generatedAt: string;
  partA: McqQuestion[];         // 12 câu (0.25đ/câu = 3.00đ)
  partB: TrueFalseQuestion[];   // 2 câu Đúng/Sai (1.00đ/câu = 2.00đ)
  partC: ShortAnswerQuestion[]; // 4 câu Trả lời ngắn (0.50đ/câu = 2.00đ)
  partD: EssayQuestion[];       // 3 câu Tự luận (1.00đ/câu = 3.00đ)
}

export interface SimilarQuestionData {
  prompt: string;
  questionType: 'mcq' | 'short' | 'truefalse' | 'essay';
  options?: [string, string, string, string];
  correctIndex?: number;
  correctAnswer?: string;
  acceptedForms?: string[];
  items?: [TrueFalseSubItem, TrueFalseSubItem, TrueFalseSubItem, TrueFalseSubItem];
  explanation: string;
}

export interface SocraticTurn {
  role: 'tutor' | 'student';
  text: string;
  step: number;
}

export interface SocraticResponse {
  stepNumber: number;
  isStepCorrect: boolean;
  aiMessage: string;
  hintQuestion: string;
  isReadyToConclude: boolean;
  maxSteps: number;
}

export interface TopicMastery {
  topicId: string;
  topicTitle: string;
  grade: GradeNumber;
  bestScore: number;
  attempts: number;
  unlockedNewExam: boolean;
  lastUpdated: string;
}

export type CalculatorModeKey = 'CALC' | 'EQN' | 'INEQ' | 'TABLE' | 'VECTOR' | 'STATS';

export interface CalculatorStepItem {
  stepTitle: string;
  keys: string[];
  screenText: string;
  explanation: string;
}

export interface CalculatorPracticeTask {
  title: string;
  prompt: string;
  recommendedMode: CalculatorModeKey;
  answerLabel: string;
  placeholder: string;
  acceptedAnswers: string[];
  hint: string;
  solutionSteps: string;
  prefillPreset?: {
    mode: CalculatorModeKey;
    angleUnit?: 'DEG' | 'RAD';
    calcExpr?: string;
    calcX?: string;
  };
}

export interface CalculatorMistakeItem {
  mistake: string;
  symptom: string;
  fix: string;
}

export interface CalculatorGuideItem {
  topicId: string;
  casioModel: string;
  modeKey: CalculatorModeKey;
  modeLabel: string;
  defaultVideoUrl: string;
  defaultVideoTitle: string;
  videoSearchQuery: string;
  videoNote: string;
  workedExampleTitle: string;
  workedExamplePrompt: string;
  keySequence: string[];
  steps: CalculatorStepItem[];
  workedExampleResult: string;
  practiceTask: CalculatorPracticeTask;
  mistakes: CalculatorMistakeItem[];
}

export interface StudentProfile {
  name: string;
  className: string;
  phone?: string;
  xp: number;
  streak: number;
  lastActiveDate: string;
  masteryByTopic: Record<string, TopicMastery>;
  videoUrlsByTopic: Record<string, string>;
  calculatorVideoUrlsByTopic?: Record<string, string>;
}

export interface WebhookReportPayload {
  studentName: string;
  studentClass: string;
  topic: string;
  score: number;
  wrongQuestions: string[];
  details: {
    partAScore: number;
    partBScore: number;
    partBRawPoints: number;
    partCScore: number;
    partDScore: number;
    totalQuestions: number;
    submittedAt: string;
  };
}

export interface AdminAccountRecord {
  uid: string;
  email: string;
  displayName: string;
  addedBy: string;
  role?: 'admin' | 'co_admin';
  inviteId?: string;
  note?: string;
  createdAt?: string;
}

export interface AdminInviteRecord {
  emailHash: string;
  email: string;
  displayName: string;
  note: string;
  isActive: boolean;
  addedBy: string;
  activatedUid: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface LessonConfigRecord {
  topicId: string;
  customVideoUrl: string;
  teacherNote: string;
  updatedBy: string;
  updatedAt?: string;
}

export interface AnnouncementRecord {
  id: string;
  title: string;
  message: string;
  targetClass: string;
  topicId: string;
  isActive: boolean;
  authorUid: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AppSettingsRecord {
  schoolName: string;
  welcomeBanner: string;
  webhookUrl: string;
  requirePhoneLogin?: boolean;
  updatedBy: string;
  updatedAt?: string;
}

export interface StudentPhoneRecord {
  phone: string;
  phoneHash: string;
  studentName: string;
  className: string;
  note: string;
  isActive: boolean;
  updatedBy: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ExamReportRecord {
  id: string;
  studentName: string;
  studentClass: string;
  topicId: string;
  topicTitle: string;
  grade: number;
  totalScore: number;
  partAScore: number;
  partBScore: number;
  partCScore: number;
  partDScore: number;
  wrongQuestions: string[];
  createdAt?: string;
}
