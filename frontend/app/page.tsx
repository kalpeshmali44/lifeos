"use client";

import { useEffect, useState } from "react";
import { apiGet, apiPost } from "@/lib/api";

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
  description: string | null;
  status: string;
  deadline: string | null;
};

type Notification = {
  id: string;
  type: string;
  title: string;
  message: string;
  task_id: number;
  priority: string;
  due_date: string;
  read: boolean;
};

export default function DashboardPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const [loading, setLoading] = useState(true);
  const [notificationLoading, setNotificationLoading] =
    useState(true);

  const [notificationOpen, setNotificationOpen] =
    useState(false);

  const [aiInsight, setAiInsight] = useState(
    "Loading your productivity insight..."
  );

  // ==========================================
  // NAVIGATION
  // ==========================================

  function goTo(path: string) {
    window.location.href = path;
  }

  // ==========================================
  // LOGOUT
  // ==========================================

  function logout() {
    localStorage.removeItem("lifeos_access_token");
    window.location.href = "/login";
  }

  // ==========================================
  // LOAD TASKS
  // ==========================================

  async function loadTasks() {
    try {
      const response = await apiGet("/tasks");

      const data = await response.json();

      setTasks(data);
    } catch (error) {
      console.error(
        "Task loading error:",
        error
      );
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
    } catch (error) {
      console.error(
        "Project loading error:",
        error
      );
    }
  }

  // ==========================================
  // LOAD NOTIFICATIONS
  // ==========================================

  async function loadNotifications() {
    try {
      setNotificationLoading(true);

      const response = await apiGet(
        "/notifications"
      );

      const data = await response.json();

      setNotifications(
        data.notifications || []
      );
    } catch (error) {
      console.error(
        "Notification loading error:",
        error
      );
    } finally {
      setNotificationLoading(false);
    }
  }

  // ==========================================
  // LOAD AI INSIGHT
  // ==========================================

  async function loadAIInsight() {
    try {
      const response = await apiPost(
        "/ai/chat",
        {
          message:
            "Give me one short productivity recommendation based on my current LifeOS tasks and projects. Keep it under 2 sentences.",
        }
      );

      const data = await response.json();

      setAiInsight(
        data.response ||
          "Focus on your highest-priority incomplete task first."
      );
    } catch (error) {
      console.error(
        "AI insight error:",
        error
      );

      setAiInsight(
        "Focus on your highest-priority incomplete task first."
      );
    }
  }

  // ==========================================
  // INITIAL LOAD
  // ==========================================

  useEffect(() => {
    async function loadDashboard() {
      setLoading(true);

      await Promise.all([
        loadTasks(),
        loadProjects(),
        loadNotifications(),
        loadAIInsight(),
      ]);

      setLoading(false);
    }

    loadDashboard();
  }, []);

  // ==========================================
  // AUTO REFRESH NOTIFICATIONS
  // ==========================================

  useEffect(() => {
    const interval = setInterval(() => {
      loadNotifications();
    }, 30000);

    return () => {
      clearInterval(interval);
    };
  }, []);

  // ==========================================
  // TASK CALCULATIONS
  // ==========================================

  const totalTasks = tasks.length;

  const completedTasks = tasks.filter(
    (task) => task.completed
  ).length;

  const pendingTasks = tasks.filter(
    (task) => !task.completed
  ).length;

  const highPriorityTasks = tasks.filter(
    (task) =>
      task.priority === "High" &&
      !task.completed
  ).length;

  const mediumPriorityTasks = tasks.filter(
    (task) =>
      task.priority === "Medium" &&
      !task.completed
  ).length;

  const lowPriorityTasks = tasks.filter(
    (task) =>
      task.priority === "Low" &&
      !task.completed
  ).length;

  const completionPercentage =
    totalTasks > 0
      ? Math.round(
          (completedTasks / totalTasks) *
            100
        )
      : 0;

  // ==========================================
  // PROJECT CALCULATIONS
  // ==========================================

  const activeProjects = projects.filter(
    (project) =>
      project.status === "Active"
  ).length;

  // ==========================================
  // UPCOMING TASKS
  // ==========================================

  const upcomingTasks = tasks
    .filter((task) => !task.completed)
    .slice(0, 6);

  // ==========================================
  // UNREAD NOTIFICATIONS
  // ==========================================

  const unreadNotifications =
    notifications.filter(
      (notification) =>
        !notification.read
    );

  const unreadCount =
    unreadNotifications.length;

  // ==========================================
  // PRIORITY BAR
  // ==========================================

  function priorityPercentage(
    value: number
  ) {
    const total =
      highPriorityTasks +
      mediumPriorityTasks +
      lowPriorityTasks;

    if (total === 0) {
      return 0;
    }

    return Math.round(
      (value / total) * 100
    );
  }

  // ==========================================
  // NOTIFICATION ICON
  // ==========================================

  function getNotificationIcon(
    type: string
  ) {
    if (type === "overdue") {
      return "🔴";
    }

    if (type === "today") {
      return "🔥";
    }

    if (type === "priority") {
      return "⚡";
    }

    if (type === "tomorrow") {
      return "📅";
    }

    return "🔔";
  }

  // ==========================================
  // NOTIFICATION STYLE
  // ==========================================

  function getNotificationStyle(
    type: string
  ) {
    if (type === "overdue") {
      return "bg-red-50 text-red-600";
    }

    if (type === "today") {
      return "bg-amber-50 text-amber-600";
    }

    if (type === "priority") {
      return "bg-orange-50 text-orange-600";
    }

    return "bg-indigo-50 text-indigo-600";
  }

  // ==========================================
  // LOADING SCREEN
  // ==========================================

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 p-6 md:p-10">
        <div className="mx-auto max-w-7xl">
          <div className="animate-pulse">
            <div className="h-8 w-64 rounded-lg bg-slate-200" />

            <div className="mt-3 h-4 w-96 rounded bg-slate-200" />

            <div className="mt-8 grid gap-4 md:grid-cols-4">
              {[1, 2, 3, 4].map(
                (item) => (
                  <div
                    key={item}
                    className="h-32 rounded-2xl bg-white shadow-sm"
                  />
                )
              )}
            </div>
          </div>
        </div>
      </main>
    );
  }

  // ==========================================
  // DASHBOARD
  // ==========================================

  return (
    <main className="min-h-screen bg-slate-50 p-5 md:p-8 lg:p-10">
      <div className="mx-auto max-w-7xl">

        {/* ======================================
            HEADER
        ====================================== */}

        <section className="mb-8">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">

            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-600">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                LifeOS Online
              </div>

              <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
                Good morning 👋
              </h1>

              <p className="mt-2 text-sm text-slate-500 md:text-base">
                Here&apos;s your productivity overview.
              </p>
            </div>

            {/* HEADER ACTIONS */}

            <div className="relative flex flex-wrap items-center gap-3">

              {/* NOTIFICATION BELL */}

              <button
                onClick={() =>
                  setNotificationOpen(
                    !notificationOpen
                  )
                }
                aria-label="Notifications"
                className="relative flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-white text-xl shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
              >
                🔔

                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white shadow-sm">
                    {unreadCount > 9
                      ? "9+"
                      : unreadCount}
                  </span>
                )}
              </button>

              {/* NOTIFICATION DROPDOWN */}

              {notificationOpen && (
                <div className="absolute right-0 top-14 z-50 w-[calc(100vw-40px)] max-w-[390px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">

                  <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">

                    <div>
                      <h3 className="font-bold text-slate-900">
                        Notifications
                      </h3>

                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {unreadCount > 0
                          ? `${unreadCount} unread notification${
                              unreadCount === 1
                                ? ""
                                : "s"
                            }`
                          : "You are all caught up"}
                      </p>
                    </div>

                    <button
                      onClick={() =>
                        setNotificationOpen(
                          false
                        )
                      }
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    >
                      ×
                    </button>
                  </div>

                  <div className="max-h-[420px] overflow-y-auto">

                    {notificationLoading ? (

                      <div className="p-8 text-center">

                        <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-indigo-500" />

                        <p className="mt-3 text-xs text-slate-400">
                          Checking notifications...
                        </p>

                      </div>

                    ) : notifications.length === 0 ? (

                      <div className="p-8 text-center">

                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-xl">
                          ✓
                        </div>

                        <p className="mt-3 text-sm font-semibold text-slate-700">
                          You&apos;re all caught up
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          No important notifications right now.
                        </p>

                      </div>

                    ) : (

                      <div className="divide-y divide-slate-100">

                        {notifications
                          .slice(0, 8)
                          .map(
                            (
                              notification
                            ) => (

                              <button
                                key={
                                  notification.id
                                }
                                onClick={() =>
                                  goTo(
                                    "/tasks"
                                  )
                                }
                                className="flex w-full gap-3 p-4 text-left transition hover:bg-slate-50"
                              >

                                <div
                                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-base ${getNotificationStyle(
                                    notification.type
                                  )}`}
                                >
                                  {getNotificationIcon(
                                    notification.type
                                  )}
                                </div>

                                <div className="min-w-0 flex-1">

                                  <div className="flex items-start justify-between gap-2">

                                    <p className="text-xs font-bold text-slate-800">
                                      {
                                        notification.title
                                      }
                                    </p>

                                    {!notification.read && (
                                      <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-indigo-500" />
                                    )}

                                  </div>

                                  <p className="mt-1 text-[11px] leading-5 text-slate-500">
                                    {
                                      notification.message
                                    }
                                  </p>

                                  <p className="mt-1.5 text-[9px] font-medium text-slate-400">
                                    Due:{" "}
                                    {
                                      notification.due_date
                                    }
                                  </p>

                                </div>

                              </button>
                            )
                          )}

                      </div>
                    )}

                  </div>

                  {notifications.length > 0 && (
                    <div className="border-t border-slate-100 p-3">

                      <button
                        onClick={() =>
                          goTo("/tasks")
                        }
                        className="w-full rounded-xl bg-indigo-50 px-4 py-2.5 text-xs font-bold text-indigo-600 transition hover:bg-indigo-100"
                      >
                        View all tasks →
                      </button>

                    </div>
                  )}

                </div>
              )}

              {/* AI BUTTON */}

              <button
                onClick={() =>
                  goTo("/ai-assistant")
                }
                className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-800"
              >
                ✦ Ask LifeOS AI
              </button>

              {/* LOGOUT BUTTON */}

              <button
                onClick={logout}
                className="rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-bold text-red-600 shadow-sm transition hover:-translate-y-0.5 hover:border-red-300 hover:bg-red-100 hover:shadow-md"
              >
                Logout
              </button>

            </div>

          </div>
        </section>

        {/* ======================================
            KPI CARDS
        ====================================== */}

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

          <div className="lifeos-card p-5">

            <div className="flex items-center justify-between">

              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-xl">
                📋
              </div>

              <span className="text-xs font-semibold text-slate-400">
                ALL
              </span>

            </div>

            <p className="mt-5 text-sm font-medium text-slate-500">
              Total Tasks
            </p>

            <p className="mt-1 text-3xl font-bold text-slate-900">
              {totalTasks}
            </p>

          </div>

          <div className="lifeos-card p-5">

            <div className="flex items-center justify-between">

              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-xl">
                ✓
              </div>

              <span className="text-xs font-semibold text-emerald-500">
                DONE
              </span>

            </div>

            <p className="mt-5 text-sm font-medium text-slate-500">
              Completed
            </p>

            <p className="mt-1 text-3xl font-bold text-slate-900">
              {completedTasks}
            </p>

          </div>

          <div className="lifeos-card p-5">

            <div className="flex items-center justify-between">

              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-xl">
                ⏳
              </div>

              <span className="text-xs font-semibold text-amber-500">
                OPEN
              </span>

            </div>

            <p className="mt-5 text-sm font-medium text-slate-500">
              Pending
            </p>

            <p className="mt-1 text-3xl font-bold text-slate-900">
              {pendingTasks}
            </p>

          </div>

          <div className="lifeos-card p-5">

            <div className="flex items-center justify-between">

              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-red-50 text-xl">
                🔥
              </div>

              <span className="text-xs font-semibold text-red-500">
                HIGH
              </span>

            </div>

            <p className="mt-5 text-sm font-medium text-slate-500">
              High Priority
            </p>

            <p className="mt-1 text-3xl font-bold text-slate-900">
              {highPriorityTasks}
            </p>

          </div>

        </section>

        {/* ======================================
            TODAY'S FOCUS + PRODUCTIVITY
        ====================================== */}

        <section className="mt-6 grid gap-6 lg:grid-cols-2">

          <div className="lifeos-card p-6">

            <div className="flex items-center justify-between">

              <div>

                <p className="text-xs font-bold uppercase tracking-wider text-indigo-500">
                  Today&apos;s Focus
                </p>

                <h2 className="mt-1 text-xl font-bold text-slate-900">
                  Your most important work
                </h2>

              </div>

              <div className="text-2xl">
                🎯
              </div>

            </div>

            <div className="mt-6">

              {tasks.filter(
                (task) =>
                  !task.completed &&
                  task.priority === "High"
              ).length > 0 ? (

                tasks
                  .filter(
                    (task) =>
                      !task.completed &&
                      task.priority ===
                        "High"
                  )
                  .slice(0, 3)
                  .map((task) => (

                    <button
                      key={task.id}
                      onClick={() =>
                        goTo("/tasks")
                      }
                      className="mb-3 flex w-full items-center gap-4 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-left transition hover:-translate-y-0.5 hover:border-indigo-100 hover:bg-white hover:shadow-sm"
                    >

                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-500">
                        !
                      </div>

                      <div className="min-w-0 flex-1">

                        <p className="truncate text-sm font-semibold text-slate-800">
                          {task.title}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          Due: {task.due_date}
                        </p>

                      </div>

                      <span className="text-slate-300">
                        →
                      </span>

                    </button>

                  ))

              ) : (

                <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center">

                  <div className="text-2xl">
                    ✨
                  </div>

                  <p className="mt-2 text-sm font-semibold text-slate-700">
                    No high-priority tasks
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    You&apos;re in good shape.
                  </p>

                </div>

              )}

            </div>

          </div>

          <div className="lifeos-card p-6">

            <div className="flex items-center justify-between">

              <div>

                <p className="text-xs font-bold uppercase tracking-wider text-emerald-500">
                  Productivity
                </p>

                <h2 className="mt-1 text-xl font-bold text-slate-900">
                  Completion progress
                </h2>

              </div>

              <div className="text-2xl">
                📈
              </div>

            </div>

            <div className="mt-8">

              <div className="flex items-end justify-between">

                <p className="text-4xl font-bold text-slate-900">
                  {completionPercentage}%
                </p>

                <p className="text-xs font-medium text-slate-400">
                  {completedTasks} of{" "}
                  {totalTasks} completed
                </p>

              </div>

              <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100">

                <div
                  className="h-full rounded-full bg-indigo-500 transition-all duration-700"
                  style={{
                    width: `${completionPercentage}%`,
                  }}
                />

              </div>

              <div className="mt-6 grid grid-cols-3 gap-3">

                <div className="rounded-xl bg-slate-50 p-3">

                  <p className="text-xs text-slate-400">
                    Pending
                  </p>

                  <p className="mt-1 font-bold text-slate-800">
                    {pendingTasks}
                  </p>

                </div>

                <div className="rounded-xl bg-slate-50 p-3">

                  <p className="text-xs text-slate-400">
                    Projects
                  </p>

                  <p className="mt-1 font-bold text-slate-800">
                    {activeProjects}
                  </p>

                </div>

                <div className="rounded-xl bg-slate-50 p-3">

                  <p className="text-xs text-slate-400">
                    Alerts
                  </p>

                  <p className="mt-1 font-bold text-slate-800">
                    {notifications.length}
                  </p>

                </div>

              </div>

            </div>

          </div>

        </section>

        {/* ======================================
            UPCOMING SCHEDULE
        ====================================== */}

        <section className="lifeos-card mt-6 overflow-hidden">

          <div className="flex flex-col gap-4 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">

            <div className="flex items-center gap-3">

              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-xl">
                📅
              </div>

              <div>

                <h2 className="text-lg font-bold text-slate-900">
                  Upcoming Schedule
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  Your upcoming tasks and deadlines
                </p>

              </div>

            </div>

            <button
              onClick={() =>
                goTo("/calendar")
              }
              className="rounded-xl bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-100"
            >
              View Calendar →
            </button>

          </div>

          <div className="p-6">

            {upcomingTasks.length === 0 ? (

              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center">

                <div className="text-2xl">
                  ✓
                </div>

                <p className="mt-2 font-semibold text-slate-700">
                  Nothing scheduled
                </p>

                <p className="mt-1 text-sm text-slate-400">
                  You have no pending tasks.
                </p>

              </div>

            ) : (

              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">

                {upcomingTasks.map(
                  (task) => (

                    <button
                      key={task.id}
                      onClick={() =>
                        goTo("/tasks")
                      }
                      className="group rounded-2xl border border-slate-100 bg-white p-4 text-left transition-all duration-200 hover:-translate-y-1 hover:border-indigo-100 hover:shadow-md"
                    >

                      <div className="flex items-start justify-between gap-3">

                        <div className="min-w-0">

                          <p className="truncate text-sm font-semibold text-slate-800">
                            {task.title}
                          </p>

                          <div className="mt-2 flex items-center gap-2">

                            <span className="text-xs">
                              📅
                            </span>

                            <span className="text-xs font-medium text-slate-500">
                              {task.due_date}
                            </span>

                          </div>

                        </div>

                        <span
                          className={`shrink-0 rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide ${
                            task.priority ===
                            "High"
                              ? "bg-red-50 text-red-600"
                              : task.priority ===
                                "Medium"
                              ? "bg-amber-50 text-amber-600"
                              : "bg-emerald-50 text-emerald-600"
                          }`}
                        >
                          {task.priority}
                        </span>

                      </div>

                      <div className="mt-4 h-1 overflow-hidden rounded-full bg-slate-100">

                        <div
                          className={`h-full rounded-full ${
                            task.priority ===
                            "High"
                              ? "w-full bg-red-400"
                              : task.priority ===
                                "Medium"
                              ? "w-2/3 bg-amber-400"
                              : "w-1/3 bg-emerald-400"
                          }`}
                        />

                      </div>

                    </button>

                  )
                )}

              </div>

            )}

          </div>

        </section>

        {/* ======================================
            PRIORITY + AI
        ====================================== */}

        <section className="mt-6 grid gap-6 lg:grid-cols-2">

          <div className="lifeos-card p-6">

            <div className="flex items-center justify-between">

              <div>

                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Task Management
                </p>

                <h2 className="mt-1 text-xl font-bold text-slate-900">
                  Priority Breakdown
                </h2>

              </div>

              <div className="text-2xl">
                ⚡
              </div>

            </div>

            <div className="mt-7 space-y-5">

              <div>

                <div className="mb-2 flex items-center justify-between">

                  <span className="text-sm font-semibold text-slate-700">
                    High
                  </span>

                  <span className="text-xs font-bold text-slate-400">
                    {highPriorityTasks}
                  </span>

                </div>

                <div className="h-2 overflow-hidden rounded-full bg-slate-100">

                  <div
                    className="h-full rounded-full bg-red-400"
                    style={{
                      width: `${priorityPercentage(
                        highPriorityTasks
                      )}%`,
                    }}
                  />

                </div>

              </div>

              <div>

                <div className="mb-2 flex items-center justify-between">

                  <span className="text-sm font-semibold text-slate-700">
                    Medium
                  </span>

                  <span className="text-xs font-bold text-slate-400">
                    {mediumPriorityTasks}
                  </span>

                </div>

                <div className="h-2 overflow-hidden rounded-full bg-slate-100">

                  <div
                    className="h-full rounded-full bg-amber-400"
                    style={{
                      width: `${priorityPercentage(
                        mediumPriorityTasks
                      )}%`,
                    }}
                  />

                </div>

              </div>

              <div>

                <div className="mb-2 flex items-center justify-between">

                  <span className="text-sm font-semibold text-slate-700">
                    Low
                  </span>

                  <span className="text-xs font-bold text-slate-400">
                    {lowPriorityTasks}
                  </span>

                </div>

                <div className="h-2 overflow-hidden rounded-full bg-slate-100">

                  <div
                    className="h-full rounded-full bg-emerald-400"
                    style={{
                      width: `${priorityPercentage(
                        lowPriorityTasks
                      )}%`,
                    }}
                  />

                </div>

              </div>

            </div>

          </div>

          <div className="relative overflow-hidden rounded-3xl bg-slate-950 p-6 shadow-xl">

            <div className="absolute -right-16 -top-16 h-52 w-52 rounded-full bg-indigo-500/20 blur-3xl" />

            <div className="absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-cyan-400/10 blur-3xl" />

            <div className="relative">

              <div className="flex items-center justify-between">

                <div className="flex items-center gap-3">

                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-xl">
                    ✦
                  </div>

                  <div>

                    <p className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                      AI Insight
                    </p>

                    <h2 className="mt-1 text-lg font-bold text-white">
                      LifeOS AI
                    </h2>

                  </div>

                </div>

                <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-[10px] font-bold text-emerald-300">
                  ONLINE
                </span>

              </div>

              <p className="mt-6 text-sm leading-7 text-slate-300">
                {aiInsight}
              </p>

              <button
                onClick={() =>
                  goTo("/ai-assistant")
                }
                className="mt-6 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-slate-900 transition hover:-translate-y-0.5 hover:bg-indigo-50"
              >
                Open AI Assistant →
              </button>

            </div>

          </div>

        </section>

        {/* ======================================
            QUICK ACTIONS
        ====================================== */}

        <section className="mt-6">

          <div className="mb-4">

            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Workspace
            </p>

            <h2 className="mt-1 text-xl font-bold text-slate-900">
              Quick Actions
            </h2>

          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

            <button
              onClick={() =>
                goTo("/tasks")
              }
              className="lifeos-card group p-5 text-left"
            >

              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-xl transition group-hover:scale-105">
                ✓
              </div>

              <h3 className="mt-4 font-bold text-slate-800">
                Manage Tasks
              </h3>

              <p className="mt-1 text-xs leading-5 text-slate-400">
                Create and complete your tasks.
              </p>

            </button>

            <button
              onClick={() =>
                goTo("/projects")
              }
              className="lifeos-card group p-5 text-left"
            >

              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-purple-50 text-xl transition group-hover:scale-105">
                🚀
              </div>

              <h3 className="mt-4 font-bold text-slate-800">
                Projects
              </h3>

              <p className="mt-1 text-xs leading-5 text-slate-400">
                Manage your active projects.
              </p>

            </button>

            <button
              onClick={() =>
                goTo("/documents")
              }
              className="lifeos-card group p-5 text-left"
            >

              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-xl transition group-hover:scale-105">
                📁
              </div>

              <h3 className="mt-4 font-bold text-slate-800">
                Documents
              </h3>

              <p className="mt-1 text-xs leading-5 text-slate-400">
                Access your uploaded documents.
              </p>

            </button>

            <button
              onClick={() =>
                goTo("/analytics")
              }
              className="lifeos-card group p-5 text-left"
            >

              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-xl transition group-hover:scale-105">
                📊
              </div>

              <h3 className="mt-4 font-bold text-slate-800">
                Analytics
              </h3>

              <p className="mt-1 text-xs leading-5 text-slate-400">
                View your productivity statistics.
              </p>

            </button>

          </div>

        </section>

        {/* ======================================
            FOOTER STATUS
        ====================================== */}

        <div className="mt-8 flex flex-col gap-2 border-t border-slate-200 pt-5 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">

          <p>
            LifeOS Personal Productivity System
          </p>

          <p>
            {activeProjects} active{" "}
            {activeProjects === 1
              ? "project"
              : "projects"}{" "}
            · {pendingTasks} pending{" "}
            {pendingTasks === 1
              ? "task"
              : "tasks"}
          </p>

        </div>

      </div>
    </main>
  );
}