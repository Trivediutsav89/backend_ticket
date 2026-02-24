const express = require('express');
const bcrypt = require('bcryptjs');
const { User, Role } = require('../models');
const { authenticate, authorize } = require('../middleware/auth');
const { createUserValidation } = require('../middleware/validation');

const router = express.Router();

router.post('/', authenticate, authorize('MANAGER'), createUserValidation, (req, res) => {
  const { name, email, password, roleId } = req.body;

  const existingUser = User.findByEmail(email);
  if (existingUser) {
    return res.status(400).json({ error: 'Email already exists' });
  }

  const role = Role.findById(roleId);
  if (!role) {
    return res.status(400).json({ error: 'Invalid role' });
  }

  const hashedPassword = bcrypt.hashSync(password, 10);
  const user = User.create(name, email, hashedPassword, roleId);

  res.status(201).json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role_name,
    created_at: user.created_at
  });
});

router.get('/', authenticate, authorize('MANAGER'), (req, res) => {
  const users = User.findAll();
  res.json(users.map(u => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role_name,
    created_at: u.created_at
  })));
});

module.exports = router;
