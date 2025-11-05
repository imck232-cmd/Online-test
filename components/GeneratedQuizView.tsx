import React, { useState, useCallback } from 'react';
import { Quiz, Question, QuestionType } from '../types';

interface GeneratedQuizViewProps {
  quiz: Quiz;
  onStartInteractive: () => void;
  onViewDashboard: () => void;
  onGoBack: () => void;
}

const GeneratedQuizView: React.FC<GeneratedQuizViewProps> = ({ quiz, onStartInteractive, onViewDashboard, onGoBack }) => {
    const [copySuccess, setCopySuccess] = useState('');

    const uint8ArrayToBase64Url = (uint8Array: Uint8Array) => {
        let binary = '';
        const len = uint8Array.byteLength;
        for (let i = 0; i < len; i++) {
            binary += String.fromCharCode(uint8Array[i]);
        }
        let base64 = btoa(binary);
        base64 = base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
        return base64;
    };

    const generateShareableLink = useCallback(() => {
        try {
            const jsonString = JSON.stringify(quiz);
            const textEncoder = new TextEncoder();
            const encodedDataArray = textEncoder.encode(jsonString);
            const base64Url = uint8ArrayToBase64Url(encodedDataArray);
            return `${window.location.origin}${window.location.pathname}#quiz-data/${base64Url}`;
        } catch (error) {
            console.error("Failed to generate shareable link:", error);
            return null;
        }
    }, [quiz]);

    const handleCopyLink = () => {
        const link = generateShareableLink();
        if (link) {
            navigator.clipboard.writeText(link).then(() => {
                setCopySuccess('تم نسخ الرابط بنجاح!');
                setTimeout(() => setCopySuccess(''), 2000);
            }, () => {
                setCopySuccess('فشل نسخ الرابط.');
                setTimeout(() => setCopySuccess(''), 2000);
            });
        }
    };

    const generateHtmlForQuiz = (quizData: Quiz): string => {
        const quizJson = JSON.stringify(quizData);

        return `
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${quizData.title}</title>
    <style>
        body { font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif; background-color: #f3f4f6; color: #111827; margin: 0; padding: 1rem; display: flex; justify-content: center; align-items: flex-start; min-height: 100vh; }
        .container { max-width: 650px; width: 100%; background-color: #ffffff; padding: 2rem; border-radius: 1rem; box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1); margin-top: 2rem; }
        h1, h2, p { margin: 0; }
        h1 { font-size: 1.875rem; font-weight: bold; margin-bottom: 1rem; text-align: center; color: #3498db; }
        h2 { font-size: 1.25rem; font-weight: bold; }
        .question-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; flex-wrap: wrap; gap: 0.5rem;}
        .progress-bar { width: 100%; background-color: #e5e7eb; border-radius: 9999px; height: 10px; margin-bottom: 1.5rem; overflow: hidden; }
        .progress { background-color: #3498db; height: 100%; border-radius: 9999px; transition: width 0.3s ease-in-out; }
        .options-container button, .options-container input { width: 100%; box-sizing: border-box; }
        .options-container button { display: block; padding: 0.75rem; margin-bottom: 0.75rem; text-align: right; border: 2px solid #d1d5db; border-radius: 0.5rem; background-color: #fff; cursor: pointer; transition: all 0.2s; font-size: 1rem; }
        .options-container button:hover:not(:disabled) { background-color: #f9fafb; border-color: #a5b4fc; }
        .options-container button.selected { border-color: #3b82f6; background-color: #eff6ff; }
        .options-container button.correct { border-color: #22c55e; background-color: #f0fdf4; }
        .options-container button.incorrect { border-color: #ef4444; background-color: #fef2f2; }
        .options-container button:disabled { cursor: not-allowed; opacity: 0.7; }
        .action-button { display: block; width: 100%; padding: 0.8rem 1rem; font-size: 1rem; font-weight: bold; color: white; border: none; border-radius: 0.5rem; cursor: pointer; margin-top: 1.5rem; transition: background-color 0.2s; }
        .action-button:disabled { background-color: #9ca3af; cursor: not-allowed; }
        .submit-btn { background-color: #3498db; }
        .submit-btn:hover:not(:disabled) { background-color: #2980b9; }
        .next-btn { background-color: #22c55e; }
        .next-btn:hover:not(:disabled) { background-color: #16a34a; }
        .result-message { padding: 0.75rem; border-radius: 0.5rem; margin-top: 1.5rem; text-align: center; font-weight: bold; }
        .form-group { margin-bottom: 1rem; }
        .form-group label { display: block; margin-bottom: 0.5rem; font-weight: 600; }
        .form-group input { width: 100%; padding: 0.75rem; border: 1px solid #d1d5db; border-radius: 0.5rem; box-sizing: border-box; font-size: 1rem; }
        #student-form-container, #quiz-container, #results-container { display: none; }
    </style>
</head>
<body>
    <div class="container">
        <div id="student-form-container" style="display: block;">
            <h1>${quizData.title}</h1>
            <p style="text-align: center; margin-bottom: 1.5rem; color: #4b5563;">يرجى إدخال معلوماتك لبدء الاختبار.</p>
            <form id="student-form">
                <div class="form-group"><label for="name">الاسم</label><input type="text" id="name" required></div>
                <div class="form-group"><label for="class">الصف</label><input type="text" id="class" required></div>
                <button type="submit" class="action-button submit-btn">بدء الاختبار</button>
            </form>
        </div>

        <div id="quiz-container">
            <div class="question-header">
                <h2 id="question-number"></h2>
                <span id="question-type" style="font-size: 0.8rem; background-color: #e5e7eb; padding: 0.25rem 0.75rem; border-radius: 9999px;"></span>
            </div>
            <div class="progress-bar"><div id="progress" class="progress"></div></div>
            <p id="question-text" style="font-size: 1.25rem; margin-bottom: 1.5rem;"></p>
            <div id="options-container" class="options-container"></div>
            <div id="result-message" style="display: none;"></div>
            <button id="action-btn" class="action-button submit-btn" disabled>تأكيد الإجابة</button>
        </div>

        <div id="results-container">
            <h1>النتيجة النهائية</h1>
            <p style="font-size: 1.25rem;">الأسئلة الكلية: <span id="total-questions"></span></p>
            <p style="font-size: 1.25rem; color: #22c55e;">الإجابات الصحيحة: <span id="correct-answers"></span></p>
            <p style="font-size: 1.25rem; color: #ef4444;">الإجابات الخاطئة: <span id="incorrect-answers"></span></p>
            <h2 style="font-size: 1.5rem; margin-top: 1rem;">النسبة المئوية: <span id="percentage"></span>%</h2>
        </div>
    </div>

    <script>
        const quizData = ${quizJson};
        const studentFormContainer = document.getElementById('student-form-container');
        const quizContainer = document.getElementById('quiz-container');
        const resultsContainer = document.getElementById('results-container');
        const studentForm = document.getElementById('student-form');
        
        let currentQuestionIndex = 0;
        let score = 0;
        let selectedAnswer = null;
        let isAnswered = false;

        const questionNumberEl = document.getElementById('question-number');
        const questionTypeEl = document.getElementById('question-type');
        const progressEl = document.getElementById('progress');
        const questionTextEl = document.getElementById('question-text');
        const optionsContainerEl = document.getElementById('options-container');
        const resultMessageEl = document.getElementById('result-message');
        const actionBtn = document.getElementById('action-btn');

        studentForm.addEventListener('submit', (e) => {
            e.preventDefault();
            studentFormContainer.style.display = 'none';
            quizContainer.style.display = 'block';
            loadQuestion();
        });

        function loadQuestion() {
            isAnswered = false;
            selectedAnswer = null;
            resultMessageEl.style.display = 'none';
            resultMessageEl.textContent = '';
            optionsContainerEl.innerHTML = '';
            actionBtn.disabled = true;
            actionBtn.textContent = 'تأكيد الإجابة';
            actionBtn.className = 'action-button submit-btn';

            const question = quizData.questions[currentQuestionIndex];
            
            questionNumberEl.textContent = \`سؤال \${currentQuestionIndex + 1} / \${quizData.questions.length}\`;
            questionTypeEl.textContent = question.type;
            progressEl.style.width = \`\${((currentQuestionIndex + 1) / quizData.questions.length) * 100}%\`;
            questionTextEl.textContent = question.question;

            const supportedTypes = ["اختيار من متعدد", "صحيح / خطأ", "إكمال الفراغ", "إجابة قصيرة"];
            if (supportedTypes.includes(question.type)) {
                if (question.type === "صحيح / خطأ") {
                    ["صحيح", "خطأ"].forEach(opt => createOptionButton(opt));
                } else if (question.type === "اختيار من متعدد") {
                    question.options.forEach(opt => createOptionButton(opt));
                } else {
                    createTextInput();
                }
            } else {
                 optionsContainerEl.innerHTML = '<p style="color: #6b7280;">هذا النوع من الأسئلة غير مدعوم حالياً في وضع الاختبار التفاعلي.</p>';
                 actionBtn.textContent = 'تخطي السؤال';
                 actionBtn.disabled = false;
                 actionBtn.className = 'action-button next-btn';
            }
        }
        
        function createOptionButton(option) {
            const button = document.createElement('button');
            button.textContent = option;
            button.onclick = () => {
                if (isAnswered) return;
                Array.from(optionsContainerEl.children).forEach(child => child.classList.remove('selected'));
                button.classList.add('selected');
                selectedAnswer = option;
                actionBtn.disabled = false;
            };
            optionsContainerEl.appendChild(button);
        }

        function createTextInput() {
            const input = document.createElement('input');
            input.type = 'text';
            input.className = 'form-group';
            input.oninput = (e) => {
                selectedAnswer = e.target.value;
                actionBtn.disabled = !selectedAnswer.trim();
            };
            optionsContainerEl.appendChild(input);
        }

        actionBtn.addEventListener('click', () => {
            if (isAnswered || actionBtn.classList.contains('next-btn')) {
                currentQuestionIndex++;
                if (currentQuestionIndex < quizData.questions.length) {
                    loadQuestion();
                } else {
                    showResults();
                }
            } else {
                checkAnswer();
            }
        });

        function checkAnswer() {
            isAnswered = true;
            const question = quizData.questions[currentQuestionIndex];
            let isCorrect = false;
            const correctAnswers = question.answer || [];

            if (["إكمال الفراغ", "إجابة قصيرة"].includes(question.type)) {
                isCorrect = typeof selectedAnswer === 'string' && selectedAnswer.trim() === (correctAnswers[0] || '').trim();
            } else {
                isCorrect = selectedAnswer === correctAnswers[0];
            }
            
            if (isCorrect) {
                score++;
                resultMessageEl.textContent = 'إجابة صحيحة!';
                resultMessageEl.className = 'result-message';
                resultMessageEl.style.backgroundColor = '#d1fae5';
                resultMessageEl.style.color = '#065f46';
            } else {
                resultMessageEl.textContent = 'إجابة خاطئة! الإجابة الصحيحة هي: ' + correctAnswers.join(', ');
                resultMessageEl.className = 'result-message';
                resultMessageEl.style.backgroundColor = '#fee2e2';
                resultMessageEl.style.color = '#991b1b';
            }
            resultMessageEl.style.display = 'block';

            Array.from(optionsContainerEl.children).forEach(child => {
                 child.disabled = true;
                 if (child.tagName === 'BUTTON') {
                     if (correctAnswers.includes(child.textContent)) {
                         child.classList.add('correct');
                     } else if (child.classList.contains('selected')) {
                         child.classList.add('incorrect');
                     }
                 }
            });

            actionBtn.textContent = currentQuestionIndex < quizData.questions.length - 1 ? 'التالي' : 'إنهاء الاختبار';
            actionBtn.className = 'action-button next-btn';
            actionBtn.disabled = false;
        }

        function showResults() {
            quizContainer.style.display = 'none';
            resultsContainer.style.display = 'block';
            const total = quizData.questions.length;
            document.getElementById('total-questions').textContent = total;
            document.getElementById('correct-answers').textContent = score;
            document.getElementById('incorrect-answers').textContent = total - score;
            const percentage = total > 0 ? ((score / total) * 100).toFixed(2) : 0;
            document.getElementById('percentage').textContent = percentage;
        }
    </script>
</body>
</html>`;
    };

    const handleExportHtml = () => {
        const htmlContent = generateHtmlForQuiz(quiz);
        const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const safeTitle = quiz.title.replace(/[^a-zA-Z0-9\u0600-\u06FF]/g, '_'); // Sanitize filename
        a.download = `${safeTitle || 'quiz'}.html`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const renderAnswer = (question: Question) => {
        if (question.type === QuestionType.Matching && question.pairs) {
            return (
                <ul className="list-disc pl-5 mt-2 space-y-1">
                    {question.pairs.map((pair, i) => <li key={i}>{pair.key} &rarr; {pair.value}</li>)}
                </ul>
            );
        }
        return <p className="mt-2 text-green-600 dark:text-green-400 font-semibold">{question.answer.join(', ')}</p>;
    };

    return (
        <div className="max-w-4xl mx-auto">
            <div className="bg-gray-50 dark:bg-gray-800 p-8 rounded-2xl shadow-lg mb-6">
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <h2 className="text-3xl font-bold text-[#3498db]">{quiz.title}</h2>
                        <p className="text-gray-500 dark:text-gray-400">تم إنشاء الاختبار بنجاح. يمكنك مراجعته أدناه.</p>
                    </div>
                     <button onClick={onGoBack} className="bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 py-2 px-4 rounded-md hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors self-start">
                        &larr; إنشاء اختبار جديد
                    </button>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-4 mt-6">
                    <button onClick={onStartInteractive} className="flex-1 bg-green-500 text-white font-bold py-3 px-4 rounded-md hover:bg-green-600 transition-colors">
                        بدء الاختبار التفاعلي
                    </button>
                    <button onClick={onViewDashboard} className="flex-1 bg-yellow-500 text-white font-bold py-3 px-4 rounded-md hover:bg-yellow-600 transition-colors">
                        عرض لوحة النتائج
                    </button>
                    <button onClick={handleExportHtml} className="flex-1 bg-purple-600 text-white font-bold py-3 px-4 rounded-md hover:bg-purple-700 transition-colors">
                        تصدير HTML
                    </button>
                </div>

                <div className="mt-6 p-4 bg-gray-100 dark:bg-gray-700/50 rounded-lg">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">مشاركة هذا الاختبار مع الطلاب:</label>
                    <div className="flex gap-2">
                        <input
                            type="text"
                            readOnly
                            value={generateShareableLink() || 'Error generating link'}
                            className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800"
                        />
                        <button onClick={handleCopyLink} className="bg-[#3498db] text-white px-4 py-2 rounded-md hover:bg-[#2980b9] shrink-0">
                            {copySuccess ? 'تم النسخ!' : 'نسخ'}
                        </button>
                    </div>
                     {copySuccess && <p className="text-sm text-green-600 mt-2">{copySuccess}</p>}
                </div>
            </div>

            <div className="space-y-6">
                {quiz.questions.map((q, index) => (
                    <div key={q.id} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md border border-gray-200 dark:border-gray-700">
                        <div className="flex justify-between items-center mb-3">
                            <h3 className="font-bold text-lg text-gray-800 dark:text-gray-200">
                                السؤال {index + 1}: <span className="text-gray-600 dark:text-gray-400 font-normal">{q.question}</span>
                            </h3>
                            <span className="text-xs bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-1 rounded-full">{q.type}</span>
                        </div>
                        
                        {q.options && q.options.length > 0 && (
                            <div className="mt-4 space-y-2">
                                <p className="font-semibold text-sm text-gray-700 dark:text-gray-300">الخيارات:</p>
                                <ul className="list-disc pl-5">
                                    {q.options.map((opt, i) => <li key={i} className="text-gray-600 dark:text-gray-400">{opt}</li>)}
                                </ul>
                            </div>
                        )}
                        
                        <div className="mt-4 pt-3 border-t border-gray-200 dark:border-gray-700">
                           <p className="font-semibold text-sm text-gray-700 dark:text-gray-300">الإجابة الصحيحة:</p>
                           {renderAnswer(q)}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default GeneratedQuizView;