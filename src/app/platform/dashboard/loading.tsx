export default function Loading() {
  return (
    <div role="status" className="animate-pulse space-y-6">
      <span className="sr-only">Loading dashboard</span>
      <div className="h-16 w-72 rounded-2xl bg-[#E4ECFA]" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((card) => <div key={card} className="h-36 rounded-3xl bg-[#E4ECFA]" />)}
      </div>
      <div className="h-72 rounded-3xl bg-[#E4ECFA]" />
    </div>
  );
}
