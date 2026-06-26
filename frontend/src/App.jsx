import React, { useState, useEffect } from 'react';
import { 
  Sun, Moon, BookOpen, RefreshCw, Layers, Database, 
  Heart, LogOut, User, CheckCircle
} from 'lucide-react';
import { projectService } from './services/api';
import { useToast } from './context/ToastContext';
import { useTheme } from './context/ThemeContext';
import { useAuth } from './context/AuthContext';
import Login from './components/Login';
import Register from './components/Register';
import DashboardStats from './components/DashboardStats';
import ProjectGrid from './components/ProjectGrid';
import ProjectDetails from './components/ProjectDetails';
import ProjectModal from './components/ProjectModal';
import ConfirmationModal from './components/ConfirmationModal';

function App() {
  const toast = useToast();
  const { theme, toggleTheme } = useTheme();
  const { user, loading: authLoading, logout } = useAuth();

  // Auth View State (login or register)
  const [authView, setAuthView] = useState('login');

  // Project List & Stats State
  const [projects, setProjects] = useState([]);
  const [stats, setStats] = useState(null);
  const [dbMode, setDbMode] = useState('');
  const [techTags, setTechTags] = useState([]);

  // Loadings State
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [loadingStats, setLoadingStats] = useState(false);

  // Filters State
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [techFilter, setTechFilter] = useState('');
  const [sortBy, setSortBy] = useState('updatedAt');

  // Navigation State
  const [selectedProject, setSelectedProject] = useState(null);

  // Modal State
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [deletingProjectId, setDeletingProjectId] = useState(null);

  // Fetch Stats
  const fetchStats = async () => {
    if (!user) return;
    setLoadingStats(true);
    try {
      const res = await projectService.getStats();
      setStats(res.data);
      setDbMode(res.dbMode);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load dashboard statistics.');
    } finally {
      setLoadingStats(false);
    }
  };

  // Fetch Tech Tags
  const fetchTechTags = async () => {
    if (!user) return;
    try {
      const res = await projectService.getTechDistinct();
      setTechTags(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch Projects List
  const fetchProjects = async () => {
    if (!user) return;
    setLoadingProjects(true);
    try {
      const params = {
        search,
        status: statusFilter,
        tech: techFilter,
        sortBy,
        sortOrder: 'desc'
      };
      const res = await projectService.getAll(params);
      setProjects(res.data);
      setDbMode(res.dbMode);
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Failed to fetch projects list.');
    } finally {
      setLoadingProjects(false);
    }
  };

  // Fetch data on parameters change
  useEffect(() => {
    if (user) {
      fetchProjects();
    }
  }, [search, statusFilter, techFilter, sortBy, user]);

  // Fetch tags and stats on load/login
  useEffect(() => {
    if (user) {
      fetchStats();
      fetchTechTags();
    } else {
      setProjects([]);
      setStats(null);
      setSelectedProject(null);
    }
  }, [user]);

  // Sync selected project with updated project list (if viewing)
  useEffect(() => {
    if (selectedProject && projects.length > 0) {
      const updated = projects.find(p => p._id === selectedProject._id);
      if (updated) {
        setSelectedProject(updated);
      }
    }
  }, [projects]);

  const handleOpenAddModal = () => {
    if (user.role !== 'Mentor') {
      toast.warning('Only Mentors are authorized to create new projects.');
      return;
    }
    setEditingProject(null);
    setIsProjectModalOpen(true);
  };

  const handleOpenEditModal = (project) => {
    const userId = user.id || user._id;
    if (user.role !== 'Mentor' && project.creatorId !== userId) {
      toast.warning('You are not authorized to edit this project.');
      return;
    }
    setEditingProject(project);
    setIsProjectModalOpen(true);
  };

  const handleSaveProject = async (data) => {
    try {
      if (editingProject) {
        await projectService.update(editingProject._id, data);
        toast.success('Project details updated successfully.');
      } else {
        await projectService.create(data);
        toast.success('Project added to portal successfully.');
      }
      setIsProjectModalOpen(false);
      fetchProjects();
      fetchStats();
      fetchTechTags();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteProject = async () => {
    if (!deletingProjectId) return;
    try {
      await projectService.delete(deletingProjectId);
      toast.success('Project deleted successfully.');
      setDeletingProjectId(null);
      
      if (selectedProject && selectedProject._id === deletingProjectId) {
        setSelectedProject(null);
      }

      fetchProjects();
      fetchStats();
      fetchTechTags();
    } catch (err) {
      toast.error(err.message);
      setDeletingProjectId(null);
    }
  };

  const handleRefreshAll = () => {
    fetchProjects();
    fetchStats();
    fetchTechTags();
    toast.info('Data refreshed successfully.');
  };

  // Full Screen Session Loading Loader
  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-14 w-14 rounded-2xl bg-gradient-to-tr from-indigo-500 via-violet-500 to-pink-500 flex items-center justify-center text-white shadow-lg mx-auto animate-bounce">
            <BookOpen size={28} />
          </div>
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Verifying session...</p>
        </div>
      </div>
    );
  }

  // Not Logged In View
  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-between transition-colors duration-300">
        <header className="h-16 flex items-center justify-between px-6 border-b border-slate-200/50 dark:border-slate-800/80 max-w-7xl w-full mx-auto">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold">
              <BookOpen size={16} />
            </div>
            <span className="font-extrabold text-sm text-slate-900 dark:text-white">Mini Project Portal</span>
          </div>
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl border border-slate-200/50 dark:border-slate-800/50 text-slate-500 dark:text-slate-400 cursor-pointer active:scale-95"
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </header>

        <div className="flex-1 flex items-center justify-center">
          {authView === 'login' ? (
            <Login onToggleView={() => setAuthView('register')} />
          ) : (
            <Register onToggleView={() => setAuthView('login')} />
          )}
        </div>

        <footer className="py-6 text-center text-xs text-slate-400 dark:text-slate-600 border-t border-slate-200/20 dark:border-slate-800/20">
          Mini Project Portal • Standard Secure Access
        </footer>
      </div>
    );
  }

  // Authenticated Portal View
  return (
    <div className="min-h-screen flex flex-col transition-colors duration-300">
      
      {/* Premium Header */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200/50 dark:border-slate-800/80 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-500 via-violet-500 to-pink-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
              <BookOpen size={20} />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white m-0 leading-none">
                Mini Project Portal
              </h1>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-widest font-bold">
                Student Collaborator
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* User Profile Info */}
            <div className="flex items-center gap-2.5 border-r border-slate-200/50 dark:border-slate-800/80 pr-4">
              <div className="h-8 w-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100/50 dark:border-indigo-900/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold uppercase text-xs">
                {user.name.substring(0, 2)}
              </div>
              <div className="hidden sm:block text-left">
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-tight">
                  {user.name}
                </div>
                <div className="text-[9px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-1 py-0.5 rounded uppercase mt-0.5 w-fit">
                  {user.role}
                </div>
              </div>
            </div>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-slate-200/50 dark:border-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-all duration-200 cursor-pointer active:scale-95"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Logout Button */}
            <button
              onClick={logout}
              className="p-2 rounded-xl border border-rose-100 dark:border-rose-950/20 bg-rose-50/20 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-500 hover:text-rose-600 dark:hover:text-rose-400 transition-all duration-200 cursor-pointer active:scale-95"
              title="Sign Out"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Render stats panel if not viewing a project detail */}
        {!selectedProject && (
          <DashboardStats
            stats={stats}
            dbMode={dbMode}
            loading={loadingStats}
            onRefresh={handleRefreshAll}
          />
        )}

        {/* Selected Project View OR Project Grid List */}
        {selectedProject ? (
          <ProjectDetails
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
            onRefreshStats={fetchStats}
            currentUser={user}
          />
        ) : (
          <ProjectGrid
            projects={projects}
            loading={loadingProjects}
            search={search}
            setSearch={setSearch}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
            techFilter={techFilter}
            setTechFilter={setTechFilter}
            techTags={techTags}
            sortBy={sortBy}
            setSortBy={setSortBy}
            onAddClick={handleOpenAddModal}
            onEditClick={handleOpenEditModal}
            onDeleteClick={setDeletingProjectId}
            onProjectClick={setSelectedProject}
            currentUser={user}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-100 dark:bg-slate-950 border-t border-slate-200/40 dark:border-slate-800/40 py-8 text-center text-xs text-slate-500 dark:text-slate-400 transition-colors">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p className="flex items-center justify-center gap-1">
            Built with <Heart size={12} className="text-rose-500 fill-rose-500" /> for Student Project Collaboration.
          </p>
          <p className="font-mono text-[10px] text-slate-400 dark:text-slate-600">
            Node.js • Express • React • Vite • Tailwind v4 • MongoDB (with Auto In-Memory Fallback)
          </p>
        </div>
      </footer>

      {/* Project Creation/Edit Modal */}
      <ProjectModal
        isOpen={isProjectModalOpen}
        project={editingProject}
        onClose={() => setIsProjectModalOpen(false)}
        onSave={handleSaveProject}
      />

      {/* Project Deletion Confirmation */}
      <ConfirmationModal
        isOpen={!!deletingProjectId}
        title="Delete Mini Project"
        message="Are you sure you want to delete this project? All associated tasks and Kanban progress will be permanently lost."
        confirmText="Confirm Delete"
        onConfirm={handleDeleteProject}
        onCancel={() => setDeletingProjectId(null)}
      />
    </div>
  );
}

export default App;
