export default function ProductDetailLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading product details"
      className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12"
    >
      <div className="h-4 w-56 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-6">
          <div className="aspect-4/3 animate-pulse rounded-3xl bg-zinc-100 dark:bg-zinc-800" />
          <div className="grid grid-cols-3 gap-3">
            <div className="h-24 animate-pulse rounded-2xl bg-zinc-100 dark:bg-zinc-800" />
            <div className="h-24 animate-pulse rounded-2xl bg-zinc-100 dark:bg-zinc-800" />
            <div className="h-24 animate-pulse rounded-2xl bg-zinc-100 dark:bg-zinc-800" />
          </div>
        </div>
        <div className="space-y-5 lg:col-span-6">
          <div className="h-4 w-32 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-10 w-3/4 animate-pulse rounded-xl bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-8 w-28 animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-20 w-full animate-pulse rounded-xl bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-12 w-full animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-800" />
        </div>
      </div>
    </div>
  );
}
