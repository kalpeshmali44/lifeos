"use client";

import { useEffect, useMemo, useState } from "react";
import { apiGet, apiPost, apiPut, apiDelete } from "@/lib/api";

type Project = {
  id: number;
  name: string;
  description: string | null;
  status: string;
  deadline: string | null;
  created_at?: string;
};

type Task = {
  id: number;
  title: string;
  due_date: string;
  priority: string;
  completed: boolean;
  project_id: number | null;
  created_at?: string;
};

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedProjectId, setSelectedProjectId] =
    useState<number | null>(null);

  const [showProjectForm, setShowProjectForm] =
    useState(false);

  const [editingProjectId, setEditingProjectId] =
    useState<number | null>(null);

  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] =
    useState("");
  const [projectDeadline, setProjectDeadline] =
    useState("");
  const [projectStatus, setProjectStatus] =
    useState("Active");

  const [savingProject, setSavingProject] =
    useState(false);

  const [showTaskForm, setShowTaskForm] =
    useState(false);

  const [taskTitle, setTaskTitle] = useState("");
  const [taskDueDate, setTaskDueDate] = useState("");
  const [taskPriority, setTaskPriority] =
    useState("Medium");

  const [creatingTask, setCreatingTask] =
    useState(false);

  // =========================================================
  // LOAD DATA
  // =========================================================

  async function loadData() {
    try {
      setLoading(true);
      setError("");

      const [projectsResponse, tasksResponse] =
        await Promise.all([
          apiGet("/projects"),
          apiGet("/tasks"),
        ]);

      const projectsData =
        await projectsResponse.json();

      const tasksData =
        await tasksResponse.json();

      setProjects(projectsData);
      setTasks(tasksData);

      if (
        selectedProjectId !== null &&
        !projectsData.some(
          (project: Project) =>
            project.id === selectedProjectId
        )
      ) {
        setSelectedProjectId(null);
      }
    } catch (error) {
      console.error(error);

      setError(
        "Unable to connect to LifeOS backend."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  // =========================================================
  // SELECTED PROJECT
  // =========================================================

  const selectedProject = projects.find(
    (project) =>
      project.id === selectedProjectId
  );

  // =========================================================
  // PROJECT TASKS
  // =========================================================

  const selectedProjectTasks = useMemo(() => {
    if (selectedProjectId === null) {
      return [];
    }

    return tasks.filter(
      (task) =>
        task.project_id === selectedProjectId
    );
  }, [tasks, selectedProjectId]);

  // =========================================================
  // PROJECT PROGRESS
  // =========================================================

  function getProjectProgress(projectId: number) {
    const projectTasks = tasks.filter(
      (task) =>
        task.project_id === projectId
    );

    if (projectTasks.length === 0) {
      return 0;
    }

    const completed =
      projectTasks.filter(
        (task) => task.completed
      ).length;

    return Math.round(
      (completed / projectTasks.length) * 100
    );
  }

  // =========================================================
  // OPEN CREATE PROJECT
  // =========================================================

  function openCreateProject() {
    setEditingProjectId(null);
    setProjectName("");
    setProjectDescription("");
    setProjectDeadline("");
    setProjectStatus("Active");
    setError("");
    setShowProjectForm(true);
  }

  // =========================================================
  // OPEN EDIT PROJECT
  // =========================================================

  function openEditProject(project: Project) {
    setEditingProjectId(project.id);
    setProjectName(project.name);
    setProjectDescription(
      project.description || ""
    );
    setProjectDeadline(
      project.deadline || ""
    );
    setProjectStatus(
      project.status || "Active"
    );
    setError("");
    setShowProjectForm(true);
  }

  // =========================================================
  // CLOSE PROJECT FORM
  // =========================================================

  function closeProjectForm() {
    if (savingProject) {
      return;
    }

    setShowProjectForm(false);
    setEditingProjectId(null);
    setProjectName("");
    setProjectDescription("");
    setProjectDeadline("");
    setProjectStatus("Active");
  }

  // =========================================================
  // CREATE / UPDATE PROJECT
  // =========================================================

  async function saveProject(
    event: React.FormEvent
  ) {
    event.preventDefault();

    if (!projectName.trim()) {
      return;
    }

    try {
      setSavingProject(true);
      setError("");

      const isEditing =
        editingProjectId !== null;

      const response = isEditing
        ? await apiPut(
            `/projects/${editingProjectId}`,
            {
              name: projectName.trim(),
              description:
                projectDescription.trim() || null,
              status: projectStatus,
              deadline:
                projectDeadline || null,
            }
          )
        : await apiPost("/projects", {
            name: projectName.trim(),
            description:
              projectDescription.trim() || null,
            status: projectStatus,
            deadline:
              projectDeadline || null,
          });

      const savedProject =
        await response.json();

      if (isEditing) {
        setProjects((currentProjects) =>
          currentProjects.map(
            (project) =>
              project.id === savedProject.id
                ? savedProject
                : project
          )
        );
      } else {
        setProjects((currentProjects) => [
          savedProject,
          ...currentProjects,
        ]);

        setSelectedProjectId(
          savedProject.id
        );
      }

      closeProjectForm();
    } catch (error) {
      console.error(error);

      setError(
        editingProjectId !== null
          ? "Unable to update project."
          : "Unable to create project."
      );
    } finally {
      setSavingProject(false);
    }
  }

  // =========================================================
  // DELETE PROJECT
  // =========================================================

  async function deleteProject(
    projectId: number
  ) {
    const project = projects.find(
      (item) => item.id === projectId
    );

    if (!project) {
      return;
    }

    const confirmed = window.confirm(
      `Delete "${project.name}"? All tasks inside this project will also be deleted.`
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");

      await apiDelete(
        `/projects/${projectId}`
      );

      setProjects((currentProjects) =>
        currentProjects.filter(
          (item) =>
            item.id !== projectId
        )
      );

      setTasks((currentTasks) =>
        currentTasks.filter(
          (task) =>
            task.project_id !== projectId
        )
      );

      if (
        selectedProjectId === projectId
      ) {
        setSelectedProjectId(null);
      }
    } catch (error) {
      console.error(error);

      setError(
        "Unable to delete project."
      );
    }
  }

  // =========================================================
  // OPEN CREATE TASK
  // =========================================================

  function openCreateTask() {
    if (!selectedProject) {
      return;
    }

    setTaskTitle("");
    setTaskDueDate(
      selectedProject.deadline || ""
    );
    setTaskPriority("Medium");
    setError("");
    setShowTaskForm(true);
  }

  // =========================================================
  // CLOSE TASK FORM
  // =========================================================

  function closeTaskForm() {
    if (creatingTask) {
      return;
    }

    setShowTaskForm(false);
    setTaskTitle("");
    setTaskDueDate("");
    setTaskPriority("Medium");
  }

  // =========================================================
  // CREATE TASK
  // =========================================================

  async function createTask(
    event: React.FormEvent
  ) {
    event.preventDefault();

    if (
      !selectedProject ||
      !taskTitle.trim() ||
      !taskDueDate
    ) {
      return;
    }

    try {
      setCreatingTask(true);
      setError("");

      const response = await apiPost(
        "/tasks",
        {
          title: taskTitle.trim(),
          due_date: taskDueDate,
          priority: taskPriority,
          project_id: selectedProject.id,
        }
      );

      const newTask =
        await response.json();

      setTasks((currentTasks) => [
        newTask,
        ...currentTasks,
      ]);

      closeTaskForm();
    } catch (error) {
      console.error(error);

      setError(
        "Unable to create task."
      );
    } finally {
      setCreatingTask(false);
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
        currentTasks.map(
          (currentTask) =>
            currentTask.id ===
            updatedTask.id
              ? updatedTask
              : currentTask
        )
      );
    } catch (error) {
      console.error(error);

      setError(
        "Unable to update task."
      );
    }
  }

  // =========================================================
  // DELETE TASK
  // =========================================================

  async function deleteTask(taskId: number) {
    const confirmed = window.confirm(
      "Delete this task?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");

      await apiDelete(
        `/tasks/${taskId}`
      );

      setTasks((currentTasks) =>
        currentTasks.filter(
          (task) =>
            task.id !== taskId
        )
      );
    } catch (error) {
      console.error(error);

      setError(
        "Unable to delete task."
      );
    }
  }

  // =========================================================
  // PRIORITY STYLE
  // =========================================================

  function getPriorityClass(
    priority: string
  ) {
    if (priority === "High") {
      return "border-red-200 bg-red-50 text-red-600";
    }

    if (priority === "Medium") {
      return "border-amber-200 bg-amber-50 text-amber-600";
    }

    return "border-emerald-200 bg-emerald-50 text-emerald-600";
  }

  // =========================================================
  // STATUS STYLE
  // =========================================================

  function getStatusClass(status: string) {
    if (status === "Completed") {
      return "border-emerald-200 bg-emerald-50 text-emerald-600";
    }

    if (status === "On Hold") {
      return "border-amber-200 bg-amber-50 text-amber-600";
    }

    return "border-indigo-200 bg-indigo-50 text-indigo-600";
  }

  // =========================================================
  // FORMAT DATE
  // =========================================================

  function formatDate(
    dateString: string | null
  ) {
    if (!dateString) {
      return "No deadline";
    }

    const date = new Date(
      `${dateString}T00:00:00`
    );

    if (Number.isNaN(date.getTime())) {
      return dateString;
    }

    return date.toLocaleDateString(
      "default",
      {
        year: "numeric",
        month: "short",
        day: "numeric",
      }
    );
  }

  // =========================================================
  // SELECT PROJECT
  // =========================================================

  function selectProject(
    projectId: number
  ) {
    setSelectedProjectId(projectId);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {
    return (
      <main className="min-h-screen p-5 md:p-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center gap-3">
            <div className="lifeos-status-dot" />

            <span className="text-sm font-medium text-slate-500">
              LifeOS
            </span>
          </div>

          <div className="mt-8">
            <h1 className="text-3xl font-bold text-slate-900">
              Projects
            </h1>

            <p className="mt-2 text-slate-500">
              Organize your work and track project progress.
            </p>
          </div>

          <div className="lifeos-card mt-8 p-12 text-center">
            <div className="text-4xl">
              ◌
            </div>

            <p className="mt-4 text-sm text-slate-500">
              Loading your projects...
            </p>
          </div>
        </div>
      </main>
    );
  }

  // =========================================================
  // RENDER
  // =========================================================

  return (
    <main className="min-h-screen p-5 md:p-8">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}

        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-3">
              <div className="lifeos-status-dot" />

              <span className="text-sm font-medium text-slate-500">
                LifeOS / Projects
              </span>
            </div>

            <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-900 md:text-5xl">
              Projects
            </h1>

            <p className="mt-2 max-w-2xl text-slate-500">
              Organize your work, connect tasks, and track progress from one place.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateProject}
            className="lifeos-button"
          >
            + New Project
          </button>
        </div>

        {/* ERROR */}

        {error && (
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50/80 px-5 py-4 text-sm text-red-700 backdrop-blur">
            <span className="text-lg">
              ⚠
            </span>

            <span>{error}</span>
          </div>
        )}

        {/* QUICK STATS */}

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="lifeos-card p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Total Projects
            </p>

            <p className="mt-2 text-3xl font-bold text-slate-900">
              {projects.length}
            </p>
          </div>

          <div className="lifeos-card p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Active
            </p>

            <p className="mt-2 text-3xl font-bold text-indigo-600">
              {
                projects.filter(
                  (project) =>
                    project.status === "Active"
                ).length
              }
            </p>
          </div>

          <div className="lifeos-card p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Completed
            </p>

            <p className="mt-2 text-3xl font-bold text-emerald-600">
              {
                projects.filter(
                  (project) =>
                    project.status === "Completed"
                ).length
              }
            </p>
          </div>
        </div>

        {/* NO PROJECTS */}

        {projects.length === 0 ? (
          <div className="lifeos-card mt-8 border-dashed p-14 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-100 to-cyan-100 text-3xl">
              📁
            </div>

            <h2 className="mt-5 text-2xl font-bold text-slate-900">
              No projects yet
            </h2>

            <p className="mx-auto mt-2 max-w-md text-slate-500">
              Create your first project to start organizing your work and connecting tasks.
            </p>

            <button
              type="button"
              onClick={openCreateProject}
              className="lifeos-button mt-6"
            >
              Create Project
            </button>
          </div>
        ) : (
          <>
            {/* PROJECT CARDS */}

            <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => {
                const projectTasks =
                  tasks.filter(
                    (task) =>
                      task.project_id ===
                      project.id
                  );

                const completedTasks =
                  projectTasks.filter(
                    (task) =>
                      task.completed
                  ).length;

                const progress =
                  getProjectProgress(
                    project.id
                  );

                const isSelected =
                  selectedProjectId ===
                  project.id;

                return (
                  <div
                    key={project.id}
                    className={`lifeos-card overflow-hidden p-6 ${
                      isSelected
                        ? "border-indigo-300 ring-2 ring-indigo-200"
                        : ""
                    }`}
                  >
                    {/* PROJECT HEADER */}

                    <div className="flex items-start justify-between gap-4">
                      <button
                        type="button"
                        onClick={() =>
                          selectProject(
                            project.id
                          )
                        }
                        className="min-w-0 flex-1 text-left"
                      >
                        <div className="flex items-center gap-2">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-100 to-purple-100 text-lg">
                            📁
                          </div>

                          <h2
                            className="truncate text-xl font-bold text-slate-900"
                            title={project.name}
                          >
                            {project.name}
                          </h2>
                        </div>

                        <p className="mt-4 line-clamp-2 text-sm leading-6 text-slate-500">
                          {project.description ||
                            "No description"}
                        </p>
                      </button>

                      <span
                        className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold ${getStatusClass(
                          project.status
                        )}`}
                      >
                        {project.status}
                      </span>
                    </div>

                    {/* DEADLINE */}

                    <div className="mt-5 rounded-xl bg-slate-50/80 p-3">
                      <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                        Deadline
                      </p>

                      <p className="mt-1 text-sm font-semibold text-slate-700">
                        {formatDate(
                          project.deadline
                        )}
                      </p>
                    </div>

                    {/* PROGRESS */}

                    <div className="mt-6">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-slate-700">
                          Progress
                        </span>

                        <span className="text-sm font-bold text-slate-900">
                          {progress}%
                        </span>
                      </div>

                      <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-400 transition-all duration-500"
                          style={{
                            width: `${progress}%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* TASK COUNT */}

                    <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">
                      <div>
                        <p className="text-xs uppercase tracking-wider text-slate-400">
                          Tasks
                        </p>

                        <p className="mt-1 font-bold text-slate-900">
                          {completedTasks}{" "}
                          <span className="font-normal text-slate-400">
                            / {projectTasks.length}
                          </span>
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          selectProject(
                            project.id
                          )
                        }
                        className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                      >
                        Open →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* PROJECT DETAILS */}

            {selectedProject && (
              <section className="lifeos-card mt-8 overflow-hidden">

                {/* DETAIL HEADER */}

                <div className="border-b border-slate-100 p-6 md:p-8">
                  <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-100 to-cyan-100 text-xl">
                          📁
                        </div>

                        <h2 className="text-2xl font-bold text-slate-900">
                          {selectedProject.name}
                        </h2>

                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-semibold ${getStatusClass(
                            selectedProject.status
                          )}`}
                        >
                          {selectedProject.status}
                        </span>
                      </div>

                      <p className="mt-4 max-w-3xl text-slate-500">
                        {selectedProject.description ||
                          "No project description."}
                      </p>

                      <p className="mt-3 text-sm text-slate-500">
                        Deadline:{" "}
                        <span className="font-semibold text-slate-700">
                          {formatDate(
                            selectedProject.deadline
                          )}
                        </span>
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          openEditProject(
                            selectedProject
                          )
                        }
                        className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          deleteProject(
                            selectedProject.id
                          )
                        }
                        className="rounded-xl border border-red-200 bg-red-50/60 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100"
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  {/* PROGRESS SUMMARY */}

                  <div className="mt-7 rounded-2xl bg-gradient-to-br from-indigo-50/80 via-white to-cyan-50/80 p-5 md:p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                          Project Progress
                        </p>

                        <p className="mt-1 text-3xl font-bold text-slate-900">
                          {getProjectProgress(
                            selectedProject.id
                          )}
                          %
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                          Completed
                        </p>

                        <p className="mt-1 text-lg font-bold text-slate-900">
                          {
                            selectedProjectTasks.filter(
                              (task) =>
                                task.completed
                            ).length
                          }{" "}
                          <span className="font-normal text-slate-400">
                            /{" "}
                            {
                              selectedProjectTasks.length
                            }
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 h-3 overflow-hidden rounded-full bg-white/80">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-400 transition-all duration-500"
                        style={{
                          width: `${getProjectProgress(
                            selectedProject.id
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* TASK SECTION */}

                <div className="p-6 md:p-8">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <div className="flex items-center gap-3">
                        <h3 className="text-xl font-bold text-slate-900">
                          Project Tasks
                        </h3>

                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-500">
                          {selectedProjectTasks.length}
                        </span>
                      </div>

                      <p className="mt-1 text-sm text-slate-500">
                        Tasks belonging to{" "}
                        {selectedProject.name}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={openCreateTask}
                      className="lifeos-button"
                    >
                      + Add Task
                    </button>
                  </div>

                  {/* TASK LIST */}

                  <div className="mt-6 space-y-3">
                    {selectedProjectTasks.length ===
                    0 ? (
                      <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-10 text-center">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-white shadow-sm">
                          ✓
                        </div>

                        <p className="mt-4 font-semibold text-slate-700">
                          No tasks in this project
                        </p>

                        <p className="mt-1 text-sm text-slate-500">
                          Add a task to start tracking progress.
                        </p>

                        <button
                          type="button"
                          onClick={
                            openCreateTask
                          }
                          className="lifeos-button mt-5"
                        >
                          Add First Task
                        </button>
                      </div>
                    ) : (
                      selectedProjectTasks.map(
                        (task) => (
                          <div
                            key={task.id}
                            className={`flex flex-col gap-4 rounded-2xl border p-4 transition sm:flex-row sm:items-center sm:justify-between ${
                              task.completed
                                ? "border-slate-100 bg-slate-50/70"
                                : "border-slate-100 bg-white/70 hover:border-indigo-100"
                            }`}
                          >
                            {/* TASK INFO */}

                            <div className="flex min-w-0 items-start gap-3">
                              <button
                                type="button"
                                onClick={() =>
                                  toggleTask(
                                    task
                                  )
                                }
                                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold transition ${
                                  task.completed
                                    ? "border-indigo-500 bg-indigo-500 text-white"
                                    : "border-slate-300 bg-white text-transparent hover:border-indigo-400"
                                }`}
                                title={
                                  task.completed
                                    ? "Mark incomplete"
                                    : "Mark complete"
                                }
                              >
                                ✓
                              </button>

                              <div className="min-w-0">
                                <p
                                  className={`font-semibold ${
                                    task.completed
                                      ? "text-slate-400 line-through"
                                      : "text-slate-900"
                                  }`}
                                >
                                  {task.title}
                                </p>

                                <p className="mt-1 text-sm text-slate-500">
                                  Due:{" "}
                                  {formatDate(
                                    task.due_date
                                  )}
                                </p>
                              </div>
                            </div>

                            {/* TASK ACTIONS */}

                            <div className="flex items-center gap-3">
                              <span
                                className={`rounded-full border px-3 py-1 text-xs font-semibold ${getPriorityClass(
                                  task.priority
                                )}`}
                              >
                                {task.priority}
                              </span>

                              <button
                                type="button"
                                onClick={() =>
                                  deleteTask(
                                    task.id
                                  )
                                }
                                className="rounded-xl px-3 py-2 text-sm font-medium text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        )
                      )
                    )}
                  </div>
                </div>
              </section>
            )}
          </>
        )}
      </div>

      {/* =======================================================
          CREATE / EDIT PROJECT MODAL
      ======================================================= */}

      {showProjectForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-5 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              closeProjectForm();
            }
          }}
        >
          <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-white/40 bg-white/95 shadow-2xl backdrop-blur-xl">

            {/* MODAL HEADER */}

            <div className="border-b border-slate-100 bg-gradient-to-r from-indigo-50/70 via-white to-cyan-50/70 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-100">
                      📁
                    </div>

                    <h2 className="text-xl font-bold text-slate-900">
                      {editingProjectId !== null
                        ? "Edit Project"
                        : "Create Project"}
                    </h2>
                  </div>

                  <p className="mt-2 text-sm text-slate-500">
                    {editingProjectId !== null
                      ? "Update your project details."
                      : "Create a new project and start tracking its progress."}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeProjectForm}
                  disabled={savingProject}
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-xl text-slate-400 transition hover:bg-white hover:text-slate-900 disabled:opacity-50"
                >
                  ×
                </button>
              </div>
            </div>

            {/* FORM */}

            <form
              onSubmit={saveProject}
              className="space-y-5 p-6"
            >
              {/* NAME */}

              <div>
                <label className="text-sm font-semibold text-slate-700">
                  Project name
                </label>

                <input
                  type="text"
                  value={projectName}
                  onChange={(event) =>
                    setProjectName(
                      event.target.value
                    )
                  }
                  placeholder="e.g. LifeOS B.Tech Project"
                  autoFocus
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                />
              </div>

              {/* DESCRIPTION */}

              <div>
                <label className="text-sm font-semibold text-slate-700">
                  Description
                </label>

                <textarea
                  value={
                    projectDescription
                  }
                  onChange={(event) =>
                    setProjectDescription(
                      event.target.value
                    )
                  }
                  placeholder="What is this project about?"
                  rows={4}
                  className="mt-2 w-full resize-none rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                />
              </div>

              {/* DEADLINE */}

              <div>
                <label className="text-sm font-semibold text-slate-700">
                  Deadline
                </label>

                <input
                  type="date"
                  value={projectDeadline}
                  onChange={(event) =>
                    setProjectDeadline(
                      event.target.value
                    )
                  }
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 outline-none transition focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                />
              </div>

              {/* STATUS */}

              <div>
                <label className="text-sm font-semibold text-slate-700">
                  Status
                </label>

                <select
                  value={projectStatus}
                  onChange={(event) =>
                    setProjectStatus(
                      event.target.value
                    )
                  }
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 outline-none transition focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                >
                  <option value="Active">
                    Active
                  </option>

                  <option value="On Hold">
                    On Hold
                  </option>

                  <option value="Completed">
                    Completed
                  </option>
                </select>
              </div>

              {/* BUTTONS */}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeProjectForm}
                  disabled={savingProject}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-3 font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    savingProject ||
                    !projectName.trim()
                  }
                  className="lifeos-button flex-1 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {savingProject
                    ? "Saving..."
                    : editingProjectId !==
                        null
                    ? "Save Changes"
                    : "Create Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =======================================================
          CREATE TASK MODAL
      ======================================================= */}

      {showTaskForm &&
        selectedProject && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-5 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (
                event.target ===
                event.currentTarget
              ) {
                closeTaskForm();
              }
            }}
          >
            <div className="w-full max-w-md overflow-hidden rounded-3xl border border-white/40 bg-white/95 shadow-2xl backdrop-blur-xl">

              {/* HEADER */}

              <div className="border-b border-slate-100 bg-gradient-to-r from-indigo-50/70 via-white to-cyan-50/70 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-100">
                        ✓
                      </div>

                      <h2 className="text-xl font-bold text-slate-900">
                        Add Project Task
                      </h2>
                    </div>

                    <p className="mt-2 text-sm text-slate-500">
                      {selectedProject.name}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={closeTaskForm}
                    disabled={creatingTask}
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-xl text-slate-400 transition hover:bg-white hover:text-slate-900 disabled:opacity-50"
                  >
                    ×
                  </button>
                </div>
              </div>

              {/* FORM */}

              <form
                onSubmit={createTask}
                className="space-y-5 p-6"
              >
                {/* TASK TITLE */}

                <div>
                  <label className="text-sm font-semibold text-slate-700">
                    Task name
                  </label>

                  <input
                    type="text"
                    value={taskTitle}
                    onChange={(event) =>
                      setTaskTitle(
                        event.target.value
                      )
                    }
                    placeholder="e.g. Build project dashboard"
                    autoFocus
                    className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                  />
                </div>

                {/* DUE DATE */}

                <div>
                  <label className="text-sm font-semibold text-slate-700">
                    Due date
                  </label>

                  <input
                    type="date"
                    value={taskDueDate}
                    onChange={(event) =>
                      setTaskDueDate(
                        event.target.value
                      )
                    }
                    className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 outline-none transition focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                  />
                </div>

                {/* PRIORITY */}

                <div>
                  <label className="text-sm font-semibold text-slate-700">
                    Priority
                  </label>

                  <select
                    value={taskPriority}
                    onChange={(event) =>
                      setTaskPriority(
                        event.target.value
                      )
                    }
                    className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 outline-none transition focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                  >
                    <option value="Low">
                      Low
                    </option>

                    <option value="Medium">
                      Medium
                    </option>

                    <option value="High">
                      High
                    </option>
                  </select>
                </div>

                {/* PROJECT INFO */}

                <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50/70 to-cyan-50/70 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
                    Project
                  </p>

                  <p className="mt-1 font-semibold text-slate-900">
                    {selectedProject.name}
                  </p>
                </div>

                {/* BUTTONS */}

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={closeTaskForm}
                    disabled={creatingTask}
                    className="flex-1 rounded-xl border border-slate-200 px-4 py-3 font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={
                      creatingTask ||
                      !taskTitle.trim() ||
                      !taskDueDate
                    }
                    className="lifeos-button flex-1 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {creatingTask
                      ? "Creating..."
                      : "Create Task"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
    </main>
  );
}