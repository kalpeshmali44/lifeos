"use client";

import { useEffect, useMemo, useState } from "react";
import { apiGet, apiPut } from "@/lib/api";

type Task = {
  id: number;
  title: string;
  due_date: string;
  priority: string;
  completed: boolean;
  project_id: number | null;
};

type Project = {
  id: number;
  name: string;
};

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const WEEK_DAYS = [
  "Sun",
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
];

export default function CalendarPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);

  const [currentDate, setCurrentDate] = useState(
    new Date()
  );

  const [selectedDate, setSelectedDate] =
    useState<Date | null>(null);

  const [selectedTask, setSelectedTask] =
    useState<Task | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ==========================================
  // LOAD TASKS
  // ==========================================

  async function loadTasks() {
    try {
      setLoading(true);
      setError("");

      const response = await apiGet("/tasks");
      const data = await response.json();

      setTasks(data);
    } catch (err) {
      console.error(
        "Calendar task loading error:",
        err
      );

      setError(
        "Unable to load tasks from LifeOS."
      );
    } finally {
      setLoading(false);
    }
  }

  // ==========================================
  // LOAD PROJECTS
  // ==========================================

  async function loadProjects() {
    try {
      const response = await apiGet("/projects");
      const data = await response.json();

      setProjects(data);
    } catch (err) {
      console.error(
        "Calendar project loading error:",
        err
      );
    }
  }

  // ==========================================
  // INITIAL LOAD
  // ==========================================

  useEffect(() => {
    loadTasks();
    loadProjects();
  }, []);

  // ==========================================
  // DATE HELPERS
  // ==========================================

  function normalizeDateString(
    value: string
  ) {
    if (!value) {
      return null;
    }

    const cleaned = value
      .trim()
      .replace(/\//g, "-");

    const parts = cleaned.split("-");

    if (parts.length !== 3) {
      return null;
    }

    let year = 0;
    let month = 0;
    let day = 0;

    // YYYY-MM-DD
    if (parts[0].length === 4) {
      year = Number(parts[0]);
      month = Number(parts[1]);
      day = Number(parts[2]);
    } else {
      // DD-MM-YYYY
      if (parts[2].length === 4) {
        day = Number(parts[0]);
        month = Number(parts[1]);
        year = Number(parts[2]);
      } else {
        return null;
      }
    }

    if (
      !year ||
      !month ||
      !day ||
      month < 1 ||
      month > 12 ||
      day < 1 ||
      day > 31
    ) {
      return null;
    }

    return new Date(
      year,
      month - 1,
      day
    );
  }

  function dateKey(date: Date) {
    const year = date.getFullYear();

    const month = String(
      date.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
      date.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  function isSameDay(
    first: Date,
    second: Date
  ) {
    return (
      first.getFullYear() ===
        second.getFullYear() &&
      first.getMonth() ===
        second.getMonth() &&
      first.getDate() ===
        second.getDate()
    );
  }

  function isToday(date: Date) {
    return isSameDay(
      date,
      new Date()
    );
  }

  // ==========================================
  // CALENDAR DAYS
  // ==========================================

  const calendarDays = useMemo(() => {
    const year =
      currentDate.getFullYear();

    const month =
      currentDate.getMonth();

    const firstDay = new Date(
      year,
      month,
      1
    );

    const lastDay = new Date(
      year,
      month + 1,
      0
    );

    const firstWeekday =
      firstDay.getDay();

    const daysInMonth =
      lastDay.getDate();

    const days: Date[] = [];

    // Previous month filler
    for (
      let index = firstWeekday;
      index > 0;
      index--
    ) {
      days.push(
        new Date(
          year,
          month,
          1 - index
        )
      );
    }

    // Current month
    for (
      let day = 1;
      day <= daysInMonth;
      day++
    ) {
      days.push(
        new Date(
          year,
          month,
          day
        )
      );
    }

    // Next month filler
    const remaining =
      7 - (days.length % 7);

    if (remaining < 7) {
      for (
        let day = 1;
        day <= remaining;
        day++
      ) {
        days.push(
          new Date(
            year,
            month + 1,
            day
          )
        );
      }
    }

    return days;
  }, [currentDate]);

  // ==========================================
  // TASK LOOKUP
  // ==========================================

  const tasksByDate = useMemo(() => {
    const map: Record<
      string,
      Task[]
    > = {};

    tasks.forEach((task) => {
      const date =
        normalizeDateString(
          task.due_date
        );

      if (!date) {
        return;
      }

      const key = dateKey(date);

      if (!map[key]) {
        map[key] = [];
      }

      map[key].push(task);
    });

    return map;
  }, [tasks]);

  // ==========================================
  // SELECTED DATE TASKS
  // ==========================================

  const selectedDateTasks =
    selectedDate
      ? tasksByDate[
          dateKey(selectedDate)
        ] || []
      : [];

  // ==========================================
  // PROJECT NAME
  // ==========================================

  function getProjectName(
    projectId: number | null
  ) {
    if (!projectId) {
      return null;
    }

    const project = projects.find(
      (item) =>
        item.id === projectId
    );

    return (
      project?.name || null
    );
  }

  // ==========================================
  // NAVIGATION
  // ==========================================

  function goBack() {
    setCurrentDate(
      new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() - 1,
        1
      )
    );
  }

  function goForward() {
    setCurrentDate(
      new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() + 1,
        1
      )
    );
  }

  function goToday() {
    const today = new Date();

    setCurrentDate(
      new Date(
        today.getFullYear(),
        today.getMonth(),
        1
      )
    );

    setSelectedDate(today);
  }

  // ==========================================
  // MARK TASK COMPLETE
  // ==========================================

  async function toggleTask(
    task: Task
  ) {
    try {
      await apiPut(
        `/tasks/${task.id}`,
        {
          title: task.title,
          due_date: task.due_date,
          priority: task.priority,
          completed:
            !task.completed,
          project_id:
            task.project_id,
        }
      );

      await loadTasks();

      setSelectedTask(null);
    } catch (err) {
      console.error(
        "Task update error:",
        err
      );

      alert(
        "Unable to update this task."
      );
    }
  }

  // ==========================================
  // TASK COUNTS
  // ==========================================

  const totalTasks =
    tasks.length;

  const completedTasks =
    tasks.filter(
      (task) => task.completed
    ).length;

  const pendingTasks =
    tasks.filter(
      (task) => !task.completed
    ).length;

  const overdueTasks =
    tasks.filter((task) => {
      if (task.completed) {
        return false;
      }

      const due =
        normalizeDateString(
          task.due_date
        );

      if (!due) {
        return false;
      }

      const today = new Date();

      today.setHours(
        0,
        0,
        0,
        0
      );

      due.setHours(
        0,
        0,
        0,
        0
      );

      return due < today;
    }).length;

  // ==========================================
  // PRIORITY STYLE
  // ==========================================

  function priorityClasses(
    priority: string
  ) {
    if (priority === "High") {
      return {
        badge:
          "bg-red-50 text-red-600",
        dot: "bg-red-500",
      };
    }

    if (priority === "Medium") {
      return {
        badge:
          "bg-amber-50 text-amber-600",
        dot: "bg-amber-500",
      };
    }

    return {
      badge:
        "bg-emerald-50 text-emerald-600",
      dot: "bg-emerald-500",
    };
  }

  // ==========================================
  // GO TO PAGE
  // ==========================================

  function goTo(path: string) {
    window.location.href = path;
  }

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <main className="min-h-screen p-6 md:p-10">
        <div className="mx-auto max-w-7xl">
          <div className="animate-pulse">
            <div className="h-8 w-48 rounded-lg bg-slate-200" />

            <div className="mt-3 h-4 w-72 rounded bg-slate-200" />

            <div className="mt-8 h-[650px] rounded-3xl bg-white shadow-sm" />
          </div>
        </div>
      </main>
    );
  }

  // ==========================================
  // MAIN
  // ==========================================

  return (
    <main className="min-h-screen p-5 md:p-8 lg:p-10">
      <div className="mx-auto max-w-7xl">

        {/* ======================================
            HEADER
        ====================================== */}

        <section className="mb-8">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">

            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600">
                <span className="h-2 w-2 rounded-full bg-indigo-500" />
                LifeOS Calendar
              </div>

              <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
                Calendar
              </h1>

              <p className="mt-2 text-sm text-slate-500 md:text-base">
                Plan your tasks and keep track of important deadlines.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() =>
                  goTo("/")
                }
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:text-indigo-600"
              >
                ← Dashboard
              </button>

              <button
                onClick={() =>
                  goTo("/tasks")
                }
                className="lifeos-button"
              >
                Manage Tasks
              </button>
            </div>
          </div>
        </section>

        {/* ======================================
            ERROR
        ====================================== */}

        {error && (
          <div className="mb-6 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm font-medium text-red-600">
            {error}
          </div>
        )}

        {/* ======================================
            SUMMARY CARDS
        ====================================== */}

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

          <div className="lifeos-card p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-xl">
                📋
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Total
                </p>

                <p className="mt-1 text-2xl font-bold text-slate-900">
                  {totalTasks}
                </p>
              </div>
            </div>
          </div>

          <div className="lifeos-card p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-xl">
                ✓
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Completed
                </p>

                <p className="mt-1 text-2xl font-bold text-slate-900">
                  {completedTasks}
                </p>
              </div>
            </div>
          </div>

          <div className="lifeos-card p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-xl">
                ⏳
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Pending
                </p>

                <p className="mt-1 text-2xl font-bold text-slate-900">
                  {pendingTasks}
                </p>
              </div>
            </div>
          </div>

          <div className="lifeos-card p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-red-50 text-xl">
                🔥
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Overdue
                </p>

                <p className="mt-1 text-2xl font-bold text-slate-900">
                  {overdueTasks}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ======================================
            CALENDAR
        ====================================== */}

        <section className="lifeos-card mt-6 overflow-hidden">

          {/* Calendar Toolbar */}

          <div className="border-b border-slate-100 p-5 md:p-6">
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">

              <div>
                <div className="flex items-center gap-3">

                  <h2 className="text-2xl font-bold text-slate-900">
                    {
                      MONTH_NAMES[
                        currentDate.getMonth()
                      ]
                    }{" "}
                    {currentDate.getFullYear()}
                  </h2>

                  <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-indigo-600">
                    {tasksByDate[
                      dateKey(
                        currentDate
                      )
                    ]
                      ? "Active"
                      : "Planning"}
                  </span>
                </div>

                <p className="mt-1 text-xs text-slate-400">
                  Click any date to view scheduled tasks.
                </p>
              </div>

              <div className="flex items-center gap-2">

                <button
                  onClick={goToday}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                >
                  Today
                </button>

                <button
                  onClick={goBack}
                  aria-label="Previous month"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-lg text-slate-500 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                >
                  ‹
                </button>

                <button
                  onClick={goForward}
                  aria-label="Next month"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-lg text-slate-500 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                >
                  ›
                </button>

              </div>
            </div>
          </div>

          {/* Weekday Header */}

          <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50/70">
            {WEEK_DAYS.map(
              (day) => (
                <div
                  key={day}
                  className="px-2 py-3 text-center text-[10px] font-bold uppercase tracking-wider text-slate-400 md:px-4"
                >
                  {day}
                </div>
              )
            )}
          </div>

          {/* Calendar Grid */}

          <div className="grid grid-cols-7">
            {calendarDays.map(
              (date, index) => {
                const key =
                  dateKey(date);

                const dayTasks =
                  tasksByDate[key] ||
                  [];

                const isCurrentMonth =
                  date.getMonth() ===
                  currentDate.getMonth();

                const today =
                  isToday(date);

                const selected =
                  selectedDate
                    ? isSameDay(
                        date,
                        selectedDate
                      )
                    : false;

                return (
                  <button
                    key={`${key}-${index}`}
                    onClick={() =>
                      setSelectedDate(
                        date
                      )
                    }
                    className={`group relative min-h-[110px] border-b border-r border-slate-100 p-2 text-left transition md:min-h-[145px] md:p-3 ${
                      isCurrentMonth
                        ? "bg-white"
                        : "bg-slate-50/60"
                    } ${
                      selected
                        ? "bg-indigo-50/50"
                        : "hover:bg-slate-50"
                    }`}
                  >

                    {/* Date */}

                    <div className="flex items-center justify-between">

                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                          today
                            ? "bg-indigo-600 text-white shadow-sm"
                            : isCurrentMonth
                            ? "text-slate-700"
                            : "text-slate-300"
                        }`}
                      >
                        {date.getDate()}
                      </span>

                      {dayTasks.length >
                        0 && (
                        <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[8px] font-bold text-slate-500">
                          {dayTasks.length}
                        </span>
                      )}

                    </div>

                    {/* Tasks */}

                    <div className="mt-2 space-y-1">

                      {dayTasks
                        .slice(0, 3)
                        .map(
                          (task) => {
                            const styles =
                              priorityClasses(
                                task.priority
                              );

                            return (
                              <div
                                key={
                                  task.id
                                }
                                onClick={(
                                  event
                                ) => {
                                  event.stopPropagation();

                                  setSelectedTask(
                                    task
                                  );
                                }}
                                className={`truncate rounded-lg px-2 py-1 text-[9px] font-semibold transition md:text-[10px] ${
                                  task.completed
                                    ? "bg-slate-100 text-slate-400 line-through"
                                    : `${styles.badge} hover:opacity-80`
                                }`}
                              >

                                <span className="mr-1">
                                  {task.completed
                                    ? "✓"
                                    : "•"}
                                </span>

                                {
                                  task.title
                                }

                              </div>
                            );
                          }
                        )}

                      {dayTasks.length >
                        3 && (
                        <div className="px-2 text-[9px] font-semibold text-slate-400">
                          +
                          {dayTasks.length -
                            3}{" "}
                          more
                        </div>
                      )}

                    </div>
                  </button>
                );
              }
            )}
          </div>

          {/* Calendar Legend */}

          <div className="flex flex-wrap gap-5 border-t border-slate-100 px-5 py-4 md:px-6">

            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500" />

              <span className="text-[10px] font-semibold text-slate-500">
                High priority
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />

              <span className="text-[10px] font-semibold text-slate-500">
                Medium priority
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />

              <span className="text-[10px] font-semibold text-slate-500">
                Low priority
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="flex h-2.5 w-2.5 items-center justify-center rounded-full bg-indigo-600 text-[6px] text-white">
                •
              </span>

              <span className="text-[10px] font-semibold text-slate-500">
                Today
              </span>
            </div>

          </div>
        </section>

        {/* ======================================
            SELECTED DATE
        ====================================== */}

        <section className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">

          {/* Date Tasks */}

          <div className="lifeos-card overflow-hidden">

            <div className="border-b border-slate-100 px-6 py-5">

              <div className="flex items-center justify-between">

                <div>

                  <p className="text-xs font-bold uppercase tracking-wider text-indigo-500">
                    Daily Schedule
                  </p>

                  <h2 className="mt-1 text-xl font-bold text-slate-900">
                    {selectedDate
                      ? selectedDate.toLocaleDateString(
                          "en-US",
                          {
                            weekday:
                              "long",
                            month:
                              "long",
                            day: "numeric",
                            year: "numeric",
                          }
                        )
                      : "Select a date"}
                  </h2>

                </div>

                <div className="text-2xl">
                  📅
                </div>

              </div>
            </div>

            <div className="p-6">

              {!selectedDate ? (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center">

                  <div className="text-3xl">
                    👆
                  </div>

                  <p className="mt-3 font-semibold text-slate-700">
                    Select a date
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    Choose a day on the calendar to see its tasks.
                  </p>

                </div>
              ) : selectedDateTasks.length ===
                0 ? (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center">

                  <div className="text-3xl">
                    ✨
                  </div>

                  <p className="mt-3 font-semibold text-slate-700">
                    No tasks scheduled
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    This day is currently free.
                  </p>

                  <button
                    onClick={() =>
                      goTo("/tasks")
                    }
                    className="mt-5 rounded-xl bg-indigo-50 px-4 py-2 text-xs font-bold text-indigo-600 transition hover:bg-indigo-100"
                  >
                    Create a task →
                  </button>

                </div>
              ) : (
                <div className="space-y-3">

                  {selectedDateTasks.map(
                    (task) => {
                      const styles =
                        priorityClasses(
                          task.priority
                        );

                      return (
                        <div
                          key={
                            task.id
                          }
                          className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-4 transition hover:border-indigo-100 hover:shadow-sm"
                        >

                          <button
                            onClick={() =>
                              toggleTask(
                                task
                              )
                            }
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-sm font-bold transition ${
                              task.completed
                                ? "border-emerald-200 bg-emerald-50 text-emerald-600"
                                : "border-slate-200 bg-slate-50 text-slate-300 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-500"
                            }`}
                          >
                            {task.completed
                              ? "✓"
                              : "○"}
                          </button>

                          <button
                            onClick={() =>
                              setSelectedTask(
                                task
                              )
                            }
                            className="min-w-0 flex-1 text-left"
                          >

                            <p
                              className={`truncate text-sm font-semibold ${
                                task.completed
                                  ? "text-slate-400 line-through"
                                  : "text-slate-800"
                              }`}
                            >
                              {
                                task.title
                              }
                            </p>

                            <div className="mt-1 flex flex-wrap items-center gap-2">

                              <span
                                className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${styles.badge}`}
                              >
                                {
                                  task.priority
                                }
                              </span>

                              {getProjectName(
                                task.project_id
                              ) && (
                                <span className="text-[10px] text-slate-400">
                                  ·{" "}
                                  {
                                    getProjectName(
                                      task.project_id
                                    )
                                  }
                                </span>
                              )}

                            </div>

                          </button>

                          <button
                            onClick={() =>
                              setSelectedTask(
                                task
                              )
                            }
                            className="hidden rounded-lg px-3 py-2 text-xs font-semibold text-slate-400 transition hover:bg-slate-50 hover:text-indigo-600 sm:block"
                          >
                            Details
                          </button>

                        </div>
                      );
                    }
                  )}

                </div>
              )}

            </div>
          </div>

          {/* Month Overview */}

          <div className="lifeos-card p-6">

            <p className="text-xs font-bold uppercase tracking-wider text-purple-500">
              Month Overview
            </p>

            <h2 className="mt-1 text-xl font-bold text-slate-900">
              {MONTH_NAMES[
                currentDate.getMonth()
              ]}{" "}
              productivity
            </h2>

            <div className="mt-6 space-y-5">

              {/* Scheduled */}

              <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-4">

                <div>

                  <p className="text-xs text-slate-400">
                    Scheduled
                  </p>

                  <p className="mt-1 text-2xl font-bold text-slate-900">
                    {
                      tasks.filter(
                        (task) => {
                          const due =
                            normalizeDateString(
                              task.due_date
                            );

                          return (
                            due &&
                            due.getMonth() ===
                              currentDate.getMonth() &&
                            due.getFullYear() ===
                              currentDate.getFullYear()
                          );
                        }
                      ).length
                    }
                  </p>

                </div>

                <div className="text-2xl">
                  📅
                </div>

              </div>

              {/* Completed */}

              <div className="flex items-center justify-between rounded-2xl bg-emerald-50 p-4">

                <div>

                  <p className="text-xs text-emerald-600">
                    Completed
                  </p>

                  <p className="mt-1 text-2xl font-bold text-slate-900">
                    {
                      tasks.filter(
                        (task) => {
                          const due =
                            normalizeDateString(
                              task.due_date
                            );

                          return (
                            task.completed &&
                            due &&
                            due.getMonth() ===
                              currentDate.getMonth() &&
                            due.getFullYear() ===
                              currentDate.getFullYear()
                          );
                        }
                      ).length
                    }
                  </p>

                </div>

                <div className="text-2xl">
                  ✓
                </div>

              </div>

              {/* High Priority */}

              <div className="flex items-center justify-between rounded-2xl bg-red-50 p-4">

                <div>

                  <p className="text-xs text-red-500">
                    High Priority
                  </p>

                  <p className="mt-1 text-2xl font-bold text-slate-900">
                    {
                      tasks.filter(
                        (task) => {
                          const due =
                            normalizeDateString(
                              task.due_date
                            );

                          return (
                            !task.completed &&
                            task.priority ===
                              "High" &&
                            due &&
                            due.getMonth() ===
                              currentDate.getMonth() &&
                            due.getFullYear() ===
                              currentDate.getFullYear()
                          );
                        }
                      ).length
                    }
                  </p>

                </div>

                <div className="text-2xl">
                  🔥
                </div>

              </div>

            </div>

            <button
              onClick={() =>
                goTo("/tasks")
              }
              className="mt-6 w-full rounded-xl bg-slate-900 px-4 py-3 text-xs font-bold text-white transition hover:bg-slate-800"
            >
              Open Task Manager →
            </button>

          </div>
        </section>

        {/* ======================================
            TASK DETAILS MODAL
        ====================================== */}

        {selectedTask && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/30 p-5 backdrop-blur-sm"
            onClick={() =>
              setSelectedTask(null)
            }
          >

            <div
              className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl"
              onClick={(event) =>
                event.stopPropagation()
              }
            >

              {/* Modal Header */}

              <div className="flex items-start justify-between gap-4">

                <div>

                  <p className="text-xs font-bold uppercase tracking-wider text-indigo-500">
                    Task Details
                  </p>

                  <h2 className="mt-2 text-xl font-bold text-slate-900">
                    {
                      selectedTask.title
                    }
                  </h2>

                </div>

                <button
                  onClick={() =>
                    setSelectedTask(
                      null
                    )
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                >
                  ×
                </button>

              </div>

              {/* Task Information */}

              <div className="mt-6 space-y-3">

                {/* Status */}

                <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-4">

                  <span className="text-xs font-medium text-slate-400">
                    Status
                  </span>

                  <span
                    className={`rounded-full px-3 py-1 text-[10px] font-bold ${
                      selectedTask.completed
                        ? "bg-emerald-50 text-emerald-600"
                        : "bg-amber-50 text-amber-600"
                    }`}
                  >
                    {selectedTask.completed
                      ? "Completed"
                      : "Pending"}
                  </span>

                </div>

                {/* Due Date */}

                <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-4">

                  <span className="text-xs font-medium text-slate-400">
                    Due date
                  </span>

                  <span className="text-xs font-bold text-slate-700">
                    {
                      selectedTask.due_date
                    }
                  </span>

                </div>

                {/* Priority */}

                <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-4">

                  <span className="text-xs font-medium text-slate-400">
                    Priority
                  </span>

                  <span
                    className={`rounded-full px-3 py-1 text-[10px] font-bold ${
                      priorityClasses(
                        selectedTask.priority
                      ).badge
                    }`}
                  >
                    {
                      selectedTask.priority
                    }
                  </span>

                </div>

                {/* Project */}

                <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-4">

                  <span className="text-xs font-medium text-slate-400">
                    Project
                  </span>

                  <span className="text-xs font-bold text-slate-700">
                    {getProjectName(
                      selectedTask.project_id
                    ) ||
                      "No project"}
                  </span>

                </div>

              </div>

              {/* Modal Actions */}

              <div className="mt-6 flex gap-3">

                <button
                  onClick={() =>
                    toggleTask(
                      selectedTask
                    )
                  }
                  className={`flex-1 rounded-xl px-4 py-3 text-xs font-bold ${
                    selectedTask.completed
                      ? "bg-amber-50 text-amber-600 hover:bg-amber-100"
                      : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                  }`}
                >
                  {selectedTask.completed
                    ? "Mark Pending"
                    : "Mark Complete"}
                </button>

                <button
                  onClick={() =>
                    goTo("/tasks")
                  }
                  className="flex-1 rounded-xl bg-slate-900 px-4 py-3 text-xs font-bold text-white transition hover:bg-slate-800"
                >
                  Open Tasks
                </button>

              </div>

            </div>
          </div>
        )}

        {/* ======================================
            FOOTER
        ====================================== */}

        <div className="mt-8 flex flex-col gap-2 border-t border-slate-200 pt-5 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">

          <p>
            LifeOS Calendar
          </p>

          <p>
            {pendingTasks} pending tasks ·{" "}
            {overdueTasks} overdue
          </p>

        </div>

      </div>
    </main>
  );
}