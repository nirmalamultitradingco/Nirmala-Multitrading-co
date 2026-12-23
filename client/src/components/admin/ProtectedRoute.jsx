/**
 * @file ProtectedRoute.jsx
 * @description Route guard protecting /admin pages by verifying authenticated admin session.
 */
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Loader from '../Loader.jsx';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <Loader label="Checking session…" />;
  if (!user) return <Navigate to="/admin/login" replace />;
  return children;
}
