import { Link } from 'react-router-dom';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card, CardBody } from '../../components/ui/Card';
import { LanguageSwitcher } from '../../components/LanguageSwitcher';
import { Button } from '../../components/ui/Button';

export function Settings() {
  return (
    <DashboardLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        <h1 className="text-2xl font-bold text-[#0f1f3d]">Settings & Accessibility</h1>

        <Card>
          <CardBody className="space-y-4">
            <h2 className="font-bold text-[#0f1f3d]">Display Language</h2>
            <p className="text-sm text-slate-600">
              Switch interface, emergency checklists, and supported lessons between English, Telugu, Hindi, and Kannada.
            </p>
            <LanguageSwitcher />
          </CardBody>
        </Card>

        <Card>
          <CardBody className="space-y-3">
            <h2 className="font-bold text-[#0f1f3d]">Senior Citizen Simplified Mode</h2>
            <p className="text-sm text-slate-600">
              Prefer larger buttons, simpler instructions, and voice-guided explanations? Switch directly to Senior Citizen Mode.
            </p>
            <Link to="/senior">
              <Button variant="outline">Open Senior Citizen Mode</Button>
            </Link>
          </CardBody>
        </Card>
      </div>
    </DashboardLayout>
  );
}
