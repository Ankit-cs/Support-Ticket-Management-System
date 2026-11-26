import { Router } from 'express';
import {
  create_ticket,
  delete_ticket,
  get_ticket_by_id,
  get_ticket_stats,
  get_tickets,
  update_ticket,
  update_ticket_status,
} from '../controller/ticket.controller';
import {
  add_comment,
  get_ticket_comments,
} from '../controller/comment.controller';
import { authMiddleware, requireAdmin } from '../middleware/auth.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/stats', requireAdmin, get_ticket_stats);

router.post('/', create_ticket);
router.get('/', get_tickets);
router.get('/:id', get_ticket_by_id);
router.put('/:id', update_ticket);
router.delete('/:id', delete_ticket);

router.patch('/:id/status', requireAdmin, update_ticket_status);

router.post('/:id/comments', add_comment);
router.get('/:id/comments', get_ticket_comments);

export default router;
