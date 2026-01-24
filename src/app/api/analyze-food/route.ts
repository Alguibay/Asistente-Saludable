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
        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

        const prompt = `Analiza detalladamente esta imagen de comida. Identifica el plato principal y todos sus componentes visibles.
        Estima el contenido nutricional total del plato.
        Devuelve SOLO un objeto JSON válido (sin markdown, sin \`\`\`) con la siguiente estructura:
        {
            "name": "Nombre descriptivo del plato",
            "calories": número_estimado_calorías,
            "protein": número_estimado_proteínas_gramos,
            "carbs": número_estimado_carbohidratos_gramos,
            "fat": número_estimado_grasas_gramos,
            "mealType": "breakfast" | "lunch" | "dinner" | "snack" (basa tu elección en el tipo de comida y la hora típica de consumo)
        }`;

        const result = await model.generateContent([
            prompt,
            {
                inlineData: {
                    data: base64Image,
                    mimeType: 'image/jpeg',
                },
            },
        ]);

        const response = await result.response;
        const text = response.text();

        // Clean up text if it contains markdown code blocks
        const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();

        try {
            const data = JSON.parse(cleanedText);
            return NextResponse.json(data);
        } catch (e) {
            console.error('Failed to parse Gemini response:', text);
            return NextResponse.json(
                { error: 'Failed to parse AI response' },
                { status: 500 }
            );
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
