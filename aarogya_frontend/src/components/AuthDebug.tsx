import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const AuthDebug: React.FC = () => {
  const { user, userProfile, loading, isAuthenticated } = useAuth();

  return (
    <Card className="w-full max-w-2xl mx-4">
      <CardHeader>
        <CardTitle>Authentication Debug Info</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <strong>Loading:</strong> {loading ? 'Yes' : 'No'}
        </div>
        <div>
          <strong>Is Authenticated:</strong> {isAuthenticated ? 'Yes' : 'No'}
        </div>
        <div>
          <strong>User:</strong> {user ? 'Present' : 'None'}
        </div>
        {user && (
          <div className="bg-muted p-3 rounded">
            <strong>User Details:</strong>
            <pre className="text-xs mt-2">
              {JSON.stringify({
                uid: user.uid,
                email: user.email,
                displayName: user.displayName,
                emailVerified: user.emailVerified,
                photoURL: user.photoURL
              }, null, 2)}
            </pre>
          </div>
        )}
        <div>
          <strong>User Profile:</strong> {userProfile ? 'Present' : 'None'}
        </div>
        {userProfile && (
          <div className="bg-muted p-3 rounded">
            <strong>Profile Details:</strong>
            <pre className="text-xs mt-2">
              {JSON.stringify(userProfile, null, 2)}
            </pre>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AuthDebug;
