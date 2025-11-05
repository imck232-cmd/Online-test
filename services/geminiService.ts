import { GoogleGenAI, Type } from "@google/genai";
import { Question, QuestionType, Quiz } from '../types';

// Initialize the GoogleGenAI client with the API key from environment variables.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const generatePrompt = (sourceText: string, requests: { type: QuestionType, count: number }[]): string => {
    let prompt = `استنادًا إلى المحتوى التالي، قم بإنشاء اختبار باللغة العربية.`;
    prompt += `\n\nالمحتوى:\n"""\n${sourceText}\n"""\n\n`;
    prompt += `يرجى إنشاء الأسئلة التالية:\n`;
    requests.forEach(req => {
        prompt += `- ${req.count} سؤال/أسئلة من نوع "${req.type}".\n`;
    });

    prompt += `\nيجب أن يكون الناتج بتنسيق JSON فقط، بدون أي نص إضافي أو علامات markdown.`;
    prompt += `\nيجب أن يكون لكل سؤال حقل "id" فريد، وحقل "type" مطابق للنوع المطلوب، وحقل "question" لنص السؤال، وحقل "answer" يحتوي على الإجابة الصحيحة (أو الإجابات).`;
    prompt += `\nلأسئلة الاختيار من متعدد (Multiple Choice) وأسئلة الاختيار المتعدد المتعدد (Multiple Response)، يجب توفير حقل "options" يحتوي على قائمة بالخيارات.`;
    prompt += `\nلأسئلة المطابقة (Matching)، يجب توفير حقل "pairs" يحتوي على أزواج المفتاح والقيمة.`;
    prompt += `\nالإجابة الصحيحة يجب أن تكون دائماً ضمن حقل "answer" كقائمة من السلاسل النصية.`;

    return prompt;
};

// Define the JSON schema for a single question to ensure structured output from the model.
const questionSchema = {
    type: Type.OBJECT,
    properties: {
        id: { type: Type.STRING, description: 'معرف فريد للسؤال' },
        type: { type: Type.STRING, enum: Object.values(QuestionType), description: 'نوع السؤال' },
        question: { type: Type.STRING, description: 'نص السؤال' },
        options: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'قائمة الخيارات للأسئلة متعددة الخيارات أو متعددة الإجابات'
        },
        answer: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'الإجابة (أو الإجابات) الصحيحة'
        },
        pairs: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    key: { type: Type.STRING },
                    value: { type: Type.STRING }
                },
                required: ['key', 'value']
            },
            description: 'أزواج للمطابقة'
        }
    },
    required: ['id', 'type', 'question', 'answer']
};

// Define the JSON schema for the entire quiz object.
const quizSchema = {
    type: Type.OBJECT,
    properties: {
        id: { type: Type.STRING, description: "معرف فريد للاختبار" },
        title: { type: Type.STRING, description: "عنوان مناسب للاختبار مستوحى من المحتوى" },
        questions: {
            type: Type.ARRAY,
            items: questionSchema,
            description: "قائمة الأسئلة"
        }
    },
    required: ['id', 'title', 'questions']
};

/**
 * Generates a quiz using the Gemini API.
 * @param sourceText The source material for the quiz.
 * @param requests An array of objects specifying the type and count of questions to generate.
 * @returns A promise that resolves to a Quiz object.
 */
export const generateQuiz = async (
    sourceText: string,
    requests: { type: QuestionType; count: number }[]
): Promise<Quiz> => {
    try {
        const prompt = generatePrompt(sourceText, requests);
        
        // Call the Gemini API to generate content with a specific JSON response format.
        const response = await ai.models.generateContent({
            model: "gemini-2.5-pro", // Using a powerful model for complex generation task.
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: quizSchema,
            },
        });
        
        const jsonText = response.text;
        const quizData = JSON.parse(jsonText);
        
        // Validate the structure of the received data.
        if (quizData && quizData.id && quizData.title && Array.isArray(quizData.questions)) {
            return quizData as Quiz;
        } else {
            throw new Error("تنسيق البيانات المستلمة غير صالح.");
        }

    } catch (error) {
        console.error("Error generating quiz with Gemini API:", error);
        if (error instanceof Error) {
            throw new Error(`فشل في إنشاء الاختبار: ${error.message}`);
        }
        throw new Error("حدث خطأ غير متوقع أثناء إنشاء الاختبار.");
    }
};
