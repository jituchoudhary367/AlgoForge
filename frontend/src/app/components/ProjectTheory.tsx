import { Link, useLocation } from "react-router";

export function ProjectTheory() {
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

  const sections = [
    {
      title: "DEFINITION",
      content: "A supervised learning algorithm that finds the optimal hyperplane to separate classes in high-dimensional space by maximizing the margin between support vectors.",
      type: "text",
    },
    {
      title: "INTUITION",
      content: "Imagine drawing the widest possible street between two neighborhoods — SVM finds that street. Points closest to the boundary are support vectors.",
      type: "text",
    },
    {
      title: "MATHEMATICAL INTUITION",
      content: "Minimize ½||w||² subject to yᵢ(w·xᵢ + b) ≥ 1. The objective balances margin width against misclassification.",
      type: "text",
    },
    {
      title: "ASSUMPTIONS",
      type: "list",
      items: [
        "Data is linearly separable (or separable via kernel trick)",
        "Features are normalized/scaled",
        "Binary classification (extended via OvR for multiclass)",
      ],
    },
    {
      title: "STRENGTHS",
      type: "list",
      items: [
        "Effective in high-dimensional spaces",
        "Memory efficient — uses only support vectors",
        "Versatile via kernel functions",
      ],
    },
    {
      title: "WEAKNESSES",
      type: "list",
      items: [
        "Slow on large datasets",
        "Sensitive to feature scaling",
        "Hard to interpret",
      ],
    },
  ];

  const linkedFormulas = [
    { name: "Hinge Loss Function" },
    { name: "Kernel Trick (RBF)" },
    { name: "Lagrangian Dual" },
  ];

  const quickNotes = [
    { icon: "💡", text: "Kernel choice dramatically affects performance", time: "2h ago" },
    { icon: "❌", text: "Forgot to normalize — accuracy dropped 12%", time: "1d ago" },
  ];

  return (
    <div>
      {/* Tabs */}
      <div className="flex border-b" style={{ borderColor: '#262626', background: '#0D0D0D' }}>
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

      {/* Content */}
      <div className="p-6">
        <div className="grid grid-cols-[65%_35%] gap-6">
          {/* Left Column - Theory Sections */}
          <div className="space-y-3">
            {sections.map((section) => (
              <div key={section.title}>
                <div className="mb-2" style={{ color: '#505050', fontSize: '11px', fontWeight: 500, fontFamily: 'DM Sans', letterSpacing: '0.05em' }}>
                  {section.title}
                </div>
                <div
                  className="p-4 rounded-xl"
                  style={{ background: '#111111', border: '1px solid #262626' }}
                >
                  {section.type === 'text' ? (
                    <p style={{ color: '#FFFFFF', fontSize: '14px', fontFamily: 'DM Sans', lineHeight: '1.6' }}>
                      {section.content}
                    </p>
                  ) : (
                    <ul className="space-y-2">
                      {section.items?.map((item, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <span style={{ color: '#505050', fontSize: '14px' }}>-</span>
                          <span style={{ color: '#FFFFFF', fontSize: '14px', fontFamily: 'DM Sans', lineHeight: '1.6' }}>
                            {item}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Right Column - Info Cards */}
          <div className="space-y-4">
            {/* Project Info */}
            <div className="rounded-xl p-5" style={{ background: '#111111', border: '1px solid #262626' }}>
              <div className="mb-4" style={{ color: '#505050', fontSize: '11px', fontWeight: 500, fontFamily: 'DM Sans', letterSpacing: '0.05em' }}>
                PROJECT INFO
              </div>
              <div className="space-y-3">
                <div>
                  <div style={{ color: '#606060', fontSize: '12px', fontFamily: 'DM Sans', marginBottom: '4px' }}>
                    Category
                  </div>
                  <div style={{ color: '#FFFFFF', fontSize: '14px', fontFamily: 'DM Sans' }}>
                    Supervised Learning
                  </div>
                </div>
                <div>
                  <div style={{ color: '#606060', fontSize: '12px', fontFamily: 'DM Sans', marginBottom: '4px' }}>
                    Difficulty
                  </div>
                  <div style={{ color: '#FFFFFF', fontSize: '14px', fontFamily: 'DM Sans' }}>
                    Intermediate
                  </div>
                </div>
                <div>
                  <div style={{ color: '#606060', fontSize: '12px', fontFamily: 'DM Sans', marginBottom: '4px' }}>
                    Tags
                  </div>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {["Classification", "Kernel Methods", "Optimization"].map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-1 rounded-lg text-xs"
                        style={{ background: '#1A1A1A', border: '1px solid #303030', color: '#A0A0A0', fontFamily: 'DM Sans', fontSize: '11px' }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <div style={{ color: '#606060', fontSize: '12px', fontFamily: 'DM Sans', marginBottom: '4px' }}>
                    Created
                  </div>
                  <div style={{ color: '#FFFFFF', fontSize: '14px', fontFamily: 'DM Sans' }}>
                    Jan 12, 2025
                  </div>
                </div>
              </div>
            </div>

            {/* Linked Formulas */}
            <div className="rounded-xl p-5" style={{ background: '#111111', border: '1px solid #262626' }}>
              <div className="mb-4" style={{ color: '#505050', fontSize: '11px', fontWeight: 500, fontFamily: 'DM Sans', letterSpacing: '0.05em' }}>
                LINKED FORMULAS
              </div>
              <div className="space-y-3">
                {linkedFormulas.map((formula) => (
                  <div
                    key={formula.name}
                    className="flex items-center gap-2 cursor-pointer hover:bg-white/5 p-2 -m-2 rounded transition-colors"
                  >
                    <span style={{ color: '#505050', fontSize: '14px' }}>→</span>
                    <span style={{ color: '#FFFFFF', fontSize: '14px', fontFamily: 'DM Sans' }}>
                      {formula.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Notes */}
            <div className="rounded-xl p-5" style={{ background: '#111111', border: '1px solid #262626' }}>
              <div className="mb-4" style={{ color: '#505050', fontSize: '11px', fontWeight: 500, fontFamily: 'DM Sans', letterSpacing: '0.05em' }}>
                QUICK NOTES
              </div>
              <div className="space-y-3">
                {quickNotes.map((note, index) => (
                  <div key={index}>
                    <p style={{ color: '#FFFFFF', fontSize: '13px', fontFamily: 'DM Sans', marginBottom: '4px' }}>
                      {note.icon} "{note.text}"
                    </p>
                    <span style={{ color: '#606060', fontSize: '11px', fontFamily: 'DM Sans' }}>
                      {note.time}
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
