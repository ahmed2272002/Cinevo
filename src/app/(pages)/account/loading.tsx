
export default function Loading() {
  return (
    <main className="w-full min-h-screen animate-pulse space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between gap-5">
        <div className="space-y-3">
          <div className="h-3 w-28 rounded bg-white/10" />
          <div className="h-9 w-52 rounded-lg bg-white/10" />
          <div className="h-3 w-64 max-w-full rounded bg-white/5" />
        </div>

        <div className="h-12 w-12 rounded-full bg-white/10" />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-24 rounded-xl bg-[#17191F] border border-white/5"
          />
        ))}
      </div>

      {/* Main Content */}
      <div className="space-y-5">
        <div className="flex justify-between items-center">
          <div className="h-6 w-40 rounded bg-white/10" />
          <div className="h-9 w-32 rounded-lg bg-white/5" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((item) => (
            <div key={item} className="space-y-3">
              <div className="aspect-[2/3] rounded-xl bg-[#17191F]" />
              <div className="h-4 w-4/5 rounded bg-white/10" />
              <div className="h-3 w-2/5 rounded bg-white/5" />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
