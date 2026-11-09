import { handle } from "@/lib/http/respond";
import { clearSessionCookie } from "@/lib/session";

export async function POST() {
    return handle(async () => {
        await clearSessionCookie();
        return Response.json({ data: null });
    });
}