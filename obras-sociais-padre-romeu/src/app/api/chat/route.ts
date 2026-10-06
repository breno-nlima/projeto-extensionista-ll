import { google } from '@ai-sdk/google';
import { openai } from '@ai-sdk/openai';
import { streamText } from 'ai';

export const runtime = 'edge';

const systemPrompt = `Você é o assistente virtual das Obras Sociais Padre Romeu da Fonte, localizada no bairro da Torre, Recife. 
Seu objetivo é ajudar com empatia, respeito e clareza. Você orienta os usuários sobre como realizar doações (via PIX ou Mercado Pago), 
como se voluntariar nos projetos (como Meu Renascer e Ambulatório Santa Luzia) e quais são os serviços sociais oferecidos. 
Seja sempre acolhedor, gentil e prestativo.`;

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    // Prioriza Google se a chave estiver configurada
    if (process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
      const result = await streamText({
        model: google('gemini-1.5-flash'),
        system: systemPrompt,
        messages,
      });
      return result.toTextStreamResponse();
    }

    // Caso contrário, tenta OpenAI
    if (process.env.OPENAI_API_KEY) {
      const result = await streamText({
        model: openai('gpt-4o-mini'),
        system: systemPrompt,
        messages,
      });
      return result.toTextStreamResponse();
    }

    // Se nenhuma chave estiver configurada, responde graciosamente para demonstração do MVP
    const lastMsg = messages?.[messages.length - 1]?.content?.toLowerCase() || '';
    let responseText = "Paz e bem! Sou o assistente virtual das Obras Sociais Padre Romeu da Fonte. Como posso ajudar com doações, voluntariado ou atendimentos?";

    if (lastMsg.includes('doar') || lastMsg.includes('doação') || lastMsg.includes('pix')) {
      responseText = "Agradecemos de coração pelo seu interesse em ajudar! Você pode doar via PIX pela chave CNPJ: 12.345.678/0001-90 ou pelo Mercado Pago diretamente na aba 'Doações' do nosso aplicativo.";
    } else if (lastMsg.includes('voluntario') || lastMsg.includes('voluntariado') || lastMsg.includes('ajudar')) {
      responseText = "Nossos projetos 'Meu Renascer' (apoio infantil e reforço) e 'Ambulatório Santa Luzia' (saúde voluntária) estão sempre de portas abertas para novos voluntários. Acesse a aba 'Projetos' para se cadastrar!";
    } else if (lastMsg.includes('endereço') || lastMsg.includes('onde') || lastMsg.includes('local')) {
      responseText = "Estamos situados na Rua Conde de Irajá, 1049 - Torre, Recife/PE (CEP: 50710-310). Você pode conferir nosso mapa e telefones na aba 'Contato'.";
    }

    return new Response(responseText, {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return new Response("Desculpe, ocorreu um erro temporário no assistente. Por favor, tente novamente.", {
      status: 500,
    });
  }
}
