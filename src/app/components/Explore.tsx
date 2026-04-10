import { GitFork, MessageSquare, ArrowUp } from "lucide-react";

export function Explore() {
  const filters = ["All", "Supervised", "Unsupervised", "Deep Learning", "NLP", "RL"];

  const trending = [
    {
      id: "transformer",
      category: "Deep Learning",
      difficulty: "Advanced",
      name: "Transformer Architecture",
      description: "Attention-based neural network architecture that revolutionized NLP and sequence modeling tasks.",
      tags: ["Attention", "NLP", "Sequence"],
      author: "sarah_ml",
      forks: 45,
      comments: 18,
      upvotes: 128,
    },
    {
      id: "dbscan",
      category: "Unsupervised",
      difficulty: "Intermediate",
      name: "DBSCAN Clustering",
      description: "Density-based clustering algorithm that can find arbitrarily shaped clusters and identify outliers.",
      tags: ["Clustering", "Density-Based"],
      author: "alex_data",
      forks: 28,
      comments: 12,
      upvotes: 76,
    },
    {
      id: "xgboost",
      category: "Supervised",
      difficulty: "Advanced",
      name: "XGBoost",
      description: "Optimized gradient boosting library known for speed and performance in structured data tasks.",
      tags: ["Ensemble", "Boosting", "Trees"],
      author: "mike_ds",
      forks: 52,
      comments: 21,
      upvotes: 142,
    },
  ];

  const allProjects = [
    {
      id: "gan",
      category: "Deep Learning",
      difficulty: "Advanced",
      name: "Generative Adversarial Networks",
      description: "Deep learning framework where two networks compete to generate realistic synthetic data.",
      tags: ["Generative", "Neural Networks", "Adversarial"],
      author: "emma_ai",
      forks: 38,
      comments: 15,
      upvotes: 95,
    },
    {
      id: "isolation-forest",
      category: "Unsupervised",
      difficulty: "Intermediate",
      name: "Isolation Forest",
      description: "Anomaly detection algorithm that isolates outliers using random decision trees.",
      tags: ["Anomaly Detection", "Trees"],
      author: "james_ml",
      forks: 22,
      comments: 8,
      upvotes: 54,
    },
    {
      id: "catboost",
      category: "Supervised",
      difficulty: "Advanced",
      name: "CatBoost",
      description: "Gradient boosting library with native support for categorical features and reduced overfitting.",
      tags: ["Ensemble", "Boosting", "Categorical"],
      author: "lisa_ds",
      forks: 31,
      comments: 11,
      upvotes: 68,
    },
    {
      id: "vae",
      category: "Deep Learning",
      difficulty: "Advanced",
      name: "Variational Autoencoder",
      description: "Probabilistic generative model that learns latent representations for data generation.",
      tags: ["Generative", "Probabilistic", "Latent"],
      author: "ryan_ai",
      forks: 41,
      comments: 16,
      upvotes: 103,
    },
    {
      id: "spectral-clustering",
      category: "Unsupervised",
      difficulty: "Advanced",
      name: "Spectral Clustering",
      description: "Graph-based clustering using eigenvalues of similarity matrices for dimensionality reduction.",
      tags: ["Clustering", "Graph Theory", "Eigenvalues"],
      author: "nina_data",
      forks: 19,
      comments: 7,
      upvotes: 47,
    },
    {
      id: "lightgbm",
      category: "Supervised",
      difficulty: "Advanced",
      name: "LightGBM",
      description: "Fast gradient boosting framework using tree-based learning for large-scale data.",
      tags: ["Ensemble", "Boosting", "Performance"],
      author: "tom_ml",
      forks: 36,
      comments: 13,
      upvotes: 89,
    },
  ];

  return (
    <div className="p-6">
      {/* Header */}
      <h1 className="text-white mb-6" style={{ fontFamily: 'DM Sans', fontWeight: 600, fontSize: '24px' }}>
        Explore
      </h1>

      {/* Search Bar */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Search algorithms, techniques, or topics..."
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

      {/* Filters and Sort */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex gap-2">
          {filters.map((filter, index) => (
            <button
              key={filter}
              className="px-4 py-2 rounded-lg transition-colors"
              style={{
                background: index === 0 ? '#FFFFFF' : 'transparent',
                color: index === 0 ? '#000000' : '#A0A0A0',
                border: index === 0 ? 'none' : '1px solid #262626',
                fontFamily: 'DM Sans',
                fontSize: '14px',
                fontWeight: 500,
              }}
            >
              {filter}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <select
            className="px-4 py-2 rounded-lg outline-none"
            style={{
              background: '#111111',
              border: '1px solid #262626',
              color: '#A0A0A0',
              fontFamily: 'DM Sans',
              fontSize: '14px',
            }}
          >
            <option>Sort by Popular</option>
            <option>Sort by Recent</option>
            <option>Sort by Name</option>
          </select>
          <select
            className="px-4 py-2 rounded-lg outline-none"
            style={{
              background: '#111111',
              border: '1px solid #262626',
              color: '#A0A0A0',
              fontFamily: 'DM Sans',
              fontSize: '14px',
            }}
          >
            <option>All Difficulties</option>
            <option>Beginner</option>
            <option>Intermediate</option>
            <option>Advanced</option>
          </select>
        </div>
      </div>

      {/* Trending Section */}
      <div className="mb-6">
        <div className="mb-4" style={{ color: '#505050', fontSize: '12px', fontWeight: 500, fontFamily: 'DM Sans', letterSpacing: '0.05em' }}>
          TRENDING THIS WEEK
        </div>
        <div className="grid grid-cols-3 gap-4">
          {trending.map((project) => (
            <div
              key={project.id}
              className="rounded-xl p-5 hover:bg-opacity-80 transition-all cursor-pointer"
              style={{ background: '#111111', border: '1px solid #262626' }}
            >
              <div className="flex items-center justify-between mb-3">
                <span
                  className="text-xs uppercase"
                  style={{ color: '#505050', fontFamily: 'DM Sans', fontWeight: 500, letterSpacing: '0.05em' }}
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

              <h3 className="text-white mb-2" style={{ fontFamily: 'DM Sans', fontWeight: 600, fontSize: '18px' }}>
                {project.name}
              </h3>

              <p className="mb-4" style={{ color: '#A0A0A0', fontSize: '13px', fontFamily: 'DM Sans', lineHeight: '1.5' }}>
                {project.description}
              </p>

              <div className="flex flex-wrap gap-2 mb-4">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-1 rounded-lg text-xs"
                    style={{ background: '#1A1A1A', border: '1px solid #303030', color: '#A0A0A0', fontFamily: 'DM Sans', fontSize: '11px' }}
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-2 mb-3">
                <div className="w-5 h-5 rounded-full" style={{ background: '#505050' }} />
                <span style={{ color: '#606060', fontSize: '12px', fontFamily: 'DM Sans' }}>
                  by {project.author}
                </span>
              </div>

              <div style={{ height: '1px', background: '#1E1E1E', marginBottom: '12px' }} />

              <div className="flex items-center justify-end gap-3">
                <div className="flex items-center gap-1">
                  <GitFork size={14} style={{ color: '#505050' }} />
                  <span style={{ color: '#505050', fontSize: '12px', fontFamily: 'DM Sans' }}>
                    {project.forks}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <MessageSquare size={14} style={{ color: '#505050' }} />
                  <span style={{ color: '#505050', fontSize: '12px', fontFamily: 'DM Sans' }}>
                    {project.comments}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <ArrowUp size={14} style={{ color: '#505050' }} />
                  <span style={{ color: '#505050', fontSize: '12px', fontFamily: 'DM Sans' }}>
                    {project.upvotes}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* All Projects Grid */}
      <div className="grid grid-cols-3 gap-4">
        {allProjects.map((project) => (
          <div
            key={project.id}
            className="rounded-xl p-5 hover:bg-opacity-80 transition-all cursor-pointer"
            style={{ background: '#111111', border: '1px solid #262626' }}
          >
            <div className="flex items-center justify-between mb-3">
              <span
                className="text-xs uppercase"
                style={{ color: '#505050', fontFamily: 'DM Sans', fontWeight: 500, letterSpacing: '0.05em' }}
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

            <h3 className="text-white mb-2" style={{ fontFamily: 'DM Sans', fontWeight: 600, fontSize: '18px' }}>
              {project.name}
            </h3>

            <p className="mb-4" style={{ color: '#A0A0A0', fontSize: '13px', fontFamily: 'DM Sans', lineHeight: '1.5' }}>
              {project.description}
            </p>

            <div className="flex flex-wrap gap-2 mb-4">
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-1 rounded-lg text-xs"
                  style={{ background: '#1A1A1A', border: '1px solid #303030', color: '#A0A0A0', fontFamily: 'DM Sans', fontSize: '11px' }}
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="flex items-center gap-2 mb-3">
              <div className="w-5 h-5 rounded-full" style={{ background: '#505050' }} />
              <span style={{ color: '#606060', fontSize: '12px', fontFamily: 'DM Sans' }}>
                by {project.author}
              </span>
            </div>

            <div style={{ height: '1px', background: '#1E1E1E', marginBottom: '12px' }} />

            <div className="flex items-center justify-end gap-3">
              <div className="flex items-center gap-1">
                <GitFork size={14} style={{ color: '#505050' }} />
                <span style={{ color: '#505050', fontSize: '12px', fontFamily: 'DM Sans' }}>
                  {project.forks}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <MessageSquare size={14} style={{ color: '#505050' }} />
                <span style={{ color: '#505050', fontSize: '12px', fontFamily: 'DM Sans' }}>
                  {project.comments}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <ArrowUp size={14} style={{ color: '#505050' }} />
                <span style={{ color: '#505050', fontSize: '12px', fontFamily: 'DM Sans' }}>
                  {project.upvotes}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
