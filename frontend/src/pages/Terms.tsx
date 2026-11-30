import { PublicLayout } from '../layouts/PublicLayout';
import { Card, CardBody } from '../components/ui/Card';

export function Terms() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-6">
        <h1 className="text-3xl font-bold text-[#0f1f3d]">Terms & Educational Disclaimers</h1>
        <Card>
          <CardBody className="space-y-4 text-sm text-slate-700 leading-relaxed">
            <p>
              <strong>Educational Purpose Only:</strong> All DigiKavach guides, Scam Lab scenarios, and quiz
              questions use fictional examples designed solely for cybersecurity education.
            </p>
            <p>
              <strong>Automated Analyzer Limitations:</strong> Rule-based and AI-assisted risk assessments cannot
              conclusively prove whether a message is legitimate or fraudulent. Always verify independently via official
              bank apps, cards, or official websites.
            </p>
            <p>
              <strong>Cyber Safety Score:</strong> Your score out of 100 measures educational completion and quiz
              accuracy on this platform only — it is not an audit or guarantee of real-world financial or device security.
            </p>
            <p>
              <strong>Emergency Action:</strong> DigiKavach does not directly contact police, submit cybercrime
              complaints, freeze accounts, or guarantee money recovery. Victims in India should call{' '}
              <strong>1930</strong> or visit <strong>https://cybercrime.gov.in/</strong> directly.
            </p>
          </CardBody>
        </Card>
      </div>
    </PublicLayout>
  );
}
