export default function ServicesLoading() {
  return (
    <div className="container-pp py-8" role="status">
      <span className="sr-only">Loading services…</span>
      <div aria-hidden className="service-placeholder">
        <div className="h-60 rounded bg-blush-900" />
        <div className="my-7 h-11 rounded-lg bg-blush-100" />
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i}>
              <div className="aspect-[4/3] rounded-t-[5rem] bg-blush-100" />
              <div className="mt-5 h-6 w-3/5 rounded bg-blush-100" />
              <div className="mt-3 h-4 rounded bg-blush-100" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
