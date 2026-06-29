export default function Loading() {
  return (
    <main className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-white/60 border-t-blue-500" />
        <p className="text-sm font-bold text-slate-600 animate-pulse">
          Loading...
        </p>
      </div>
    </main>
  );
}
