import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    try {
        const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;

        console.log('API Request received. Key configured:', !!apiKey);

        if (!apiKey) {
            console.error('API Key is missing in server environment');
            return NextResponse.json(
                { error: 'API Key not configured in server' },
                { status: 500 }
            );
        }

        const { image } = await req.json();

        if (!image) {
            return NextResponse.json(
                { error: 'No image provided' },
                { status: 400 }
            );
        }

        // Remove header from base64 string if present (data:image/jpeg;base64,...)
        const base64Image = image.replace(/^data:image\/(png|jpeg|webp);base64,/, '');

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({
            model: 'gemini-1.5-flash',
            generationConfig: {
                responseMimeType: "application/json",
            }
        });

        const prompt = `Analiza esta imagen de comida y devuelve exclusivamente un objeto JSON.
        Identifica el plato y estima sus valores nutricionales.
        
        Estructura obligatoria:
        {
            "name": "Nombre descriptivo",
            "calories": número,
            "protein": número,
            "carbs": número,
            "fat": número,
            "mealType": "breakfast" | "lunch" | "dinner" | "snack"
        }`;

        console.log('--- Sending request to Gemini ---');
        const result = await model.generateContent([
            {
                inlineData: {
                    data: base64Image,
                    mimeType: 'image/jpeg',
                },
            },
            prompt,
        ]);

        const response = await result.response;
        const text = response.text();
        console.log('--- Gemini Response Received ---');
        console.log('Text content:', text);

        try {
            const data = JSON.parse(text);
            return NextResponse.json(data);
        } catch (e) {
            console.error('JSON Parse Error:', e);
            // Fallback: try to find JSON in text if it returned markdown
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                const data = JSON.parse(jsonMatch[0]);
                return NextResponse.json(data);
            }
            throw new Error('AI returned invalid format');
        }

    } catch (error: any) {
        console.error('Error analyzing image:', error);
        return NextResponse.json(
            {
                error: 'Failed to analyze image',
                details: error.message,
                stack: error.stack
            },
            { status: 500 }
        );
    }
}
