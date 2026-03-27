import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: Number(process.env.PORT ?? 8787),
  dbPath: process.env.DB_PATH ?? 'server/data/app.db',
  openAiApiKey: process.env.OPENAI_API_KEY ?? '',
  appOrigin: process.env.APP_ORIGIN ?? 'http://localhost:5173',
  textModel: process.env.OPENAI_TEXT_MODEL ?? 'gpt-4.1-mini',
  imageModel: process.env.OPENAI_IMAGE_MODEL ?? 'gpt-image-1',
};
