const { body, param, validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

const loginValidation = [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
  validate
];

const createUserValidation = [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('roleId').isInt({ min: 1, max: 3 }).withMessage('Role ID must be 1, 2, or 3'),
  validate
];

const createTicketValidation = [
  body('title').isLength({ min: 5 }).withMessage('Title must be at least 5 characters'),
  body('description').isLength({ min: 10 }).withMessage('Description must be at least 10 characters'),
  body('priority').isIn(['LOW', 'MEDIUM', 'HIGH']).withMessage('Priority must be LOW, MEDIUM, or HIGH'),
  validate
];

const assignTicketValidation = [
  param('id').isInt().withMessage('Ticket ID must be an integer'),
  body('userId').isInt().withMessage('User ID must be an integer'),
  validate
];

const updateStatusValidation = [
  param('id').isInt().withMessage('Ticket ID must be an integer'),
  body('status').isIn(['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED']).withMessage('Invalid status'),
  validate
];

const commentValidation = [
  param('id').isInt().withMessage('Ticket ID must be an integer'),
  body('comment').notEmpty().withMessage('Comment is required'),
  validate
];

const updateCommentValidation = [
  param('id').isInt().withMessage('Comment ID must be an integer'),
  body('comment').notEmpty().withMessage('Comment is required'),
  validate
];

const validateTicketId = [
  param('id').isInt().withMessage('ID must be an integer'),
  validate
];

module.exports = {
  loginValidation,
  createUserValidation,
  createTicketValidation,
  assignTicketValidation,
  updateStatusValidation,
  commentValidation,
  updateCommentValidation,
  validateTicketId
};
