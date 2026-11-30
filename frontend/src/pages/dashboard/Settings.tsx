import { Link } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card, CardBody } from '../../components/ui/Card';
import { LanguageSwitcher } from '../../components/LanguageSwitcher';
import { Button } from '../../components/ui/Button';
import { useTheme } from '../../contexts/ThemeContext';

export function Settings() {
  const { theme, setTheme } = useTheme();

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        <h1 className="text-2xl font-bold text-[#0f1f3d]">Settings &amp; Accessibility</h1>

        <Card className="dk-card-interactive">
          <CardBody className="space-y-4">
            <h2 className="font-bold text-[#0f1f3d]">Appearance (Day / Night Mode)</h2>
            <p className="text-sm text-slate-600">
              Switch comfortably between bright Day Mode and low-glare Night Mode across the entire app.
            </p>
            <div className="grid grid-cols-2 gap-3 sm:max-w-sm">
              <Button
                variant={theme === 'light' ? 'primary' : 'outline'}
                onClick={() => setTheme('light')}
                aria-pressed={theme === 'light'}
              >
                <Sun className="h-4 w-4 text-amber-400" />
                <span>Day Mode</span>
              </Button>
              <Button
                variant={theme === 'dark' ? 'primary' : 'outline'}
                onClick={() => setTheme('dark')}
                aria-pressed={theme === 'dark'}
              >
                <Moon className="h-4 w-4" />
                <span>Night Mode</span>
              </Button>
            </div>
          </CardBody>
        </Card>

        <Card className="dk-card-interactive">
          <CardBody className="space-y-4">
            <h2 className="font-bold text-[#0f1f3d]">Display Language</h2>
            <p className="text-sm text-slate-600">
              Switch interface, emergency checklists, and supported lessons between English, Telugu, Hindi, and Kannada.
            </p>
            <LanguageSwitcher />
          </CardBody>
        </Card>

        <Card className="dk-card-interactive">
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
