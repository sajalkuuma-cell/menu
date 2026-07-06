import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { ManualImport } from './pages/ManualImport';
import { CompanyManual } from './pages/CompanyManual';
import { RegulatoryRules } from './pages/RegulatoryRules';
import { ClauseBinding } from './pages/ClauseBinding';
import { useAuth } from './hooks/useAuth';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { auth, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
      </div>
    );
  }
  return auth.isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
};

const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const { auth, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
      </div>
    );
  }
  return auth.isAuthenticated ? <Navigate to="/" /> : <>{children}</>;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/manual-import"
          element={
            <ProtectedRoute>
              <ManualImport />
            </ProtectedRoute>
          }
        />
        <Route
          path="/company-manual"
          element={
            <ProtectedRoute>
              <CompanyManual />
            </ProtectedRoute>
          }
        />
        <Route
          path="/regulatory-rules"
          element={
            <ProtectedRoute>
              <RegulatoryRules />
            </ProtectedRoute>
          }
        />
        <Route
          path="/clause-binding"
          element={
            <ProtectedRoute>
              <ClauseBinding />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
