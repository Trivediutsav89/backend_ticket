const express = require('express');
const { Comment, Ticket } = require('../models');
const { authenticate, authorize } = require('../middleware/auth');
const { commentValidation, updateCommentValidation, validateTicketId } = require('../middleware/validation');

const router = express.Router();

const canAccessTicket = (user, ticket) => {
  if (user.role_name === 'MANAGER') return true;
  if (user.role_name === 'SUPPORT' && ticket.assigned_to === user.id) return true;
  if (ticket.created_by === user.id) return true;
  return false;
};

router.post('/:id/comments', authenticate, commentValidation, (req, res) => {
  const { id } = req.params;
  const { comment } = req.body;

  const ticket = Ticket.findById(id);
  if (!ticket) {
    return res.status(404).json({ error: 'Ticket not found' });
  }

  const canComment = 
    req.user.role_name === 'MANAGER' ||
    (req.user.role_name === 'SUPPORT' && ticket.assigned_to === req.user.id) ||
    ticket.created_by === req.user.id;

  if (!canComment) {
    return res.status(403).json({ error: 'Forbidden: Cannot comment on this ticket' });
  }

  const newComment = Comment.create(id, req.user.id, comment);
  const fullComment = Comment.findById(newComment.id);

  res.status(201).json(formatComment(fullComment));
});

router.get('/:id/comments', authenticate, validateTicketId, (req, res) => {
  const { id } = req.params;

  const ticket = Ticket.findById(id);
  if (!ticket) {
    return res.status(404).json({ error: 'Ticket not found' });
  }

  if (!canAccessTicket(req.user, ticket)) {
    return res.status(403).json({ error: 'Forbidden: Cannot access this ticket' });
  }

  const comments = Comment.findByTicketId(id);
  res.json(comments.map(formatComment));
});

router.patch('/:id', authenticate, updateCommentValidation, (req, res) => {
  const { id } = req.params;
  const { comment } = req.body;

  const existingComment = Comment.findById(id);
  if (!existingComment) {
    return res.status(404).json({ error: 'Comment not found' });
  }

  if (req.user.role_name !== 'MANAGER' && existingComment.user_id !== req.user.id) {
    return res.status(403).json({ error: 'Forbidden: Can only edit your own comments' });
  }

  Comment.update(id, comment);
  const updatedComment = Comment.findById(id);
  res.json(formatComment(updatedComment));
});

router.delete('/:id', authenticate, updateCommentValidation, (req, res) => {
  const { id } = req.params;

  const existingComment = Comment.findById(id);
  if (!existingComment) {
    return res.status(404).json({ error: 'Comment not found' });
  }

  if (req.user.role_name !== 'MANAGER' && existingComment.user_id !== req.user.id) {
    return res.status(403).json({ error: 'Forbidden: Can only delete your own comments' });
  }

  Comment.delete(id);
  res.status(204).send();
});

function formatComment(c) {
  return {
    id: c.id,
    comment: c.comment,
    user: {
      id: c.user_id,
      name: c.user_name,
      email: c.user_email
    },
    created_at: c.created_at
  };
}

module.exports = router;
