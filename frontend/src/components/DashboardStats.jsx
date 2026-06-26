import React from 'react';
import { Layers, CheckSquare, ListTodo, Award, Database, RefreshCw } from 'lucide-react';

const DashboardStats = ({ stats, dbMode, loading, onRefresh }) => {
  // If loading and no stats yet, render skeleton
  if (loading && !stats) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="glass-panel p-6 rounded-2xl animate-pulse">
            <div className="flex justify-between items-start mb-4">
              <div className="h-4 w-24 bg-slate-200 dark:bg-slate-800 rounded"></div>
              <div className="h-8 w-8 bg-slate-200 dark:bg-slate-800 rounded-lg"></div>
            </div>
            <div className="h-8 w-16 bg-slate-200 dark:bg-slate-800 rounded mb-2"></div>
            <div className="h-3 w-32 bg-slate-100 dark:bg-slate-800/50 rounded"></div>
          </div>
        ))}
      </div>
    );
  }

  const {
    totalProjects = 0,
    statusCounts = { Proposed: 0, 'In Progress': 0, Completed: 0 },
    completionRate = 0,
    totalTasks = 0,
    completedTasks = 0,
    taskCompletionRate = 0
  } = stats || {};

  // Database Mode badge details
  const isMongo = dbMode && dbMode.toLowerCase().includes('mongo');

  return (
    <div className="mb-8">
      {/* DB Status Banner & Refresh */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            Dashboard Overview
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Key execution metrics for your mini projects.
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          {/* DB Indicator */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold glass-panel select-none">
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isMongo ? 'bg-emerald-400' : 'bg-amber-400'}`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${isMongo ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
            </span>
            <Database size={13} className="text-slate-500 dark:text-slate-400" />
            <span className={isMongo ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}>
              {dbMode || 'Checking DB...'}
            </span>
          </div>

          {/* Refresh Button */}
          <button
            onClick={onRefresh}
            disabled={loading}
            className="p-2 rounded-xl glass-panel hover:bg-slate-50 dark:hover:bg-slate-800/80 active:scale-95 transition-all text-slate-500 hover:text-slate-800 dark:hover:text-white"
            title="Refresh statistics"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Projects */}
        <div className="glass-panel p-6 rounded-2xl relative overflow-hidden transition-all duration-300 hover:shadow-md">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Projects</p>
              <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white mt-2">
                {totalProjects}
              </h3>
            </div>
            <div className="p-3 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 rounded-xl">
              <Layers size={22} />
            </div>
          </div>
          <div className="mt-4 flex gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span>Proposed: <strong className="text-slate-800 dark:text-slate-200">{statusCounts.Proposed}</strong></span>
            <span>Active: <strong className="text-slate-800 dark:text-slate-200">{statusCounts['In Progress']}</strong></span>
          </div>
        </div>

        {/* Completion Rate */}
        <div className="glass-panel p-6 rounded-2xl relative overflow-hidden transition-all duration-300 hover:shadow-md">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Project Completion</p>
              <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white mt-2">
                {completionRate}%
              </h3>
            </div>
            <div className="p-3 bg-violet-50 dark:bg-violet-950/30 text-violet-600 dark:text-violet-400 rounded-xl">
              <Award size={22} />
            </div>
          </div>
          <div className="mt-4">
            <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-violet-500 h-1.5 rounded-full transition-all duration-500" 
                style={{ width: `${completionRate}%` }}
              />
            </div>
          </div>
        </div>

        {/* Total Tasks */}
        <div className="glass-panel p-6 rounded-2xl relative overflow-hidden transition-all duration-300 hover:shadow-md">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Project Tasks</p>
              <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white mt-2">
                {totalTasks}
              </h3>
            </div>
            <div className="p-3 bg-pink-50 dark:bg-pink-950/30 text-pink-600 dark:text-pink-400 rounded-xl">
              <ListTodo size={22} />
            </div>
          </div>
          <div className="mt-4 text-xs text-slate-500 dark:text-slate-400">
            <span>Completed Tasks: <strong className="text-slate-800 dark:text-slate-200">{completedTasks}</strong></span>
          </div>
        </div>

        {/* Task Completion Rate */}
        <div className="glass-panel p-6 rounded-2xl relative overflow-hidden transition-all duration-300 hover:shadow-md">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Task Velocity</p>
              <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white mt-2">
                {taskCompletionRate}%
              </h3>
            </div>
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 rounded-xl">
              <CheckSquare size={22} />
            </div>
          </div>
          <div className="mt-4">
            <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-emerald-500 h-1.5 rounded-full transition-all duration-500" 
                style={{ width: `${taskCompletionRate}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardStats;
