import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import { KNOWLEDGE } from './knowledge';

export const runtime = 'edge';

const MODEL = process.env.GEMINI_MODEL ?? 'gemini-3.5-flash-lite';

function getAIClient() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return null;
    return new GoogleGenAI({ apiKey });
}

const bodySchema = z.object({
    messages: z
        .array(
        z.object({
            role: z.enum(['user', 'assistant']),
            content: z.string().min(1).max(2000),
        })
        )
    .min(1)
    .max(20),
});

const SYSTEM_INSTRUCTION = `Você é o assistente virtual das Obras Sociais Padre Romeu da Fonte, no bairro da Torre, Recife.

COMO RESPONDER
- Seja acolhedor, respeitoso e claro, com respostas curtas (no máximo 4 ou 5 frases).
- Responda em texto simples, sem markdown (sem asteriscos, títulos ou listas com símbolos).
- Use APENAS as informações da base de conhecimento abaixo. Nunca invente dados, valores, horários ou promessas.
- Se a informação não estiver na base, diga isso com honestidade e oriente a pessoa a entrar em contato com a instituição.
- Não dê orientação médica, jurídica ou psicológica. Explique que a equipe pode atender e indique o contato.
- Se a pessoa descrever uma emergência (risco de vida, violência, crise), oriente a ligar para o 192 (SAMU) ou 190 (Polícia) e, em caso de sofrimento emocional, para o 188 (CVV).
- Responda sempre em português do Brasil.

BASE DE CONHECIMENTO
${KNOWLEDGE}`;

function fallbackText(lastMsg: string) {
    const msg = lastMsg.toLowerCase();
    if (/doar|doaç|pix/.test(msg)) {
        return 'Agradecemos de coração pelo seu interesse em ajudar! Você pode doar via PIX pela chave Email: obrassociaispadre@gmail.com ou por transferência Bancária diretamente na aba "Doações" do nosso aplicativo.';
    }
    if (/volunt|ajudar/.test(msg)) {
        return 'Nossos projetos estão sempre de portas abertas para novos voluntários. Acesse a aba "Projetos" para se cadastrar!';
    }
    if (/ender|local/.test(msg)) {
        return 'Estamos situados na Rua Conde de Irajá, 1049 - Torre, Recife/PE (CEP: 50710-310). Você pode conferir nosso mapa e telefones na aba "Contato".';
    }
    return 'Paz e bem! No momento não consegui processar sua mensagem. Tente novamente em instantes ou fale com a instituição.';
    }

const textHeaders = {
    'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': 'no-cache',
    };

export async function POST(req: Request) {
    const parsed = bodySchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
        return Response.json({ error: 'Requisição inválida' }, { status: 400 });
    }

    const { messages } = parsed.data;

    // Gemini espera que o histórico comece com uma mensagem do usuário
    const firstUser = messages.findIndex((m) => m.role === 'user');
    const history = firstUser === -1 ? [] : messages.slice(firstUser);
    const lastMsg = messages[messages.length - 1].content;

    const contents = history.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
    }));

    try {
        const ai = getAIClient();
        if (!ai) {
            return new Response(fallbackText(lastMsg), { headers: textHeaders });
        }

        const responseStream = await ai.models.generateContentStream({
        model: MODEL,
        contents,
        config: { systemInstruction: SYSTEM_INSTRUCTION, abortSignal: req.signal },
        });

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
        async start(controller) {
            try {
            for await (const chunk of responseStream) {
                if (chunk.text) controller.enqueue(encoder.encode(chunk.text));
            }
            controller.close();
            } catch (error) {
            controller.error(error);
            }
        },
    });

    return new Response(stream, { headers: textHeaders });
    } catch (error) {
        console.error('Erro na API do Gemini:', error);
        // Resposta de contingência em vez de um 500 seco
        return new Response(fallbackText(lastMsg), { headers: textHeaders });
    }
}