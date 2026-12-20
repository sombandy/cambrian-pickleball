export default function ChangelogLoading() {
  return (
    <main className="pb-16 space-y-6" aria-busy="true" aria-label="Loading changelog">
      <div className="h-5 w-32 rounded-full bg-outline/60 animate-pulse" />

      <header className="space-y-2.5 animate-pulse">
        <div className="h-9 w-56 rounded-xl bg-outline/70" />
        <div className="h-4 w-80 max-w-full rounded-full bg-outline/50" />
      </header>

      {[0, 1].map((idx) => (
        <div
          key={idx}
          className="surface-card rounded-[30px] p-6 sm:p-8 animate-pulse"
        >
          <div className="mb-5 space-y-2.5">
            <div className="h-3 w-28 rounded-full bg-court-soft" />
            <div className="h-6 w-2/3 rounded-lg bg-outline/70" />
            <div className="h-3.5 w-36 rounded-full bg-outline/50" />
          </div>
          <div className="h-20 w-full rounded-2xl bg-court-soft/60 mb-5" />
          <div className="space-y-2.5">
            <div className="h-4 w-5/6 rounded-md bg-outline/50" />
            <div className="h-4 w-3/4 rounded-md bg-outline/40" />
          </div>
        </div>
      ))}
    </main>
  );
}
