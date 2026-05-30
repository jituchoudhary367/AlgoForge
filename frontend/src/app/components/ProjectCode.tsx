import { Link, useLocation } from "react-router";
import { Play, FileCode } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer } from "recharts";

export function ProjectCode() {
  const location = useLocation();
  const projectId = "svm";

  const tabs = [
    { label: "Overview", path: `/projects/${projectId}/overview` },
    { label: "Theory", path: `/projects/${projectId}/theory` },
    { label: "Formula", path: `/projects/${projectId}/formula` },
    { label: "Code", path: `/projects/${projectId}/code` },
    { label: "Experiments", path: `/projects/${projectId}/experiments` },
    { label: "Visualizations", path: `/projects/${projectId}/visualizations` },
    { label: "Notes", path: `/projects/${projectId}/notes` },
  ];

  const files = [
    { name: "data_loader.py", active: false },
    { name: "preprocessing.py", active: false },
    { name: "model.py", active: true },
    { name: "train.py", active: false },
    { name: "evaluate.py", active: false },
  ];

  const codeContent = `import numpy as np
from sklearn.svm import SVC
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split

class SVMClassifier:
    def __init__(self, kernel='rbf', C=1.0, gamma='scale'):
        self.model = SVC(kernel=kernel, C=C, gamma=gamma)
        self.scaler = StandardScaler()
        self.kernel = kernel

    def fit(self, X_train, y_train):
        X_scaled = self.scaler.fit_transform(X_train)
        self.model.fit(X_scaled, y_train)
        return self

    def predict(self, X_test):
        X_scaled = self.scaler.transform(X_test)
        return self.model.predict(X_scaled)

    def score(self, X_test, y_test):
        X_scaled = self.scaler.transform(X_test)
        return self.model.score(X_scaled, y_test)`;

  const chartData = [
    { epoch: 1, loss: 0.8 },
    { epoch: 2, loss: 0.65 },
    { epoch: 3, loss: 0.5 },
    { epoch: 4, loss: 0.38 },
    { epoch: 5, loss: 0.3 },
    { epoch: 6, loss: 0.25 },
  ];

  const recentRuns = [
    { name: "Run #42", time: "10m ago", accuracy: "94.2%" },
    { name: "Run #41", time: "1h ago", accuracy: "93.8%" },
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Tabs */}
      <div className="flex border-b flex-shrink-0" style={{ borderColor: '#262626', background: '#0D0D0D' }}>
        {tabs.map((tab) => {
          const isActive = location.pathname === tab.path;
          return (
            <Link
              key={tab.path}
              to={tab.path}
              className="px-6 py-3 transition-colors relative"
              style={{
                color: isActive ? '#FFFFFF' : '#505050',
                fontFamily: 'DM Sans',
                fontSize: '14px',
                fontWeight: 500,
              }}
            >
              {tab.label}
              {isActive && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5" style={{ background: '#FFFFFF' }} />
              )}
            </Link>
          );
        })}
      </div>

      {/* Three Panel Layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* File Tree */}
        <div className="w-45 flex-shrink-0" style={{ background: '#0D0D0D', borderRight: '1px solid #1E1E1E' }}>
          <div className="p-4">
            <div className="mb-3" style={{ color: '#505050', fontSize: '11px', fontWeight: 500, fontFamily: 'DM Sans', letterSpacing: '0.05em' }}>
              FILES
            </div>
            {files.map((file) => (
              <div
                key={file.name}
                className="flex items-center gap-2 px-3 py-2 rounded cursor-pointer hover:bg-white/5 transition-colors"
                style={{ color: file.active ? '#FFFFFF' : '#606060' }}
              >
                <FileCode size={16} />
                <span style={{ fontFamily: 'DM Sans', fontSize: '13px' }}>
                  {file.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Editor */}
        <div className="flex-1 flex flex-col" style={{ background: '#0D0D0D' }}>
          {/* Toolbar */}
          <div className="flex items-center justify-between px-4 py-2 border-b" style={{ borderColor: '#1E1E1E' }}>
            <span style={{ color: '#A0A0A0', fontSize: '13px', fontFamily: 'DM Sans' }}>model.py</span>
            <div className="flex items-center gap-2">
              <button
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors"
                style={{ border: '1px solid #262626', color: '#A0A0A0', fontFamily: 'DM Sans', fontSize: '13px' }}
              >
                <Play size={14} />
                Run Cell
              </button>
              <button
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors"
                style={{ border: '1px solid #262626', color: '#A0A0A0', fontFamily: 'DM Sans', fontSize: '13px' }}
              >
                <Play size={14} />
                Run All
              </button>
            </div>
          </div>

          {/* Code Area */}
          <div className="flex-1 overflow-auto p-4" style={{ fontFamily: 'JetBrains Mono', fontSize: '13px' }}>
            <pre className="m-0">
              {codeContent.split('\n').map((line, index) => (
                <div key={index} className="flex">
                  <span className="inline-block w-12 text-right pr-4 select-none" style={{ color: '#303030' }}>
                    {index + 1}
                  </span>
                  <span style={{ color: line.includes('import') || line.includes('from') || line.includes('class') || line.includes('def') || line.includes('return') ? '#D0D0D0' : '#A0A0A0' }}>
                    {line}
                  </span>
                </div>
              ))}
            </pre>
          </div>
        </div>

        {/* Output Panel */}
        <div className="w-75 flex-shrink-0 flex flex-col" style={{ background: '#111111', borderLeft: '1px solid #1E1E1E' }}>
          <div className="p-4 border-b" style={{ borderColor: '#1E1E1E' }}>
            <div style={{ color: '#505050', fontSize: '11px', fontWeight: 500, fontFamily: 'DM Sans', letterSpacing: '0.05em' }}>
              OUTPUT
            </div>
          </div>

          <div className="p-4 flex-1 overflow-auto">
            {/* Text Output */}
            <div className="mb-4 p-3 rounded" style={{ background: '#0D0D0D', fontFamily: 'JetBrains Mono', fontSize: '12px', color: '#A0A0A0' }}>
              <div>Training SVM... kernel=rbf, C=1.0</div>
              <div>Accuracy: 0.9423</div>
              <div>F1 Score: 0.9381</div>
            </div>

            {/* Accuracy Chart */}
            <div className="mb-4">
              <ResponsiveContainer width="100%" height={100}>
                <LineChart data={chartData}>
                  <Line
                    type="monotone"
                    dataKey="loss"
                    stroke="#FFFFFF"
                    strokeWidth={1.5}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div style={{ height: '1px', background: '#1E1E1E', marginBottom: '16px' }} />

            {/* Recent Runs */}
            <div>
              <div className="mb-3" style={{ color: '#505050', fontSize: '11px', fontWeight: 500, fontFamily: 'DM Sans', letterSpacing: '0.05em' }}>
                RECENT RUNS
              </div>
              <div className="space-y-2">
                {recentRuns.map((run) => (
                  <div
                    key={run.name}
                    className="flex items-center justify-between cursor-pointer hover:bg-white/5 p-2 -mx-2 rounded transition-colors"
                  >
                    <div>
                      <div style={{ color: '#FFFFFF', fontSize: '13px', fontFamily: 'DM Sans', marginBottom: '2px' }}>
                        {run.name}
                      </div>
                      <span style={{ color: '#606060', fontSize: '11px', fontFamily: 'DM Sans' }}>
                        {run.time}
                      </span>
                    </div>
                    <span
                      className="px-2 py-1 rounded-lg text-xs"
                      style={{ background: '#1A1A1A', border: '1px solid #303030', color: '#A0A0A0', fontFamily: 'DM Sans', fontSize: '11px' }}
                    >
                      {run.accuracy}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
