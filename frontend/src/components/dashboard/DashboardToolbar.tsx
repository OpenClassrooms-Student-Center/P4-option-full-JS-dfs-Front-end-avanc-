"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { buildDashboardHref, type DashboardView } from "@/lib/dashboardNavigation";
export type { DashboardView } from "@/lib/dashboardNavigation";

type DashboardToolbarProps = {
  view: DashboardView;
  includeCancelled: boolean;
  month: string;
};

const views = [
  { value: "list", label: "Liste" },
  { value: "kanban", label: "Kanban" },
  { value: "projects", label: "Par projet" },
] as const;

export default function DashboardToolbar({
  view,
  includeCancelled,
  month,
}: DashboardToolbarProps) {
  const router = useRouter();

  function buildUrl(
    selectedView: DashboardView,
    showCancelled: boolean,
    selectedMonth: string
  ) {
    return buildDashboardHref({
      view: selectedView,
      includeCancelled: showCancelled,
      month: selectedMonth,
    });
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-5">
      <nav
        aria-label="Modes d'affichage des tâches"
        className="flex flex-wrap gap-2"
      >
        {views.map(({ value, label }) => (
          <Link
            key={value}
            href={buildUrl(value, includeCancelled, month)}
            aria-current={view === value ? "page" : undefined}
            className={`rounded-md px-4 py-2 text-sm font-medium ${
              view === value
                ? "bg-abricot-light text-abricot-link"
                : "bg-surface text-ink hover:bg-abricot-light"
            }`}
          >
            {label}
          </Link>
        ))}
      </nav>

      <div className="flex flex-wrap items-center gap-4">
        {view === "kanban" && (
          <label className="flex items-center gap-2 text-sm">
            Mois
            <input
              type="month"
              value={month}
              onChange={(event) => {
                if (event.target.value) {
                  router.replace(
                    buildUrl(view, includeCancelled, event.target.value)
                  );
                }
              }}
              className="rounded-md border border-field-border bg-surface p-2"
            />
          </label>
        )}

        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={includeCancelled}
            onChange={(event) => {
              router.replace(
                buildUrl(view, event.target.checked, month)
              );
            }}
            className="size-4 accent-abricot"
          />
          Afficher les tâches annulées
        </label>
      </div>
    </div>
  );
}