import { Line, LineChart, ResponsiveContainer } from 'recharts';

export default function Sparkline({ data, positive }) {
  if (!data || data.length === 0) {
    return <div className="h-10 w-24" />;
  }
  const points = data.map((value, i) => ({ i, value }));
  const color = positive ? '#5eead4' : '#fb7185';

  return (
    <div className="h-10 w-24">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={points}>
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
