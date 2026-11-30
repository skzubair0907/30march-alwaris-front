import type { ReactNode } from "react";
import { Globe, Handshake, ShieldCheck, Ship } from "lucide-react";
import { useT } from "../i18n/language";

function Pillar({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-border bg-background/60 p-5">
      <span className="shrink-0 text-primary">{icon}</span>
      <div className="min-w-0">
        <div className="font-semibold text-primary">{title}</div>
        <div className="mt-1 text-sm text-muted-foreground">{children}</div>
      </div>
    </div>
  );
}

function Joined({ items }: { items: string[] }) {
  return (
    <span className="flex flex-wrap gap-x-1.5">
      {items.map((item, i) => (
        <span key={item} className="whitespace-nowrap">
          {item}
          {i < items.length - 1 && (
            <span className="ms-1.5 text-ocean-dark">|</span>
          )}
        </span>
      ))}
    </span>
  );
}

export function TeamCard() {
  const team = useT().contact.team;
  const iconClass = "size-9 stroke-[1.5]";

  return (
    <div className="mt-6 overflow-hidden rounded-3xl border border-border bg-card p-7">
      <div className="flex items-center gap-4">
        <Ship className="size-12 shrink-0 text-primary stroke-[1.5]" />
        <div>
          <h3 className="font-display text-3xl font-semibold text-primary">
            {team.title}
          </h3>
          <p className="mt-1 font-display text-lg">
            <span className="text-ocean-dark">{team.taglineA}</span>{" "}
            <span className="text-foreground/80">{team.taglineB}</span>
          </p>
        </div>
      </div>

      <p className="mt-5 text-sm leading-relaxed text-foreground/80">{team.p1}</p>
      <p className="mt-3 text-sm leading-relaxed text-foreground/80">{team.p2}</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        <Pillar icon={<Handshake className={iconClass} />} title={team.commitmentTitle}>
          {team.commitmentText}
        </Pillar>
        <Pillar icon={<ShieldCheck className={iconClass} />} title={team.valuesTitle}>
          <Joined items={team.valuesItems} />
        </Pillar>
        <Pillar icon={<Globe className={iconClass} />} title={team.servicesTitle}>
          <Joined items={team.servicesItems} />
        </Pillar>
        <Pillar icon={<Ship className={iconClass} />} title={team.visionTitle}>
          {team.visionText}
        </Pillar>
      </div>

      <div className="mt-6 flex items-end justify-between gap-4">
        <svg
          viewBox="0 0 160 40"
          className="h-8 w-32 shrink-0"
          aria-hidden="true"
        >
          <path d="M2 34 C 50 6, 100 6, 158 18 C 100 14, 50 18, 2 34 Z" className="fill-ocean-dark" />
          <path d="M2 38 C 50 16, 100 14, 158 22 C 100 22, 50 26, 2 38 Z" className="fill-primary" />
        </svg>
        <p className="font-display text-lg italic text-primary">{team.motto}</p>
      </div>
    </div>
  );
}
