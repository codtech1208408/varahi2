import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

let cached = global.mongoose;
if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

const READY_STATES = {
  0: 'Disconnected',
  1: 'Connected',
  2: 'Connecting',
  3: 'Disconnecting',
};

export function getDbState() {
  return READY_STATES[mongoose.connection.readyState] || 'Disconnected';
}

export async function connectDB() {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI environment variable is not defined in .env');
  }

  if (!cached.promise) {
    const isDocumentDb =
      uri.includes('docdb.amazonaws.com') ||
      process.env.DATABASE_PROVIDER === 'AWS_DOCUMENTDB';

    const opts = {
      autoIndex: process.env.NODE_ENV !== 'production',
      bufferCommands: true,
      serverSelectionTimeoutMS: 10000,
    };

    if (isDocumentDb) {
      const caPath =
        process.env.AWS_DOCUMENTDB_CA_FILE ||
        path.resolve(process.cwd(), 'certs/global-bundle.pem');
      opts.tls = true;
      if (fs.existsSync(caPath)) {
        opts.tlsCAFile = caPath;
      }
      opts.retryWrites = false;
    }

    cached.promise = mongoose.connect(uri, opts).then((m) => m);
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null;
    throw err;
  }

  return cached.conn;
}
