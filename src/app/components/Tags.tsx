import { ArrowRight } from "lucide-react";

export function Tags() {
  const tags = [
    {
      name: "Supervised",
      projectCount: 14,
      relatedTags: ["Classification", "Regression", "SVM"],
    },
    {
      name: "NLP",
      projectCount: 8,
      relatedTags: ["Transformers", "LSTM", "Word2Vec"],
    },
    {
      name: "Clustering",
      projectCount: 6,
      relatedTags: ["K-Means", "DBSCAN", "Hierarchical"],
    },
    {
      name: "Optimization",
      projectCount: 12,
      relatedTags: ["Gradient Descent", "Adam", "SGD"],
    },
    {
      name: "Deep Learning",
      projectCount: 18,
      relatedTags: ["CNN", "RNN", "GAN"],
    },
    {
      name: "Regression",
      projectCount: 10,
      relatedTags: ["Linear", "Polynomial", "Ridge"],
    },
    {
      name: "Computer Vision",
      projectCount: 9,
      relatedTags: ["CNN", "YOLO", "ResNet"],
    },
    {
      name: "Reinforcement Learning",
      projectCount: 5,
      relatedTags: ["Q-Learning", "DQN", "PPO"],
    },
  ];

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-2">
        <h1 className="text-white" style={{ fontFamily: 'DM Sans', fontWeight: 600, fontSize: '24px' }}>
          Tags
        </h1>
      </div>
      <p className="mb-6" style={{ color: '#A0A0A0', fontSize: '14px', fontFamily: 'DM Sans' }}>
        Browse and manage your algorithm tags
      </p>

      {/* Search */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Search tags..."
          className="w-full h-12 px-4 rounded-lg outline-none"
          style={{
            background: '#111111',
            border: '1px solid #262626',
            color: '#FFFFFF',
            fontFamily: 'DM Sans',
            fontSize: '14px',
          }}
        />
      </div>

      {/* Tags Section */}
      <div className="mb-4" style={{ color: '#505050', fontSize: '12px', fontWeight: 500, fontFamily: 'DM Sans', letterSpacing: '0.05em' }}>
        ALL TAGS
      </div>

      {/* Tag Grid */}
      <div className="grid grid-cols-4 gap-4">
        {tags.map((tag) => (
          <div
            key={tag.name}
            className="rounded-xl p-5 cursor-pointer hover:bg-opacity-80 transition-all"
            style={{ background: '#111111', border: '1px solid #262626' }}
          >
            {/* Tag Name */}
            <h3 className="text-white mb-2" style={{ fontFamily: 'DM Sans', fontWeight: 600, fontSize: '16px' }}>
              {tag.name}
            </h3>

            {/* Project Count */}
            <p className="mb-4" style={{ color: '#A0A0A0', fontSize: '13px', fontFamily: 'DM Sans' }}>
              {tag.projectCount} projects
            </p>

            {/* Related Tags */}
            <div className="flex flex-wrap gap-2 mb-4">
              {tag.relatedTags.map((relatedTag) => (
                <span
                  key={relatedTag}
                  className="px-2 py-1 rounded-lg text-xs"
                  style={{ background: '#1A1A1A', border: '1px solid #303030', color: '#A0A0A0', fontFamily: 'DM Sans', fontSize: '11px' }}
                >
                  {relatedTag}
                </span>
              ))}
            </div>

            {/* View All Link */}
            <div className="flex items-center gap-2 group">
              <span style={{ color: '#505050', fontSize: '12px', fontFamily: 'DM Sans' }}>
                View all
              </span>
              <ArrowRight size={12} style={{ color: '#505050' }} className="group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
