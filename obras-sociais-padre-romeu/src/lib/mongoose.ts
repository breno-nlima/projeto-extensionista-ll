import mongoose from "mongoose";

const MONGO_URI = process.env.DATABASE_URL_MONGO!;

const globalForMongoose = globalThis as unknown as {
    mongooseConn?: Promise<typeof mongoose>;
};

export function connectMongo() {
    if (!globalForMongoose.mongooseConn) {
        globalForMongoose.mongooseConn = mongoose.connect(MONGO_URI);
    }
    return globalForMongoose.mongooseConn;
}