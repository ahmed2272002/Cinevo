"use client";

export default function WatchError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="container mx-auto min-h-screen px-4 pb-16 pt-28 text-white">
      <div role="alert" className="rounded-xl border border-white/10 bg-[#101318] p-5">
        <h1 className="text-2xl font-bold">Unable to load Watch</h1>
        <p className="mt-2 text-sm text-white/70">The title could not be loaded. Please try again.</p>
        <button type="button" onClick={reset} className="mt-4 rounded-md border border-white/20 px-4 py-2 hover:border-red-500">Retry</button>
      </div>
    </main>
  );
}
