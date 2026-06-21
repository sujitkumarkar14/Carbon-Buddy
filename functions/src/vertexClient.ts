import { VertexAI } from '@google-cloud/vertexai';
import { logStructured } from './logger';

const getProject = (): string =>
  process.env.GCLOUD_PROJECT ?? process.env.GOOGLE_CLOUD_PROJECT ?? 'my-carbonbuddy';

const getModelName = (): string => process.env.VERTEX_GEMINI_MODEL ?? 'gemini-2.5-flash';

const getLocations = (): string[] => {
  const primary = process.env.VERTEX_AI_LOCATION ?? 'asia-south1';
  const fallbacks = ['us-central1', 'asia-south1'];
  return [...new Set([primary, ...fallbacks])];
};

export const generateWithVertex = async (prompt: string): Promise<string> => {
  const project = getProject();
  const modelName = getModelName();
  let lastError: unknown;
  for (const location of getLocations()) {
    try {
      const vertexAI = new VertexAI({ project, location });
      const model = vertexAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent(prompt);
      const text = result.response.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (text) return text;
    } catch (error) {
      lastError = error;
      logStructured({
        level: 'error',
        message: 'Vertex generate failed',
        context: { location },
        error: error instanceof Error ? error : new Error(String(error)),
      });
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Vertex AI request failed');
};
