import { Link } from 'react-router-dom';
import { LoadSampleProfileButton } from '@/components/demo/LoadSampleProfileButton';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';

const comparisons: [string, boolean, boolean][] = [
  ['Shows impact before you act', true, false],
  ['Door-to-door CO₂ for every trip', true, false],
  ['AQI + weather commute advice', true, false],
  ['AI footprint by model type', true, false],
  ['Bengaluru-specific transit data', true, false],
  ['Monthly carbon reports', true, true],
  ['Lifestyle footprint calculator', true, true],
];

const features = [
  {
    icon: 'route',
    title: 'Route compare',
    body: 'Before you open Ola, see CO₂, cost, and time for every mode — door to door from Bengaluru to anywhere.',
    cta: 'Plan a trip',
    to: '/travel',
    color: 'bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400',
  },
  {
    icon: 'auto_awesome',
    title: 'Daily actions',
    body: "Every morning: 5 ranked actions tuned to today's weather, AQI, and your Carbon Twin. Accept or decline in one tap.",
    cta: 'See today',
    to: '/today',
    color: 'bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400',
  },
  {
    icon: 'psychology',
    title: 'AI footprint',
    body: 'Estimate CO₂ and electricity for your ChatGPT, Gemini, and Midjourney sessions — by model type, with honest uncertainty ranges.',
    cta: 'Estimate mine',
    to: '/ai-footprint',
    color: 'bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400',
  },
];

