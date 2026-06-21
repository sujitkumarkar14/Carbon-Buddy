import { LoadSampleProfileButton } from '@/components/demo/LoadSampleProfileButton';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { parseLifestyleRemote } from '@/lib/ai/parseLifestyle';
import { persistProfile, refreshRecommendations } from '@/hooks/useAppBootstrap';
import { detectPromptInjection, sanitizeNaturalLanguage } from '@/lib/security/promptInjection';
import { withResolvedCityCoordinates } from '@/lib/profile/locationProfile';
import { parseCarbonProfile } from '@/lib/validation/validators';
import { defaultProfile, setCarbonProfile } from '@/stores/carbonStore';
import type { CarbonProfile } from '@/types';

export const OnboardingPage = () => {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'form' | 'nl'>('form');
  const [error, setError] = useState('');
  const [warning, setWarning] = useState('');
  const [loading, setLoading] = useState(false);
  const [nlText, setNlText] = useState('');
  const [form, setForm] = useState<CarbonProfile>(defaultProfile());

  const submitForm = async (): Promise<void> => {
    const parsed = parseCarbonProfile(form);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid profile');
      return;
    }
    setError('');
    setCarbonProfile(withResolvedCityCoordinates(parsed.data));
    await persistProfile(withResolvedCityCoordinates(parsed.data));
    await refreshRecommendations();
    void navigate('/dashboard');
  };

  const submitNaturalLanguage = async (): Promise<void> => {
    const guard = detectPromptInjection(nlText);
    if (!guard.safe) {
      setError(guard.reason ?? 'Unsafe input');
      return;
    }
    setLoading(true);
    setError('');
    setWarning('');
    const cleaned = sanitizeNaturalLanguage(nlText);
    const result = await parseLifestyleRemote(cleaned);
    setLoading(false);
    if (!result.ok) {
      setWarning(result.error);
    } else if (result.parseSource === 'heuristic') {
      setWarning(
        'We parsed your city from keywords. Double-check your Carbon Twin on the dashboard.',
      );
    }
    setCarbonProfile(result.profile);
    await persistProfile(result.profile);
    await refreshRecommendations();
    void navigate('/dashboard');
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <header className="space-y-4 text-center">
        <h1 className="text-display-lg text-primary">Carbon Autopilot</h1>
        <p className="text-body-lg text-on-surface-variant">
          Let&apos;s create your digital Carbon Twin.
        </p>
      </header>
      <section className="glass-panel w-full rounded-xl p-6 shadow-lg md:p-10">
        <p className="mb-6 text-body-sm text-on-surface-variant">
          Tell us how you move, eat, and live. No email required — anonymous sign-in only.
        </p>
        <LoadSampleProfileButton variant="primary" />
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            variant={mode === 'form' ? 'primary' : 'secondary'}
            onClick={() => setMode('form')}
          >
            Structured form
          </Button>
          <Button variant={mode === 'nl' ? 'primary' : 'secondary'} onClick={() => setMode('nl')}>
            Natural language
          </Button>
        </div>
        {mode === 'form' ? (
          <form
            className="grid gap-4 md:grid-cols-2"
            onSubmit={(event) => {
              event.preventDefault();
              void submitForm();
            }}
          >
            <Input
              id="city"
              label="City"
              value={form.city}
              onChange={(event) =>
                setForm(withResolvedCityCoordinates({ ...form, city: event.target.value }))
              }
            />
            <Input
              id="commuteDistance"
              label="Commute distance (km)"
              type="number"
              value={form.commuteDistanceKm}
              onChange={(event) =>
                setForm({ ...form, commuteDistanceKm: Number(event.target.value) })
              }
            />
            <Select
              id="commuteMode"
              label="Current commute mode"
              value={form.commuteMode}
              onChange={(event) =>
                setForm({
                  ...form,
                  commuteMode: event.target.value as CarbonProfile['commuteMode'],
                })
              }
              options={[
                { value: 'car', label: 'Car' },
                { value: 'two_wheeler', label: 'Scooter / motorbike' },
                { value: 'metro', label: 'Metro' },
                { value: 'bus', label: 'Bus' },
                { value: 'cycle', label: 'Cycle' },
                { value: 'walk', label: 'Walk' },
              ]}
            />
            <Select
              id="foodPattern"
              label="Food pattern"
              value={form.foodPattern}
              onChange={(event) =>
                setForm({
                  ...form,
                  foodPattern: event.target.value as CarbonProfile['foodPattern'],
                })
              }
              options={[
                { value: 'vegetarian', label: 'Vegetarian' },
                { value: 'mixed', label: 'Mixed' },
                { value: 'non_vegetarian', label: 'Non-vegetarian' },
              ]}
            />
            <Input
              id="aiChats"
              label="AI chats per day"
              type="number"
              value={form.aiChatsPerDay}
              onChange={(event) => setForm({ ...form, aiChatsPerDay: Number(event.target.value) })}
            />
            <Button type="submit">Save Carbon Twin</Button>
          </form>
        ) : (
          <div className="space-y-3">
            <label htmlFor="nl-input" className="text-label-md text-on-surface-variant">
              Describe your lifestyle
            </label>
            <textarea
              id="nl-input"
              className="min-h-32 w-full rounded-lg border border-outline-variant bg-surface-container-lowest p-3 text-body-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none dark:bg-inverse-surface"
              value={nlText}
              onChange={(event) => setNlText(event.target.value)}
            />
            <Button onClick={() => void submitNaturalLanguage()} disabled={loading}>
              {loading ? 'Parsing with Vertex AI...' : 'Parse and continue'}
            </Button>
          </div>
        )}
        {error ? (
          <p role="alert" className="text-body-sm text-error">
            {error}
          </p>
        ) : null}
        {warning ? (
          <p role="status" className="text-body-sm text-confidence-estimate">
            {warning}
          </p>
        ) : null}
      </section>
    </div>
  );
};
