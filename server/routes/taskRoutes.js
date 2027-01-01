const express = require('express');
const Task = require('../models/Task');

const router = express.Router();

// GET /api/tasks - get all tasks
router.get('/', async (req, res) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    console.error('Error fetching tasks:', err);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

// POST /api/tasks - create a task
router.post('/', async (req, res) => {
  try {
    const { title, description, priority, status } = req.body;
    const task = new Task({
      title,
      description,
      priority: priority || 'Medium',
      status: status || 'Pending'
    });

    const result = await task.save();
    res.status(201).json(result);
  } catch (err) {
    console.error('Error creating task:', err);
    res.status(400).json({ error: 'Invalid task data' });
  }
});

// PUT /api/tasks/:id - update a task
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, priority, status } = req.body;

    let task = await Task.findById(id);

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    task.title = (title || task.title);
    task.description = (description || task.description);
    task.priority = (priority || task.priority);
    task.status = (status || task.status);

    const updated = await task.save();
    res.json(updated);
  } catch (err) {
    console.error('Error updating task:', err);
    res.status(400).json({ error: 'Failed to update task' });
  }
});

// DELETE /api/tasks/:id - delete a task
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const task = await Task.findByIdAndDelete(id);

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.status(204).send();
  } catch (err) {
    console.error('Error deleting task:', err);
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

module.exports = router;
