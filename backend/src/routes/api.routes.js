import express from 'express';
import {
  register,
  login,
  getMe
} from '../controllers/auth.controller.js';
import {
  getAllProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  getDashboardStats
} from '../controllers/project.controller.js';
import {
  getProjectTasks,
  createTask,
  updateTask,
  deleteTask
} from '../controllers/task.controller.js';
import { validateProject, validateTask } from '../middleware/validation.middleware.js';
import { protect } from '../middleware/auth.middleware.js';
import { db } from '../config/db.js';

const router = express.Router();

// Authentication Routes
router.post('/auth/register', register);
router.post('/auth/login', login);
router.get('/auth/me', protect, getMe);

// Project Routes (Protected)
router.get('/projects/stats', protect, getDashboardStats);
router.get('/projects/tech/distinct', protect, async (req, res, next) => {
  try {
    const tech = await db.Project.getDistinctTechStack();
    res.status(200).json({ success: true, data: tech });
  } catch (error) {
    next(error);
  }
});
router.get('/projects', protect, getAllProjects);
router.get('/projects/:id', protect, getProjectById);
router.post('/projects', protect, validateProject, createProject);
router.put('/projects/:id', protect, validateProject, updateProject);
router.delete('/projects/:id', protect, deleteProject);

// Task Routes (Protected)
router.get('/projects/:projectId/tasks', protect, getProjectTasks);
router.post('/tasks', protect, validateTask, createTask);
router.put('/tasks/:id', protect, validateTask, updateTask);
router.delete('/tasks/:id', protect, deleteTask);

export default router;
