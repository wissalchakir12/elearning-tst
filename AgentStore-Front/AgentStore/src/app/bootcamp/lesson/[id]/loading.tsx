export default function LoadingLessonDetail() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-2 sm:px-6 lg:px-8">
      <div className="mb-6 h-5 w-40 animate-pulse rounded bg-zinc-100" />
      <div className="rounded-xl border border-zinc-200 bg-white p-4 sm:p-6">
        <div className="h-3 w-20 animate-pulse rounded bg-zinc-100" />
        <div className="mt-3 h-52 w-full animate-pulse rounded bg-zinc-100" />
        <div className="mt-6 h-7 w-96 animate-pulse rounded bg-zinc-100" />
        <div className="mt-3 h-4 w-72 animate-pulse rounded bg-zinc-100" />
      </div>
    </div>
  );
}

