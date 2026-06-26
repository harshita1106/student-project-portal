import React from 'react';
import { Search, Plus, Calendar, User, SlidersHorizontal, BookOpen, Edit2, Trash2 } from 'lucide-react';

const ProjectGrid = ({
  projects,
  loading,
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  techFilter,
  setTechFilter,
  techTags,
  sortBy,
  setSortBy,
  onAddClick,
  onEditClick,
  onDeleteClick,
  onProjectClick,
  currentUser
}) => {

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed':
        return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border-emerald-200/50 dark:border-emerald-900/50';
      case 'In Progress':
        return 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border-amber-200/50 dark:border-amber-900/50';
      default:
        return 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400 border-blue-200/50 dark:border-blue-900/50';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="space-y-6">
      {/* Action Header & Search Filters */}
      <div className="glass-panel p-6 rounded-2xl space-y-4">
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search projects or students..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all dark:text-white"
            />
          </div>

          <div className="flex flex-wrap w-full sm:w-auto items-center gap-3">
            {/* Status Filter */}
            <div className="flex-1 sm:flex-initial">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all dark:text-white"
              >
                <option value="">All Statuses</option>
                <option value="Proposed">Proposed</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            {/* Tech Filter */}
            <div className="flex-1 sm:flex-initial">
              <select
                value={techFilter}
                onChange={(e) => setTechFilter(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all dark:text-white"
              >
                <option value="">All Technologies</option>
                {techTags.map(tag => (
                  <option key={tag} value={tag}>{tag}</option>
                ))}
              </select>
            </div>

            {/* Sorting */}
            <div className="flex-1 sm:flex-initial">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all dark:text-white"
              >
                <option value="updatedAt">Last Updated</option>
                <option value="createdAt">Date Created</option>
                <option value="title">Alphabetical (A-Z)</option>
              </select>
            </div>

            {/* Add Project Button */}
            {currentUser?.role === 'Mentor' && (
              <button
                onClick={onAddClick}
                className="flex items-center justify-center gap-1.5 px-4 py-2 bg-indigo-brand hover:bg-indigo-brand-hover text-white rounded-xl shadow-sm text-sm font-semibold transition-all transform active:scale-95 duration-150 cursor-pointer w-full sm:w-auto"
              >
                <Plus size={16} />
                New Project
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Loading Skeleton Grid */}
      {loading && projects.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="glass-panel p-6 rounded-2xl space-y-4 animate-pulse">
              <div className="flex justify-between items-center">
                <div className="h-6 w-20 bg-slate-200 dark:bg-slate-800 rounded"></div>
                <div className="h-4 w-28 bg-slate-200 dark:bg-slate-800 rounded"></div>
              </div>
              <div className="h-6 w-3/4 bg-slate-200 dark:bg-slate-800 rounded"></div>
              <div className="space-y-2">
                <div className="h-4 w-full bg-slate-200 dark:bg-slate-800 rounded"></div>
                <div className="h-4 w-5/6 bg-slate-200 dark:bg-slate-800 rounded"></div>
              </div>
              <div className="flex gap-2">
                <div className="h-5 w-12 bg-slate-100 dark:bg-slate-800 rounded-full"></div>
                <div className="h-5 w-16 bg-slate-100 dark:bg-slate-800 rounded-full"></div>
              </div>
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between">
                <div className="h-4 w-24 bg-slate-200 dark:bg-slate-800 rounded"></div>
                <div className="h-4 w-12 bg-slate-200 dark:bg-slate-800 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      ) : projects.length === 0 ? (
        /* Empty State */
        <div className="glass-panel p-12 text-center rounded-2xl max-w-lg mx-auto">
          <div className="p-3 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-500 rounded-2xl w-fit mx-auto mb-4">
            <BookOpen size={36} />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">No projects found</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-sm mx-auto">
            Try adjusting your search filters or create a new student mini-project.
          </p>
          {currentUser?.role === 'Mentor' && (
            <button
              onClick={onAddClick}
              className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-brand hover:bg-indigo-brand-hover text-white text-sm font-semibold rounded-xl transition-all cursor-pointer"
            >
              <Plus size={16} />
              Create First Project
            </button>
          )}
        </div>
      ) : (
        /* Projects Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <div
              key={project._id}
              className="glass-panel rounded-2xl overflow-hidden flex flex-col h-full border border-slate-200/50 dark:border-slate-800/50 shadow-sm hover:shadow-lg dark:hover:border-slate-700/80 transition-all duration-300 relative group"
            >
              {/* Card Body */}
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border ${getStatusColor(project.status)}`}>
                    {project.status}
                  </span>
                  
                  {/* Actions overlay */}
                  {(currentUser?.role === 'Mentor' || project.creatorId === (currentUser?.id || currentUser?._id)) && (
                    <div className="flex items-center gap-1.5 opacity-80 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-200">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditClick(project);
                        }}
                        className="p-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-white transition-colors cursor-pointer"
                        title="Edit project"
                      >
                        <Edit2 size={13} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteClick(project._id);
                        }}
                        className="p-1.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/30 dark:hover:bg-rose-900/40 rounded-lg text-rose-500 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
                        title="Delete project"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  )}
                </div>

                {/* Project Title */}
                <h4
                  onClick={() => onProjectClick(project)}
                  className="text-base font-bold text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer line-clamp-1 transition-colors mt-1"
                >
                  {project.title}
                </h4>

                {/* Description */}
                <p className="text-slate-500 dark:text-slate-400 text-xs mt-2 line-clamp-3 leading-relaxed flex-1">
                  {project.description}
                </p>

                {/* Tech Stack */}
                {project.techStack && project.techStack.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="px-2 py-0.5 text-[10px] font-medium bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 rounded"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}

                {/* Students list */}
                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-1.5">
                  <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                    Team Members
                  </span>
                  <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-700 dark:text-slate-300">
                    {project.students.map((student, i) => (
                      <span key={i} className="inline-flex items-center gap-1 font-medium">
                        <User size={12} className="text-slate-400" />
                        {student.name} <span className="text-[10px] text-slate-400">({student.rollNumber})</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Card Footer */}
              <div 
                onClick={() => onProjectClick(project)}
                className="bg-slate-50/50 dark:bg-slate-900/30 px-6 py-4 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/20 cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-1.5">
                  <Calendar size={13} className="text-slate-400" />
                  <span>
                    {formatDate(project.startDate)} - {formatDate(project.endDate)}
                  </span>
                </div>
                <div className="font-semibold text-indigo-brand dark:text-indigo-400 hover:underline">
                  Manage Tasks →
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProjectGrid;
