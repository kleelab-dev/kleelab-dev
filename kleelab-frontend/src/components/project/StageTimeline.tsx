import { clsx } from 'clsx';
import type { Stage } from '@/types/api';
import { formatDate, STAGE_STATUS, stageLabel } from './format';
import { Pill } from './Pill';

/** The project's steps, top to bottom, as one thick line that swells at the current one. */
export function StageTimeline({ stages, renderControls, team = false }: { stages: Stage[]; team?: boolean; renderControls?: (stage: Stage) => React.ReactNode }) {
  const ordered = [...stages].sort((a, b) => a.position - b.position);
  return (
    <ol className="relative">
      {ordered.map((stage, index) => {
        const status = STAGE_STATUS[stage.status];
        const live = stage.status === 'in_progress' || stage.status === 'waiting_on_client';
        const controls = renderControls?.(stage);
        return (
          <li key={stage.id} className="relative flex items-stretch gap-5 pb-6 last:pb-0">
            <span aria-hidden className="relative flex w-4 shrink-0 justify-center">
              <span
                className={clsx(
                  'absolute top-0',
                  index < ordered.length - 1 && !live && '-bottom-6',
                  index === 0 && 'rounded-t-full',
                  index === ordered.length - 1 && 'bottom-0 rounded-b-full',
                  live ? 'w-4 rounded-full' : 'w-2',
                  live && index < ordered.length - 1 && 'bottom-[-22px]',
                  stage.status === 'done' && 'bg-cobalt',
                  stage.status === 'in_progress' && 'bg-cobalt',
                  stage.status === 'waiting_on_client' && 'bg-sun',
                  stage.status === 'upcoming' && 'bg-grid',
                )}
              />
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className={clsx('font-semibold', stage.status === 'upcoming' && 'text-muted')}>{stage.name}</h3>
                {stage.status !== 'upcoming' && <Pill tone={status.tone.replace(/border-\S+/, '')}>{stageLabel(stage.status, team)}</Pill>}
              </div>
              {stage.description && <p className="mt-1 text-sm leading-6 text-muted">{stage.description}</p>}
              <p className="mt-1 text-xs text-muted">
                {stage.status === 'done' && stage.completed_at
                  ? `Finished ${formatDate(stage.completed_at)}`
                  : stage.due_date
                    ? `Planned for ${formatDate(stage.due_date)}`
                    : 'Date not set yet'}
              </p>
              {controls != null && controls !== false && <div className="mt-3">{controls}</div>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
