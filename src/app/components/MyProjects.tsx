import { Link } from "react-router";
import { GitFork, MessageSquare, ArrowUp } from "lucide-react";

export function MyProjects() {
  const filters = ["All", "Supervised", "Unsupervised", "Deep Learning", "NLP"];

  const projects = [
    {
      id: "svm",
      category: "Supervised",
      difficulty: "Intermediate",
      name: "Support Vector Machine",
      description: "Classification algorithm that finds optimal hyperplane to separate different classes in high-dimensional space.",
      tags: ["Classification", "Kernel Methods", "Optimization"],
      updated: "3d ago",
      forks: 12,
      comments: 5,
      upvotes: 24,
    },
    {
      id: "kmeans",
      category: "Unsupervised",
      difficulty: "Beginner",
      name: "K-Means Clustering",
      description: "Partitioning algorithm that groups data points into K clusters based on feature similarity.",
      tags: ["Clustering", "Centroid-Based"],
      updated: "5d ago",
      forks: 8,
      comments: 3,
      upvotes: 18,
    },
    {
      id: "random-forest",
      category: "Supervised",
      difficulty: "Advanced",
      name: "Random Forest",
      description: "Ensemble learning method using multiple decision trees for robust classification and regression.",
      tags: ["Ensemble", "Decision Trees", "Bagging"],
      updated: "1w ago",
      forks: 15,
      comments: 7,
      upvotes: 31,
    },
    {
      id: "lstm",
      category: "Deep Learning",
      difficulty: "Advanced",
      name: "LSTM Networks",
      description: "Recurrent neural network architecture designed to learn long-term dependencies in sequential data.",
      tags: ["RNN", "Time Series", "NLP"],
      updated: "1w ago",
      forks: 20,
      comments: 9,
      upvotes: 42,
    },
    {
      id: "pca",
      category: "Unsupervised",
      difficulty: "Intermediate",
      name: "Principal Component Analysis",
      description: "Dimensionality reduction technique that transforms data into principal components.",
      tags: ["Dimensionality Reduction", "Linear Algebra"],
      updated: "2w ago",
      forks: 10,
      comments: 4,
      upvotes: 22,
    },
    {
      id: "gradient-boost",
      category: "Supervised",
      difficulty: "Advanced",
      name: "Gradient Boosting",
      description: "Sequential ensemble method that builds trees to correct errors of previous models.",
      tags: ["Ensemble", "Boosting", "Optimization"],
      updated: "2w ago",
      forks: 18,
      comments: 6,
      upvotes: 35,
    },
  ];

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-white" style={{ fontFamily: 'DM Sans', fontWeight: 600, fontSize: '24px' }}>
          My Projects
        </h1>
        <button
          className="px-4 py-2 rounded-lg transition-colors"
          style={{ background: '#FFFFFF', color: '#000000', fontFamily: 'DM Sans', fontWeight: 500, fontSize: '14px' }}
        >
          + New Project
        </button>
      </div>

      {/* Filters */}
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
          <option>Sort by Recent</option>
          <option>Sort by Name</option>
          <option>Sort by Difficulty</option>
        </select>
      </div>

      {/* Project Grid */}
      <div className="grid grid-cols-3 gap-4">
        {projects.map((project) => (
          <Link
            key={project.id}
            to={`/projects/${project.id}/theory`}
            className="rounded-xl p-5 hover:bg-opacity-80 transition-all block"
            style={{ background: '#111111', border: '1px solid #262626' }}
          >
            {/* Header */}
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

            {/* Title */}
            <h3 className="text-white mb-2" style={{ fontFamily: 'DM Sans', fontWeight: 600, fontSize: '18px' }}>
              {project.name}
            </h3>

            {/* Description */}
            <p className="mb-4" style={{ color: '#A0A0A0', fontSize: '13px', fontFamily: 'DM Sans', lineHeight: '1.5' }}>
              {project.description}
            </p>

            {/* Tags */}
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

            {/* Divider */}
            <div className="mb-3" style={{ height: '1px', background: '#1E1E1E' }} />

            {/* Footer */}
            <div className="flex items-center justify-between">
              <span style={{ color: '#505050', fontSize: '12px', fontFamily: 'DM Sans' }}>
                Last updated {project.updated}
              </span>
              <div className="flex items-center gap-3">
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
          </Link>
        ))}
      </div>
    </div>
  );
}
