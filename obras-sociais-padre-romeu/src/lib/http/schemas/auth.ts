import { z } from "zod";

export const changePasswordSchema = z.object({
    currentPassword: z.string().min(1).max(200),
    newPassword: z.string().min(1).max(200), // a regra de força é do service
});