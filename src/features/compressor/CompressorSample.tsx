const RESULTS = [
  { asked: "18 MB", got: "17.4 MB", picture: "1920 × 1080", time: "16 seconds" },
  { asked: "10 MB", got: "9.7 MB", picture: "1564 × 880", time: "15 seconds" },
  { asked: "5 MB", got: "4.9 MB", picture: "1098 × 618", time: "18 seconds" },
  { asked: "3 MB", got: "2.9 MB", picture: "848 × 478", time: "14 seconds" },
];

/** What came of shrinking one real video. */
export function CompressorSample() {
  return (
    <section aria-labelledby="sample" className="mt-16 border-t-2 border-ink pt-3.5">
      <h2 id="sample" className="mb-1.5 text-xl font-bold">
        One 32 MB video, four ways
      </h2>
      <p className="max-w-3xl leading-normal text-muted">
        It&apos;s a minute of pages scrolling by, 1920 × 1080 with no sound. At 3 MB the headlines read easily but edges turn rough. We ran this in
        Chrome 158 on 11 December 2026. The times are from an M1 Mac, so allow more on an older computer.
      </p>
      <table className="mt-4 w-full text-left tabular-nums max-sm:text-sm">
        <thead>
          <tr className="border-b-2 border-ink">
            <th scope="col" className="py-2 pr-2 font-semibold">Asked for</th>
            <th scope="col" className="py-2 pr-2 font-semibold">Got</th>
            <th scope="col" className="py-2 pr-2 font-semibold">Picture</th>
            <th scope="col" className="py-2 font-semibold">Time</th>
          </tr>
        </thead>
        <tbody>
          {RESULTS.map(({ asked, got, picture, time }) => (
            <tr key={asked} className="border-b border-rule">
              <th scope="row" className="py-2 pr-2 font-normal">{asked}</th>
              <td className="py-2 pr-2 font-semibold">{got}</td>
              <td className="py-2 pr-2">{picture}</td>
              <td className="py-2">{time}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
