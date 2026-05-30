import { Request, Response, NextFunction } from 'express';
import { SearchService } from '../services/search.service';

export class SearchController {
  static async search(req: Request, res: Response, next: NextFunction) {
    try {
      const { q, type = 'all' } = req.query;
      const results = await SearchService.search(String(q), String(type));
      res.json({ success: true, data: results });
    } catch (error) {
      next(error);
    }
  }
}
