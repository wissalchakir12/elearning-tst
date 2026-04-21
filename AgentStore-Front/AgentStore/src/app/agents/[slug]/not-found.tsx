import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="col-start-3 row-start-1 max-sm:col-span-full max-sm:col-start-1">
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4">
        <h1 className="text-4xl font-bold tracking-tight text-gray-950">Agent not found</h1>
        <p className="mt-4 text-lg text-gray-600">
          The agent you're looking for doesn't exist.
        </p>
        <Link
          href="/agents"
          className="mt-8 rounded-full bg-gray-950 px-6 py-3 text-sm font-semibold text-white hover:bg-gray-800"
        >
          Back to Agents
        </Link>
      </div>
    </div>
  );
}

