import { Request, Response, NextFunction } from 'express';
import { ProjectService } from '../services/project.service';

export class ProjectsController {
  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const project = await ProjectService.createProject(req.user!.id, req.body);
      res.status(201).json({ success: true, data: project });
    } catch (error) {
      next(error);
    }
  }

  static async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const projects = await ProjectService.getProjects(req.user!.id, req.query);
      res.json({ success: true, data: projects });
    } catch (error) {
      next(error);
    }
  }

  static async getOne(req: Request, res: Response, next: NextFunction) {
    try {
      const project = await ProjectService.getProjectBySlug(req.params.slug, req.user?.id);
      res.json({ success: true, data: project });
    } catch (error: any) {
      if (error.message === 'Access denied') return res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: 'Access denied' } });
      if (error.message === 'Project not found') return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Project not found' } });
      next(error);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const project = await ProjectService.updateProject(req.params.id, req.user!.id, req.body);
      res.json({ success: true, data: project });
    } catch (error: any) {
      res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: error.message } });
    }
  }

  static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await ProjectService.deleteProject(req.params.id, req.user!.id);
      res.json({ success: true, data: { message: 'Deleted' } });
    } catch (error: any) {
      res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: error.message } });
    }
  }

  static async fork(req: Request, res: Response, next: NextFunction) {
    try {
      const forked = await ProjectService.forkProject(req.params.id, req.user!.id);
      res.status(201).json({ success: true, data: forked });
    } catch (error: any) {
      res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: error.message } });
    }
  }

  static async upvote(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await ProjectService.toggleUpvote(req.params.id, req.user!.id);
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(400).json({ success: false, error: { code: 'ERROR', message: error.message } });
    }
  }

  static async bookmark(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await ProjectService.toggleBookmark(req.params.id, req.user!.id);
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(400).json({ success: false, error: { code: 'ERROR', message: error.message } });
    }
  }
}

