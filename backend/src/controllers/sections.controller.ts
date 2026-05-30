import { Request, Response, NextFunction } from 'express';
import { SectionService } from '../services/section.service';

export class SectionsController {
  static async getSection(req: Request, res: Response, next: NextFunction) {
    try {
      const section = await SectionService.getSection(req.params.projectId, req.params.type);
      if (!section) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Section not found' } });
      res.json({ success: true, data: section });
    } catch (error) {
      next(error);
    }
  }

  static async updateSection(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await SectionService.updateSection(req.params.projectId, req.params.type, req.user!.id, req.body.content, req.body.message);
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: error.message } });
    }
  }

  static async commitSection(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await SectionService.commitSection(req.params.projectId, req.params.type, req.user!.id, req.body.message);
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(400).json({ success: false, error: { code: 'ERROR', message: error.message } });
    }
  }

  static async getHistory(req: Request, res: Response, next: NextFunction) {
    try {
      const history = await SectionService.getHistory(req.params.projectId, req.params.type);
      res.json({ success: true, data: history });
    } catch (error) {
      next(error);
    }
  }

  static async revertSection(req: Request, res: Response, next: NextFunction) {
    try {
      const section = await SectionService.revertSection(req.params.projectId, req.params.type, req.params.versionId, req.user!.id);
      res.json({ success: true, data: section });
    } catch (error: any) {
      res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: error.message } });
    }
  }
}
