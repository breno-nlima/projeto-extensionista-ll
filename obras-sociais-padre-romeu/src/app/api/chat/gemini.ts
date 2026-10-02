import { google } from '@ai-sdk/google'
import { streamText } from 'ai'

export const runtime = 'edge'

export async function POST(req: Request) {
    const { messages } = await req.json();

    const result = await streamText({
        model: google('gemini-3.5-flash-lite'),

        system: `Você é o assistente virtual das Obras Sociais Padre Romeu da Fonte, localizada no bairro da Torre, Recife. 
        Seu objetivo é ajudar com empatia, respeito e clareza. Você orienta os usuários sobre como realizar doações, 
        como se voluntariar e quais são os serviços sociais oferecidos (como ambulatório médico, distribuição de refeições e projetos infantis). 
        Seja sempre gentil e prestativo.`,

        messages,
    });

    return result.toTextStreamResponse();
}