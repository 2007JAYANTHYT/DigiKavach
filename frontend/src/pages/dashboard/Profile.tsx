import { useEffect, useState, type FormEvent } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useAuth } from '../../features/auth/useAuth';
import api from '../../services/api';
import { ENDPOINTS } from '../../services/endpoints';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card, CardBody } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { Spinner } from '../../components/ui/Progress';

interface ProfileData {
  phone: string | null;
  city: string | null;
  state: string | null;
  age_group: string | null;
}

export function Profile() {
  const { user } = useAuth();
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [ageGroup, setAgeGroup] = useState('');
  const [saved, setSaved] = useState(false);

  const { data, isLoading } = useQuery<ProfileData>({
    queryKey: ['user-profile'],
    queryFn: async () => (await api.get(ENDPOINTS.USERS.PROFILE)).data,
  });

  useEffect(() => {
    if (data) {
      setCity(data.city || '');
      setStateName(data.state || '');
      setAgeGroup(data.age_group || '');
    }
  }, [data]);

  const updateMutation = useMutation({
    mutationFn: async () =>
      (await api.patch(ENDPOINTS.USERS.PROFILE, { city, state: stateName, age_group: ageGroup })).data,
    onSuccess: () => {
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    },
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    updateMutation.mutate();
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        <h1 className="text-2xl font-bold text-[#0f1f3d]">Your Profile</h1>

        {saved && <Alert variant="success">Profile updated successfully.</Alert>}

        <Card>
          <CardBody className="space-y-4">
            <div className="grid gap-2 border-b border-slate-100 pb-4 text-sm">
              <p><strong>Name:</strong> {user?.name}</p>
              <p><strong>Email:</strong> {user?.email}</p>
              <p><strong>Role:</strong> {user?.role}</p>
            </div>

            {isLoading ? (
              <Spinner />
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <Input label="City (Optional)" value={city} onChange={(e) => setCity(e.target.value)} />
                <Input label="State (Optional)" value={stateName} onChange={(e) => setStateName(e.target.value)} />
                <Input
                  label="Age Group (Optional)"
                  placeholder="e.g., 18-24, 25-40, 60+"
                  value={ageGroup}
                  onChange={(e) => setAgeGroup(e.target.value)}
                />
                <Button type="submit" isLoading={updateMutation.isPending}>
                  Save Profile
                </Button>
              </form>
            )}
          </CardBody>
        </Card>
      </div>
    </DashboardLayout>
  );
}
