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

export interface FindByUserOptions {
    limit?: number;
    before?: Date; // só registros anteriores a este instante
}

export interface IAuditLogRepository {
  register(data: CreateAuditLogInput): Promise<void>;
  findByUser(usuarioId: number, options?: FindByUserOptions): Promise<AuditLog[]>;
}
