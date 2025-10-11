import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import AuthDebug from '../components/AuthDebug';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const DebugDashboard: React.FC = () => {
  const { user, userProfile, loading } = useAuth();

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-4">Debug Dashboard</h1>
          <p className="text-muted-foreground mb-4">
            This page shows authentication status without requiring login.
          </p>
          <div className="flex gap-4 mb-6">
            <Link to="/login">
              <Button>Go to Login</Button>
            </Link>
            <Link to="/dashboard">
              <Button variant="outline">Go to Protected Dashboard</Button>
            </Link>
          </div>
        </div>
        
        <AuthDebug />
        
        {user && (
          <div className="mt-8 p-6 bg-green-50 border border-green-200 rounded-lg">
            <h2 className="text-lg font-semibold text-green-800 mb-2">
              ✅ Authentication Working!
            </h2>
            <p className="text-green-700">
              You are successfully authenticated. The issue might be with Firestore operations.
            </p>
          </div>
        )}
        
        {!user && !loading && (
          <div className="mt-8 p-6 bg-yellow-50 border border-yellow-200 rounded-lg">
            <h2 className="text-lg font-semibold text-yellow-800 mb-2">
              ⚠️ Not Authenticated
            </h2>
            <p className="text-yellow-700">
              Please log in to see your authentication status.
            </p>
          </div>
        )}
        
        {loading && (
          <div className="mt-8 p-6 bg-blue-50 border border-blue-200 rounded-lg">
            <h2 className="text-lg font-semibold text-blue-800 mb-2">
              🔄 Loading Authentication...
            </h2>
            <p className="text-blue-700">
              Checking authentication status. This should complete quickly.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DebugDashboard;
