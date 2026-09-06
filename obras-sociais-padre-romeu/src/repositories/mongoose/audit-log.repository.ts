import { connectMongo } from "@/lib/mongoose";
import { LogAuditing } from "@/models/LogAuditing";
import type {
  IAuditLogRepository,
  CreateAuditLogInput,
  AuditLog,
} from "@/repositories/interfaces/audit-log.repository.interface";

export class AuditLogRepository implements IAuditLogRepository {
  async register(data: CreateAuditLogInput): Promise<AuditLog> {
    await connectMongo();
    const doc = await LogAuditing.create(data);
    return {
      id: doc._id.toString(),
      usuarioId: doc.usuarioId,
      acao: doc.acao,
      entidadeAfetada: doc.entidadeAfetada ?? null,
      entidadeIdAfetado: doc.entidadeIdAfetado ?? null,
      dataHora: doc.dataHora,
    };
  }

  async findByUser(usuarioId: number): Promise<AuditLog[]> {
    await connectMongo();
    const docs = await LogAuditing.find({ usuarioId }).sort({ dataHora: -1 });
    return docs.map((doc) => ({
      id: doc._id.toString(),
      usuarioId: doc.usuarioId,
      acao: doc.acao,
      entidadeAfetada: doc.entidadeAfetada ?? null,
      entidadeIdAfetado: doc.entidadeIdAfetado ?? null,
      dataHora: doc.dataHora,
    }));
  }
}
