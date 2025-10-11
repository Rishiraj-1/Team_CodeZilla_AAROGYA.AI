import { motion } from "framer-motion";
import { Activity, Heart, Footprints, Target, TrendingUp, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const Dashboard = () => {
  const { user, userProfile } = useAuth();

  const stats = [
    { icon: Heart, label: "Wellness Score", value: "85", unit: "/100", color: "text-neon-pink" },
    { icon: Footprints, label: "Daily Steps", value: "8,542", unit: "steps", color: "text-neon-sky" },
    { icon: Activity, label: "Calories", value: "2,340", unit: "kcal", color: "text-neon-purple" },
    { icon: Target, label: "Posture Accuracy", value: "92", unit: "%", color: "text-neon-emerald" },
  ];

  const recentActivities = [
    { time: "2 hours ago", activity: "Morning Yoga Session", status: "completed" },
    { time: "Yesterday", activity: "X-ray Analysis", status: "reviewed" },
    { time: "2 days ago", activity: "Symptom Check-in", status: "completed" },
  ];

  return (
    <div className="min-h-screen p-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="flex items-center justify-between mb-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h1 className="text-4xl font-bold neon-glow bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-2">
              Health Dashboard
            </h1>
            <p className="text-muted-foreground">
              Welcome back, {userProfile?.displayName || user?.displayName || 'User'}!
            </p>
          </motion.div>
          <div className="flex gap-2">
            <Link to="/fitness">
              <Button variant="outline" className="backdrop-blur-sm">
                Smart Scheduler
              </Button>
            </Link>
            <Link to="/">
              <Button variant="outline" className="backdrop-blur-sm">
                Back to Home
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="glass-card p-6 rounded-2xl"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`p-3 rounded-xl bg-primary/10 ${stat.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <TrendingUp className="w-4 h-4 text-neon-emerald" />
                </div>
                <h3 className="text-3xl font-bold mb-1 text-foreground">
                  {stat.value}
                  <span className="text-base text-muted-foreground ml-1">{stat.unit}</span>
                </h3>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </motion.div>
            );
          })}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Wellness Score Gauge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="glass-card p-6 rounded-2xl"
          >
            <h2 className="text-xl font-bold mb-4 text-foreground">Wellness Score</h2>
            <div className="relative w-48 h-48 mx-auto mb-4">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="96"
                  cy="96"
                  r="80"
                  stroke="currentColor"
                  strokeWidth="12"
                  fill="none"
                  className="text-muted/20"
                />
                <motion.circle
                  cx="96"
                  cy="96"
                  r="80"
                  stroke="url(#gradient)"
                  strokeWidth="12"
                  fill="none"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 0.85 }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                  strokeDasharray="502.4"
                />
                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="100%">
                    <stop offset="0%" stopColor="hsl(var(--primary))" />
                    <stop offset="100%" stopColor="hsl(var(--secondary))" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <p className="text-4xl font-bold text-foreground">85</p>
                  <p className="text-sm text-muted-foreground">Great!</p>
                </div>
              </div>
            </div>
            <p className="text-center text-muted-foreground">
              You're doing great! Keep up the healthy lifestyle.
            </p>
          </motion.div>

          {/* Recent Activities */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="glass-card p-6 rounded-2xl"
          >
            <h2 className="text-xl font-bold mb-4 text-foreground">Recent Activities</h2>
            <div className="space-y-4">
              {recentActivities.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 + index * 0.1 }}
                  className="flex items-start gap-4 p-3 rounded-lg hover:bg-primary/5 transition-colors"
                >
                  <div className="w-2 h-2 bg-primary rounded-full mt-2" />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">{item.activity}</p>
                    <p className="text-sm text-muted-foreground">{item.time}</p>
                  </div>
                  <span className="px-2 py-1 text-xs rounded-full bg-neon-emerald/10 text-neon-emerald">
                    {item.status}
                  </span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Smart Tips */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="glass-card p-6 rounded-2xl"
          >
            <h2 className="text-xl font-bold mb-4 text-foreground">AI Smart Tips</h2>
            <div className="space-y-3">
              <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                <p className="text-sm text-foreground mb-1">💧 Hydration Reminder</p>
                <p className="text-xs text-muted-foreground">
                  You've been active! Drink 500ml of water in the next hour.
                </p>
              </div>
              <div className="p-4 rounded-lg bg-secondary/5 border border-secondary/20">
                <p className="text-sm text-foreground mb-1">🧘 Posture Alert</p>
                <p className="text-xs text-muted-foreground">
                  Take a 5-minute stretch break to improve your posture.
                </p>
              </div>
              <div className="p-4 rounded-lg bg-neon-emerald/5 border border-neon-emerald/20">
                <p className="text-sm text-foreground mb-1">🌙 Sleep Schedule</p>
                <p className="text-xs text-muted-foreground">
                  Maintain consistent sleep time for optimal recovery.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Alert Center */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="glass-card p-6 rounded-2xl"
          >
            <div className="flex items-center gap-2 mb-4">
              <AlertCircle className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-bold text-foreground">Alert Center</h2>
            </div>
            <div className="space-y-3">
              <div className="p-4 rounded-lg bg-muted/10 text-center">
                <p className="text-muted-foreground">No critical alerts</p>
                <p className="text-sm text-muted-foreground mt-1">
                  All systems monitoring normally
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Upload Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="mt-6 glass-card p-8 rounded-2xl text-center"
        >
          <h2 className="text-2xl font-bold mb-4 text-foreground">Upload Health Report</h2>
          <p className="text-muted-foreground mb-6">
            Upload your X-rays, MRIs, or lab reports for AI-powered analysis
          </p>
          <Button className="bg-primary hover:bg-primary/90">
            Upload Report
          </Button>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
