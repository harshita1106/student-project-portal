import { AppError } from './errorHandler.middleware.js';

export const validateProject = (req, res, next) => {
  const { title, description, students, mentor, status, techStack, startDate, endDate } = req.body;
  const errors = {};

  if (!title || typeof title !== 'string' || title.trim().length < 3) {
    errors.title = 'Title is required and must be at least 3 characters long.';
  }

  if (!description || typeof description !== 'string' || description.trim().length < 10) {
    errors.description = 'Description is required and must be at least 10 characters long.';
  }

  if (!mentor || typeof mentor !== 'string' || mentor.trim().length < 2) {
    errors.mentor = 'Mentor name is required.';
  }

  // Validate students array
  if (!students || !Array.isArray(students) || students.length === 0) {
    errors.students = 'At least one student must be assigned to the project.';
  } else {
    const studentErrors = [];
    students.forEach((student, idx) => {
      const sErrors = {};
      if (!student.name || typeof student.name !== 'string' || student.name.trim().length < 2) {
        sErrors.name = 'Student name is required.';
      }
      if (!student.rollNumber || typeof student.rollNumber !== 'string' || student.rollNumber.trim().length === 0) {
        sErrors.rollNumber = 'Roll number is required.';
      }
      if (Object.keys(sErrors).length > 0) {
        studentErrors[idx] = sErrors;
      }
    });

    if (studentErrors.some(Boolean)) {
      errors.studentDetails = studentErrors;
    }
  }

  // Validate status
  if (status && !['Proposed', 'In Progress', 'Completed'].includes(status)) {
    errors.status = 'Status must be one of: Proposed, In Progress, Completed.';
  }

  // Validate techStack
  if (techStack && (!Array.isArray(techStack) || techStack.some(t => typeof t !== 'string'))) {
    errors.techStack = 'Tech stack must be an array of strings.';
  }

  // Validate dates
  if (startDate && isNaN(Date.parse(startDate))) {
    errors.startDate = 'Start date must be a valid date.';
  }

  if (endDate && isNaN(Date.parse(endDate))) {
    errors.endDate = 'End date must be a valid date.';
  }

  if (startDate && endDate && Date.parse(startDate) > Date.parse(endDate)) {
    errors.endDate = 'End date cannot be before the start date.';
  }

  if (Object.keys(errors).length > 0) {
    return next(new AppError('Project validation failed.', 400, errors));
  }

  next();
};

export const validateTask = (req, res, next) => {
  const { projectId, title, status, priority, dueDate } = req.body;
  const errors = {};

  // For POST requests, projectId is required. For PUT, it's optional.
  if (req.method === 'POST' && (!projectId || typeof projectId !== 'string' || projectId.trim() === '')) {
    errors.projectId = 'Project ID is required.';
  }

  if (!title || typeof title !== 'string' || title.trim().length < 3) {
    errors.title = 'Task title is required and must be at least 3 characters.';
  }

  if (status && !['To Do', 'In Progress', 'Under Review', 'Completed'].includes(status)) {
    errors.status = 'Status must be one of: To Do, In Progress, Under Review, Completed.';
  }

  if (priority && !['Low', 'Medium', 'High'].includes(priority)) {
    errors.priority = 'Priority must be one of: Low, Medium, High.';
  }

  if (dueDate && isNaN(Date.parse(dueDate))) {
    errors.dueDate = 'Due date must be a valid date.';
  }

  if (Object.keys(errors).length > 0) {
    return next(new AppError('Task validation failed.', 400, errors));
  }

  next();
};
