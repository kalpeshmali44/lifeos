"use client";

import { useEffect, useMemo, useState } from "react";
import {
  apiGet,
  apiPut,
  apiDelete,
} from "@/lib/api";

type Task = {
  id: number;
  title: string;
  due_date: string;
  priority: string;
  completed: boolean;
  project_id?: number | null;
};

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] =
    useState("All");
  const [statusFilter, setStatusFilter] =
    useState("All");
  const [error, setError] = useState("");

  // =========================================================
  // LOAD TASKS
  // =========================================================

  async function loadTasks(showRefresh = false) {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await apiGet("/tasks");

      const data = await response.json();

      setTasks(data);
    } catch (error) {
      console.error(
        "Task loading error:",
        error
      );

      setError(
        "Unable to load tasks. Make sure the backend is running."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  // =========================================================
  // TOGGLE TASK
  // =========================================================

  async function toggleTask(task: Task) {
    try {
      setError("");

      const response = await apiPut(
        `/tasks/${task.id}`,
        {
          completed: !task.completed,
        }
      );

      const updatedTask =
        await response.json();

      setTasks((currentTasks) =>
        currentTasks.map((item) =>
          item.id === updatedTask.id
            ? updatedTask
            : item
        )
      );
    } catch (error) {
      console.error(
        "Task update error:",
        error
      );

      setError(
        "Unable to update the task."
      );
    }
  }

  // =========================================================
  // DELETE TASK
  // =========================================================

  async function deleteTask(id: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");

      await apiDelete(
        `/tasks/${id}`
      );

      setTasks((currentTasks) =>
        currentTasks.filter(
          (task) => task.id !== id
        )
      );
    } catch (error) {
      console.error(
        "Task deletion error:",
        error
      );

      setError(
        "Unable to delete the task."
      );
    }
  }

  // =========================================================
  // INITIAL LOAD
  // =========================================================

  useEffect(() => {
    loadTasks();
  }, []);

  // =========================================================
  // FILTER TASKS
  // =========================================================

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesSearch =
        task.title
          .toLowerCase()
          .includes(
            search.toLowerCase()
          );

      const matchesPriority =
        priorityFilter === "All" ||
        task.priority.toLowerCase() ===
          priorityFilter.toLowerCase();

      const matchesStatus =
        statusFilter === "All" ||
        (
          statusFilter === "Completed" &&
          task.completed
        ) ||
        (
          statusFilter === "Pending" &&
          !task.completed
        );

      return (
        matchesSearch &&
        matchesPriority &&
        matchesStatus
      );
    });
  }, [
    tasks,
    search,
    priorityFilter,
    statusFilter,
  ]);

  // =========================================================
  // STATISTICS
  // =========================================================

  const totalTasks = tasks.length;

  const completedTasks =
    tasks.filter(
      (task) => task.completed
    ).length;

  const pendingTasks =
    tasks.filter(
      (task) => !task.completed
    ).length;

  const highPriorityTasks =
    tasks.filter(
      (task) =>
        task.priority.toLowerCase() ===
          "high" &&
        !task.completed
    ).length;

  const completionPercentage =
    totalTasks > 0
      ? Math.round(
          (completedTasks /
            totalTasks) *
            100
        )
      : 0;

  // =========================================================
  // PRIORITY STYLES
  // =========================================================

  function getPriorityClasses(
    priority: string
  ) {
    switch (
      priority.toLowerCase()
    ) {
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

  function getPriorityDot(
    priority: string
  ) {
    switch (
      priority.toLowerCase()
    ) {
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

  // =========================================================
  // PAGE
  // =========================================================

  return (
    <main className="min-h-screen px-5 py-8 md:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">

        {/* ===================================================
            HEADER
        =================================================== */}

        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">

          <div>

            <div className="mb-3 flex items-center gap-2">

              <span className="lifeos-status-dot" />

              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                LifeOS / Tasks
              </span>

            </div>

            <h1 className="lifeos-gradient-text text-4xl font-bold tracking-tight md:text-5xl">
              Tasks
            </h1>

            <p className="mt-2 max-w-xl text-sm text-slate-500 md:text-base">
              Manage your work, priorities, and
              daily execution from one place.
            </p>

          </div>

          <div className="flex flex-wrap gap-3">

            <button
              onClick={() =>
                loadTasks(true)
              }
              disabled={refreshing}
              className="rounded-xl border border-slate-200 bg-white/80 px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:border-indigo-200 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {refreshing
                ? "Refreshing..."
                : "↻ Refresh"}
            </button>

            <button
              onClick={() => {
                window.location.href =
                  "/";
              }}
              className="lifeos-button"
            >
              Dashboard
            </button>

          </div>

        </div>

        {/* ===================================================
            ERROR
        =================================================== */}

        {error && (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50/80 px-5 py-4 text-sm text-red-600 shadow-sm">
            {error}
          </div>
        )}

        {/* ===================================================
            STATS
        =================================================== */}

        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">

          {/* Total */}

          <div className="lifeos-card p-5">

            <div className="flex items-center justify-between">

              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Total
              </span>

              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-lg text-indigo-600">
                ✓
              </span>

            </div>

            <p className="mt-4 text-3xl font-bold text-slate-900">
              {totalTasks}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              All tasks
            </p>

          </div>

          {/* Pending */}

          <div className="lifeos-card p-5">

            <div className="flex items-center justify-between">

              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Pending
              </span>

              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-lg text-amber-600">
                ◷
              </span>

            </div>

            <p className="mt-4 text-3xl font-bold text-slate-900">
              {pendingTasks}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Still to do
            </p>

          </div>

          {/* Completed */}

          <div className="lifeos-card p-5">

            <div className="flex items-center justify-between">

              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Completed
              </span>

              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-lg text-emerald-600">
                ✓
              </span>

            </div>

            <p className="mt-4 text-3xl font-bold text-slate-900">
              {completedTasks}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              {completionPercentage}%
              {" "}completion
            </p>

          </div>

          {/* High Priority */}

          <div className="lifeos-card p-5">

            <div className="flex items-center justify-between">

              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                High Priority
              </span>

              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-lg text-red-600">
                !
              </span>

            </div>

            <p className="mt-4 text-3xl font-bold text-slate-900">
              {highPriorityTasks}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Need attention
            </p>

          </div>

        </div>

        {/* ===================================================
            PROGRESS
        =================================================== */}

        <div className="lifeos-card mt-6 p-5">

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

            <div>

              <p className="text-sm font-semibold text-slate-900">
                Overall progress
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {completedTasks} of{" "}
                {totalTasks} tasks completed
              </p>

            </div>

            <span className="text-sm font-bold text-indigo-600">
              {completionPercentage}%
            </span>

          </div>

          <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">

            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 transition-all duration-500"
              style={{
                width: `${completionPercentage}%`,
              }}
            />

          </div>

        </div>

        {/* ===================================================
            FILTERS
        =================================================== */}

        <div className="lifeos-card mt-6 p-4">

          <div className="flex flex-col gap-4 lg:flex-row lg:items-center">

            {/* Search */}

            <div className="relative flex-1">

              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                ⌕
              </span>

              <input
                type="text"
                placeholder="Search tasks..."
                value={search}
                onChange={(event) =>
                  setSearch(
                    event.target.value
                  )
                }
                className="w-full rounded-xl border border-slate-200 bg-white/70 py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:ring-4 focus:ring-indigo-500/10"
              />

            </div>

            {/* Priority */}

            <div className="flex flex-wrap gap-2">

              {[
                "All",
                "High",
                "Medium",
                "Low",
              ].map(
                (priority) => (
                  <button
                    key={priority}
                    onClick={() =>
                      setPriorityFilter(
                        priority
                      )
                    }
                    className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold transition ${
                      priorityFilter ===
                      priority
                        ? "bg-slate-900 text-white shadow-sm"
                        : "border border-slate-200 bg-white/70 text-slate-600 hover:border-indigo-200 hover:text-indigo-600"
                    }`}
                  >
                    {priority}
                  </button>
                )
              )}

            </div>

            {/* Status */}

            <div className="flex rounded-xl border border-slate-200 bg-white/60 p-1">

              {[
                "All",
                "Pending",
                "Completed",
              ].map(
                (status) => (
                  <button
                    key={status}
                    onClick={() =>
                      setStatusFilter(
                        status
                      )
                    }
                    className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                      statusFilter ===
                      status
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {status}
                  </button>
                )
              )}

            </div>

          </div>

        </div>

        {/* ===================================================
            TASK LIST
        =================================================== */}

        <div className="lifeos-card mt-6 overflow-hidden">

          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 md:px-6">

            <div>

              <h2 className="text-lg font-bold text-slate-900">
                Your tasks
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Showing{" "}
                {filteredTasks.length}{" "}
                of{" "}
                {tasks.length} tasks
              </p>

            </div>

            {(search ||
              priorityFilter !==
                "All" ||
              statusFilter !==
                "All") && (
              <button
                onClick={() => {
                  setSearch("");
                  setPriorityFilter(
                    "All"
                  );
                  setStatusFilter(
                    "All"
                  );
                }}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
              >
                Clear filters
              </button>
            )}

          </div>

          {/* Loading */}

          {loading ? (

            <div className="space-y-3 p-5 md:p-6">

              {[1, 2, 3, 4].map(
                (item) => (
                  <div
                    key={item}
                    className="animate-pulse rounded-2xl border border-slate-100 bg-white/50 p-5"
                  >

                    <div className="flex items-center gap-4">

                      <div className="h-6 w-6 rounded-full bg-slate-200" />

                      <div className="flex-1">

                        <div className="h-4 w-2/5 rounded bg-slate-200" />

                        <div className="mt-2 h-3 w-1/4 rounded bg-slate-100" />

                      </div>

                    </div>

                  </div>
                )
              )}

            </div>

          ) : filteredTasks.length ===
            0 ? (

            /* Empty */

            <div className="px-6 py-16 text-center">

              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-2xl text-indigo-500">
                ✓
              </div>

              <h3 className="mt-5 text-lg font-bold text-slate-900">
                {tasks.length ===
                0
                  ? "No tasks yet"
                  : "No matching tasks"}
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                {tasks.length ===
                0
                  ? "Create a task from your dashboard and it will appear here."
                  : "Try changing your search or filters to find the task you're looking for."}
              </p>

              {tasks.length ===
                0 && (
                <button
                  onClick={() => {
                    window.location.href =
                      "/";
                  }}
                  className="lifeos-button mt-6"
                >
                  Go to Dashboard
                </button>
              )}

            </div>

          ) : (

            /* Tasks */

            <div className="divide-y divide-slate-100">

              {filteredTasks.map(
                (task) => (

                  <div
                    key={task.id}
                    className="group px-5 py-5 transition hover:bg-white/60 md:px-6"
                  >

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                      <div className="flex min-w-0 items-start gap-4">

                        {/* Checkbox */}

                        <button
                          onClick={() =>
                            toggleTask(
                              task
                            )
                          }
                          aria-label={
                            task.completed
                              ? "Mark task as incomplete"
                              : "Mark task as complete"
                          }
                          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold transition ${
                            task.completed
                              ? "border-indigo-600 bg-indigo-600 text-white shadow-md shadow-indigo-500/20"
                              : "border-slate-300 bg-white text-transparent hover:border-indigo-400 hover:bg-indigo-50"
                          }`}
                        >
                          ✓
                        </button>

                        <div className="min-w-0">

                          <p
                            className={`truncate text-sm font-semibold transition ${
                              task.completed
                                ? "text-slate-400 line-through"
                                : "text-slate-900"
                            }`}
                          >
                            {task.title}
                          </p>

                          <div className="mt-2 flex flex-wrap items-center gap-2">

                            <span className="text-xs text-slate-500">
                              Due{" "}
                              {task.due_date}
                            </span>

                            {task.completed && (
                              <>
                                <span className="text-slate-300">
                                  •
                                </span>

                                <span className="text-xs font-medium text-emerald-600">
                                  Completed
                                </span>
                              </>
                            )}

                          </div>

                        </div>

                      </div>

                      <div className="flex items-center gap-3 sm:shrink-0">

                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${getPriorityClasses(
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

                        <button
                          onClick={() =>
                            deleteTask(
                              task.id
                            )
                          }
                          className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-400 opacity-100 transition hover:bg-red-50 hover:text-red-600 sm:opacity-0 sm:group-hover:opacity-100"
                        >
                          Delete
                        </button>

                      </div>

                    </div>

                  </div>

                )
              )}

            </div>

          )}

        </div>

        {/* ===================================================
            FOOTER
        =================================================== */}

        <div className="mt-6 flex flex-col items-center justify-between gap-2 text-center text-xs text-slate-400 sm:flex-row sm:text-left">

          <p>
            LifeOS Task Management
          </p>

          <p>
            {pendingTasks} pending ·{" "}
            {completedTasks} completed
          </p>

        </div>

      </div>
    </main>
  );
}