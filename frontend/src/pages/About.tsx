import { PublicLayout } from '../layouts/PublicLayout';
import { Card, CardBody } from '../components/ui/Card';
import { Alert } from '../components/ui/Alert';

export function About() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-6">
        <h1 className="text-3xl font-bold text-[#0f1f3d]">About DigiKavach</h1>
        <p className="text-slate-700 leading-relaxed">
          DigiKavach is an educational cybersecurity and digital fraud awareness platform built to empower
          students, senior citizens, and everyday smartphone users across India to recognize and prevent online scams.
        </p>

        <Card>
          <CardBody className="space-y-4">
            <h2 className="text-xl font-bold text-[#0f1f3d]">Our Approach</h2>
            <ul className="list-disc pl-5 space-y-2 text-sm text-slate-700">
              <li>Structured learning across 20 real-world Indian digital fraud categories.</li>
              <li>Safe, fictional interactive Scam Lab simulations to build scam-spotting muscle memory.</li>
              <li>Consent-first message analysis combining deterministic rule checks with optional AI enrichment.</li>
              <li>Dedicated Senior Citizen Mode with plain language, high contrast, and voice guidance.</li>
              <li>Multilingual support in English, Telugu, Hindi, and Kannada.</li>
            </ul>
          </CardBody>
        </Card>

        <Alert variant="warning" title="Educational & Advisory Disclaimer">
          DigiKavach is strictly an educational tool. It does not guarantee recovery of funds, does not submit
          police reports automatically, and does not measure real-world device or account security. In an actual fraud
          emergency in India, call <strong>1930</strong> or visit <strong>cybercrime.gov.in</strong> directly.
        </Alert>
      </div>
    </PublicLayout>
  );
}
