
import { QuestionType } from './types';

export const QUESTION_TYPES = [
  { type: QuestionType.MultipleChoice, description: "اختر إجابة واحدة صحيحة." },
  { type: QuestionType.TrueFalse, description: "حدد ما إذا كانت العبارة صحيحة أم خاطئة." },
  { type: QuestionType.FillInTheBlank, description: "أكمل الكلمة أو العبارة الناقصة." },
  { type: QuestionType.ShortAnswer, description: "أجب بجملة أو بضعة أسطر." },
  { type: QuestionType.Matching, description: "طابق بين قائمتين من العناصر." },
  { type: QuestionType.Ordering, description: "رتب العناصر في الترتيب الصحيح." },
  { type: QuestionType.MultipleResponse, description: "اختر أكثر من إجابة صحيحة." },
  { type: QuestionType.ProblemSolving, description: "حل مسألة تتطلب خطوات." },
  { type: QuestionType.Essay, description: "أجب بإجابة مطولة وتحليلية." },
];
