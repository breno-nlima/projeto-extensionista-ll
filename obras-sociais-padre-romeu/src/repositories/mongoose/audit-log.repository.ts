import { connectMongo } from "@/lib/mongoose";
import { LogAuditing } from "@/models/LogAuditing";
import type {
  IAuditLogRepository,
  CreateAuditLogInput,
  AuditLog,
  FindByUserOptions,
} from "@/repositories/interfaces/audit-log.repository.interface";

const DEFAULT_LIMIT = 50;

type AuditLogDoc = {
  _id: { toString(): string };
  usuarioId: number;
  acao: string;
  entidadeAfetada?: string | null;
  entidadeIdAfetado?: number | null;
  dataHora: Date;
};

function toAuditLog(doc: AuditLogDoc): AuditLog {
  return {
    id: doc._id.toString(),
    usuarioId: doc.usuarioId,
    acao: doc.acao,
    entidadeAfetada: doc.entidadeAfetada ?? null,
    entidadeIdAfetado: doc.entidadeIdAfetado ?? null,
    dataHora: doc.dataHora,
  };
}

export class AuditLogRepository implements IAuditLogRepository {
  async register(data: CreateAuditLogInput): Promise<void> {
    await connectMongo();
    await LogAuditing.create(data);
  }

  // Do mais recente para o mais antigo. "before" traz só registros anteriores a esse instante.
  async findByUser(usuarioId: number, options: FindByUserOptions = {}): Promise<AuditLog[]> {
    await connectMongo();

    const filter: Record<string, unknown> = { usuarioId };
    if (options.before) filter.dataHora = { $lt: options.before };

    const docs = await LogAuditing.find(filter)
      .sort({ dataHora: -1 })
      .limit(options.limit ?? DEFAULT_LIMIT);

    return docs.map(toAuditLog);
  }
}