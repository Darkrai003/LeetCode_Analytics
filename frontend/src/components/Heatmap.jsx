import { useMemo } from "react";

const DAY_MS = 24 * 60 * 60 * 1000;

const colorForCount = (count) => {
  if (count === 0) return "var(--heat-0)";
  if (count === 1) return "var(--heat-1)";
  if (count <= 3) return "var(--heat-2)";
  if (count <= 6) return "var(--heat-3)";
  return "var(--heat-4)";
};

export default function Heatmap({ calendar }) {
  const { weeks, totalDays, activeDays } = useMemo(() => {
    // calendar: { "unixSeconds": count }
    const byDate = {};
    for (const [ts, count] of Object.entries(calendar || {})) {
      const d = new Date(Number(ts) * 1000);
      const key = d.toISOString().slice(0, 10);
      byDate[key] = (byDate[key] || 0) + count;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const daysBack = 182; // ~26 weeks, keeps the grid a readable width
    const start = new Date(today.getTime() - daysBack * DAY_MS);
    // align start to the most recent Sunday on/before `start`
    const alignedStart = new Date(start.getTime() - start.getDay() * DAY_MS);

    const days = [];
    for (let t = alignedStart.getTime(); t <= today.getTime(); t += DAY_MS) {
      const d = new Date(t);
      const key = d.toISOString().slice(0, 10);
      days.push({ date: key, count: byDate[key] || 0 });
    }

    const weeksArr = [];
    for (let i = 0; i < days.length; i += 7) {
      weeksArr.push(days.slice(i, i + 7));
    }

    const active = days.filter((d) => d.count > 0).length;

    return { weeks: weeksArr, totalDays: days.length, activeDays: active };
  }, [calendar]);

  return (
    <div className="heatmap-wrap">
      <div className="heatmap-grid">
        {weeks.map((week, wi) => (
          <div className="heatmap-col" key={wi}>
            {week.map((day) => (
              <div
                key={day.date}
                className="heatmap-cell"
                style={{ background: colorForCount(day.count) }}
                title={`${day.date}: ${day.count} submission${day.count === 1 ? "" : "s"}`}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="heatmap-footer">
        <span>{activeDays} active days in the last {totalDays} days</span>
        <div className="heatmap-legend">
          <span>Less</span>
          {[0, 1, 2, 6, 10].map((c) => (
            <div key={c} className="heatmap-cell" style={{ background: colorForCount(c) }} />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
