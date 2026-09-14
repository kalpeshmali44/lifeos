"use client";

import { useEffect, useState } from "react";

type Project = {
  id: number;
  name: string;
};

type TaskFormProps = {
  onClose: () => void;
  onCreate: (task: {
    title: string;
    dueDate: string;
    priority: string;
    projectId: number | null;
    estimatedMinutes: number;
  }) => void;
};

const API_URL = "http://127.0.0.1:8000";

export default function TaskForm({
  onClose,
  onCreate,
}: TaskFormProps) {
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState("Medium");

  const [projects, setProjects] = useState<Project[]>([]);
  const [projectId, setProjectId] = useState<number | null>(null);

  const [estimatedMinutes, setEstimatedMinutes] =
    useState(30);

  const [loadingProjects, setLoadingProjects] =
    useState(true);

  // =========================
  // LOAD PROJECTS
  // =========================

  useEffect(() => {
    async function loadProjects() {
      try {
        const response = await fetch(
          `${API_URL}/projects`
        );

        if (!response.ok) {
          throw new Error(
            "Failed to load projects"
          );
        }

        const data = await response.json();

        setProjects(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoadingProjects(false);
      }
    }

    loadProjects();
  }, []);

  // =========================
  // SUBMIT
  // =========================

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!title.trim() || !dueDate) {
      return;
    }

    if (estimatedMinutes <= 0) {
      return;
    }

    onCreate({
      title,
      dueDate,
      priority,
      projectId,
      estimatedMinutes,
    });

    setTitle("");
    setDueDate("");
    setPriority("Medium");
    setProjectId(null);
    setEstimatedMinutes(30);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">

        {/* HEADER */}

        <div className="flex items-center justify-between">

          <h2 className="text-xl font-semibold">
            Create Task
          </h2>

          <button
            onClick={onClose}
            className="text-xl text-gray-400 hover:text-gray-700"
          >
            ×
          </button>

        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-6 space-y-5"
        >

          {/* TASK NAME */}

          <div>

            <label className="text-sm font-medium text-gray-700">
              Task name
            </label>

            <input
              type="text"
              value={title}
              onChange={(e) =>
                setTitle(e.target.value)
              }
              placeholder="e.g. Complete DBMS assignment"
              className="mt-2 w-full rounded-lg border px-4 py-3 outline-none focus:ring-2"
            />

          </div>

          {/* PROJECT */}

          <div>

            <label className="text-sm font-medium text-gray-700">
              Project
            </label>

            <select
              value={projectId ?? ""}
              onChange={(e) => {
                const value = e.target.value;

                setProjectId(
                  value === ""
                    ? null
                    : Number(value)
                );
              }}
              disabled={loadingProjects}
              className="mt-2 w-full rounded-lg border px-4 py-3 outline-none focus:ring-2"
            >

              <option value="">
                {loadingProjects
                  ? "Loading projects..."
                  : "No project / Personal task"}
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
              onChange={(e) =>
                setDueDate(e.target.value)
              }
              className="mt-2 w-full rounded-lg border px-4 py-3 outline-none focus:ring-2"
            />

          </div>

          {/* PRIORITY */}

          <div>

            <label className="text-sm font-medium text-gray-700">
              Priority
            </label>

            <select
              value={priority}
              onChange={(e) =>
                setPriority(e.target.value)
              }
              className="mt-2 w-full rounded-lg border px-4 py-3 outline-none"
            >

              <option>Low</option>
              <option>Medium</option>
              <option>High</option>

            </select>

          </div>

          {/* ESTIMATED TIME */}

          <div>

            <label className="text-sm font-medium text-gray-700">
              Estimated time
            </label>

            <div className="mt-2 flex items-center gap-3">

              <input
                type="number"
                min="1"
                value={estimatedMinutes}
                onChange={(e) =>
                  setEstimatedMinutes(
                    Number(e.target.value)
                  )
                }
                className="w-full rounded-lg border px-4 py-3 outline-none focus:ring-2"
              />

              <span className="text-sm text-gray-500">
                minutes
              </span>

            </div>

            <p className="mt-1 text-xs text-gray-400">
              Example: 30, 60, 90, 120
            </p>

          </div>

          {/* BUTTONS */}

          <div className="flex gap-3 pt-2">

            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border px-4 py-3 font-medium"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="flex-1 rounded-lg bg-gray-900 px-4 py-3 font-medium text-white"
            >
              Create Task
            </button>

          </div>

        </form>

      </div>

    </div>
  );
}