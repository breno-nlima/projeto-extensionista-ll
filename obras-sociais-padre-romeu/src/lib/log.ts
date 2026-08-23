import { connectMongo } from "@/lib/mongoose";
import { LogAuditing } from "@/models/LogAuditing";

type RegistrarLogParams = {
    usuarioId: number;
    acao: string;
    entidadeAfetada?: string;
    entidadeIdAfetado?: number;
};

export async function registrarLog(params: RegistrarLogParams) {
    await connectMongo();
    await LogAuditing.create(params);
}