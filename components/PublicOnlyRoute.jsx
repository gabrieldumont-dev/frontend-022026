import { Navigate } from 'react-router-dom';

export default function PublicOnlyRoute({ children }) {
  if (localStorage.getItem('id_conta')) return <Navigate to="/nova-redacao" replace />;
  return children;
}
