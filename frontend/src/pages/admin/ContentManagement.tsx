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
import { LoadErrorAlert } from '../../components/ui/LoadErrorAlert';
import { useLanguage } from '../../hooks/useLanguage';

export function ContentManagement() {
  const { language, t } = useLanguage();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [difficulty, setDifficulty] = useState('beginner');
  const [contentText, setContentText] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ['learning-categories', language],
    queryFn: async () => (await api.get(`${ENDPOINTS.LEARNING.CATEGORIES}?lang=${language}`)).data,
  });

  const { data: modules = [], isError, refetch } = useQuery<Module[]>({
    queryKey: ['learning-modules-admin', language],
    queryFn: async () => (await api.get(`${ENDPOINTS.LEARNING.MODULES}?lang=${language}`)).data,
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
      setStatusMsg(t('adminConsole.moduleCreated'));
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
        <h1 className="text-2xl font-bold text-[#0f1f3d] dark:text-slate-100">{t('adminConsole.contentTitle')}</h1>
        {statusMsg && <Alert variant="success">{statusMsg}</Alert>}
        {isError && <LoadErrorAlert onRetry={() => void refetch()} />}

        <Card>
          <CardBody className="space-y-4">
            <h2 className="text-lg font-bold text-[#0f1f3d] dark:text-slate-100">{t('adminConsole.publishModuleTitle')}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label={t('adminConsole.moduleTitle')}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
                <Select
                  label={t('adminConsole.scamCategory')}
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
                label={t('adminConsole.difficulty')}
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
              >
                <option value="beginner">{t('difficulty.beginner')}</option>
                <option value="intermediate">{t('difficulty.intermediate')}</option>
                <option value="advanced">{t('difficulty.advanced')}</option>
              </Select>
              <div>
                <label htmlFor="module-content-text" className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                  {t('adminConsole.moduleContent')}
                </label>
                <textarea
                  id="module-content-text"
                  rows={4}
                  value={contentText}
                  onChange={(e) => setContentText(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#3b5bdb] dark:border-[#243b64] dark:bg-[#091326] dark:text-slate-100 dark:placeholder:text-slate-500"
                  required
                />
              </div>
              <Button type="submit" isLoading={createModule.isPending}>
                {t('adminConsole.createModule')}
              </Button>
            </form>
          </CardBody>
        </Card>

        <Card>
          <CardBody className="space-y-3">
            <h2 className="text-lg font-bold text-[#0f1f3d] dark:text-slate-100">
              {t('adminConsole.publishedModules').replace('{count}', String(modules.length))}
            </h2>
            <div className="divide-y divide-slate-100 dark:divide-[#1c2f52] text-sm">
              {modules.map((m) => (
                <div key={m.id} className="flex items-center justify-between gap-4 py-3">
                  <div>
                    <p className="font-semibold text-[#0f1f3d] dark:text-slate-100">{m.title}</p>
                    <Badge variant="info">{t(`difficulty.${m.difficulty}`)}</Badge>
                  </div>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => deactivateModule.mutate(m.id)}
                  >
                    {t('adminConsole.unpublish')}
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
