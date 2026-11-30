import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import { ENDPOINTS } from '../../services/endpoints';
import type { Category, Module } from '../../types/learning';
import { AdminLayout } from '../../layouts/AdminLayout';
import { Card, CardBody } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { Badge } from '../../components/ui/Badge';

export function ContentManagement() {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [difficulty, setDifficulty] = useState('beginner');
  const [contentText, setContentText] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ['learning-categories'],
    queryFn: async () => (await api.get(ENDPOINTS.LEARNING.CATEGORIES)).data,
  });

  const { data: modules = [] } = useQuery<Module[]>({
    queryKey: ['learning-modules-admin'],
    queryFn: async () => (await api.get(ENDPOINTS.LEARNING.MODULES)).data,
  });

  const createModule = useMutation({
    mutationFn: async () =>
      (
        await api.post(ENDPOINTS.ADMIN.CONTENT, {
          action: 'create',
          resource_type: 'module',
          data: {
            title: title.trim(),
            category_id: categoryId || categories[0]?.id,
            difficulty,
            content: contentText.trim(),
          },
        })
      ).data,
    onSuccess: () => {
      setTitle('');
      setContentText('');
      setStatusMsg('Module created and published.');
      queryClient.invalidateQueries({ queryKey: ['learning-modules-admin'] });
      queryClient.invalidateQueries({ queryKey: ['admin-analytics'] });
    },
  });

  const deactivateModule = useMutation({
    mutationFn: async (id: string) =>
      (await api.delete(`${ENDPOINTS.ADMIN.CONTENT}/${id}?resource_type=module`)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['learning-modules-admin'] });
      queryClient.invalidateQueries({ queryKey: ['admin-analytics'] });
    },
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !contentText.trim()) return;
    createModule.mutate();
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-[#0f1f3d]">Learning Content Management</h1>
        {statusMsg && <Alert variant="success">{statusMsg}</Alert>}

        <Card>
          <CardBody className="space-y-4">
            <h2 className="text-lg font-bold text-[#0f1f3d]">Publish New Learning Module</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Module Title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
                <Select
                  label="Scam Category"
                  value={categoryId || categories[0]?.id || ''}
                  onChange={(e) => setCategoryId(e.target.value)}
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </div>
              <Select
                label="Difficulty"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </Select>
              <div>
                <label htmlFor="module-content-text" className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Module Educational Content
                </label>
                <textarea
                  id="module-content-text"
                  rows={4}
                  value={contentText}
                  onChange={(e) => setContentText(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 p-3 text-sm"
                  required
                />
              </div>
              <Button type="submit" isLoading={createModule.isPending}>
                Create Module
              </Button>
            </form>
          </CardBody>
        </Card>

        <Card>
          <CardBody className="space-y-3">
            <h2 className="text-lg font-bold text-[#0f1f3d]">Published Modules ({modules.length})</h2>
            <div className="divide-y divide-slate-100 text-sm">
              {modules.map((m) => (
                <div key={m.id} className="flex items-center justify-between gap-4 py-3">
                  <div>
                    <p className="font-semibold text-[#0f1f3d]">{m.title}</p>
                    <Badge variant="info">{m.difficulty}</Badge>
                  </div>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => deactivateModule.mutate(m.id)}
                  >
                    Unpublish
                  </Button>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      </div>
    </AdminLayout>
  );
}
