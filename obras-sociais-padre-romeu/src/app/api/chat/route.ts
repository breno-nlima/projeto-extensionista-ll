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
    if (/(volunt|ajudar|participar|trabalhar|apoio|colaborar)/i.test(msg)) {
        return "Paz e bem! Nossos projetos sociais estão sempre de portas abertas para novos voluntários nas áreas de saúde, educação, alimentação e acolhimento comunitário. Para se voluntariar, você pode falar diretamente com nossa coordenação pelo WhatsApp (81) 98945-7785 ou visitar nossa sede na Rua Conde de Irajá, 1052 - Torre.";
    }
    if (/(doar|doa[çc]|pix|dinheiro|contribui|transfer|banco|conta|ajuda financeira)/i.test(msg)) {
        return "Agradecemos imensamente pelo seu gesto de amor e solidariedade! Você pode contribuir via PIX pela chave E-mail: obrassociaispadreromeu@gmail.com ou por transferência bancária: SICOOB (Banco 756) • Agência 4293 • Conta Corrente 206.715-3. Também recebemos doações de alimentos e roupas diretamente em nossa sede.";
    }
    if (/(onde|endere[çc]o|local|fica|como chegar|bairro|rua|cep)/i.test(msg)) {
        return "Nossa sede principal fica na Rua Conde de Irajá, 1052 – Torre, Recife – PE (CEP: 50710-310). Já o Ambulatório Santa Luzia está localizado na Rua José de Holanda, 1025 – Torre, e o Espaço de Cursos na Rua Aiapuá, 14 – Torre (Vila Santa Luzia).";
    }
    if (/(ambul|m[ée]dic|sa[úu]de|dent|odonto|psic|consult|exame|doutor|rem[ée]dio)/i.test(msg)) {
        return "O Ambulatório Santa Luzia oferece atendimento médico, odontológico e psicológico totalmente gratuito, contando com cerca de 50 profissionais voluntários. O funcionamento é de segunda a sexta-feira, das 8h às 17h, na Rua José de Holanda, 1025 – Torre. Informações e agendamentos pelo telefone: (81) 3225-9194.";
    }
    if (/(projeto|servi[çc]o|atividad|meu renascer|casa do p[ãa]o|comipa|crian[çc]|curso|alfabetiza)/i.test(msg)) {
        return "Mantemos nove projetos sociais ativos: Meu Renascer (apoio escolar para crianças), Ambulatório Santa Luzia (saúde gratuita), Pastoral do Sorriso e do Pão (refeições semanais), Ação Social (350 cestas básicas mensais), Evangelização 2000 (cursos profissionalizantes), COMIPA Casa do Pão e as Pastorais da Pessoa Idosa e da Pessoa com Deficiência.";
    }
    if (/(contato|telefone|whatsapp|zap|fone|email|e-mail|falar|secretaria)/i.test(msg)) {
        return "Você pode entrar em contato conosco pelo WhatsApp (81) 98945-7785, pelo telefone fixo (81) 3225-9194 ou pelo e-mail obrassociaispadreromeu@gmail.com. Será uma alegria atender você!";
    }
    if (/(padre|monsenhor|romeu|hist[óo]ria|biografia|quem foi)/i.test(msg)) {
        return "Monsenhor Romeu Gusmão da Fonte dedicou 65 anos de sua vida ao sacerdócio e ao cuidado com a comunidade na Paróquia da Torre, batizando mais de 90 mil pessoas e criando obras de caridade eternas. Hoje, o Instituto das Obras Sociais Padre Romeu da Fonte dá continuidade a esse legado de fé, amor e solidariedade.";
    }
    return "Paz e bem! Sou o assistente virtual das Obras Sociais Padre Romeu da Fonte. Posso tirar dúvidas sobre como doar (PIX), como ser voluntário, sobre os atendimentos no Ambulatório Santa Luzia, nossos projetos sociais ou localização. Como posso te orientar hoje?";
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