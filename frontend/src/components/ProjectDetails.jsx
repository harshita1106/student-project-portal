import React, { useState, useEffect } from 'react';
import { 
  X, Calendar, User, ListTodo, Plus, Trash2, Edit, AlertCircle, ArrowLeft,
  ChevronRight, Play, CheckCircle, RefreshCw, AlertTriangle
} from 'lucide-react';
import { taskService } from '../services/api';
import { useToast } from '../context/ToastContext';
import ConfirmationModal from './ConfirmationModal';

const ProjectDetails = ({ project, onClose, onRefreshStats, currentUser }) => {
  const isAssignedStudent = project.students.some(s => s.studentId === currentUser?.id || s.studentId === currentUser?._id);
  const isMentor = currentUser?.role === 'Mentor';
  const canModifyTasks = isMentor || isAssignedStudent;
  const toast = useToast();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);

  // Task Dialog State
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskAssignee, setTaskAssignee] = useState('');
  const [taskStatus, setTaskStatus] = useState('To Do');
  const [taskPriority, setTaskPriority] = useState('Medium');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [taskErrors, setTaskErrors] = useState({});

  // Deletion Confirmation State
  const [deletingTaskId, setDeletingTaskId] = useState(null);

  useEffect(() => {
    if (project) {
      fetchTasks();
    }
  }, [project]);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await taskService.getForProject(project._id);
      setTasks(res.data);
    } catch (err) {
      toast.error('Failed to load project tasks: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenTaskModal = (task = null) => {
    if (task) {
      setEditingTask(task);
      setTaskTitle(task.title);
      setTaskDesc(task.description || '');
      setTaskAssignee(task.assignedTo || '');
      setTaskStatus(task.status || 'To Do');
      setTaskPriority(task.priority || 'Medium');
      setTaskDueDate(task.dueDate ? new Date(task.dueDate).toISOString().substring(0, 10) : '');
    } else {
      setEditingTask(null);
      setTaskTitle('');
      setTaskDesc('');
      // Default to first student name if available
      setTaskAssignee(project.students[0]?.name || '');
      setTaskStatus('To Do');
      setTaskPriority('Medium');
      setTaskDueDate(new Date().toISOString().substring(0, 10));
    }
    setTaskErrors({});
    setIsTaskModalOpen(true);
  };

  const handleSaveTask = async (e) => {
    e.preventDefault();
    if (!taskTitle.trim() || taskTitle.trim().length < 3) {
      setTaskErrors({ title: 'Task title must be at least 3 characters.' });
      return;
    }

    try {
      const payload = {
        projectId: project._id,
        title: taskTitle.trim(),
        description: taskDesc.trim(),
        assignedTo: taskAssignee,
        status: taskStatus,
        priority: taskPriority,
        dueDate: taskDueDate
      };

      if (editingTask) {
        await taskService.update(editingTask._id, payload);
        toast.success('Task updated successfully.');
      } else {
        await taskService.create(payload);
        toast.success('New task added successfully.');
      }
      
      setIsTaskModalOpen(false);
      fetchTasks();
      onRefreshStats(); // Update dashboard totals
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleQuickMove = async (task, newStatus) => {
    try {
      await taskService.update(task._id, { status: newStatus });
      toast.success(`Task moved to ${newStatus}`);
      fetchTasks();
      onRefreshStats();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteTask = async () => {
    if (!deletingTaskId) return;
    try {
      await taskService.delete(deletingTaskId);
      toast.success('Task deleted successfully.');
      setDeletingTaskId(null);
      fetchTasks();
      onRefreshStats();
    } catch (err) {
      toast.error(err.message);
      setDeletingTaskId(null);
    }
  };

  // Group tasks by status column
  const columns = {
    'To Do': tasks.filter(t => t.status === 'To Do'),
    'In Progress': tasks.filter(t => t.status === 'In Progress'),
    'Under Review': tasks.filter(t => t.status === 'Under Review'),
    'Completed': tasks.filter(t => t.status === 'Completed')
  };

  const getPriorityColor = (prio) => {
    switch (prio) {
      case 'High':
        return 'bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400';
      case 'Medium':
        return 'bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400';
      default:
        return 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="space-y-6">
      {/* Back button header */}
      <div className="flex items-center justify-between">
        <button
          onClick={onClose}
          className="flex items-center gap-1.5 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white font-semibold text-sm transition-colors cursor-pointer"
        >
          <ArrowLeft size={16} />
          Back to Projects
        </button>
        {canModifyTasks && (
          <button
            onClick={() => handleOpenTaskModal()}
            className="flex items-center gap-1.5 px-4 py-2 bg-indigo-brand hover:bg-indigo-brand-hover text-white text-sm font-semibold rounded-xl cursor-pointer shadow-sm transition-all transform active:scale-95 duration-150"
          >
            <Plus size={16} />
            Add Task
          </button>
        )}
      </div>

      {/* Project Overview Details Panel */}
      <div className="glass-panel p-6 rounded-2xl grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div>
            <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400 border border-indigo-100/50 dark:border-indigo-900/50">
              {project.status}
            </span>
            <h2 className="text-2xl font-bold mt-2 text-slate-900 dark:text-white">{project.title}</h2>
          </div>
          <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
            {project.description}
          </p>

          {project.techStack && project.techStack.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {project.techStack.map((tech) => (
                <span
                  key={tech}
                  className="px-2.5 py-0.5 text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg"
                >
                  {tech}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Project Meta Information */}
        <div className="border-t lg:border-t-0 lg:border-l border-slate-200/50 dark:border-slate-800/80 pt-6 lg:pt-0 lg:pl-6 space-y-4">
          <div>
            <h4 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Project Mentor
            </h4>
            <div className="mt-1 text-sm font-medium dark:text-white flex items-center gap-1.5">
              <User size={15} className="text-slate-400" />
              {project.mentor}
            </div>
          </div>

          <div>
            <h4 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Team Members
            </h4>
            <div className="mt-2 space-y-2">
              {project.students.map((student, idx) => (
                <div key={idx} className="flex justify-between items-center text-xs">
                  <div className="font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <div className="h-1.5 w-1.5 rounded-full bg-indigo-500"></div>
                    {student.name}
                  </div>
                  <span className="text-slate-400 dark:text-slate-500 font-mono text-[10px]">
                    {student.rollNumber}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Timeline Dates
            </h4>
            <div className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
              <Calendar size={14} className="text-slate-400" />
              <span>
                {new Date(project.startDate).toLocaleDateString()} to {new Date(project.endDate).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Kanban Board Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {Object.entries(columns).map(([colName, colTasks]) => (
          <div key={colName} className="flex flex-col min-h-[500px]">
            {/* Column Header */}
            <div className="flex justify-between items-center px-4 py-3 bg-slate-100 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 rounded-2xl mb-4">
              <span className="font-bold text-xs text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                {colName}
              </span>
              <span className="px-2 py-0.5 text-xs font-semibold bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-400 rounded-md">
                {colTasks.length}
              </span>
            </div>

            {/* Column Task Cards */}
            <div className="flex-1 space-y-3 p-1 rounded-2xl overflow-y-auto">
              {loading ? (
                // Shimmer Loader inside column
                [...Array(2)].map((_, i) => (
                  <div key={i} className="glass-panel p-4 rounded-xl space-y-3 animate-pulse">
                    <div className="h-4 w-12 bg-slate-200 dark:bg-slate-800 rounded"></div>
                    <div className="h-4 w-full bg-slate-200 dark:bg-slate-800 rounded"></div>
                    <div className="h-3 w-16 bg-slate-200 dark:bg-slate-800 rounded"></div>
                  </div>
                ))
              ) : colTasks.length === 0 ? (
                <div className="h-full flex items-center justify-center p-6 border-2 border-dashed border-slate-200 dark:border-slate-800/60 rounded-2xl text-center select-none text-slate-400 dark:text-slate-600">
                  <span className="text-xs italic">No tasks here</span>
                </div>
              ) : (
                colTasks.map(task => (
                  <div 
                    key={task._id}
                    className="glass-panel p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 shadow-sm hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700/80 transition-all duration-200 space-y-3 group"
                  >
                    {/* Priority & Delete/Edit Actions */}
                    <div className="flex justify-between items-center">
                      <span className={`px-2 py-0.5 text-[9px] font-bold uppercase rounded tracking-wider ${getPriorityColor(task.priority)}`}>
                        {task.priority} Priority
                      </span>

                      {canModifyTasks && (
                        <div className="flex items-center gap-1.5 opacity-80 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => handleOpenTaskModal(task)}
                            className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-indigo-600 rounded cursor-pointer transition-colors"
                          >
                            <Edit size={12} />
                          </button>
                          <button
                            onClick={() => setDeletingTaskId(task._id)}
                            className="p-1 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-slate-500 hover:text-rose-500 rounded cursor-pointer transition-colors"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Task Title */}
                    <h5 className="font-bold text-sm text-slate-900 dark:text-white leading-snug">
                      {task.title}
                    </h5>

                    {/* Task Description */}
                    {task.description && (
                      <p className="text-slate-500 dark:text-slate-400 text-xs line-clamp-2 leading-relaxed">
                        {task.description}
                      </p>
                    )}

                    {/* Assignee & Due Date */}
                    <div className="flex justify-between items-center pt-2 border-t border-slate-100 dark:border-slate-800/80 text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                      {task.assignedTo && (
                        <div className="flex items-center gap-1">
                          <div className="h-4 w-4 bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-full flex items-center justify-center font-bold text-[8px] uppercase">
                            {task.assignedTo.substring(0, 2)}
                          </div>
                          <span>{task.assignedTo}</span>
                        </div>
                      )}

                      {task.dueDate && (
                        <div className="text-right">
                          Due: {formatDate(task.dueDate)}
                        </div>
                      )}
                    </div>

                    {/* Quick Move Operations */}
                    {canModifyTasks && (
                      <div className="flex items-center gap-1 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                        <span className="text-[9px] text-slate-400 uppercase tracking-wider mr-1">Move:</span>
                        {colName !== 'To Do' && (
                          <button
                            onClick={() => handleQuickMove(task, 'To Do')}
                            className="px-1.5 py-0.5 text-[9px] bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded cursor-pointer transition-colors"
                          >
                            Todo
                          </button>
                        )}
                        {colName !== 'In Progress' && (
                          <button
                            onClick={() => handleQuickMove(task, 'In Progress')}
                            className="px-1.5 py-0.5 text-[9px] bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded cursor-pointer transition-colors"
                          >
                            Prog
                          </button>
                        )}
                        {colName !== 'Under Review' && (
                          <button
                            onClick={() => handleQuickMove(task, 'Under Review')}
                            className="px-1.5 py-0.5 text-[9px] bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded cursor-pointer transition-colors"
                          >
                            Rev
                          </button>
                        )}
                        {colName !== 'Completed' && (
                          <button
                            onClick={() => handleQuickMove(task, 'Completed')}
                            className="px-1.5 py-0.5 text-[9px] bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:hover:bg-indigo-900 text-indigo-700 dark:text-indigo-400 rounded cursor-pointer transition-colors"
                          >
                            Done
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Task Creation / Edit Modal Dialog */}
      {isTaskModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-sm transition-opacity" 
            onClick={() => setIsTaskModalOpen(false)}
          />

          {/* Modal Container */}
          <div className="relative w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-6 overflow-hidden transform transition-all animate-scale-up">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-950 dark:text-white">
                {editingTask ? 'Edit Task' : 'Add Project Task'}
              </h3>
              <button 
                onClick={() => setIsTaskModalOpen(false)}
                className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveTask} className="space-y-4">
              {/* Title */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Task Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Implement API endpoint"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  className={`w-full px-3.5 py-2 border rounded-xl bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 transition-all dark:text-white ${
                    taskErrors.title 
                      ? 'border-rose-300 dark:border-rose-900/50 focus:ring-rose-500' 
                      : 'border-slate-200 dark:border-slate-800 focus:ring-indigo-500'
                  }`}
                />
                {taskErrors.title && (
                  <p className="mt-1 text-xs text-rose-500">{taskErrors.title}</p>
                )}
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Description
                </label>
                <textarea
                  placeholder="Task details and scope..."
                  rows={2}
                  value={taskDesc}
                  onChange={(e) => setTaskDesc(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all dark:text-white"
                />
              </div>

              {/* Assignee Selection (Dropdown from project's students) */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Assign To
                </label>
                <select
                  value={taskAssignee}
                  onChange={(e) => setTaskAssignee(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all dark:text-white"
                >
                  {project.students.map((student, i) => (
                    <option key={i} value={student.name}>
                      {student.name} ({student.rollNumber})
                    </option>
                  ))}
                </select>
              </div>

              {/* Status & Priority Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                    Status
                  </label>
                  <select
                    value={taskStatus}
                    onChange={(e) => setTaskStatus(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all dark:text-white"
                  >
                    <option value="To Do">To Do</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                    Priority
                  </label>
                  <select
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all dark:text-white"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              {/* Due Date */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Due Date
                </label>
                <input
                  type="date"
                  value={taskDueDate}
                  onChange={(e) => setTaskDueDate(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all dark:text-white"
                />
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800/85">
                <button
                  type="button"
                  onClick={() => setIsTaskModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-indigo-brand hover:bg-indigo-brand-hover rounded-xl cursor-pointer transition-colors"
                >
                  Save Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reusable Confirmation Modal for Task Delete */}
      <ConfirmationModal
        isOpen={!!deletingTaskId}
        title="Delete Task"
        message="Are you sure you want to delete this task? This action cannot be undone."
        confirmText="Yes, Delete"
        onConfirm={handleDeleteTask}
        onCancel={() => setDeletingTaskId(null)}
      />
    </div>
  );
};

export default ProjectDetails;
