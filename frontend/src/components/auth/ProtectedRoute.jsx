import React, { useState, useEffect } from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { ShieldAlert, Loader2, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, loading, hasRole } = useAuth();
  const location = useLocation();
  const [waitSeconds, setWaitSeconds] = useState(0);

  useEffect(() => {
    if (!loading) {
      setWaitSeconds(0);
      return;
    }
    const timer = setInterval(() => {
      setWaitSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [loading]);

  if (loading) {
    return (
      <div
        style={{
          minHeight: '60vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.75rem',
          padding: '1.5rem',
          textAlign: 'center',
        }}
      >
        <Loader2
          size={36}
          className="spin"
          style={{
            animation: 'spin 1s linear infinite',
            color: 'var(--color-primary)',
          }}
        />
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem', margin: 0 }}>
          Verifying authentication session{waitSeconds >= 2 ? ` (${waitSeconds}s)…` : '…'}
        </p>
        {waitSeconds >= 3 && (
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem', maxWidth: '360px', margin: 0 }}>
            Waiting for backend response. If the server is waking up from sleep, this can take 30–60 seconds.
          </p>
        )}
        {waitSeconds >= 8 && (
          <Link to="/login" className="btn btn-secondary btn-sm" style={{ marginTop: '0.5rem' }}>
            Go to Sign In
          </Link>
        )}
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && allowedRoles.length > 0 && !hasRole(allowedRoles)) {
    return (
      <div style={{ padding: '2rem', maxWidth: '600px', margin: '2rem auto' }}>
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem 1.5rem' }}>
          <div
            style={{
              width: '3.5rem',
              height: '3.5rem',
              borderRadius: '50%',
              backgroundColor: 'var(--color-danger-bg)',
              color: 'var(--color-danger)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1rem',
            }}
          >
            <ShieldAlert size={28} />
          </div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem' }}>
            Access Restricted
          </h2>
          <p
            style={{
              color: 'var(--color-text-secondary)',
              fontSize: '0.875rem',
              marginBottom: '1.5rem',
            }}
          >
            Your account role does not have authorization to view this section.
          </p>
          <div>
            <Link to="/" className="btn btn-primary btn-sm">
              <ArrowLeft size={16} /> Return to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children ? children : null;
}

export default ProtectedRoute;
