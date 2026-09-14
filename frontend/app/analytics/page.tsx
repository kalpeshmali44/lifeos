"use client";

import { useEffect, useState } from "react";
import { apiGet } from "@/lib/api";

type PriorityCounts = {
  High: number;
  Medium: number;
  Low: number;
  [key: string]: number;
};

type ProjectTaskCount = {
  project_id: number;
  project_name: string;
  total_tasks: number;
  completed_tasks: number;
  pending_tasks: number;
};

type RecentTask = {
  id: number;
  title: string;
  due_date: string;
  priority: string;
  completed: boolean;
  project_name: string | null;
};

type AnalyticsData = {
  tasks: {
    total: number;
    completed: number;
    pending: number;
    completion_percentage: number;
    priority_counts: PriorityCounts;
  };

  projects: {
    total: number;
    active: number;
    completed: number;
    task_counts: ProjectTaskCount[];
  };

  documents: {
    total: number;
  };

  recent_tasks: RecentTask[];
};

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  async function loadAnalytics(showRefresh = false) {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await apiGet("/analytics");
      const result = await response.json();

      setData(result);
    } catch (err) {
      console.error(err);

      setError(
        "Could not load analytics. Make sure the backend is running."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    loadAnalytics();
  }, []);

  function getPriorityClasses(priority: string) {
    switch (priority.toLowerCase()) {
      case "high":
        return "border-red-200 bg-red-50 text-red-600";

      case "medium":
        return "border-amber-200 bg-amber-50 text-amber-600";

      case "low":
        return "border-emerald-200 bg-emerald-50 text-emerald-600";

      default:
        return "border-slate-200 bg-slate-50 text-slate-600";
    }
  }

  function getPriorityDot(priority: string) {
    switch (priority.toLowerCase()) {
      case "high":
        return "bg-red-500";

      case "medium":
        return "bg-amber-500";

      case "low":
        return "bg-emerald-500";

      default:
        return "bg-slate-400";
    }
  }

  function priorityIcon(priority: string) {
    switch (priority.toLowerCase()) {
      case "high":
        return "↑";

      case "medium":
        return "→";

      case "low":
        return "↓";

      default:
        return "•";
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen px-5 py-8 md:px-8 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-3 flex items-center gap-2">
            <span className="lifeos-status-dot" />

            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
              LifeOS / Analytics
            </span>
          </div>

          <h1 className="lifeos-gradient-text text-4xl font-bold tracking-tight md:text-5xl">
            Analytics
          </h1>

          <p className="mt-2 text-sm text-slate-500 md:text-base">
            Understanding your productivity at a glance.
          </p>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="lifeos-card animate-pulse p-6"
              >
                <div className="h-3 w-24 rounded bg-slate-200" />

                <div className="mt-5 h-9 w-16 rounded bg-slate-200" />

                <div className="mt-3 h-3 w-28 rounded bg-slate-100" />
              </div>
            ))}
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            {[1, 2].map((item) => (
              <div
                key={item}
                className="lifeos-card animate-pulse p-6"
              >
                <div className="h-5 w-40 rounded bg-slate-200" />

                <div className="mt-2 h-3 w-56 rounded bg-slate-100" />

                <div className="mx-auto mt-10 h-40 w-40 rounded-full border-[16px] border-slate-100" />

                <div className="mt-8 h-12 rounded-xl bg-slate-100" />
              </div>
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (error || !data) {
    return (
      <main className="min-h-screen px-5 py-8 md:px-8 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <div className="mb-3 flex items-center gap-2">
                <span className="lifeos-status-dot" />

                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                  LifeOS / Analytics
                </span>
              </div>

              <h1 className="lifeos-gradient-text text-4xl font-bold tracking-tight md:text-5xl">
                Analytics
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Overview of your LifeOS activity.
              </p>
            </div>

            <button
              onClick={() => loadAnalytics()}
              className="lifeos-button"
            >
              ↻ Retry
            </button>
          </div>

          <div className="mt-8 rounded-2xl border border-red-200 bg-red-50/80 p-6 text-red-700 shadow-sm">
            <p className="font-semibold">
              Analytics unavailable
            </p>

            <p className="mt-1 text-sm">
              {error || "No analytics data available."}
            </p>
          </div>
        </div>
      </main>
    );
  }

  const completionPercentage = Math.max(
    0,
    Math.min(100, data.tasks.completion_percentage)
  );

  return (
    <main className="min-h-screen px-5 py-8 md:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="lifeos-status-dot" />

              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                LifeOS / Analytics
              </span>
            </div>

            <h1 className="lifeos-gradient-text text-4xl font-bold tracking-tight md:text-5xl">
              Analytics
            </h1>

            <p className="mt-2 max-w-xl text-sm text-slate-500 md:text-base">
              Understand your productivity, task progress, projects,
              and overall LifeOS activity.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => loadAnalytics(true)}
              disabled={refreshing}
              className="rounded-xl border border-slate-200 bg-white/80 px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:border-indigo-200 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {refreshing ? "Refreshing..." : "↻ Refresh"}
            </button>

            <button
              onClick={() => {
                window.location.href = "/";
              }}
              className="lifeos-button"
            >
              Dashboard
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

          {/* Total Tasks */}
          <div className="lifeos-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Total Tasks
              </span>

              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-lg text-indigo-600">
                ✓
              </span>
            </div>

            <p className="mt-5 text-3xl font-bold text-slate-900">
              {data.tasks.total}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Tasks in LifeOS
            </p>
          </div>

          {/* Completed */}
          <div className="lifeos-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Completed
              </span>

              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-lg text-emerald-600">
                ✓
              </span>
            </div>

            <p className="mt-5 text-3xl font-bold text-slate-900">
              {data.tasks.completed}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              {completionPercentage}% completion rate
            </p>
          </div>

          {/* Active Projects */}
          <div className="lifeos-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Active Projects
              </span>

              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-lg text-violet-600">
                ◆
              </span>
            </div>

            <p className="mt-5 text-3xl font-bold text-slate-900">
              {data.projects.active}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              of {data.projects.total} total projects
            </p>
          </div>

          {/* Documents */}
          <div className="lifeos-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Documents
              </span>

              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-50 text-lg text-cyan-600">
                ▣
              </span>
            </div>

            <p className="mt-5 text-3xl font-bold text-slate-900">
              {data.documents.total}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Stored documents
            </p>
          </div>
        </div>

        {/* Completion + Priority */}
        <div className="mt-6 grid gap-6 lg:grid-cols-2">

          {/* Completion */}
          <div className="lifeos-card p-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Task Completion
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Your overall task completion rate.
              </p>
            </div>

            <div className="mt-8 flex justify-center">
              <div className="relative flex h-48 w-48 items-center justify-center rounded-full bg-gradient-to-br from-indigo-100 via-violet-100 to-cyan-100">
                <div className="flex h-36 w-36 flex-col items-center justify-center rounded-full bg-white/90 shadow-inner">
                  <span className="lifeos-gradient-text text-4xl font-bold">
                    {completionPercentage}%
                  </span>

                  <span className="mt-1 text-xs font-medium text-slate-500">
                    completed
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
                  Completed
                </p>

                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {data.tasks.completed}
                </p>
              </div>

              <div className="rounded-2xl border border-amber-100 bg-amber-50/70 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-600">
                  Pending
                </p>

                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {data.tasks.pending}
                </p>
              </div>
            </div>
          </div>

          {/* Priority */}
          <div className="lifeos-card p-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Tasks by Priority
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Distribution across your task priorities.
              </p>
            </div>

            <div className="mt-8 space-y-6">
              {Object.entries(data.tasks.priority_counts).map(
                ([priority, count]) => {
                  const percentage =
                    data.tasks.total > 0
                      ? Math.round(
                          (count / data.tasks.total) * 100
                        )
                      : 0;

                  return (
                    <div key={priority}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span
                            className={`flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-bold ${getPriorityClasses(
                              priority
                            )}`}
                          >
                            {priorityIcon(priority)}
                          </span>

                          <span className="text-sm font-semibold text-slate-700">
                            {priority}
                          </span>
                        </div>

                        <div className="text-right">
                          <span className="text-sm font-bold text-slate-900">
                            {count}
                          </span>

                          <span className="ml-2 text-xs text-slate-400">
                            {percentage}%
                          </span>
                        </div>
                      </div>

                      <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-700"
                          style={{
                            width: `${percentage}%`,
                          }}
                        />
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          </div>
        </div>

        {/* Project Analytics */}
        <div className="lifeos-card mt-6 p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Project Analytics
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Track task progress across your projects.
              </p>
            </div>

            <div className="flex gap-4 text-xs">
              <span className="text-slate-500">
                <strong className="text-slate-900">
                  {data.projects.active}
                </strong>{" "}
                active
              </span>

              <span className="text-slate-500">
                <strong className="text-slate-900">
                  {data.projects.completed}
                </strong>{" "}
                completed
              </span>
            </div>
          </div>

          {data.projects.task_counts.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-10 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-xl text-violet-600">
                ◆
              </div>

              <p className="mt-4 font-semibold text-slate-700">
                No project data yet
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Create projects and connect tasks to see project analytics.
              </p>
            </div>
          ) : (
            <div className="mt-7 grid gap-4 md:grid-cols-2">
              {data.projects.task_counts.map((project) => {
                const percentage =
                  project.total_tasks > 0
                    ? Math.round(
                        (project.completed_tasks /
                          project.total_tasks) *
                          100
                      )
                    : 0;

                return (
                  <div
                    key={project.project_id}
                    className="rounded-2xl border border-slate-100 bg-white/60 p-5 transition hover:border-indigo-100 hover:bg-white"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <h3 className="truncate font-semibold text-slate-900">
                          {project.project_name}
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                          {project.completed_tasks} completed
                          {" · "}
                          {project.pending_tasks} pending
                        </p>
                      </div>

                      <span className="shrink-0 text-sm font-bold text-indigo-600">
                        {percentage}%
                      </span>
                    </div>

                    <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 transition-all duration-700"
                        style={{
                          width: `${percentage}%`,
                        }}
                      />
                    </div>

                    <div className="mt-3 flex justify-between text-[11px] text-slate-400">
                      <span>
                        {project.total_tasks} total tasks
                      </span>

                      <span>
                        {percentage === 100
                          ? "Complete"
                          : "In progress"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Tasks */}
        <div className="lifeos-card mt-6 overflow-hidden">
          <div className="border-b border-slate-100 px-6 py-5">
            <h2 className="text-lg font-bold text-slate-900">
              Recent Tasks
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Your latest task activity.
            </p>
          </div>

          {data.recent_tasks.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm text-slate-500">
                No recent tasks available.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/50">
                    <th className="px-6 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Task
                    </th>

                    <th className="px-6 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Project
                    </th>

                    <th className="px-6 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Priority
                    </th>

                    <th className="px-6 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Due
                    </th>

                    <th className="px-6 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Status
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {data.recent_tasks.map((task) => (
                    <tr
                      key={task.id}
                      className="border-b border-slate-100 last:border-0 hover:bg-white/70"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                              task.completed
                                ? "bg-emerald-50 text-emerald-600"
                                : "bg-indigo-50 text-indigo-600"
                            }`}
                          >
                            {task.completed ? "✓" : "○"}
                          </span>

                          <span
                            className={`text-sm font-semibold ${
                              task.completed
                                ? "text-slate-400 line-through"
                                : "text-slate-800"
                            }`}
                          >
                            {task.title}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-500">
                        {task.project_name || "No project"}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${getPriorityClasses(
                            task.priority
                          )}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${getPriorityDot(
                              task.priority
                            )}`}
                          />

                          {task.priority}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-500">
                        {task.due_date}
                      </td>

                      <td className="px-6 py-4">
                        {task.completed ? (
                          <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-600">
                            Completed
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-600">
                            Pending
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-6 flex flex-col items-center justify-between gap-2 text-center text-xs text-slate-400 sm:flex-row">
          <p>
            LifeOS Analytics
          </p>

          <p>
            {data.tasks.completed} completed ·{" "}
            {data.tasks.pending} pending ·{" "}
            {data.projects.active} active projects
          </p>
        </div>
      </div>
    </main>
  );
}