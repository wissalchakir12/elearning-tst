export default function LoadingCourseDetail() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-2 sm:px-6 lg:px-8">
      <div className="mb-6 h-5 w-36 animate-pulse rounded bg-zinc-100" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[360px_1fr]">
        <div className="rounded-xl border border-zinc-200 bg-white p-4">
          <div className="h-3 w-24 animate-pulse rounded bg-zinc-100" />
          <div className="mt-4 space-y-3">
            <div className="h-4 w-56 animate-pulse rounded bg-zinc-100" />
            <div className="h-4 w-64 animate-pulse rounded bg-zinc-100" />
            <div className="h-4 w-60 animate-pulse rounded bg-zinc-100" />
          </div>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4 sm:p-6">
          <div className="h-3 w-20 animate-pulse rounded bg-zinc-100" />
          <div className="mt-3 h-7 w-80 animate-pulse rounded bg-zinc-100" />
          <div className="mt-6 h-40 w-full animate-pulse rounded bg-zinc-100" />
        </div>
      </div>
    </div>
  );
}

