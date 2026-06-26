import { db } from '../config/db.js';
import { AppError } from '../middleware/errorHandler.middleware.js';

export const getProjectTasks = async (req, res, next) => {
  try {
    const { projectId } = req.params;

    const project = await db.Project.findById(projectId);
    if (!project) {
      return next(new AppError('Project not found with the specified ID.', 404));
    }

    const tasks = await db.Task.find({ projectId });

    res.status(200).json({
      success: true,
      dbMode: db.getMode(),
      count: tasks.length,
      data: tasks
    });
  } catch (error) {
    next(error);
  }
};

export const createTask = async (req, res, next) => {
  try {
    const { projectId, title, description, assignedTo, status, priority, dueDate } = req.body;
    const creatorId = req.user.id || req.user._id;

    // Verify project exists
    const project = await db.Project.findById(projectId);
    if (!project) {
      return next(new AppError('Parent project not found.', 404));
    }

    // Role check: Only students assigned to the project or the project creator/mentor can add tasks
    const isAssignedStudent = project.students.some(s => s.studentId.toString() === creatorId.toString());
    const isProjectCreator = project.creatorId.toString() === creatorId.toString();
    const isMentor = req.user.role === 'Mentor';

    if (!isAssignedStudent && !isProjectCreator && !isMentor) {
      return next(new AppError('Forbidden: You are not assigned to this project.', 403));
    }

    // Find student ID of the assignee, if assignedTo is passed
    let assignedToId = null;
    if (assignedTo) {
      const studentMatch = project.students.find(s => s.name === assignedTo);
      if (studentMatch) {
        assignedToId = studentMatch.studentId;
      }
    }

    const taskData = {
      projectId,
      title: title.trim(),
      description: description ? description.trim() : '',
      assignedTo: assignedTo ? assignedTo.trim() : '',
      assignedToId,
      status: status || 'To Do',
      priority: priority || 'Medium',
      dueDate: dueDate || new Date()
    };

    const newTask = await db.Task.create(taskData, creatorId);

    res.status(201).json({
      success: true,
      message: 'Task added successfully.',
      dbMode: db.getMode(),
      data: newTask
    });
  } catch (error) {
    next(error);
  }
};

export const updateTask = async (req, res, next) => {
  try {
    const task = await db.Task.findById(req.params.id);
    if (!task) {
      return next(new AppError('Task not found with the specified ID.', 404));
    }

    // Verify project exists to check roles
    const project = await db.Project.findById(task.projectId);
    if (!project) {
      return next(new AppError('Associated project not found.', 404));
    }

    const userId = req.user.id || req.user._id;
    const isAssignedStudent = project.students.some(s => s.studentId.toString() === userId.toString());
    const isProjectCreator = project.creatorId.toString() === userId.toString();
    const isTaskCreator = task.creatorId && task.creatorId.toString() === userId.toString();
    const isMentor = req.user.role === 'Mentor';

    if (!isAssignedStudent && !isProjectCreator && !isTaskCreator && !isMentor) {
      return next(new AppError('Forbidden: You are not authorized to update tasks in this project.', 403));
    }

    // Find student ID of the assignee
    let assignedToId = task.assignedToId;
    if (req.body.assignedTo) {
      const studentMatch = project.students.find(s => s.name === req.body.assignedTo);
      if (studentMatch) {
        assignedToId = studentMatch.studentId;
      }
    }

    const updateData = {
      title: req.body.title ? req.body.title.trim() : task.title,
      description: req.body.description !== undefined ? req.body.description.trim() : task.description,
      assignedTo: req.body.assignedTo !== undefined ? req.body.assignedTo.trim() : task.assignedTo,
      assignedToId,
      status: req.body.status || task.status,
      priority: req.body.priority || task.priority,
      dueDate: req.body.dueDate || task.dueDate
    };

    const updatedTask = await db.Task.findByIdAndUpdate(req.params.id, updateData);

    res.status(200).json({
      success: true,
      message: 'Task updated successfully.',
      dbMode: db.getMode(),
      data: updatedTask
    });
  } catch (error) {
    next(error);
  }
};

export const deleteTask = async (req, res, next) => {
  try {
    const task = await db.Task.findById(req.params.id);
    if (!task) {
      return next(new AppError('Task not found with the specified ID.', 404));
    }

    const project = await db.Project.findById(task.projectId);
    if (!project) {
      return next(new AppError('Associated project not found.', 404));
    }

    const userId = req.user.id || req.user._id;
    const isProjectCreator = project.creatorId.toString() === userId.toString();
    const isTaskCreator = task.creatorId && task.creatorId.toString() === userId.toString();
    const isMentor = req.user.role === 'Mentor';

    if (!isProjectCreator && !isTaskCreator && !isMentor) {
      return next(new AppError('Forbidden: Only the task creator, project owner, or mentors can delete tasks.', 403));
    }

    await db.Task.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully.',
      dbMode: db.getMode(),
      data: task
    });
  } catch (error) {
    next(error);
  }
};
