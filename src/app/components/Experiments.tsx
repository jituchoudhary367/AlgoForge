import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from "recharts";

export function Experiments() {
  const experiments = [
    { name: "Baseline Linear", kernel: "linear", c: "1.0", gamma: "—", accuracy: "0.892", f1: "0.885", time: "0.12s", notes: "Good baseline" },
    { name: "RBF Default", kernel: "rbf", c: "1.0", gamma: "scale", accuracy: "0.942", f1: "0.938", time: "0.18s", notes: "Best overall" },
    { name: "RBF Tuned", kernel: "rbf", c: "10.0", gamma: "0.1", accuracy: "0.935", f1: "0.931", time: "0.21s", notes: "Slight overfit" },
    { name: "Polynomial", kernel: "poly", c: "1.0", gamma: "scale", accuracy: "0.901", f1: "0.896", time: "0.25s", notes: "Slower convergence" },
  ];

  const accuracyData = experiments.map(exp => ({
    name: exp.name.split(' ')[0],
    accuracy: parseFloat(exp.accuracy) * 100,
  }));

  const timeData = experiments.map(exp => ({
    name: exp.name.split(' ')[0],
    time: parseFloat(exp.time) * 100,
  }));

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-white" style={{ fontFamily: 'DM Sans', fontWeight: 600, fontSize: '24px' }}>
          Experiments
        </h1>
        <button
          className="px-4 py-2 rounded-lg transition-colors"
          style={{ background: '#FFFFFF', color: '#000000', fontFamily: 'DM Sans', fontWeight: 500, fontSize: '14px' }}
        >
          + New Run
        </button>
      </div>

      {/* Table */}
      <div className="rounded-xl overflow-hidden mb-6" style={{ background: '#111111', border: '1px solid #262626' }}>
        <table className="w-full">
          <thead>
            <tr style={{ background: '#161616' }}>
              <th className="text-left px-4 py-3" style={{ color: '#505050', fontSize: '12px', fontWeight: 500, fontFamily: 'DM Sans', letterSpacing: '0.05em' }}>
                RUN NAME
              </th>
              <th className="text-left px-4 py-3" style={{ color: '#505050', fontSize: '12px', fontWeight: 500, fontFamily: 'DM Sans', letterSpacing: '0.05em' }}>
                KERNEL
              </th>
              <th className="text-left px-4 py-3" style={{ color: '#505050', fontSize: '12px', fontWeight: 500, fontFamily: 'DM Sans', letterSpacing: '0.05em' }}>
                C
              </th>
              <th className="text-left px-4 py-3" style={{ color: '#505050', fontSize: '12px', fontWeight: 500, fontFamily: 'DM Sans', letterSpacing: '0.05em' }}>
                GAMMA
              </th>
              <th className="text-left px-4 py-3" style={{ color: '#505050', fontSize: '12px', fontWeight: 500, fontFamily: 'DM Sans', letterSpacing: '0.05em' }}>
                ACCURACY
              </th>
              <th className="text-left px-4 py-3" style={{ color: '#505050', fontSize: '12px', fontWeight: 500, fontFamily: 'DM Sans', letterSpacing: '0.05em' }}>
                F1
              </th>
              <th className="text-left px-4 py-3" style={{ color: '#505050', fontSize: '12px', fontWeight: 500, fontFamily: 'DM Sans', letterSpacing: '0.05em' }}>
                TRAIN TIME
              </th>
              <th className="text-left px-4 py-3" style={{ color: '#505050', fontSize: '12px', fontWeight: 500, fontFamily: 'DM Sans', letterSpacing: '0.05em' }}>
                NOTES
              </th>
            </tr>
          </thead>
          <tbody>
            {experiments.map((exp, index) => (
              <tr key={exp.name} style={{ borderTop: '1px solid #262626' }}>
                <td className="px-4 py-3" style={{ color: '#FFFFFF', fontSize: '14px', fontFamily: 'DM Sans' }}>
                  {exp.name}
                </td>
                <td className="px-4 py-3" style={{ color: '#A0A0A0', fontSize: '14px', fontFamily: 'DM Sans' }}>
                  {exp.kernel}
                </td>
                <td className="px-4 py-3" style={{ color: '#A0A0A0', fontSize: '14px', fontFamily: 'DM Sans' }}>
                  {exp.c}
                </td>
                <td className="px-4 py-3" style={{ color: '#A0A0A0', fontSize: '14px', fontFamily: 'DM Sans' }}>
                  {exp.gamma}
                </td>
                <td className="px-4 py-3" style={{ color: index === 1 ? '#FFFFFF' : '#A0A0A0', fontSize: '14px', fontFamily: 'DM Sans', fontWeight: index === 1 ? 600 : 400 }}>
                  {exp.accuracy}
                </td>
                <td className="px-4 py-3" style={{ color: index === 1 ? '#FFFFFF' : '#A0A0A0', fontSize: '14px', fontFamily: 'DM Sans', fontWeight: index === 1 ? 600 : 400 }}>
                  {exp.f1}
                </td>
                <td className="px-4 py-3" style={{ color: '#A0A0A0', fontSize: '14px', fontFamily: 'DM Sans' }}>
                  {exp.time}
                </td>
                <td className="px-4 py-3" style={{ color: '#A0A0A0', fontSize: '14px', fontFamily: 'DM Sans' }}>
                  {exp.notes}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-2 gap-4">
        {/* Accuracy Chart */}
        <div className="rounded-xl p-6" style={{ background: '#111111', border: '1px solid #262626' }}>
          <div className="mb-4" style={{ color: '#FFFFFF', fontSize: '16px', fontWeight: 500, fontFamily: 'DM Sans' }}>
            Accuracy by Run
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={accuracyData}>
              <XAxis
                dataKey="name"
                stroke="#505050"
                tick={{ fill: '#A0A0A0', fontSize: 12, fontFamily: 'DM Sans' }}
              />
              <YAxis
                stroke="#505050"
                tick={{ fill: '#A0A0A0', fontSize: 12, fontFamily: 'DM Sans' }}
                domain={[85, 100]}
              />
              <Bar dataKey="accuracy" fill="#FFFFFF" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Training Time Chart */}
        <div className="rounded-xl p-6" style={{ background: '#111111', border: '1px solid #262626' }}>
          <div className="mb-4" style={{ color: '#FFFFFF', fontSize: '16px', fontWeight: 500, fontFamily: 'DM Sans' }}>
            Train Time by Run
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={timeData}>
              <XAxis
                dataKey="name"
                stroke="#505050"
                tick={{ fill: '#A0A0A0', fontSize: 12, fontFamily: 'DM Sans' }}
              />
              <YAxis
                stroke="#505050"
                tick={{ fill: '#A0A0A0', fontSize: 12, fontFamily: 'DM Sans' }}
              />
              <Bar dataKey="time" fill="#FFFFFF" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
