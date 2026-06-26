import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { BookOpen, LogIn } from 'lucide-react';

const Login = ({ onToggleView }) => {
  const { login } = useAuth();
  const toast = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};
    if (!email) {
      newErrors.email = 'Email address is required.';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Please enter a valid email address.';
    }
    if (!password) {
      newErrors.password = 'Password is required.';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      await login(email.trim(), password);
      toast.success('Successfully logged in!');
    } catch (err) {
      toast.error(err.message || 'Login failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-xl relative overflow-hidden transition-all duration-300">
        
        {/* Glow effect */}
        <div className="absolute -top-10 -left-10 w-40 h-40 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-pink-500/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* Brand Header */}
        <div className="text-center mb-8 relative">
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center text-white shadow-lg mx-auto mb-4">
            <BookOpen size={24} />
          </div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Welcome Back</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">
            Sign in to access the Student Mini Project Portal
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5 relative">
          {/* Email */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
              Email Address
            </label>
            <input
              type="email"
              placeholder="e.g. name@portal.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`w-full px-4 py-2.5 border rounded-xl bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 transition-all dark:text-white ${
                errors.email 
                  ? 'border-rose-300 dark:border-rose-900/50 focus:ring-rose-500' 
                  : 'border-slate-200 dark:border-slate-800 focus:ring-indigo-500'
              }`}
            />
            {errors.email && (
              <p className="mt-1.5 text-xs text-rose-500">{errors.email}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
              Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`w-full px-4 py-2.5 border rounded-xl bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 transition-all dark:text-white ${
                errors.password 
                  ? 'border-rose-300 dark:border-rose-900/50 focus:ring-rose-500' 
                  : 'border-slate-200 dark:border-slate-800 focus:ring-indigo-500'
              }`}
            />
            {errors.password && (
              <p className="mt-1.5 text-xs text-rose-500">{errors.password}</p>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-indigo-brand hover:bg-indigo-brand-hover text-white rounded-xl font-bold shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 active:scale-[0.98]"
          >
            {loading ? (
              <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <>
                <LogIn size={16} />
                Sign In
              </>
            )}
          </button>
        </form>

        {/* Seeder Credentials Helper Tip */}
        <div className="mt-6 p-3 bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-850 rounded-2xl text-[11px] text-slate-500 dark:text-slate-400 space-y-1 relative">
          <p className="font-semibold text-slate-700 dark:text-slate-350">💡 Seed accounts for instant login (password: <code className="text-[10px] bg-slate-200 dark:bg-slate-900 px-1 py-0.5 rounded">password123</code>):</p>
          <ul className="list-disc list-inside space-y-0.5 pl-1">
            <li>Mentor: <span className="font-mono">ramesh@portal.edu</span></li>
            <li>Student: <span className="font-mono">aarav@portal.edu</span></li>
          </ul>
        </div>

        {/* Footer Redirect */}
        <div className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400 relative">
          Don't have an account?{' '}
          <button
            onClick={onToggleView}
            className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline cursor-pointer"
          >
            Create one now
          </button>
        </div>

      </div>
    </div>
  );
};

export default Login;
