const getColor = (count) => {
  if (count === 0) return 'rgba(255,255,255,0.05)';
  if (count <= 2) return '#4c1d95';
  if (count <= 4) return '#6d28d9';
  if (count <= 6) return '#7c3aed';
  return '#a78bfa';
};

const ConsistencyGraph = ({ data }) => {
  if (!data?.length) return null;

  const weeks = [];
  for (let i = 0; i < data.length; i += 7) {
    weeks.push(data.slice(i, i + 7));
  }

  const maxCount = Math.max(...data.map((d) => d.count), 1);

  return (
    <div className="glass neon-border rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-slate-300 font-semibold">90-Day Consistency</h3>
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <span>Less</span>
          {[0, 2, 4, 6, 8].map((v) => (
            <div key={v} className="w-3 h-3 rounded-sm" style={{ backgroundColor: getColor(v) }} />
          ))}
          <span>More</span>
        </div>
      </div>

      <div className="flex gap-1 overflow-x-auto pb-1">
        {weeks.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-1">
            {week.map((day) => (
              <div
                key={day.date}
                title={`${day.date}: ${day.count} item${day.count !== 1 ? 's' : ''}`}
                className="w-3 h-3 rounded-sm transition-all cursor-default"
                style={{ backgroundColor: getColor(day.count) }}
              />
            ))}
          </div>
        ))}
      </div>

      <div className="flex justify-between mt-3 text-xs text-slate-600">
        <span>{data[0]?.date}</span>
        <span>{data[data.length - 1]?.date}</span>
      </div>
    </div>
  );
};

export default ConsistencyGraph;
