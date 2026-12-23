/**
 * @file CrmProtectedRoute.jsx
 * @description Route guard protecting private /crm routes.
 */
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

export default function CrmProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="crm-portal admin-panel min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-100">
        <div className="relative flex items-center justify-center">
          <div className="w-16 h-16 rounded-full border-4 border-emerald-500/20 border-t-emerald-400 animate-spin" />
          <div className="absolute font-bold text-xs text-emerald-400 tracking-wider">CRM</div>
        </div>
        <p className="mt-4 text-xs font-mono uppercase tracking-widest text-slate-400">
          Loading Export Portal...
        </p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/crm/login" state={{ from: location }} replace />;
  }

  return children;
}
