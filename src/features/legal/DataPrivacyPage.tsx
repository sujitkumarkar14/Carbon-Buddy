import { LegalDocumentPage } from '@/features/legal/LegalDocumentPage';
import { Co2 } from '@/components/ui/Co2';

export const DataPrivacyPage = () => (
  <LegalDocumentPage title="Data Privacy Guidelines">
    <section>
      <h2>Privacy-first principles</h2>
      <ul>
        <li>Data minimization — collect only what improves recommendations</li>
        <li>User-scoped Firestore paths (`users/&#123;uid&#125;/...`)</li>
        <li>Local-first demo mode with clear labels</li>
        <li>No secrets in client source; server APIs via Cloud Functions</li>
      </ul>
      <h2>AI boundaries</h2>
      <p>
        Gemini receives only text needed to parse lifestyle input or explain deterministic outputs.
        AI does not calculate <Co2 /> directly.
      </p>
      <h2>Authentication</h2>
      <p>
        Anonymous, email/password, and Google sign-in are supported. Sign-in is optional for
        browsing.
      </p>
      <h2>Saved locations</h2>
      <p>
        We store origin/destination strings and coordinates only when you explicitly save a travel
        plan or profile field. Map pin and current-location picks stay in browser memory for the
        session.
      </p>
      <h2>Location permission</h2>
      <p>
        High-accuracy geolocation is optional for origin picking. Denying permission falls back to
        search and manual pin placement. Browser geolocation cannot guarantee GPS-only location.
      </p>
      <h2>Google routing</h2>
      <p>
        Live mode sends origin/destination to Google Routes/Places via Cloud Functions. Fallback
        mode uses labeled local estimates when keys are missing or APIs fail.
      </p>
      <h2>Deletion</h2>
      <p>
        Automated export/delete flows are future work. Contact the team for manual deletion
        requests.
      </p>
    </section>
  </LegalDocumentPage>
);
