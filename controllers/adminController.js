const { all, run } = require('../database/db');

async function getAllUsers(req, res) {
  const users = await all('SELECT id, username, email, role FROM users ORDER BY id');
  res.json({ message: 'All users fetched', users: users });
}

async function updateRole(req, res) {
  const id = Number(req.params.id);
  const role = req.body.role;

  if (id === req.user.id) {
    return res.status(400).json({ error: 'You cannot change your own role' });
  }

  const result = await run('UPDATE users SET role = ? WHERE id = ?', [role, id]);
  if (result.changes === 0) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json({ message: 'User role updated' });
}

module.exports = { getAllUsers, updateRole };
