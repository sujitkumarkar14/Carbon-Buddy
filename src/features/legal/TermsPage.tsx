import { LegalDocumentPage } from '@/features/legal/LegalDocumentPage';

export const TermsPage = () => (
  <LegalDocumentPage title="Terms of Service">
    <section>
      <h2>Educational decision support</h2>
      <p>Carbon Autopilot provides estimates and suggestions, not guarantees.</p>
      <h2>No emergency use</h2>
      <p>Do not rely on this app for emergency or safety-critical travel decisions.</p>
      <h2>Approximate data</h2>
      <p>Carbon, route, weather, traffic, and AQI data may be incomplete or delayed.</p>
      <h2>Routes are estimates</h2>
      <p>
        Door-to-door routes, transit times, fares, and line numbers are estimates. Transit
        availability may be incomplete. Verify your route before travel.
      </p>
      <h2>Weather and AQI change</h2>
      <p>Outdoor suitability can change quickly; re-check conditions before you leave.</p>
      <h2>No exact AQI claims</h2>
      <p>We do not promise exact air-quality improvements from individual actions.</p>
      <h2>Your responsibility</h2>
      <p>You are responsible for final travel choices, especially late at night or with family.</p>
      <h2>Accounts</h2>
      <p>
        Keep your sign-in credentials secure. Guest profiles may be lost if you clear browser data
        before linking an account.
      </p>
      <h2>Liability</h2>
      <p>Provided as-is for hackathon demonstration with limited liability.</p>
    </section>
  </LegalDocumentPage>
);
