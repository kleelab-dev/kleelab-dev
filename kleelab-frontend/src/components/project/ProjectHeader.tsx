import Link from 'next/link';
import { ArrowTopRightOnSquareIcon } from '@heroicons/react/24/outline';
import { buttonClass } from '@/components/ui/Button';
import type { ProjectDetail } from '@/types/api';
import { formatDate, PROJECT_STATUS } from './format';
import { Pill, Progress } from './Pill';

/** `backHref` is optional: without it there is no back link (for example when there is nothing to go back to). */
export function ProjectHeader({ project, backHref, backLabel }: { project: ProjectDetail; backHref?: string; backLabel?: string }) {
  const done = project.stages.filter((s) => s.status === 'done').length;
  const status = PROJECT_STATUS[project.status];
  return (
    <header className="on-ink rounded-tl-[64px] bg-cobalt px-6 pb-8 pt-9 text-paper sm:rounded-tl-[112px] sm:px-12 sm:pb-11 sm:pt-12">
      {backHref && (
        <Link href={backHref} className="-my-3.5 flex min-h-11 w-fit items-center text-sm font-semibold text-paper underline-offset-4 hover:underline">
          ← {backLabel}
        </Link>
      )}
      <div className={`${backHref ? 'mt-4 ' : ''}flex flex-wrap items-start justify-between gap-6`}>
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold">{project.reference}</span>
            <Pill tone={status.tone}>{status.label}</Pill>
          </div>
          <h1 className="mt-2 break-words font-display text-4xl font-semibold leading-none sm:text-6xl">{project.title}</h1>
          {project.summary && <p className="mt-3 leading-7 text-paper/90">{project.summary}</p>}
        </div>
        {project.live_url && (
          <a href={project.live_url} target="_blank" rel="noopener noreferrer" className={buttonClass('paper')}>
            View live site <ArrowTopRightOnSquareIcon className="h-4 w-4" />
          </a>
        )}
      </div>
      <div className="mt-8 grid gap-5 sm:grid-cols-[1fr_auto_auto] sm:items-end sm:gap-8">
        <Progress done={done} total={project.stages.length} onBlue />
        <Meta label="Started" value={formatDate(project.start_date)} />
        <Meta label="Finish by" value={formatDate(project.target_date)} />
      </div>
    </header>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-sm text-paper/80">{label}</p>
      <p className="font-semibold">{value}</p>
    </div>
  );
}
