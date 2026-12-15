const RESULTS = [
  { asked: "18 MB", got: "17.4 MB", picture: "1920 × 1080", time: "16 seconds" },
  { asked: "10 MB", got: "9.7 MB", picture: "1564 × 880", time: "15 seconds" },
  { asked: "5 MB", got: "4.9 MB", picture: "1098 × 618", time: "18 seconds" },
  { asked: "3 MB", got: "2.9 MB", picture: "848 × 478", time: "14 seconds" },
];

/** What came of shrinking one real video. */
export function CompressorSample() {
  return (
    <section aria-labelledby="sample" className="ui-card mt-16 p-6 max-md:mt-12 sm:p-8">
      <p className="text-xs font-bold uppercase tracking-[0.09em] text-fern">Real measurement</p>
      <h2 id="sample" className="subhead mt-2 max-w-4xl">
        One 32 MB video, four ways
      </h2>
      <p className="mt-3 max-w-3xl text-[15.5px] leading-relaxed text-muted">
        It&apos;s a minute of pages scrolling by, 1920 × 1080 with no sound. At 3 MB the headlines read easily but edges turn rough. We ran this in
        Chrome 158 on 11 December 2026. The times are from an M1 Mac, so allow more on an older computer.
      </p>
      <div className="mt-5 overflow-x-auto rounded-xl border border-rule">
        <table className="w-full text-left tabular-nums max-sm:text-sm">
          <thead className="bg-surface text-xs uppercase tracking-[0.06em] text-muted">
            <tr className="border-b border-rule">
              <th scope="col" className="px-4 py-3 font-bold">Asked for</th>
              <th scope="col" className="px-4 py-3 font-bold">Got</th>
              <th scope="col" className="px-4 py-3 font-bold">Picture</th>
              <th scope="col" className="px-4 py-3 font-bold">Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-rule bg-white">
            {RESULTS.map(({ asked, got, picture, time }) => (
              <tr key={asked}>
                <th scope="row" className="px-4 py-3 font-medium text-muted">{asked}</th>
                <td className="px-4 py-3 font-bold text-fern">{got}</td>
                <td className="px-4 py-3 text-ink">{picture}</td>
                <td className="px-4 py-3 text-muted">{time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