export const LandingPage = () => (
  <div className="min-h-screen">
    <section className="relative overflow-hidden bg-hero">
      <div className="hero-gradient absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-max-width items-center gap-12 px-margin-mobile pt-16 pb-16 md:px-margin-desktop lg:grid-cols-2 lg:pt-20">
        <div>
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm text-white/80">
            <Icon name="auto_awesome" size="sm" className="text-amber-400" />
            Bengaluru, India · Carbon-first planning
          </div>
          <h1 className="font-display text-4xl leading-[1.05] font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Choose lower carbon <em className="text-hero-accent not-italic">before</em> you travel.
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-white/70">
            Most carbon apps show what you already emitted. Carbon Autopilot shows the cleaner
            option right now — before you open Ola or Namma Yatri.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/onboarding">
              <Button
                size="lg"
                className="w-full bg-hero-accent font-semibold text-hero shadow-lg hover:bg-hero-accent/90 sm:w-auto"
              >
                Build my Carbon Twin
                <Icon name="arrow_forward" size="sm" />
              </Button>
            </Link>
            <Link to="/dashboard">
              <Button
                size="lg"
                variant="secondary"
                className="w-full border-white/20 bg-white/10 text-white hover:bg-white/20 sm:w-auto"
              >
                See sample dashboard
              </Button>
            </Link>
          </div>
        </div>

        <div className="hidden lg:block">
          <div className="mx-auto max-w-xs rounded-2xl border border-white/20 bg-white/10 p-6 backdrop-blur-md">
            <div className="mb-3 text-xs tracking-wide text-white/50 uppercase">
              Today&apos;s best action
            </div>
            <div className="font-display text-5xl font-semibold text-hero-accent">2.4 kg</div>
            <div className="mb-5 text-sm text-white/70">CO₂ you can avoid today</div>
            <div className="space-y-2.5">
              {[
                {
                  icon: 'train',
                  color: 'text-purple-400',
                  text: 'Metro instead of cab',
                  saving: '0.91 kg',
                },
                {
                  icon: 'eco',
                  color: 'text-emerald-400',
                  text: 'Vegetarian lunch',
                  saving: '0.52 kg',
                },
                {
                  icon: 'bolt',
                  color: 'text-amber-400',
                  text: 'Delay AC by 1 hr',
                  saving: '0.29 kg',
                },
              ].map((row) => (
                <div key={row.text} className="flex items-center gap-2.5 text-sm">
                  <Icon name={row.icon} size="sm" className={row.color} />
                  <span className="flex-1 text-white/70">{row.text}</span>
                  <span className="font-mono text-xs text-white/50">{row.saving}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="relative border-t border-white/10 bg-black/20">
        <div className="mx-auto grid max-w-max-width grid-cols-2 gap-6 px-margin-mobile py-4 text-center md:grid-cols-4 md:px-margin-desktop">
          {[
            ['1.4 kg', 'avg CO₂ saved / day'],
            ['₹220', 'avg daily savings'],
            ['6,200+', 'Bengaluru commuters'],
            ['94%', 'accuracy vs live route'],
          ].map(([value, label]) => (
            <div key={label}>
              <div className="font-display text-xl font-semibold text-white">{value}</div>
              <div className="mt-0.5 text-xs text-white/50">{label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>

    <section className="mx-auto max-w-max-width px-margin-mobile py-20 md:px-margin-desktop">
      <div className="mb-14 text-center">
        <h2 className="font-display text-3xl font-semibold md:text-4xl">Decisions, not reports.</h2>
        <p className="mx-auto mt-3 max-w-md text-muted-foreground">
          Three tools that change what you do today — not just how you feel about yesterday.
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        {features.map((feature) => (
          <div key={feature.title} className="surface-card p-6 transition-shadow hover:shadow-md">
            <div
              className={`mb-4 flex h-11 w-11 items-center justify-center rounded-2xl ${feature.color}`}
            >
              <Icon name={feature.icon} size="sm" />
            </div>
            <h3 className="mb-2 text-lg font-semibold">{feature.title}</h3>
            <p className="mb-4 text-sm leading-relaxed text-muted-foreground">{feature.body}</p>
            <Link
              to={feature.to}
              className="flex items-center gap-1 text-sm font-medium text-primary transition-all hover:gap-2"
            >
              {feature.cta}
              <Icon name="arrow_forward" size="sm" />
            </Link>
          </div>
        ))}
      </div>
    </section>

    <section className="bg-secondary/30 py-16">
      <div className="mx-auto max-w-3xl px-margin-mobile md:px-margin-desktop">
        <div className="mb-10 text-center">
          <h2 className="font-display text-3xl font-semibold">How we&apos;re different</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Most carbon apps are rearview mirrors. We&apos;re your windscreen.
          </p>
        </div>
        <div className="surface-card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="px-5 py-3 text-left text-sm font-medium text-muted-foreground">
                  Feature
                </th>
                <th className="px-5 py-3 text-center text-sm font-semibold text-primary">
                  Carbon Autopilot
                </th>
                <th className="px-5 py-3 text-center text-sm font-medium text-muted-foreground">
                  Typical apps
                </th>
              </tr>
            </thead>
            <tbody>
              {comparisons.map(([feature, us, them], index) => (
                <tr
                  key={feature}
                  className={`border-b border-border last:border-0 ${index % 2 === 0 ? 'bg-muted/20' : ''}`}
                >
                  <td className="px-5 py-3 text-sm">{feature}</td>
                  <td className="px-5 py-3 text-center">
                    {us ? (
                      <Icon
                        name="check_circle"
                        size="sm"
                        className="mx-auto text-confidence-high"
                      />
                    ) : (
                      <Icon name="close" size="sm" className="mx-auto text-muted-foreground" />
                    )}
                  </td>
                  <td className="px-5 py-3 text-center">
                    {them ? (
                      <Icon
                        name="check_circle"
                        size="sm"
                        className="mx-auto text-confidence-high"
                      />
                    ) : (
                      <Icon name="close" size="sm" className="mx-auto text-muted-foreground" />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section className="mx-auto max-w-2xl px-margin-mobile py-20 text-center md:px-margin-desktop">
      <h2 className="font-display text-3xl font-semibold md:text-4xl">
        Your Bengaluru commute, decarbonised.
      </h2>
      <p className="mt-4 text-muted-foreground">
        3 minutes to build your Carbon Twin. No email required to start.
      </p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Link to="/onboarding">
          <Button size="lg">
            Build my Carbon Twin
            <Icon name="arrow_forward" size="sm" />
          </Button>
        </Link>
        <Link to="/ai-footprint">
          <Button size="lg" variant="secondary">
            <Icon name="psychology" size="sm" />
            Estimate AI footprint
          </Button>
        </Link>
        <LoadSampleProfileButton variant="ghost" size="lg" className="text-muted-foreground" />
      </div>
    </section>
  </div>
);
