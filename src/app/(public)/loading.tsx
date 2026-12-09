export default function PublicLoading() {
  return (
    <div className="min-h-screen bg-[#542E36] px-5 pt-36 pb-24 sm:px-8">
      <div className="mx-auto max-w-6xl animate-pulse">
        <div className="mx-auto max-w-xl text-center">
          <div className="mx-auto h-3 w-28 rounded-full bg-[#F8F5F0]/15" />
          <div className="mx-auto mt-5 h-12 w-3/4 rounded-xl bg-[#F8F5F0]/12" />
          <div className="mx-auto mt-4 h-4 w-2/3 rounded-full bg-[#F8F5F0]/10" />
        </div>
        <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-72 rounded-xl bg-[#F8F5F0]/[0.06]" />
          ))}
        </div>
      </div>
    </div>
  );
}
