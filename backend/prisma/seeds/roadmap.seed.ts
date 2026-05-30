import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const categoriesData = [
  {
    slug: 'classic-ml',
    title: 'Classic ML',
    color: '#e2e2f0',
    order: 0,
    nodes: [
      { slug: 'linear-regression', title: 'Linear Regression', difficulty: 'beginner', posX: 0, posY: 0 },
      { slug: 'logistic-regression', title: 'Logistic Regression', difficulty: 'beginner', posX: 200, posY: 0 },
      { slug: 'decision-trees', title: 'Decision Trees', difficulty: 'beginner', posX: 400, posY: 0 },
      { slug: 'random-forest', title: 'Random Forest', difficulty: 'intermediate', posX: 600, posY: 0 },
      { slug: 'svm', title: 'Support Vector Machine', difficulty: 'intermediate', posX: 400, posY: 150 },
      { slug: 'naive-bayes', title: 'Naive Bayes', difficulty: 'beginner', posX: 200, posY: 150 },
      { slug: 'knn', title: 'K-Nearest Neighbors', difficulty: 'beginner', posX: 0, posY: 150 },
      { slug: 'gradient-boosting', title: 'Gradient Boosting', difficulty: 'advanced', posX: 600, posY: 150 },
      { slug: 'xgboost', title: 'XGBoost', difficulty: 'advanced', posX: 800, posY: 0 },
    ],
    edges: [
      { from: 'linear-regression', to: 'logistic-regression' },
      { from: 'logistic-regression', to: 'decision-trees' },
      { from: 'decision-trees', to: 'random-forest' },
      { from: 'random-forest', to: 'svm' },
      { from: 'svm', to: 'naive-bayes' },
      { from: 'naive-bayes', to: 'knn' },
      { from: 'knn', to: 'gradient-boosting' },
      { from: 'gradient-boosting', to: 'xgboost' },
    ]
  },
  {
    slug: 'unsupervised',
    title: 'Unsupervised',
    color: '#8fd4a0',
    order: 1,
    nodes: [
      { slug: 'kmeans', title: 'K-Means Clustering', difficulty: 'beginner', posX: 0, posY: 0 },
      { slug: 'dbscan', title: 'DBSCAN', difficulty: 'intermediate', posX: 200, posY: 0 },
      { slug: 'pca', title: 'PCA', difficulty: 'intermediate', posX: 400, posY: 0 },
      { slug: 'autoencoders', title: 'Autoencoders', difficulty: 'advanced', posX: 600, posY: 0 },
      { slug: 'hierarchical-clustering', title: 'Hierarchical Clustering', difficulty: 'intermediate', posX: 200, posY: 150 },
    ],
    edges: [
      { from: 'kmeans', to: 'dbscan' },
      { from: 'dbscan', to: 'pca' },
      { from: 'pca', to: 'autoencoders' },
      { from: 'dbscan', to: 'hierarchical-clustering' },
    ]
  },
  {
    slug: 'deep-learning',
    title: 'Deep Learning',
    color: '#b8b0d0',
    order: 2,
    nodes: [
      { slug: 'perceptron', title: 'Perceptron', difficulty: 'beginner', posX: 0, posY: 0 },
      { slug: 'mlp', title: 'Multi-Layer Perceptron', difficulty: 'beginner', posX: 200, posY: 0 },
      { slug: 'cnn', title: 'CNN', difficulty: 'intermediate', posX: 400, posY: 0 },
      { slug: 'rnn', title: 'RNN', difficulty: 'intermediate', posX: 400, posY: 150 },
      { slug: 'lstm', title: 'LSTM', difficulty: 'intermediate', posX: 600, posY: 150 },
      { slug: 'transformer', title: 'Transformer', difficulty: 'advanced', posX: 600, posY: 0 },
      { slug: 'attention', title: 'Attention Mechanism', difficulty: 'advanced', posX: 800, posY: 0 },
    ],
    edges: [
      { from: 'perceptron', to: 'mlp' },
      { from: 'mlp', to: 'cnn' },
      { from: 'mlp', to: 'rnn' },
      { from: 'rnn', to: 'lstm' },
      { from: 'cnn', to: 'transformer' },
      { from: 'transformer', to: 'attention' },
    ]
  },
  {
    slug: 'nlp',
    title: 'NLP',
    color: '#f0c060',
    order: 3,
    nodes: [
      { slug: 'tfidf', title: 'TF-IDF', difficulty: 'beginner', posX: 0, posY: 0 },
      { slug: 'word2vec', title: 'Word2Vec', difficulty: 'intermediate', posX: 200, posY: 0 },
      { slug: 'bert', title: 'BERT', difficulty: 'advanced', posX: 400, posY: 0 },
      { slug: 'gpt-finetuning', title: 'GPT Fine-tuning', difficulty: 'advanced', posX: 600, posY: 0 },
      { slug: 'rag', title: 'RAG', difficulty: 'advanced', posX: 800, posY: 0 },
    ],
    edges: [
      { from: 'tfidf', to: 'word2vec' },
      { from: 'word2vec', to: 'bert' },
      { from: 'bert', to: 'gpt-finetuning' },
      { from: 'gpt-finetuning', to: 'rag' },
    ]
  },
  {
    slug: 'rl',
    title: 'Reinforcement Learning',
    color: '#e07070',
    order: 4,
    nodes: [
      { slug: 'q-learning', title: 'Q-Learning', difficulty: 'intermediate', posX: 0, posY: 0 },
      { slug: 'dqn', title: 'Deep Q-Network', difficulty: 'advanced', posX: 200, posY: 0 },
      { slug: 'policy-gradient', title: 'Policy Gradient', difficulty: 'advanced', posX: 400, posY: 0 },
      { slug: 'ppo', title: 'PPO', difficulty: 'advanced', posX: 600, posY: 0 },
    ],
    edges: [
      { from: 'q-learning', to: 'dqn' },
      { from: 'dqn', to: 'policy-gradient' },
      { from: 'policy-gradient', to: 'ppo' },
    ]
  }
];

