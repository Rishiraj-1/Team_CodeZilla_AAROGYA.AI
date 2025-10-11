import React, { useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';

const AuthNotification: React.FC = () => {
  const { user, loading } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    // Only show notifications when not loading and user state changes
    if (!loading) {
      if (user) {
        // User just logged in
        toast({
          title: "Welcome back!",
          description: `Hello ${user.displayName || user.email}!`,
        });
      }
    }
  }, [user, loading, toast]);

  return null; // This component doesn't render anything
};

export default AuthNotification;
