"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateWithVertex = void 0;
const vertexai_1 = require("@google-cloud/vertexai");
const logger_1 = require("./logger");
const getProject = () => process.env.GCLOUD_PROJECT ?? process.env.GOOGLE_CLOUD_PROJECT ?? 'my-carbonbuddy';
const getModelName = () => process.env.VERTEX_GEMINI_MODEL ?? 'gemini-2.5-flash';
const getLocations = () => {
    const primary = process.env.VERTEX_AI_LOCATION ?? 'asia-south1';
    const fallbacks = ['us-central1', 'asia-south1'];
    return [...new Set([primary, ...fallbacks])];
};
const generateWithVertex = async (prompt) => {
    const project = getProject();
    const modelName = getModelName();
    let lastError;
    for (const location of getLocations()) {
        try {
            const vertexAI = new vertexai_1.VertexAI({ project, location });
            const model = vertexAI.getGenerativeModel({ model: modelName });
            const result = await model.generateContent(prompt);
            const text = result.response.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
            if (text)
                return text;
        }
        catch (error) {
            lastError = error;
            (0, logger_1.logStructured)({
                level: 'error',
                message: 'Vertex generate failed',
                context: { location },
                error: error instanceof Error ? error : new Error(String(error)),
            });
        }
    }
    throw lastError instanceof Error ? lastError : new Error('Vertex AI request failed');
};
exports.generateWithVertex = generateWithVertex;
