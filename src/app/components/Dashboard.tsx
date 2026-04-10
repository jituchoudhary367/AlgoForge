import { ArrowRight } from "lucide-react";

export function Dashboard() {
  const stats = [
    { label: "Projects", value: "12" },
    { label: "Active Experiments", value: "3" },
    { label: "Collaborators", value: "8" },
  ];

  const recentProjects = [
    { name: "Support Vector Machine", category: "Supervised", difficulty: "Intermediate", time: "2 days ago" },
    { name: "K-Means Clustering", category: "Unsupervised", difficulty: "Beginner", time: "4 days ago" },
    { name: "Random Forest", category: "Supervised", difficulty: "Advanced", time: "1 week ago" },
    { name: "Neural Networks", category: "Deep Learning", difficulty: "Advanced", time: "1 week ago" },
  ];

  const pinned = [
    { name: "Gradient Descent", category: "Optimization" },
    { name: "Cross Validation", category: "Evaluation" },
    { name: "Feature Engineering", category: "Preprocessing" },
    { name: "Regularization", category: "Techniques" },
  ];

  return (
    <div className="p-6">
      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="p-6 rounded-xl"
            style={{ background: '#111111', border: '1px solid #262626' }}
          >
            <div className="text-white" style={{ fontFamily: 'DM Sans', fontWeight: 600, fontSize: '32px' }}>
              {stat.value}
            </div>
            <div className="mt-1" style={{ color: '#606060', fontSize: '13px', fontFamily: 'DM Sans' }}>
              {stat.label}
            </div>
          </div>
        ))}
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-[60%_40%] gap-6 mb-6">
        {/* Recent Projects */}
        <div>
          <div className="mb-4" style={{ color: '#505050', fontSize: '12px', fontWeight: 500, fontFamily: 'DM Sans', letterSpacing: '0.05em' }}>
            RECENT PROJECTS
          </div>
          <div className="rounded-xl" style={{ background: '#111111', border: '1px solid #262626' }}>
            {recentProjects.map((project, index) => (
              <div key={project.name}>
                <div className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    <span className="text-white" style={{ fontSize: '14px', fontFamily: 'DM Sans' }}>
                      {project.name}
                    </span>
                    <span
                      className="px-2 py-1 rounded-lg text-xs"
                      style={{ background: '#1A1A1A', border: '1px solid #303030', color: '#A0A0A0', fontFamily: 'DM Sans', fontSize: '11px' }}
                    >
                      {project.category}
                    </span>
                    <span
                      className="px-2 py-1 rounded-lg text-xs"
                      style={{ background: '#1A1A1A', border: '1px solid #303030', color: '#A0A0A0', fontFamily: 'DM Sans', fontSize: '11px' }}
                    >
                      {project.difficulty}
                    </span>
                  </div>
                  <span style={{ color: '#505050', fontSize: '13px', fontFamily: 'DM Sans' }}>
                    {project.time}
                  </span>
                </div>
                {index < recentProjects.length - 1 && (
                  <div style={{ height: '1px', background: '#1E1E1E' }} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Pinned */}
        <div>
          <div className="mb-4" style={{ color: '#505050', fontSize: '12px', fontWeight: 500, fontFamily: 'DM Sans', letterSpacing: '0.05em' }}>
            PINNED
          </div>
          <div className="space-y-2">
            {pinned.map((item) => (
              <div
                key={item.name}
                className="p-4 rounded-xl flex items-center justify-between group cursor-pointer hover:bg-opacity-80 transition-all"
                style={{ background: '#111111', border: '1px solid #262626' }}
              >
                <div>
                  <div className="text-white mb-1" style={{ fontSize: '14px', fontFamily: 'DM Sans' }}>
                    {item.name}
                  </div>
                  <div style={{ color: '#606060', fontSize: '12px', fontFamily: 'DM Sans' }}>
                    {item.category}
                  </div>
                </div>
                <ArrowRight size={16} style={{ color: '#505050' }} className="group-hover:translate-x-1 transition-transform" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Continue Learning */}
      <div className="rounded-xl p-6" style={{ background: '#111111', border: '1px solid #262626' }}>
        <div className="mb-4" style={{ color: '#505050', fontSize: '12px', fontWeight: 500, fontFamily: 'DM Sans', letterSpacing: '0.05em' }}>
          CONTINUE LEARNING
        </div>
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <div className="text-white mb-2" style={{ fontSize: '16px', fontFamily: 'DM Sans', fontWeight: 500 }}>
              Machine Learning Fundamentals
            </div>
            <div className="h-2 rounded-full overflow-hidden mb-2" style={{ background: '#262626' }}>
              <div className="h-full" style={{ width: '65%', background: '#FFFFFF' }} />
            </div>
            <div style={{ color: '#606060', fontSize: '13px', fontFamily: 'DM Sans' }}>
              Next: Decision Trees and Ensemble Methods
            </div>
          </div>
          <button
            className="px-6 py-2 rounded-lg transition-colors"
            style={{ background: '#FFFFFF', color: '#000000', fontFamily: 'DM Sans', fontWeight: 500, fontSize: '14px' }}
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}
