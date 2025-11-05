
export enum QuestionType {
  MultipleChoice = "اختيار من متعدد",
  TrueFalse = "صحيح / خطأ",
  FillInTheBlank = "إكمال الفراغ",
  ShortAnswer = "إجابة قصيرة",
  Essay = "سؤال مقال",
  Matching = "مطابقة",
  ProblemSolving = "سؤال حسابي / عملي",
  Ordering = "ترتيب أو تسلسل",
  MultipleResponse = "اختيار متعدد متعدد",
  Matrix = "مصفوفة",
  CaseBased = "سؤال القصة أو الحالة",
  ImageBased = "سؤال الصورة",
  DragAndDrop = "سحب وإفلات",
  Dropdown = "اختيار من قائمة منسدلة",
  Translation = "سؤال الترجمة",
  ErrorCorrection = "سؤال التصحيح",
  OpenEnded = "سؤال التعبير",
  CompareContrast = "سؤال المقارنة / المقابلة",
  Explanation = "سؤال التفسير",
  Evaluation = "سؤال التقييم",
  Classification = "سؤال التصنيف",
  Distinguish = "سؤال الفرق",
  CauseEffect = "سؤال السبب والنتيجة",
  Hypothetical = "سؤال ماذا لو",
  Linking = "سؤال الربط",
  StepByStep = "سؤال العرض / الشرح خطوة بخطوة",
  Prediction = "سؤال التنبؤ أو الاستنتاج",
  Cloze = "سؤال الربط بين النص والأسئلة",
}

export interface Question {
  id: string;
  type: QuestionType;
  question: string;
  options?: string[];
  answer: string[];
  // For matching questions
  pairs?: { key: string; value: string }[];
}

export interface Quiz {
  id: string;
  title: string;
  questions: Question[];
}

export interface Student {
  name: string;
  class: string;
  section: string;
  school: string;
}

export interface StudentAnswer {
  questionId: string;
  answer: string[];
  isCorrect: boolean;
}

export interface StudentSubmission {
  student: Student;
  answers: StudentAnswer[];
  score: number;
  totalQuestions: number;
}