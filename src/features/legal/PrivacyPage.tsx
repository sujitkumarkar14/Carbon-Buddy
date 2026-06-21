import { LegalDocumentPage } from '@/features/legal/LegalDocumentPage';

export const PrivacyPage = () => (
  <LegalDocumentPage title="Privacy Policy">
    <section>
      <h2>What Carbon Autopilot does</h2>
      <p>
        Carbon Autopilot helps you compare lower-carbon travel and lifestyle choices using
        deterministic estimates, weather, air quality, and optional AI explanations.
      </p>
      <h2>What we collect</h2>
      <ul>
        <li>Profile preferences you enter (city, commute habits, food pattern, AI usage)</li>
        <li>Action accept/reject feedback to personalize rankings</li>
        <li>Saved travel plans you explicitly choose to store</li>
        <li>Anonymous or signed-in Firebase user ID</li>
        <li>Origin/destination you enter or pick on the map for route planning</li>
      </ul>
      <h2>Location and maps</h2>
      <ul>
        <li>
          The travel planner may request high-accuracy browser location (enableHighAccuracy).
          Accuracy depends on your device, browser, and OS — not GPS-only.
        </li>
        <li>We show the reported accuracy radius and let you move the map pin manually.</li>
        <li>
          Current location is used only for the active route unless you save a plan or profile.
        </li>
        <li>
          Google Maps, Routes, and Places may process origin/destination to return routes when live
          mode is enabled.
        </li>
        <li>If live routing is unavailable, fallback estimates are clearly labeled.</li>
      </ul>
      <h2>What we do not collect</h2>
      <ul>
        <li>We do not sell personal data</li>
        <li>We do not automatically persist your current GPS coordinates</li>
        <li>We do not use your data to train third-party AI models</li>
      </ul>
      <h2>Storage</h2>
      <p>
        Data may live in localStorage on your device and in Firestore under your user ID when you
        save a profile or plan. Guest users receive an anonymous Firebase UID.
      </p>
      <h2>Third-party services</h2>
      <p>
        We may call Firebase, Google Maps/Routes/Places (server-side where configured), Open-Meteo,
        and Gemini for parsing/explanations only. Demo mode uses labeled estimates.
      </p>
      <h2>Your control</h2>
      <p>
        Contact the project team to request deletion. Export tooling may be added post-hackathon.
      </p>
    </section>
  </LegalDocumentPage>
);
