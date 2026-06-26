import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Tag, Calendar, UserPlus } from 'lucide-react';

const ProjectModal = ({ isOpen, project, onClose, onSave }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [mentor, setMentor] = useState('');
  const [status, setStatus] = useState('Proposed');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  
  // Student List management
  const [students, setStudents] = useState([]);
  const [studentName, setStudentName] = useState('');
  const [studentRoll, setStudentRoll] = useState('');

  // Tech Stack management
  const [techStack, setTechStack] = useState([]);
  const [techInput, setTechInput] = useState('');

  // Errors state
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (project) {
      setTitle(project.title || '');
      setDescription(project.description || '');
      setMentor(project.mentor || '');
      setStatus(project.status || 'Proposed');
      setStudents(project.students || []);
      setTechStack(project.techStack || []);
      
      // Format dates for input field (YYYY-MM-DD)
      if (project.startDate) {
        setStartDate(new Date(project.startDate).toISOString().substring(0, 10));
      } else {
        setStartDate('');
      }
      if (project.endDate) {
        setEndDate(new Date(project.endDate).toISOString().substring(0, 10));
      } else {
        setEndDate('');
      }
    } else {
      // Default initialization for new project
      setTitle('');
      setDescription('');
      setMentor('');
      setStatus('Proposed');
      setStudents([]);
      setTechStack([]);
      setStartDate(new Date().toISOString().substring(0, 10));
      setEndDate(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().substring(0, 10)); // +30 days
    }
    setErrors({});
    setStudentName('');
    setStudentRoll('');
    setTechInput('');
  }, [project, isOpen]);

  if (!isOpen) return null;

  // Student list additions
  const handleAddStudent = () => {
    const sErrors = {};
    if (!studentName.trim()) sErrors.studentName = 'Student name required.';
    if (!studentRoll.trim()) sErrors.studentRoll = 'Roll number required.';

    if (Object.keys(sErrors).length > 0) {
      setErrors(prev => ({ ...prev, ...sErrors }));
      return;
    }

    setStudents(prev => [
      ...prev,
      { name: studentName.trim(), rollNumber: studentRoll.trim().toUpperCase() }
    ]);
    setStudentName('');
    setStudentRoll('');
    setErrors(prev => {
      const copy = { ...prev };
      delete copy.studentName;
      delete copy.studentRoll;
      delete copy.students; // remove list-level error if any
      return copy;
    });
  };

  const handleRemoveStudent = (index) => {
    setStudents(prev => prev.filter((_, idx) => idx !== index));
  };

  // Tech tags additions
  const handleAddTech = () => {
    const tag = techInput.trim();
    if (!tag) return;

    if (!techStack.includes(tag)) {
      setTechStack(prev => [...prev, tag]);
    }
    setTechInput('');
  };

  const handleRemoveTech = (index) => {
    setTechStack(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleKeyDownTech = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTech();
    }
  };

  // Submit validation
  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!title.trim() || title.trim().length < 3) {
      newErrors.title = 'Title must be at least 3 characters.';
    }
    if (!description.trim() || description.trim().length < 10) {
      newErrors.description = 'Description must be at least 10 characters.';
    }
    if (!mentor.trim()) {
      newErrors.mentor = 'Mentor name is required.';
    }
    if (students.length === 0) {
      newErrors.students = 'At least one student is required to save a project.';
    }
    if (!startDate) {
      newErrors.startDate = 'Start date required.';
    }
    if (!endDate) {
      newErrors.endDate = 'End date required.';
    }
    if (startDate && endDate && Date.parse(startDate) > Date.parse(endDate)) {
      newErrors.endDate = 'End date cannot be before the start date.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSave({
      title: title.trim(),
      description: description.trim(),
      mentor: mentor.trim(),
      status,
      students,
      techStack,
      startDate,
      endDate
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden transform transition-all animate-scale-up max-h-[90vh] flex flex-col my-8">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-lg font-bold text-slate-950 dark:text-white">
            {project ? 'Edit Mini Project' : 'Add New Mini Project'}
          </h3>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body - Scrollable */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
              Project Title
            </label>
            <input
              type="text"
              placeholder="e.g. Smart Agri-Tech IoT System"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={`w-full px-4 py-2 border rounded-xl bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 transition-all dark:text-white ${
                errors.title 
                  ? 'border-rose-300 dark:border-rose-900/50 focus:ring-rose-500' 
                  : 'border-slate-200 dark:border-slate-800 focus:ring-indigo-500'
              }`}
            />
            {errors.title && (
              <p className="mt-1 text-xs text-rose-500">{errors.title}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
              Description
            </label>
            <textarea
              placeholder="Describe the project goal, scope, and technologies used..."
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={`w-full px-4 py-2 border rounded-xl bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 transition-all dark:text-white ${
                errors.description 
                  ? 'border-rose-300 dark:border-rose-900/50 focus:ring-rose-500' 
                  : 'border-slate-200 dark:border-slate-800 focus:ring-indigo-500'
              }`}
            />
            {errors.description && (
              <p className="mt-1 text-xs text-rose-500">{errors.description}</p>
            )}
          </div>

          {/* Mentor & Status Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                Project Mentor
              </label>
              <input
                type="text"
                placeholder="Dr. Rajesh Gupta"
                value={mentor}
                onChange={(e) => setMentor(e.target.value)}
                className={`w-full px-4 py-2 border rounded-xl bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 transition-all dark:text-white ${
                  errors.mentor 
                    ? 'border-rose-300 dark:border-rose-900/50 focus:ring-rose-500' 
                    : 'border-slate-200 dark:border-slate-800 focus:ring-indigo-500'
                }`}
              />
              {errors.mentor && (
                <p className="mt-1 text-xs text-rose-500">{errors.mentor}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                Project Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all dark:text-white"
              >
                <option value="Proposed">Proposed</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          {/* Dates Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                <Calendar size={13} />
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className={`w-full px-4 py-2 border rounded-xl bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 transition-all dark:text-white ${
                  errors.startDate 
                    ? 'border-rose-300 dark:border-rose-900/50 focus:ring-rose-500' 
                    : 'border-slate-200 dark:border-slate-800 focus:ring-indigo-500'
                }`}
              />
              {errors.startDate && (
                <p className="mt-1 text-xs text-rose-500">{errors.startDate}</p>
              )}
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                <Calendar size={13} />
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className={`w-full px-4 py-2 border rounded-xl bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 transition-all dark:text-white ${
                  errors.endDate 
                    ? 'border-rose-300 dark:border-rose-900/50 focus:ring-rose-500' 
                    : 'border-slate-200 dark:border-slate-800 focus:ring-indigo-500'
                }`}
              />
              {errors.endDate && (
                <p className="mt-1 text-xs text-rose-500">{errors.endDate}</p>
              )}
            </div>
          </div>

          {/* Student Team Member Management */}
          <div className="border border-slate-100 dark:border-slate-800 p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-900/20">
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
              Team Members (Students)
            </label>

            {/* Existing Students List */}
            {students.length > 0 ? (
              <div className="flex flex-col gap-2 mb-4">
                {students.map((student, index) => (
                  <div 
                    key={index}
                    className="flex justify-between items-center px-3 py-2 bg-white dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800/80 rounded-xl text-sm"
                  >
                    <div className="font-medium dark:text-white">
                      {student.name} <span className="text-xs text-slate-400 dark:text-slate-500 ml-1">({student.rollNumber})</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveStudent(index)}
                      className="p-1 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-rose-500 rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 dark:text-slate-500 mb-3 italic">
                No students added yet. Please add at least one member.
              </p>
            )}

            {/* Add Student Fields */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Student Full Name"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className={`w-full px-3 py-1.5 border rounded-xl bg-white dark:bg-slate-950 text-xs focus:outline-none transition-all dark:text-white ${
                    errors.studentName ? 'border-rose-300 dark:border-rose-900/50' : 'border-slate-200 dark:border-slate-800'
                  }`}
                />
                {errors.studentName && (
                  <span className="text-[10px] text-rose-500 mt-0.5 block">{errors.studentName}</span>
                )}
              </div>

              <div className="flex-1 sm:max-w-[180px]">
                <input
                  type="text"
                  placeholder="Roll Number"
                  value={studentRoll}
                  onChange={(e) => setStudentRoll(e.target.value)}
                  className={`w-full px-3 py-1.5 border rounded-xl bg-white dark:bg-slate-950 text-xs focus:outline-none transition-all dark:text-white ${
                    errors.studentRoll ? 'border-rose-300 dark:border-rose-900/50' : 'border-slate-200 dark:border-slate-800'
                  }`}
                />
                {errors.studentRoll && (
                  <span className="text-[10px] text-rose-500 mt-0.5 block">{errors.studentRoll}</span>
                )}
              </div>

              <button
                type="button"
                onClick={handleAddStudent}
                className="shrink-0 flex items-center justify-center gap-1 px-3 py-1.5 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-white font-semibold text-xs rounded-xl cursor-pointer transition-colors"
              >
                <Plus size={14} />
                Add
              </button>
            </div>
            {errors.students && (
              <p className="mt-2 text-xs text-rose-500">{errors.students}</p>
            )}
          </div>

          {/* Tech Stack Tags management */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
              <Tag size={13} />
              Technology Stack Tags
            </label>
            
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Type and press Enter (e.g. React, Node.js)"
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                onKeyDown={handleKeyDownTech}
                className="flex-1 px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all dark:text-white"
              />
              <button
                type="button"
                onClick={handleAddTech}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-sm font-semibold rounded-xl cursor-pointer dark:text-white transition-colors"
              >
                Add
              </button>
            </div>

            {/* Tags display */}
            {techStack.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {techStack.map((tech, idx) => (
                  <span 
                    key={idx}
                    className="inline-flex items-center gap-1 pl-2.5 pr-1.5 py-0.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 border border-indigo-100/50 dark:border-indigo-900/50 rounded-full text-xs font-medium"
                  >
                    {tech}
                    <button
                      type="button"
                      onClick={() => handleRemoveTech(idx)}
                      className="p-0.5 hover:bg-indigo-100 dark:hover:bg-indigo-900 rounded-full cursor-pointer text-indigo-500"
                    >
                      <X size={10} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </form>

        {/* Footer Actions */}
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-slate-150 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 rounded-xl transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="px-4 py-2 text-sm font-medium text-white bg-indigo-brand hover:bg-indigo-brand-hover rounded-xl shadow-sm cursor-pointer transition-colors"
          >
            Save Project
          </button>
        </div>
      </div>
      
      <style>{`
        @keyframes scaleUp {
          from {
            opacity: 0;
            transform: scale(0.97) translateY(15px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        .animate-scale-up {
          animation: scaleUp 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
    </div>
  );
};

export default ProjectModal;