const SECTIONS = ['theory', 'formula', 'code', 'experiments', 'visualizations', 'notes'];

async function main() {
  console.log('🌱 Starting roadmap seed...');

  console.log('Setting user role to admin...');
  await prisma.user.upsert({
    where: { email: 'jituchoudharyat@gmail.com' },
    update: { role: 'admin' },
    create: {
      email: 'jituchoudharyat@gmail.com',
      name: 'Jitu Choudhary',
      username: 'jituchoudhary',
      role: 'admin',
      emailVerified: true,
      emailVerifiedAt: new Date(),
      onboardingComplete: true,
    }
  });

  // Reset existing roadmap data to prevent duplicates on re-seed
  await prisma.roadmapCategory.deleteMany();

  for (const catData of categoriesData) {
    console.log(`Creating category: ${catData.title}`);
    
    // Create the category
    const category = await prisma.roadmapCategory.create({
      data: {
        title: catData.title,
        slug: catData.slug,
        color: catData.color,
        order: catData.order,
      }
    });

    // Create Nodes & Topics & Sections
    for (const nodeData of catData.nodes) {
      const node = await prisma.roadmapNode.create({
        data: {
          categoryId: category.id,
          title: nodeData.title,
          slug: nodeData.slug,
          difficulty: nodeData.difficulty,
          positionX: nodeData.posX,
          positionY: nodeData.posY,
          prerequisites: [], // Default empty array, can be expanded later if needed
          
          // Connect to the learning topic 
          learningTopics: {
            create: {
              title: `${nodeData.title} Topic`,
              slug: `${nodeData.slug}-topic`,
              difficulty: nodeData.difficulty,
              // Pre-fill the 6 sections exactly as requested
              sections: {
                create: SECTIONS.map(type => ({
                  type,
                  content: {}
                }))
              }
            }
          }
        }
      });
    }

    // Connect Edges
    // Now that all nodes in this category exist, we can connect them via their unique IDs
    if (catData.edges?.length > 0) {
      for (const edge of catData.edges) {
        const fromNode = await prisma.roadmapNode.findUnique({ where: { slug: edge.from } });
        const toNode = await prisma.roadmapNode.findUnique({ where: { slug: edge.to } });
        
        if (fromNode && toNode) {
          await prisma.roadmapEdge.create({
            data: {
              fromId: fromNode.id,
              toId: toNode.id,
              type: 'required'
            }
          });
        }
      }
    }
  }

  console.log('✅ Roadmap seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
