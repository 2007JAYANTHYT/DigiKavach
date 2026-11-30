import { PublicLayout } from '../layouts/PublicLayout';
import { Card, CardBody } from '../components/ui/Card';

export function Privacy() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-6">
        <h1 className="text-3xl font-bold text-[#0f1f3d]">Privacy & Data Protection</h1>
        <Card>
          <CardBody className="space-y-4 text-sm text-slate-700 leading-relaxed">
            <p>
              <strong>1. Minimal Data Collection:</strong> We only collect your name, email address, hashed password
              (Argon2id), preferred language, and educational learning progress. We never collect OTPs, UPI PINs,
              bank passwords, CVVs, or Aadhaar/PAN numbers.
            </p>
            <p>
              <strong>2. Scam Analyzer Privacy:</strong> Suspicious messages submitted to the Scam Message Analyzer
              are NOT stored in the database and are NOT written to application logs. External AI analysis runs only
              when you explicitly check the consent box, and personal identifiers (phone numbers, emails, 12-digit
              numbers, UPI IDs) are redacted before external transmission.
            </p>
            <p>
              <strong>3. Privacy-Conscious Leaderboards:</strong> Public/peer leaderboards display masked display names
              (e.g., "Aarav S.") and never expose email addresses or contact information.
            </p>
          </CardBody>
        </Card>
      </div>
    </PublicLayout>
  );
}
