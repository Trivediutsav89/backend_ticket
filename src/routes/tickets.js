const express = require('express');
const { Ticket, User } = require('../models');
const { authenticate, authorize } = require('../middleware/auth');
const { 
  createTicketValidation, 
  assignTicketValidation, 
  updateStatusValidation,
  validateTicketId 
} = require('../middleware/validation');

const router = express.Router();

const STATUS_ORDER = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];

const isValidTransition = (oldStatus, newStatus) => {
  const oldIndex = STATUS_ORDER.indexOf(oldStatus);
  const newIndex = STATUS_ORDER.indexOf(newStatus);
  return newIndex === oldIndex + 1;
};

router.post('/', authenticate, authorize('USER', 'MANAGER'), createTicketValidation, (req, res) => {
  const { title, description, priority } = req.body;
  
  const ticket = Ticket.create(title, description, priority || 'MEDIUM', req.user.id);
  
  const fullTicket = Ticket.findById(ticket.id);
  
  res.status(201).json(formatTicket(fullTicket));
});

router.get('/', authenticate, authorize('MANAGER', 'SUPPORT', 'USER'), (req, res) => {
  const tickets = Ticket.findAllForUser(req.user);
  res.json(tickets.map(formatTicket));
});

router.patch('/:id/assign', authenticate, authorize('MANAGER', 'SUPPORT'), assignTicketValidation, (req, res) => {
  const { id } = req.params;
  const { userId } = req.body;

  const ticket = Ticket.findById(id);
  if (!ticket) {
    return res.status(404).json({ error: 'Ticket not found' });
  }

  const assignee = User.findById(userId);
  if (!assignee) {
    return res.status(404).json({ error: 'User not found' });
  }

  if (assignee.role_name === 'USER') {
    return res.status(400).json({ error: 'Cannot assign ticket to USER role' });
  }

  Ticket.assign(id, userId);

  const updatedTicket = Ticket.findById(id);
  res.json(formatTicket(updatedTicket));
});

router.patch('/:id/status', authenticate, authorize('MANAGER', 'SUPPORT'), updateStatusValidation, (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const ticket = Ticket.findById(id);
  if (!ticket) {
    return res.status(404).json({ error: 'Ticket not found' });
  }

  if (!isValidTransition(ticket.status, status)) {
    return res.status(400).json({ 
      error: `Invalid status transition from ${ticket.status} to ${status}. Must go: OPEN → IN_PROGRESS → RESOLVED → CLOSED` 
    });
  }

  Ticket.logStatusChange(id, ticket.status, status, req.user.id);
  Ticket.updateStatus(id, status);

  const updatedTicket = Ticket.findById(id);
  res.json(formatTicket(updatedTicket));
});

router.delete('/:id', authenticate, authorize('MANAGER'), validateTicketId, (req, res) => {
  const { id } = req.params;

  const ticket = Ticket.findById(id);
  if (!ticket) {
    return res.status(404).json({ error: 'Ticket not found' });
  }

  Ticket.delete(id);
  res.status(204).send();
});

function formatTicket(t) {
  return {
    id: t.id,
    title: t.title,
    description: t.description,
    status: t.status,
    priority: t.priority,
    created_by: {
      id: t.created_by,
      name: t.creator_name,
      email: t.creator_email
    },
    assigned_to: t.assigned_to ? {
      id: t.assigned_to,
      name: t.assignee_name,
      email: t.assignee_email
    } : null,
    created_at: t.created_at
  };
}

module.exports = router;
