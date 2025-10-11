import React, { useState } from 'react';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const TestAuth: React.FC = () => {
  const [email, setEmail] = useState('test@example.com');
  const [password, setPassword] = useState('password123');
  const [result, setResult] = useState<string>('');

  const testSignIn = async () => {
    try {
      setResult('Testing sign in...');
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      setResult(`✅ Sign in successful! User: ${userCredential.user.email}`);
    } catch (error: any) {
      setResult(`❌ Sign in failed: ${error.message}`);
    }
  };

  const testSignUp = async () => {
    try {
      setResult('Testing sign up...');
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      setResult(`✅ Sign up successful! User: ${userCredential.user.email}`);
    } catch (error: any) {
      setResult(`❌ Sign up failed: ${error.message}`);
    }
  };

  const testConnection = async () => {
    try {
      setResult('Testing Firebase connection...');
      // Simple test to check if Firebase is reachable
      const testDoc = await import('firebase/firestore').then(firestore => 
        firestore.getDoc(firestore.doc(firestore.getFirestore(), 'test', 'connection'))
      );
      setResult('✅ Firebase connection successful!');
    } catch (error: any) {
      setResult(`❌ Firebase connection failed: ${error.message}`);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Firebase Auth Test</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium">Email:</label>
            <Input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email"
            />
          </div>
          <div>
            <label className="text-sm font-medium">Password:</label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
            />
          </div>
          <div className="space-y-2">
            <Button onClick={testConnection} className="w-full">
              Test Firebase Connection
            </Button>
            <Button onClick={testSignUp} className="w-full">
              Test Sign Up
            </Button>
            <Button onClick={testSignIn} className="w-full">
              Test Sign In
            </Button>
          </div>
          {result && (
            <div className="p-3 bg-muted rounded-md">
              <pre className="text-sm">{result}</pre>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default TestAuth;
