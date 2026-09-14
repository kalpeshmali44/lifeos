"use client";

import { useEffect, useState } from "react";

type Project = {
  id: number;
  name: string;
};

type Task = {
  id: number;
  title: string;
  due_date: string;
  priority: string;
  completed: boolean;
  project_id: number | null;
};

type TaskDetailsModalProps = {
  task: Task;
  onClose: () => void;
  onUpdated: (task: Task) => void;
  onDeleted: (id: number) => void;
};

const API_URL = "http://127.0.0.1:8000";

export default function TaskDetailsModal({
  task,
  onClose,
  onUpdated,
  onDeleted,
}: TaskDetailsModalProps) {
  const [title, setTitle] = useState(task.title);
  const [dueDate, setDueDate] = useState(task.due_date);
  const [priority, setPriority] = useState(task.priority);
  const [projectId, setProjectId] = useState<number | null>(
    task.project_id
  );

  const [projects, setProjects] = useState<Project[]>([]);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  // =========================
  // LOAD PROJECTS
  // =========================

  useEffect(() => {
    async function loadProjects() {
      try {
        const response = await fetch(`${API_URL}/projects`);

        if (!response.ok) {
          throw new Error("Failed to load projects");
        }

        const data = await response.json();

        setProjects(data);
      } catch (error) {
        console.error(error);
      }
    }

    loadProjects();
  }, []);

  // =========================
  // UPDATE TASK
  // =========================

  async function updateTask() {
    if (!title.trim() || !dueDate) {
      setError("Task name and due date are required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const response = await fetch(
        `${API_URL}/tasks/${task.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: title.trim(),
            due_date: dueDate,
            priority,
            project_id: projectId,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update task");
      }

      const updatedTask = await response.json();

      onUpdated(updatedTask);
      onClose();
    } catch (error) {
      console.error(error);

      setError("Unable to update task.");
    } finally {
      setSaving(false);
    }
  }

  // =========================
  // TOGGLE COMPLETE
  // =========================

  async function toggleComplete() {
    try {
      setSaving(true);
      setError("");

      const response = await fetch(
        `${API_URL}/tasks/${task.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            completed: !task.completed,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update task");
      }

      const updatedTask = await response.json();

      onUpdated(updatedTask);
    } catch (error) {
      console.error(error);

      setError("Unable to update task.");
    } finally {
      setSaving(false);
    }
  }

  // =========================
  // DELETE
  // =========================

  async function deleteTask() {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeleting(true);
      setError("");

      const response = await fetch(
        `${API_URL}/tasks/${task.id}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to delete task");
      }

      onDeleted(task.id);
      onClose();
    } catch (error) {
      console.error(error);

      setError("Unable to delete task.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">

        {/* =========================
            HEADER
        ========================= */}

        <div className="flex items-center justify-between">

          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Task Details
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Edit your task information.
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg px-3 py-2 text-xl text-gray-400 hover:bg-gray-100 hover:text-gray-700"
          >
            ×
          </button>

        </div>

        {/* =========================
            ERROR
        ========================= */}

        {error && (
          <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* =========================
            FORM
        ========================= */}

        <div className="mt-6 space-y-5">

          {/* TITLE */}

          <div>

            <label className="text-sm font-medium text-gray-700">
              Task name
            </label>

            <input
              type="text"
              value={title}
              onChange={(event) =>
                setTitle(event.target.value)
              }
              className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-200"
            />

          </div>

          {/* PROJECT */}

          <div>

            <label className="text-sm font-medium text-gray-700">
              Project
            </label>

            <select
              value={projectId ?? ""}
              onChange={(event) => {
                const value = event.target.value;

                setProjectId(
                  value === ""
                    ? null
                    : Number(value)
                );
              }}
              className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-gray-900"
            >

              <option value="">
                Personal task / No project
              </option>

              {projects.map((project) => (
                <option
                  key={project.id}
                  value={project.id}
                >
                  {project.name}
                </option>
              ))}

            </select>

          </div>

          {/* DUE DATE */}

          <div>

            <label className="text-sm font-medium text-gray-700">
              Due date
            </label>

            <input
              type="date"
              value={dueDate}
              onChange={(event) =>
                setDueDate(event.target.value)
              }
              className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-gray-900"
            />

          </div>

          {/* PRIORITY */}

          <div>

            <label className="text-sm font-medium text-gray-700">
              Priority
            </label>

            <select
              value={priority}
              onChange={(event) =>
                setPriority(event.target.value)
              }
              className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none"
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

          {/* STATUS */}

          <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">

            <div className="flex items-center justify-between">

              <div>

                <p className="font-medium text-gray-900">
                  Task status
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  {task.completed
                    ? "This task is completed."
                    : "This task is still in progress."}
                </p>

              </div>

              <button
                onClick={toggleComplete}
                disabled={saving}
                className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                  task.completed
                    ? "bg-gray-200 text-gray-700 hover:bg-gray-300"
                    : "bg-gray-900 text-white hover:bg-gray-800"
                }`}
              >
                {task.completed
                  ? "Mark incomplete"
                  : "Mark complete"}
              </button>

            </div>

          </div>

        </div>

        {/* =========================
            ACTIONS
        ========================= */}

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">

          <button
            onClick={deleteTask}
            disabled={deleting}
            className="rounded-lg px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
          >
            {deleting
              ? "Deleting..."
              : "Delete Task"}
          </button>

          <div className="flex gap-3">

            <button
              onClick={onClose}
              className="rounded-lg border border-gray-300 px-4 py-2 font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>

            <button
              onClick={updateTask}
              disabled={saving}
              className="rounded-lg bg-gray-900 px-5 py-2 font-semibold text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : "Save Changes"}
            </button>

          </div>

        </div>

      </div>
    </div>
  );
}