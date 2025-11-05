import React, { useState, useCallback } from 'react';
import { QuestionType } from '../types';
import { QUESTION_TYPES } from '../constants';

interface QuizCreatorProps {
    onCreateQuiz: (sourceText: string, requests: { type: QuestionType, count: number }[]) => void;
    isLoading: boolean;
    error: string | null;
}

const QuizCreator: React.FC<QuizCreatorProps> = ({ onCreateQuiz, isLoading, error }) => {
    const [sourceText, setSourceText] = useState('');
    const [fileName, setFileName] = useState('');
    const [questionRequests, setQuestionRequests] = useState<Record<QuestionType, number>>(
        QUESTION_TYPES.reduce((acc, q_type) => ({ ...acc, [q_type.type]: 0 }), {} as Record<QuestionType, number>)
    );

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setFileName(file.name);
            const reader = new FileReader();
            reader.onload = (e) => {
                const text = e.target?.result as string;
                setSourceText(text);
            };
            reader.readAsText(file);
        }
    };

    const handleCountChange = (type: QuestionType, count: number) => {
        setQuestionRequests(prev => ({ ...prev, [type]: Math.max(0, count) }));
    };

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        // FIX: Explicitly cast `count` to a number to satisfy TypeScript's type checker.
        // `Object.entries` on a Record with a string enum key can result in `unknown` values.
        const requests = Object.entries(questionRequests)
            .filter(([, count]) => Number(count) > 0)
            .map(([type, count]) => ({ type: type as QuestionType, count: Number(count) }));

        if (sourceText.trim() && requests.length > 0) {
            onCreateQuiz(sourceText, requests);
        } else {
            alert('يرجى إدخال نص أو تحميل ملف، واختيار نوع وعدد الأسئلة.');
        }
    };
    
    const isButtonDisabled = isLoading || !sourceText.trim() || Object.values(questionRequests).every(c => c === 0);

    return (
        <div className="max-w-4xl mx-auto bg-gray-50 dark:bg-gray-800 p-8 rounded-2xl shadow-lg">
            <h2 className="text-2xl font-bold mb-6 text-center text-[#3498db]">إنشاء اختبار جديد</h2>
            
            {error && <div className="bg-red-100 border-r-4 border-red-500 text-red-700 p-4 mb-6" role="alert"><p>{error}</p></div>}
            
            <form onSubmit={handleSubmit}>
                <div className="mb-6">
                    <label htmlFor="source-text" className="block text-lg font-semibold mb-2 text-gray-700 dark:text-gray-300">المحتوى التعليمي</label>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">الصق النص هنا أو قم بتحميل ملف لاستخلاص المحتوى منه.</p>
                    <textarea
                        id="source-text"
                        value={sourceText}
                        onChange={(e) => setSourceText(e.target.value)}
                        placeholder="الصق المحتوى هنا..."
                        className="w-full h-48 p-4 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-[#3498db] focus:border-[#3498db] bg-white dark:bg-gray-700 transition"
                        disabled={isLoading}
                    />
                    <div className="mt-4 flex items-center justify-center">
                        <span className="text-gray-500 dark:text-gray-400 mx-4">أو</span>
                        <label htmlFor="file-upload" className="cursor-pointer bg-white dark:bg-gray-700 text-[#3498db] font-semibold py-2 px-4 border border-[#3498db] rounded-md hover:bg-[#3498db] hover:text-white transition duration-300">
                            <span>تحميل ملف</span>
                            <input id="file-upload" type="file" className="hidden" accept=".txt,.md" onChange={handleFileChange} disabled={isLoading} />
                        </label>
                    </div>
                    {fileName && <p className="text-center mt-2 text-sm text-gray-500 dark:text-gray-400">الملف المحمل: {fileName}</p>}
                </div>

                <div className="mb-8">
                    <h3 className="text-lg font-semibold mb-4 text-gray-700 dark:text-gray-300">حدد أنواع وعدد الأسئلة</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {QUESTION_TYPES.map(({ type, description }) => (
                            <div key={type} className="bg-gray-100 dark:bg-gray-700/50 p-4 rounded-xl shadow-md border border-transparent hover:shadow-lg hover:border-gray-200 dark:hover:border-gray-600 transition-all duration-300">
                                <label htmlFor={`count-${type}`} className="font-bold text-md text-[#3498db]">{type}</label>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mb-2 h-8">{description}</p>
                                <input
                                    type="number"
                                    id={`count-${type}`}
                                    min="0"
                                    value={questionRequests[type]}
                                    onChange={(e) => handleCountChange(type, parseInt(e.target.value, 10))}
                                    className="w-full p-2 border border-gray-300 dark:border-gray-500 rounded-md focus:ring-1 focus:ring-[#3498db] bg-white dark:bg-gray-600"
                                    disabled={isLoading}
                                 />
                            </div>
                        ))}
                    </div>
                </div>
                
                <button 
                    type="submit"
                    disabled={isButtonDisabled}
                    className="w-full bg-[#3498db] text-white font-bold py-3 px-4 rounded-md hover:bg-[#2980b9] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#3498db] disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
                >
                    {isLoading ? (
                        <>
                            <svg className="animate-spin -ms-1 me-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            جاري إنشاء الاختبار...
                        </>
                    ) : "إنشاء الاختبار"}
                </button>
            </form>
        </div>
    );
};

export default QuizCreator;