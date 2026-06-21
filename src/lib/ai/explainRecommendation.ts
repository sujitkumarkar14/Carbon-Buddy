import { callFunction } from '@/lib/firebase/callable';
import { config } from '@/lib/config/config';

interface ExplainResponse {
  explanation: string;
}

export const fetchActionExplanation = async (
  title: string,
  co2SavedGrams: number,
): Promise<string> => {
  if (!config.isFirebaseConfigured() || config.useMockProviders) {
    throw new Error('Live AI explanations require Firebase.');
  }
  const data = await callFunction<{ title: string; co2SavedGrams: number }, ExplainResponse>(
    'explainRecommendationFn',
    { title, co2SavedGrams },
  );
  return data.explanation;
};
