export interface IWhatsappStatusChecker {
    check(): Promise<{ state: string; connected: boolean }>;
}