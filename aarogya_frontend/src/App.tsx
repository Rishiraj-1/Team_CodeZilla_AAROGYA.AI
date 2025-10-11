import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Header from "./components/Header";
import AuthNotification from "./components/AuthNotification";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Yoga from "./pages/Yoga";
import YogaTraining from "./pages/YogaTraining";
import RAG from "./pages/RAG";
import SmartScheduler from "./pages/SmartScheduler";
import Community from "./pages/Community";
import Emergency from "./pages/Emergency";
import TestAuth from "./pages/TestAuth";
import DebugDashboard from "./pages/DebugDashboard";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Header />
          <AuthNotification />
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/test-auth" element={<TestAuth />} />
            <Route path="/debug" element={<DebugDashboard />} />
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/yoga" 
              element={
                <ProtectedRoute>
                  <Yoga />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/yoga/training/:pose" 
              element={
                <ProtectedRoute>
                  <YogaTraining />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/rag" 
              element={
                <ProtectedRoute>
                  <RAG />
                </ProtectedRoute>
              } 
            />
             <Route 
               path="/fitness" 
               element={
                 <ProtectedRoute>
                   <SmartScheduler />
                 </ProtectedRoute>
               } 
             />
             <Route 
               path="/community" 
               element={
                 <ProtectedRoute>
                   <Community />
                 </ProtectedRoute>
               } 
             />
             <Route 
               path="/emergency" 
               element={
                 <ProtectedRoute>
                   <Emergency />
                 </ProtectedRoute>
               } 
             />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
