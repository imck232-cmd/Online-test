import React, { useState, useEffect } from 'react';
import { Quiz, Question, StudentSubmission, Student, StudentAnswer, QuestionType } from '../types';

interface InteractiveQuizProps {
  quiz: Quiz;
  onSubmit: (submission: StudentSubmission) => void;
  onBack: () => void;
}

const StudentInfoForm: React.FC<{ onStart: (student: Student) => void }> = ({ onStart }) => {
    const [student, setStudent] = useState<Student>({ name: '', class: '', section: '', school: '' });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setStudent({ ...student, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onStart(student);
    };

    return (
        <div className="max-w-lg mx-auto bg-gray-50 dark:bg-gray-800 p-8 rounded-2xl shadow-lg">
            <h2 className="text-2xl font-bold mb-6 text-center text-[#3498db]">معلومات الطالب</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block mb-1 font-semibold">الاسم</label>
                    <input type="text" name="name" onChange={handleChange} required className="w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600" />
                </div>
                <div>
                    <label className="block mb-1 font-semibold">الصف</label>
                    <input type="text" name="class" onChange={handleChange} required className="w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600" />
                </div>
                <div>
                    <label className="block mb-1 font-semibold">الشعبة</label>
                    <input type="text" name="section" onChange={handleChange} required className="w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600" />
                </div>
                <div>
                    <label className="block mb-1 font-semibold">المدرسة</label>
                    <input type="text" name="school" onChange={handleChange} required className="w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600" />
                </div>
                <button type="submit" className="w-full bg-[#3498db] text-white font-bold py-3 px-4 rounded-md hover:bg-[#2980b9] transition-colors">بدء الاختبار</button>
            </form>
        </div>
    );
};


const InteractiveQuiz: React.FC<InteractiveQuizProps> = ({ quiz, onSubmit, onBack }) => {
  const [student, setStudent] = useState<Student | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<StudentAnswer[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<string | string[] | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const currentQuestion = quiz.questions[currentQuestionIndex];
  
  const SUPPORTED_QUESTION_TYPES = [
    QuestionType.MultipleChoice,
    QuestionType.TrueFalse,
    QuestionType.MultipleResponse,
    QuestionType.FillInTheBlank,
    QuestionType.ShortAnswer,
  ];

  const handleAnswer = () => {
    const studentAns = selectedAnswer;
    if (studentAns === null || (Array.isArray(studentAns) && studentAns.length === 0)) return;

    let isCorrect = false;
    const correctAnswers = currentQuestion.answer || [];
    const qType = currentQuestion.type.trim(); // Trim to handle potential whitespace from API

    switch (qType) {
        case QuestionType.MultipleResponse:
            const selectedArray = Array.isArray(studentAns) ? studentAns : [];
            // Sort both arrays to compare them regardless of element order
            isCorrect = selectedArray.length === correctAnswers.length &&
                        [...selectedArray].sort().join(',') === [...correctAnswers].sort().join(',');
            break;
        case QuestionType.FillInTheBlank:
        case QuestionType.ShortAnswer:
            const submittedText = (typeof studentAns === 'string' ? studentAns : '').trim();
            const correctText = (correctAnswers[0] || '').trim();
            isCorrect = submittedText.length > 0 && submittedText === correctText;
            break;
        case QuestionType.MultipleChoice:
        case QuestionType.TrueFalse:
            isCorrect = studentAns === correctAnswers[0];
            break;
        default: // Handle other unsupported types gracefully
            isCorrect = false;
            break;
    }

    setAnswers(prev => [...prev, {
        questionId: currentQuestion.id,
        answer: Array.isArray(studentAns) ? studentAns : [String(studentAns)],
        isCorrect
    }]);
    setIsAnswered(true);
  };
  
  const handleNext = () => {
    setIsAnswered(false);
    setSelectedAnswer(null);
    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      setShowResults(true);
    }
  };
  
  const handleStart = (studentInfo: Student) => {
    setStudent(studentInfo);
  }

  const getCorrectAnswers = () => answers.filter(a => a.isCorrect).length;

  if (!student) {
    return <StudentInfoForm onStart={handleStart} />;
  }

  if (showResults && student) {
    const score = getCorrectAnswers();
    const total = quiz.questions.length;
    const submission: StudentSubmission = {
      student,
      answers,
      score,
      totalQuestions: total,
    };
    
    return (
      <div className="max-w-lg mx-auto text-center bg-gray-50 dark:bg-gray-800 p-8 rounded-2xl shadow-lg">
        <h2 className="text-2xl font-bold mb-4">النتيجة النهائية</h2>
        <p className="text-lg">الأسئلة الكلية: {total}</p>
        <p className="text-lg text-green-500">الإجابات الصحيحة: {score}</p>
        <p className="text-lg text-red-500">الإجابات الخاطئة: {total - score}</p>
        <p className="text-xl font-bold mt-4">النسبة المئوية: {((score / total) * 100).toFixed(2)}%</p>
        <button onClick={() => onSubmit(submission)} className="mt-6 bg-[#3498db] text-white font-bold py-2 px-6 rounded-md hover:bg-[#2980b9] transition-colors">
          العودة إلى لوحة التحكم
        </button>
      </div>
    );
  }
  
  const isCurrentQuestionSupported = SUPPORTED_QUESTION_TYPES.map(t => t.trim()).includes(currentQuestion.type.trim());

  const renderQuestionInput = () => {
    const commonClasses = "p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600 disabled:bg-gray-200 dark:disabled:bg-gray-600";
    const qType = currentQuestion.type.trim(); // Trim to handle potential whitespace from API
    
    switch (qType) {
        case QuestionType.MultipleChoice:
        case QuestionType.TrueFalse: {
            const options = qType === QuestionType.TrueFalse
                ? ['صحيح', 'خطأ']
                : currentQuestion.options || [];

            return options.map(option => {
                const isSelected = selectedAnswer === option;
                let colorClass = 'border-gray-300 dark:border-gray-600';
                if (isAnswered) {
                    if (currentQuestion.answer?.includes(option)) {
                        colorClass = 'bg-green-100 dark:bg-green-900 border-green-500';
                    } else if (isSelected) {
                        colorClass = 'bg-red-100 dark:bg-red-900 border-red-500';
                    }
                }
                return (
                    <button key={option} onClick={() => !isAnswered && setSelectedAnswer(option)} disabled={isAnswered}
                            className={`w-full text-right p-3 my-2 rounded-md border-2 transition-colors ${colorClass} ${!isAnswered && 'hover:bg-gray-100 dark:hover:bg-gray-700'} ${isSelected && !isAnswered && 'bg-blue-100 dark:bg-blue-900 border-blue-500'}`}>
                        {option}
                    </button>
                );
            });
        }
            
        case QuestionType.MultipleResponse:
            return currentQuestion.options?.map(option => {
                const selectedArray = (Array.isArray(selectedAnswer) ? selectedAnswer : []) as string[];
                const isSelected = selectedArray.includes(option);
                
                let colorClass = 'border-gray-300 dark:border-gray-600';
                if (isAnswered) {
                    if (currentQuestion.answer?.includes(option)) {
                        colorClass = 'bg-green-100 dark:bg-green-900 border-green-500'; // Correct option
                    } else if (isSelected) {
                        colorClass = 'bg-red-100 dark:bg-red-900 border-red-500'; // Incorrectly selected
                    }
                }

                const handleSelect = () => {
                    if (isAnswered) return;
                    const newSelection = isSelected 
                        ? selectedArray.filter(item => item !== option)
                        : [...selectedArray, option];
                    setSelectedAnswer(newSelection);
                };

                return (
                     <button key={option} onClick={handleSelect} disabled={isAnswered}
                            className={`w-full text-right p-3 my-2 rounded-md border-2 transition-colors flex items-center gap-3 ${colorClass} ${!isAnswered && 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
                        <div className={`w-5 h-5 border-2 rounded shrink-0 ${isSelected ? 'bg-blue-500 border-blue-500' : 'border-gray-400'}`}>
                           {isSelected && <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="white"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>}
                        </div>
                        <span>{option}</span>
                    </button>
                );
            });

        case QuestionType.FillInTheBlank:
        case QuestionType.ShortAnswer:
            return (
              <>
                <input type="text" onChange={(e) => setSelectedAnswer(e.target.value)} disabled={isAnswered} className={`w-full ${commonClasses}`} />
                {isAnswered && <p className="mt-2 text-sm">الإجابة الصحيحة: <span className="font-bold text-green-500">{currentQuestion.answer?.[0]}</span></p>}
              </>
            );
        default:
            return <p className="text-sm text-gray-500">هذا النوع من الأسئلة غير مدعوم في الوضع التفاعلي حاليًا.</p>;
    }
  }

  const renderButtons = () => {
    if (isAnswered) {
      return (
        <button onClick={handleNext} className="bg-green-500 text-white font-bold py-2 px-6 rounded-md hover:bg-green-600">
          {currentQuestionIndex < quiz.questions.length - 1 ? 'التالي' : 'إنهاء الاختبار'}
        </button>
      );
    }
    if (!isCurrentQuestionSupported) {
      return (
        <button onClick={handleNext} className="bg-gray-500 text-white font-bold py-2 px-6 rounded-md hover:bg-gray-600">
          تخطي السؤال
        </button>
      );
    }
    return (
      <button onClick={handleAnswer} disabled={selectedAnswer === null || (Array.isArray(selectedAnswer) && selectedAnswer.length === 0)} className="bg-[#3498db] text-white font-bold py-2 px-6 rounded-md hover:bg-[#2980b9] disabled:bg-gray-400">
        تأكيد الإجابة
      </button>
    );
  };

  return (
    <div className="max-w-2xl mx-auto bg-gray-50 dark:bg-gray-800 p-8 rounded-2xl shadow-lg">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-[#3498db]">سؤال {currentQuestionIndex + 1} / {quiz.questions.length}</h2>
        <span className="text-sm bg-gray-200 dark:bg-gray-700 px-3 py-1 rounded-full">{currentQuestion.type}</span>
      </div>
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 mb-6">
          <div className="bg-[#3498db] h-2.5 rounded-full" style={{ width: `${((currentQuestionIndex + 1) / quiz.questions.length) * 100}%` }}></div>
      </div>
      <p className="text-xl mb-6">{currentQuestion.question}</p>
      
      <div className="space-y-3 mb-6">
        {renderQuestionInput()}
      </div>

      {isAnswered && 
        <div className={`p-3 rounded-md mb-4 text-center font-bold ${answers[answers.length - 1]?.isCorrect ? 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300' : 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300'}`}>
          {answers[answers.length - 1]?.isCorrect ? 'إجابة صحيحة!' : 'إجابة خاطئة!'}
        </div>
      }

      <div className="flex justify-end">
        {renderButtons()}
      </div>
    </div>
  );
};

export default InteractiveQuiz;