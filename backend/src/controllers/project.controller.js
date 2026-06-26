import { db } from '../config/db.js';
import { AppError } from '../middleware/errorHandler.middleware.js';

export const getAllProjects = async (req, res, next) => {
  try {
    const { search, status, tech, sortBy, sortOrder } = req.query;

    const projects = await db.Project.find({
      search,
      status,
      tech,
      sortBy,
      sortOrder
    });

    res.status(200).json({
      success: true,
      dbMode: db.getMode(),
      count: projects.length,
      data: projects
    });
  } catch (error) {
    next(error);
  }
};

export const getProjectById = async (req, res, next) => {
  try {
    const project = await db.Project.findById(req.params.id);

    if (!project) {
      return next(new AppError('Project not found with the specified ID.', 404));
    }

    res.status(200).json({
      success: true,
      dbMode: db.getMode(),
      data: project
    });
  } catch (error) {
    next(error);
  }
};

export const createProject = async (req, res, next) => {
  try {
    const creatorId = req.user.id || req.user._id;

    // Build student association mapping
    // Since request might pass just name/rollNumber, we should resolve user IDs if they exist
    // For simplicity, we save student metadata. We'll map each student input.
    // If the student user exists in the system, we should reference their ID. If not, we can assign a dummy or creator ID.
    const studentInputs = req.body.students || [];
    const resolvedStudents = [];

    for (const student of studentInputs) {
      // Look up student by roll number to get their database ID
      const user = await db.User.findOne({ rollNumber: student.rollNumber });
      let studentId = creatorId; // Default fallback to creator
      
      if (user) {
        studentId = user._id || user.id;
      }
      
      resolvedStudents.push({
        studentId: studentId,
        name: student.name.trim(),
        rollNumber: student.rollNumber.trim().toUpperCase()
      });
    }

    const projectData = {
      title: req.body.title.trim(),
      description: req.body.description.trim(),
      students: resolvedStudents,
      mentor: req.body.mentor.trim(),
      mentorId: req.user.role === 'Mentor' ? creatorId : null,
      status: req.body.status || 'Proposed',
      techStack: req.body.techStack ? req.body.techStack.map(t => t.trim()) : [],
      startDate: req.body.startDate || new Date(),
      endDate: req.body.endDate || new Date()
    };

    const newProject = await db.Project.create(projectData, creatorId);

    res.status(201).json({
      success: true,
      message: 'Project created successfully.',
      dbMode: db.getMode(),
      data: newProject
    });
  } catch (error) {
    next(error);
  }
};

export const updateProject = async (req, res, next) => {
  try {
    const project = await db.Project.findById(req.params.id);
    if (!project) {
      return next(new AppError('Project not found with the specified ID.', 404));
    }

    // Role check: Only mentors or project creators can update the project details
    const userId = req.user.id || req.user._id;
    if (req.user.role !== 'Mentor' && project.creatorId.toString() !== userId.toString()) {
      return next(new AppError('Forbidden: Only mentors or the project creator can edit project details.', 403));
    }

    const studentInputs = req.body.students || [];
    const resolvedStudents = [];

    for (const student of studentInputs) {
      let studentId = student.studentId;
      if (!studentId) {
        const user = await db.User.findOne({ rollNumber: student.rollNumber });
        studentId = user ? (user._id || user.id) : userId;
      }
      resolvedStudents.push({
        studentId,
        name: student.name.trim(),
        rollNumber: student.rollNumber.trim().toUpperCase()
      });
    }

    const updateData = {
      title: req.body.title ? req.body.title.trim() : project.title,
      description: req.body.description ? req.body.description.trim() : project.description,
      students: req.body.students ? resolvedStudents : project.students,
      mentor: req.body.mentor ? req.body.mentor.trim() : project.mentor,
      status: req.body.status || project.status,
      techStack: req.body.techStack ? req.body.techStack.map(t => t.trim()) : project.techStack,
      startDate: req.body.startDate || project.startDate,
      endDate: req.body.endDate || project.endDate
    };

    const updatedProject = await db.Project.findByIdAndUpdate(req.params.id, updateData);

    res.status(200).json({
      success: true,
      message: 'Project updated successfully.',
      dbMode: db.getMode(),
      data: updatedProject
    });
  } catch (error) {
    next(error);
  }
};

export const deleteProject = async (req, res, next) => {
  try {
    const project = await db.Project.findById(req.params.id);
    if (!project) {
      return next(new AppError('Project not found with the specified ID.', 404));
    }

    // Role check: Only mentors or project creators can delete
    const userId = req.user.id || req.user._id;
    if (req.user.role !== 'Mentor' && project.creatorId.toString() !== userId.toString()) {
      return next(new AppError('Forbidden: Only mentors or the project creator can delete projects.', 403));
    }

    await db.Project.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Project and all associated tasks deleted successfully.',
      dbMode: db.getMode(),
      data: project
    });
  } catch (error) {
    next(error);
  }
};

export const getDashboardStats = async (req, res, next) => {
  try {
    const allProjects = await db.Project.find();
    const totalProjects = allProjects.length;

    const statusCounts = {
      Proposed: 0,
      'In Progress': 0,
      Completed: 0
    };

    const techFrequency = {};

    allProjects.forEach(p => {
      if (statusCounts[p.status] !== undefined) {
        statusCounts[p.status]++;
      }
      if (p.techStack && Array.isArray(p.techStack)) {
        p.techStack.forEach(t => {
          const formatted = t.trim();
          techFrequency[formatted] = (techFrequency[formatted] || 0) + 1;
        });
      }
    });

    const topTechnologies = Object.entries(techFrequency)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    const allTasks = await db.Task.find();
    const totalTasks = allTasks.length;
    const completedTasks = allTasks.filter(t => t.status === 'Completed').length;

    const completionRate = totalProjects > 0
      ? Math.round((statusCounts['Completed'] / totalProjects) * 100)
      : 0;

    const taskCompletionRate = totalTasks > 0
      ? Math.round((completedTasks / totalTasks) * 100)
      : 0;

    res.status(200).json({
      success: true,
      dbMode: db.getMode(),
      data: {
        totalProjects,
        statusCounts,
        completionRate,
        totalTasks,
        completedTasks,
        taskCompletionRate,
        topTechnologies
      }
    });
  } catch (error) {
    next(error);
  }
};
