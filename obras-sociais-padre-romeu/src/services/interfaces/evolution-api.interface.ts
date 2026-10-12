/**
 * Interface do Gateway da Evolution API para envio de mensagens via WhatsApp.
 */
export interface SendTextMessageParams {
  number: string; // Número no formato internacional, ex: 5581987654321
  text: string;
  delay?: number;
}

export interface SendEvolutionMessageResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

export interface IEvolutionApiClient {
  sendTextMessage(params: SendTextMessageParams): Promise<SendEvolutionMessageResult>;
  checkInstanceStatus(): Promise<{ state: string; connected: boolean }>;
}
