import type { Results } from '@listrix/game-engine';
import { motion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { Avatar, cx } from '../../ui/index.ts';
import { StandingsList } from './StageStandings.tsx';
import { EASE_OUT, useStageEnv } from './stageEnv.ts';

/**
 * Siegerdarstellung: erst die Sieger-Schilder, dann gestaffelt der Endstand. Kein Konfetti – das Schild trägt.
 */
export function StageWinner({ results }: { results: Results }) {
  const { t } = useTranslation();
  const { variant, reduced } = useStageEnv();
  const display = variant === 'display';
  const winners = results.ranking.filter((r) => results.winners.includes(r.playerId));
  const rest = results.ranking.filter((r) => !results.winners.includes(r.playerId));
  const first = winners[0];
  const title = winners.length === 1 && first ? t('stage.winner', { name: first.name }) : t('stage.winners');
  return (
    <section
      className={cx(
        'grid w-full',
        display ? 'h-full grid-cols-[minmax(0,1fr)_minmax(0,620px)] items-center gap-16' : 'gap-6',
      )}
    >
      <motion.div
        className="grid content-center justify-items-start gap-6"
        initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
        animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1 }}
        transition={{ duration: reduced ? 0.2 : 0.4, ease: EASE_OUT }}
      >
        <h2
          className={cx(
            'font-display font-bold text-balance',
            display ? 'text-[104px] leading-[1.02]' : 'text-4xl leading-tight md:text-6xl',
          )}
        >
          {title}
        </h2>
        <ul className={cx('flex flex-wrap', display ? 'gap-4' : 'gap-2')}>
          {winners.map((w) => (
            <li
              key={w.playerId}
              className={cx(
                'lx-plate flex items-center border-white text-ink',
                display ? 'h-[120px] gap-6 pr-9 pl-4' : 'h-14 gap-3 pr-4 pl-2',
              )}
            >
              <Avatar seed={w.avatarSeed} name={w.name} size={display ? 88 : 40} />
              <span className={cx('font-semibold', display ? 'text-[40px]' : 'text-lg')}>{w.name}</span>
              <span
                className={cx(
                  'lx-num font-display font-semibold text-accent-ink',
                  display ? 'text-[52px]' : 'text-xl',
                )}
              >
                {t('stage.score', { count: w.score })}
              </span>
            </li>
          ))}
        </ul>
      </motion.div>
      {rest.length > 0 ? <StandingsList ranking={rest} delay={0.35} label={t('stage.final')} /> : null}
    </section>
  );
}
