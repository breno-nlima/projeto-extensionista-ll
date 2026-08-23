import mongoose, { Schema, models, model } from "mongoose";

const LogAuditingSchema = new Schema(
    {
        userId: { type: Number, required: true },
        action: { type: String, required: true },
        affectedEntity: { type: String },
        affectedEntityId: { type: Number },
        dateTime: { type: Date, default: Date.now },
    },
    { collection: "log_auditing"}
);

export const LogAuditing = models.LogAuditing ?? model("LogAuditing", LogAuditingSchema);