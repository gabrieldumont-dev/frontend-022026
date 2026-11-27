import { Navigate, useLocation } from 'react-router-dom';

export default function ProtectedRoute({ children }) {
  const location = useLocation();
  if (!localStorage.getItem('id_conta')) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return children;
}
