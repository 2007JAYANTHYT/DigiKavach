import { Link } from 'react-router-dom';
import { PublicLayout } from '../layouts/PublicLayout';
import { Button } from '../components/ui/Button';

export function NotFound() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-lg px-4 py-20 text-center space-y-4">
        <p className="text-6xl font-extrabold text-[#0f1f3d]">404</p>
        <h1 className="text-2xl font-bold text-slate-900">Page Not Found</h1>
        <p className="text-slate-600">The page you requested does not exist or has moved.</p>
        <Link to="/">
          <Button>Return Home</Button>
        </Link>
      </div>
    </PublicLayout>
  );
}
