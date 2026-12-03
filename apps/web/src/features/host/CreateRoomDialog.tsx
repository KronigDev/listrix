import { DEFAULT_GAME_CONFIG, type GameConfig } from '@listrix/shared';
import { useMutation, useQuery } from '@tanstack/react-query';
import { ChevronDown } from 'lucide-react';
import { useState, type ReactNode, type SubmitEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router';
import { api } from '../../lib/api.ts';
import { errorMessage } from '../../lib/errors.ts';
import { Button, Dialog, Field, Input, Select, Switch } from '../../ui/index.ts';
import { FormAlert } from '../public/AuthPanel.tsx';
import { ConfigForm, validateConfig, type ConfigErrors } from './ConfigForm.tsx';

export interface SetSummary {
  id: string;
  title: string;
  status: string;
  questionCount: number;
  category?: string | null;
}

export function usePublishedSets() {
  return useQuery({
    queryKey: ['question-sets', 'published'],
    queryFn: async () => (await api.get<{ sets: SetSummary[] }>('/api/question-sets?status=published')).sets,
  });
}

export function CreateRoomDialog({ trigger }: { trigger: ReactNode }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const sets = usePublishedSets();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [setId, setSetId] = useState('');
  const [pin, setPin] = useState('');
  const [spectators, setSpectators] = useState(false);
  const [config, setConfig] = useState<GameConfig>(DEFAULT_GAME_CONFIG);
  const [errors, setErrors] = useState<ConfigErrors>({});
  const [rulesOpen, setRulesOpen] = useState(false);
  const [formErr, setFormErr] = useState<{ name?: string; pin?: string }>({});
  const chosen = setId || sets.data?.[0]?.id || '';

  const create = useMutation({
    mutationFn: (body: unknown) => api.post<{ room: { id: string } }>('/api/rooms', body),
    onSuccess: (r) => {
      setOpen(false);
      void navigate(`/app/rooms/${r.room.id}`);
    },
  });

  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const fe: typeof formErr = {};
    if (!name.trim()) fe.name = t('errors.VALIDATION');
    if (pin && !/^\d{4,12}$/u.test(pin)) fe.pin = t('createRoom.pinHint');
    setFormErr(fe);
    const v = validateConfig(config);
    if (!v.ok) {
      setErrors(v.errors);
      setRulesOpen(true);
      return;
    }
    setErrors({});
    if (Object.keys(fe).length > 0 || !chosen) return;
    create.mutate({
      name: name.trim(),
      questionSetId: chosen,
      config: v.config,
      spectatorsEnabled: spectators,
      ...(pin ? { pin } : {}),
    });
  };

  const noSets = sets.data?.length === 0;
  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
      trigger={trigger}
      title={t('createRoom.title')}
      closeLabel={t('common.close')}
      wide
    >
      {noSets ? (
        <div className="grid gap-3">
          <p className="text-muted">{t('dashboard.noSets')}</p>
          <Link to="/app/sets" className="font-medium text-accent-ink underline">
            {t('dashboard.toSets')}
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="grid gap-5">
          {create.error ? <FormAlert>{errorMessage(t, create.error)}</FormAlert> : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('createRoom.name')} error={formErr.name ?? null}>
              <Input
                value={name}
                maxLength={80}
                placeholder={t('createRoom.namePlaceholder')}
                onChange={(e) => {
                  setName(e.target.value);
                }}
                autoFocus
              />
            </Field>
            <Field label={t('createRoom.set')} hint={t('createRoom.setHint')}>
              <Select
                value={chosen}
                onChange={(e) => {
                  setSetId(e.target.value);
                }}
                options={(sets.data ?? []).map((s) => ({
                  value: s.id,
                  label: `${s.title} (${String(s.questionCount)})`,
                }))}
              />
            </Field>
            <Field label={t('createRoom.pin')} hint={t('createRoom.pinHint')} error={formErr.pin ?? null}>
              <Input
                value={pin}
                inputMode="numeric"
                maxLength={12}
                onChange={(e) => {
                  setPin(e.target.value.replace(/\D/gu, ''));
                }}
                className="font-mono tracking-widest"
              />
            </Field>
            <div className="self-center">
              <Switch
                checked={spectators}
                onCheckedChange={setSpectators}
                label={t('createRoom.spectators')}
                hint={t('createRoom.spectatorsHint')}
              />
            </div>
          </div>
          <div className="grid gap-3">
            <button
              type="button"
              aria-expanded={rulesOpen}
              onClick={() => {
                setRulesOpen((o) => !o);
              }}
              className="flex items-center justify-between rounded-sm py-1 text-left"
            >
              <span className="grid">
                <span className="font-semibold">{t('createRoom.rules')}</span>
                <span className="text-sm text-muted">
                  {Object.keys(errors).length ? t('createRoom.fixErrors') : t('createRoom.rulesHint')}
                </span>
              </span>
              <ChevronDown
                aria-hidden
                strokeWidth={1.5}
                className={rulesOpen ? 'size-5 rotate-180 text-muted' : 'size-5 text-muted'}
              />
            </button>
            <div hidden={!rulesOpen}>
              <ConfigForm value={config} onChange={setConfig} errors={errors} />
            </div>
          </div>
          <div className="flex justify-end gap-2 border-t border-line pt-4">
            <Button
              onClick={() => {
                setOpen(false);
              }}
            >
              {t('common.cancel')}
            </Button>
            <Button type="submit" variant="primary" busy={create.isPending}>
              {t('createRoom.submit')}
            </Button>
          </div>
        </form>
      )}
    </Dialog>
  );
}
