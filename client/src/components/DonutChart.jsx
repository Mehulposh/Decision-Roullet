import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

function DonutChart({ data, total }) {
  if (!data || data.length === 0) return null;

  return (
    <div className="relative w-full h-55 flex items-center justify-center">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="count"
            nameKey="choice"
            cx="50%"
            cy="50%"
            innerRadius={50}
            outerRadius={75}
            paddingAngle={3}
          >
            {data.map((entry) => (
              <Cell key={entry.choice} fill={entry.color} />
            ))}
          </Pie>

          <Tooltip
            contentStyle={{
              background: "#111",
              border: "1px solid #333",
              borderRadius: "8px",
              fontSize: "12px",
            }}
            formatter={(value, name, props) => [
              `${value} spins`,
              props.payload.choice,
            ]}
          />
        </PieChart>
      </ResponsiveContainer>

      {/* Center Label */}
      <div className="absolute text-center">
        <p className="text-xl font-bold">{total}</p>
        <p className="text-xs opacity-60">spins</p>
      </div>
    </div>
  );
}


export default DonutChart