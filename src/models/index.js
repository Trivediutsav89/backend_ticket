const { db } = require('../config/database');

const User = {
  findByEmail(email) {
    return db.prepare(`
      SELECT u.*, r.name as role_name 
      FROM users u 
      JOIN roles r ON u.role_id = r.id 
      WHERE u.email = ?
    `).get(email);
  },

  findById(id) {
    return db.prepare(`
      SELECT u.*, r.name as role_name 
      FROM users u 
      JOIN roles r ON u.role_id = r.id 
      WHERE u.id = ?
    `).get(id);
  },

  findAll() {
    return db.prepare(`
      SELECT u.id, u.name, u.email, u.role_id, u.created_at, r.name as role_name
      FROM users u 
      JOIN roles r ON u.role_id = r.id
    `).all();
  },

  create(name, email, password, roleId) {
    const stmt = db.prepare('INSERT INTO users (name, email, password, role_id) VALUES (?, ?, ?, ?)');
    const result = stmt.run(name, email, password, roleId);
    return this.findById(result.lastInsertRowid);
  },

  delete(id) {
    return db.prepare('DELETE FROM users WHERE id = ?').run(id);
  }
};

const Ticket = {
  create(title, description, priority, createdBy) {
    const stmt = db.prepare('INSERT INTO tickets (title, description, priority, created_by) VALUES (?, ?, ?, ?)');
    const result = stmt.run(title, description, priority, createdBy);
    return this.findById(result.lastInsertRowid);
  },

  findById(id) {
    return db.prepare(`
      SELECT t.*, 
        u.name as creator_name, u.email as creator_email,
        r.name as creator_role
      FROM tickets t
      JOIN users u ON t.created_by = u.id
      JOIN roles r ON u.role_id = r.id
      WHERE t.id = ?
    `).get(id);
  },

  findAllForUser(user) {
    let query = `
      SELECT t.*, 
        c.name as creator_name, c.email as creator_email,
        a.name as assignee_name, a.email as assignee_email
      FROM tickets t
      JOIN users c ON t.created_by = c.id
      LEFT JOIN users a ON t.assigned_to = a.id
    `;

    if (user.role_name === 'USER') {
      query += ' WHERE t.created_by = ?';
      return db.prepare(query).all(user.id);
    } else if (user.role_name === 'SUPPORT') {
      query += ' WHERE t.assigned_to = ?';
      return db.prepare(query).all(user.id);
    } else {
      return db.prepare(query).all();
    }
  },

  assign(ticketId, assignedToId) {
    return db.prepare('UPDATE tickets SET assigned_to = ? WHERE id = ?').run(assignedToId, ticketId);
  },

  updateStatus(ticketId, status) {
    return db.prepare('UPDATE tickets SET status = ? WHERE id = ?').run(status, ticketId);
  },

  delete(id) {
    return db.prepare('DELETE FROM tickets WHERE id = ?').run(id);
  },

  logStatusChange(ticketId, oldStatus, newStatus, changedBy) {
    db.prepare('INSERT INTO ticket_status_logs (ticket_id, old_status, new_status, changed_by) VALUES (?, ?, ?, ?)').run(
      ticketId, oldStatus, newStatus, changedBy
    );
  }
};

const Comment = {
  create(ticketId, userId, comment) {
    const stmt = db.prepare('INSERT INTO ticket_comments (ticket_id, user_id, comment) VALUES (?, ?, ?)');
    const result = stmt.run(ticketId, userId, comment);
    return this.findById(result.lastInsertRowid);
  },

  findById(id) {
    return db.prepare(`
      SELECT tc.*, u.name as user_name, u.email as user_email, r.name as user_role
      FROM ticket_comments tc
      JOIN users u ON tc.user_id = u.id
      JOIN roles r ON u.role_id = r.id
      WHERE tc.id = ?
    `).get(id);
  },

  findByTicketId(ticketId) {
    return db.prepare(`
      SELECT tc.*, u.name as user_name, u.email as user_email, r.name as user_role
      FROM ticket_comments tc
      JOIN users u ON tc.user_id = u.id
      JOIN roles r ON u.role_id = r.id
      WHERE tc.ticket_id = ?
      ORDER BY tc.created_at ASC
    `).all(ticketId);
  },

  update(id, comment) {
    return db.prepare('UPDATE ticket_comments SET comment = ? WHERE id = ?').run(comment, id);
  },

  delete(id) {
    return db.prepare('DELETE FROM ticket_comments WHERE id = ?').run(id);
  }
};

const Role = {
  findById(id) {
    return db.prepare('SELECT * FROM roles WHERE id = ?').get(id);
  },

  findByName(name) {
    return db.prepare('SELECT * FROM roles WHERE name = ?').get(name);
  },

  findAll() {
    return db.prepare('SELECT * FROM roles').all();
  }
};

module.exports = { User, Ticket, Comment, Role };
