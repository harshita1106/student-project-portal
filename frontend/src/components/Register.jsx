import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { BookOpen, UserPlus } from 'lucide-react';

const Register = ({ onToggleView }) => {
  const { register } = useAuth();
  const toast = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Student');
  const [rollNumber, setRollNumber] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};
    if (!name.trim() || name.trim().length < 2) {
      newErrors.name = 'Full Name must be at least 2 characters.';
    }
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
    if (role === 'Student' && (!rollNumber || rollNumber.trim() === '')) {
      newErrors.rollNumber = 'Roll number is required for students.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const payload = {
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        rollNumber: role === 'Student' ? rollNumber.trim().toUpperCase() : undefined
      };
      
      await register(payload);
      toast.success('Account created successfully!');
    } catch (err) {
      toast.error(err.message || 'Registration failed. Email might already exist.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-xl relative overflow-hidden transition-all duration-300">
        
        {/* Glow effect */}
        <div className="absolute -top-10 -left-10 w-40 h-40 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-pink-500/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* Brand Header */}
        <div className="text-center mb-6 relative">
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center text-white shadow-lg mx-auto mb-4">
            <BookOpen size={24} />
          </div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Create Account</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">
            Register to organize and track student mini projects
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 relative">
          {/* Full Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              placeholder="e.g. Aarav Mehta"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={`w-full px-4 py-2 border rounded-xl bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 transition-all dark:text-white ${
                errors.name 
                  ? 'border-rose-300 dark:border-rose-900/50 focus:ring-rose-500' 
                  : 'border-slate-200 dark:border-slate-800 focus:ring-indigo-500'
              }`}
            />
            {errors.name && (
              <p className="mt-1 text-xs text-rose-500">{errors.name}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              placeholder="e.g. name@portal.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`w-full px-4 py-2 border rounded-xl bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 transition-all dark:text-white ${
                errors.email 
                  ? 'border-rose-300 dark:border-rose-900/50 focus:ring-rose-500' 
                  : 'border-slate-200 dark:border-slate-800 focus:ring-indigo-500'
              }`}
            />
            {errors.email && (
              <p className="mt-1 text-xs text-rose-500">{errors.email}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <input
              type="password"
              placeholder="Min 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`w-full px-4 py-2 border rounded-xl bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 transition-all dark:text-white ${
                errors.password 
                  ? 'border-rose-300 dark:border-rose-900/50 focus:ring-rose-500' 
                  : 'border-slate-200 dark:border-slate-800 focus:ring-indigo-500'
              }`}
            />
            {errors.password && (
              <p className="mt-1 text-xs text-rose-500">{errors.password}</p>
            )}
          </div>

          {/* Role Selection */}
          <div className="grid grid-cols-2 gap-3 bg-slate-50 dark:bg-slate-950 p-1.5 rounded-xl border border-slate-200 dark:border-slate-850">
            <button
              type="button"
              onClick={() => { setRole('Student'); setErrors(prev => { const copy = { ...copy }; delete copy.rollNumber; return copy; }); }}
              className={`py-1.5 text-xs font-bold rounded-lg cursor-pointer transition-all ${
                role === 'Student'
                  ? 'bg-white dark:bg-slate-900 shadow-sm text-indigo-600 dark:text-indigo-400 border border-slate-200/50 dark:border-slate-800'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
              }`}
            >
              Student
            </button>
            <button
              type="button"
              onClick={() => { setRole('Mentor'); setRollNumber(''); }}
              className={`py-1.5 text-xs font-bold rounded-lg cursor-pointer transition-all ${
                role === 'Mentor'
                  ? 'bg-white dark:bg-slate-900 shadow-sm text-indigo-600 dark:text-indigo-400 border border-slate-200/50 dark:border-slate-800'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
              }`}
            >
              Mentor
            </button>
          </div>

          {/* Roll Number (Conditional) */}
          {role === 'Student' && (
            <div className="animate-fade-in" style={{ animation: 'fadeIn 0.2s ease forwards' }}>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                Roll Number
              </label>
              <input
                type="text"
                placeholder="e.g. CS2023001"
                value={rollNumber}
                onChange={(e) => setRollNumber(e.target.value)}
                className={`w-full px-4 py-2 border rounded-xl bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 transition-all dark:text-white ${
                  errors.rollNumber 
                    ? 'border-rose-300 dark:border-rose-900/50 focus:ring-rose-500' 
                    : 'border-slate-200 dark:border-slate-800 focus:ring-indigo-500'
                }`}
              />
              {errors.rollNumber && (
                <p className="mt-1 text-xs text-rose-500">{errors.rollNumber}</p>
              )}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-indigo-brand hover:bg-indigo-brand-hover text-white rounded-xl font-bold shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 active:scale-[0.98] mt-2"
          >
            {loading ? (
              <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <>
                <UserPlus size={16} />
                Create Account
              </>
            )}
          </button>
        </form>

        {/* Footer Redirect */}
        <div className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400 relative">
          Already have an account?{' '}
          <button
            onClick={onToggleView}
            className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline cursor-pointer"
          >
            Sign In here
          </button>
        </div>

      </div>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-5px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default Register;
