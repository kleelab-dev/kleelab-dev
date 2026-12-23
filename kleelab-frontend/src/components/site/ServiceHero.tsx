import type { Service } from '@/content/services';
import type { WorkExample } from '@/content/work';
import { ExampleShot } from '@/components/site/ExampleShot';

/** Which example window stands for each service. */
const SHOT_FOR: Record<string, WorkExample['shot']> = {
  websites: 'site',
  shops: 'shop',
  apps: 'portal',
  systems: 'tracker',
};

/** Beside the intro on a service page: the shape of an example project. */
export function ServiceHero({ service }: { service: Service }) {
  return (
    <figure aria-label={`Example project for ${service.name.toLowerCase()}`}>
      <div aria-hidden>
        <ExampleShot shot={SHOT_FOR[service.slug] ?? 'site'} size="lg" url="example.com" />
        <p className="mt-3 text-sm text-paper">An example, not a client project</p>
      </div>
    </figure>
  );
}
