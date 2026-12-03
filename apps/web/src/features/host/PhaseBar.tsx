import type { HostView } from '@listrix/game-engine';
import { Keyboard } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Badge, IconButton, Timer } from '../../ui/index.ts';

export function PhaseBar({
  view,
  serverOffsetMs,
  onHelp,
}: {
  view: HostView;
  serverOffsetMs: number;
  onHelp: () => void;
}) {
  const { t } = useTranslation();
  const shown = view.phase === 'paused' ? (view.paused?.resumePhase ?? view.phase) : view.phase;
  const roundNo = view.round ? view.round.index + 1 : view.roundsPlayed;
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line pb-4">
      <Badge tone={view.phase === 'paused' ? 'warning' : 'accent'}>
        {view.phase === 'paused'
          ? `${t('control.phase.paused')} · ${t(`control.phase.${shown}`)}`
          : t(`control.phase.${shown}`)}
      </Badge>
      {view.round ? (
        <span className="lx-num text-sm text-muted">
          {view.round.tiebreak
            ? t('control.tiebreak')
            : t('control.round', { n: roundNo, total: view.config.rounds })}
        </span>
      ) : null}
      <span className="ml-auto flex items-center gap-3">
        {view.timer ? (
          view.timer.durationMs === null ? (
            <span className="text-sm text-muted">{t('control.unlimited')}</span>
          ) : (
            <Timer
              timer={view.timer}
              serverOffsetMs={serverOffsetMs}
              label={t('control.timer')}
              className="font-display text-2xl font-bold"
            />
          )
        ) : null}
        <IconButton
          label={t('control.help')}
          icon={<Keyboard strokeWidth={1.5} />}
          size="sm"
          onClick={onHelp}
        />
      </span>
    </div>
  );
}
