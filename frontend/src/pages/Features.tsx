import { Link } from 'react-router-dom';
import { PublicLayout } from '../layouts/PublicLayout';
import { Card, CardBody } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

export function Features() {
  const sections = [
    {
      title: '1. Cyber Safety Academy (20 Categories)',
      detail:
        'Each guide covers what the scam is, how it works, a fictional example, warning signs, manipulation tactics, prevention tips, and immediate steps if targeted.',
    },
    {
      title: '2. Interactive Scam Lab',
      detail:
        'Practice evaluating simulated phishing SMS, fake QR requests, fake police video calls, and task job traps with immediate explanations.',
    },
    {
      title: '3. AI Scam Message Analyzer',
      detail:
        'Runs local rule detection immediately and only calls an external AI API when you explicitly grant consent—redacting phone numbers, emails, and 12-digit IDs first.',
    },
    {
      title: '4. Senior Citizen Voice-Guided Mode',
      detail:
        'An independent simplified workflow designed around common real-life phone/UPI situations with large tap targets and read-aloud audio.',
    },
    {
      title: '5. Cyber Safety Quiz & Score',
      detail:
        'Assess comprehension by category and track an educational performance score (0–100) alongside badges and learning streaks.',
    },
    {
      title: '6. Emergency Cyber Help',
      detail:
        'Always-accessible helpline 1930 copy/call links, official cybercrime.gov.in shortcut, and multilingual incident preservation checklists.',
    },
  ];

  return (
    <PublicLayout>
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-[#0f1f3d]">Platform Features</h1>
            <p className="mt-1 text-slate-600">Everything working together to prevent digital fraud.</p>
          </div>
          <Link to="/register">
            <Button>Create Free Account</Button>
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {sections.map((item) => (
            <Card key={item.title}>
              <CardBody className="space-y-2">
                <h2 className="text-lg font-bold text-[#0f1f3d]">{item.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{item.detail}</p>
              </CardBody>
            </Card>
          ))}
        </div>
      </div>
    </PublicLayout>
  );
}
