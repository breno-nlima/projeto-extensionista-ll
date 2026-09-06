export interface CreateAuditLogInput {
  usuarioId: number;
  acao: string;
  entidadeAfetada?: string;
  entidadeIdAfetado?: number;
}

export interface AuditLog {
  id: string;
  usuarioId: number;
  acao: string;
  entidadeAfetada: string | null;
  entidadeIdAfetado: number | null;
  dataHora: Date;
}

export interface IAuditLogRepository {
  register(data: CreateAuditLogInput): Promise<AuditLog>;
  findByUser(usuarioId: number): Promise<AuditLog[]>;
}
