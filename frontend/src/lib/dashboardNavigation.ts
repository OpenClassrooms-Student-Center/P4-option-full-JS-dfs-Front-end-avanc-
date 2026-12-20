export type DashboardView = "list" | "kanban" | "projects";

export type DashboardFilters = {
  view: DashboardView;
  includeCancelled: boolean;
  month: string;
};

/** Normalise les paramètres de navigation du tableau de bord. */
export function readDashboardFilters(params: {
  view?: unknown;
  includeCancelled?: unknown;
  month?: unknown;
}): DashboardFilters {
  return {
    view:
      params.view === "kanban" || params.view === "projects"
        ? params.view
        : "list",

    includeCancelled:
      params.includeCancelled === true ||
      params.includeCancelled === "true",

    month:
      typeof params.month === "string" &&
      /^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(params.month)
        ? params.month
        : new Date().toISOString().slice(0, 7),
  };
}

/** Construit une URL du dashboard avec ou sans tâche sélectionnée. */
export function buildDashboardHref(
  filters: DashboardFilters,
  taskId?: string
): string {
  const { view, includeCancelled, month } =
    readDashboardFilters(filters);

  const params = new URLSearchParams({
    view,
    includeCancelled: String(includeCancelled),
    month,
  });

  if (taskId) {
    params.set("taskId", taskId);
  }

  return `/dashboard?${params.toString()}`;
}