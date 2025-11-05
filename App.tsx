import React, { useState, useCallback, useEffect } from 'react';
import QuizCreator from './components/QuizCreator';
import GeneratedQuizView from './components/GeneratedQuizView';
import InteractiveQuiz from './components/InteractiveQuiz';
import TeacherDashboard from './components/TeacherDashboard';
import { generateQuiz } from './services/geminiService';
import { Quiz, QuestionType, StudentSubmission } from './types';

type View = 'creator' | 'quiz_view' | 'interactive_quiz' | 'dashboard';

// Function to convert a URL-safe Base64 string to a Uint8Array
const base64UrlToUint8Array = (base64Url: string) => {
    let base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const padding = '='.repeat((4 - base64.length % 4) % 4);
    base64 += padding;
    const rawData = atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
};


const App: React.FC = () => {
    const [currentView, setCurrentView] = useState<View>('creator');
    const [quiz, setQuiz] = useState<Quiz | null>(null);
    const [submissions, setSubmissions] = useState<StudentSubmission[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadQuizFromUrl = () => {
            try {
                const hash = window.location.hash;
                if (hash.startsWith('#quiz-data/')) {
                    const data = hash.substring('#quiz-data/'.length);
                    if (data) {
                        const decodedDataArray = base64UrlToUint8Array(data);
                        // Use TextDecoder for robust UTF-8 handling
                        const textDecoder = new TextDecoder();
                        const jsonString = textDecoder.decode(decodedDataArray);
                        const loadedQuiz = JSON.parse(jsonString) as Quiz;
                        
                        if (loadedQuiz && loadedQuiz.id && loadedQuiz.questions) {
                            setQuiz(loadedQuiz);
                            setSubmissions([]); // Reset submissions for the new quiz
                            setCurrentView('quiz_view');
                            // Clear the hash to prevent re-loading on refresh and clean up URL
                            window.history.replaceState(null, "", window.location.pathname + window.location.search);
                        }
                    }
                }
            } catch (error) {
                console.error("Failed to load quiz from URL:", error);
                setError("فشل تحميل الاختبار من الرابط. قد يكون الرابط غير صالح أو تالف.");
            }
        };

        loadQuizFromUrl();
    }, []); // Run only once on mount

    const handleCreateQuiz = useCallback(async (sourceText: string, requests: { type: QuestionType, count: number }[]) => {
        setIsLoading(true);
        setError(null);
        setSubmissions([]); // Reset submissions when creating a new quiz
        try {
            const newQuiz = await generateQuiz(sourceText, requests);
            setQuiz(newQuiz);
            setCurrentView('quiz_view');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    }, []);

    const handleQuizSubmit = useCallback((submission: StudentSubmission) => {
        setSubmissions(prev => [...prev, submission]);
        setCurrentView('dashboard');
    }, []);

    const renderContent = () => {
        switch (currentView) {
            case 'creator':
                return <QuizCreator onCreateQuiz={handleCreateQuiz} isLoading={isLoading} error={error} />;
            case 'quiz_view':
                if (quiz) {
                    return <GeneratedQuizView 
                                quiz={quiz} 
                                onStartInteractive={() => setCurrentView('interactive_quiz')}
                                onViewDashboard={() => setCurrentView('dashboard')}
                                onGoBack={() => {
                                    setQuiz(null);
                                    setError(null);
                                    setCurrentView('creator');
                                }}
                            />;
                }
                return null; // Should not happen if logic is correct
            case 'interactive_quiz':
                if (quiz) {
                    return <InteractiveQuiz 
                                quiz={quiz} 
                                onSubmit={handleQuizSubmit} 
                                onBack={() => setCurrentView('quiz_view')} 
                            />;
                }
                return null; // Should not happen
            case 'dashboard':
                return <TeacherDashboard 
                            submissions={submissions} 
                            onBack={() => setCurrentView(quiz ? 'quiz_view' : 'creator')} 
                        />;
            default:
                return <QuizCreator onCreateQuiz={handleCreateQuiz} isLoading={isLoading} error={error} />;
        }
    };
    
    const [isDarkMode, setIsDarkMode] = useState(() => window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);

    React.useEffect(() => {
        if (isDarkMode) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, [isDarkMode]);

    return (
        <div className={`min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors duration-300 font-sans`}>
            <header className="bg-white dark:bg-gray-800 shadow-md">
                <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
                    <h1 className="text-xl font-bold text-[#3498db]">مولّد الاختبارات الذكي</h1>
                    <button onClick={() => setIsDarkMode(!isDarkMode)} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700">
                        {isDarkMode ? '☀️' : '🌙'}
                    </button>
                </nav>
            </header>
            <main className="container mx-auto px-6 py-8">
                {renderContent()}
            </main>
            <footer className="text-center py-4 text-sm text-gray-500 dark:text-gray-400">
                <p>تم التطوير باستخدام Google Gemini API</p>
            </footer>
        </div>
    );
};

export default App;