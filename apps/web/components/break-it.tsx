const steps = [
  ["Request", "The client asks the API for an order. The API asks the database."],
  ["Failure", "The database doesn't answer in time."],
  ["Retry", "The API waits, then asks again."],
  ["Recovery", "The database answers, and the client gets its order."],
] as const;

export function BreakIt() {
  return (
    <section id="break-it" className="py-[clamp(3.5rem,8vw,7rem)]">
      <h2 className="text-title">Break it, rewind it</h2>
      <p className="mt-5 max-w-[36em] text-lead">
        A request that fails and recovers is over before you can read it. Here is one, in four steps.
      </p>
      <ol className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2">
        {steps.map(([name, text]) => (
          <li key={name} className="border-t-3 border-ink pt-4">
            <h3>{name}</h3>
            <p className="mt-1 max-w-[32em] text-ink-soft">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
