export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <h1 className="text-4xl font-bold text-gray-900">
        LifeOS
      </h1>

      <p className="mt-2 text-gray-600">
        Your personal operating system.
      </p>

      <div className="mt-8 grid gap-6 md:grid-cols-3">
        <div className="rounded-xl bg-white p-6 shadow">
          <h2 className="text-xl font-semibold">Tasks</h2>
          <p className="mt-2 text-gray-500">
            Manage your tasks and deadlines.
          </p>
        </div>

        <div className="rounded-xl bg-white p-6 shadow">
          <h2 className="text-xl font-semibold">Projects</h2>
          <p className="mt-2 text-gray-500">
            Track your academic and personal projects.
          </p>
        </div>

        <div className="rounded-xl bg-white p-6 shadow">
          <h2 className="text-xl font-semibold">AI Assistant</h2>
          <p className="mt-2 text-gray-500">
            Get help planning your day.
          </p>
        </div>
      </div>
    </main>
  );
}