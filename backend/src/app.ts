import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import passport from 'passport';

import { authenticateJWT } from './middleware/auth';
import { errorHandler } from './middleware/errorHandler';
import { notFoundHandler } from './middleware/notFound';

import authRoutes from './routes/auth.routes';
import projectsRoutes from './routes/projects.routes';
import { invitesRouter } from './routes/collaborators.routes';
import exploreRoutes from './routes/explore.routes';
import searchRoutes from './routes/search.routes';
import commentsRoutes from './routes/comments.routes';
import notificationsRoutes from './routes/notifications.routes';
import tagsRoutes from './routes/tags.routes';
import learningPathsRoutes from './routes/learningPaths.routes';
import usersRoutes from './routes/users.routes';
import settingsRoutes from './routes/settings.routes';
import adminRoutes from './routes/admin.routes';
import codeRoutes from './routes/code.routes';
import experimentsRoutes from './routes/experiments.routes';
import changesRoutes from './routes/changes.routes';
import collaboratorsRoutes from './routes/collaborators.routes';
import roadmapRoutes from './routes/roadmap.routes';
import learningRoutes from './routes/learning.routes';

const app = express();
app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true
}));
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(passport.initialize());

app.use('/api/auth', authRoutes);

app.use(authenticateJWT);
app.use('/api/invites', invitesRouter);
app.use('/api/explore', exploreRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/tags', tagsRoutes);
app.use('/api/learning-paths', learningPathsRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/admin', adminRoutes);

app.use('/api/roadmap', roadmapRoutes);
app.use('/api/learning', learningRoutes);

app.use('/api/projects', projectsRoutes);
app.use('/api/projects/:projectId/code', codeRoutes);
app.use('/api/projects/:projectId/experiments', experimentsRoutes);
app.use('/api/projects/:projectId/collaborators', collaboratorsRoutes);
app.use('/api/projects/:projectId/comments', commentsRoutes);
app.use('/api/projects/:projectId/changes', changesRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
