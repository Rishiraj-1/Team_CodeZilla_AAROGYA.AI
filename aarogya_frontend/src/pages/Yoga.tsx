import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { ArrowLeft, Sparkles, Activity, Target, Users } from 'lucide-react';
import PoseSelector from '@/components/yoga/PoseSelector';
import PoseInstructions from '@/components/yoga/PoseInstructions';
import { poseList } from '@/utils/yoga/poseData';
import { poseImages } from '@/utils/yoga/poseImages';

const Yoga = () => {
  const [selectedPose, setSelectedPose] = React.useState('Tree');

  const startYoga = () => {
    // Navigate to training page with the selected pose
    window.location.href = `/yoga/training/${selectedPose}`;
  };

  return (
    <div className="min-h-screen p-6 bg-gradient-to-br from-background via-background to-primary/5">
      <div className="max-w-8xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-4"
          >
            <Link to="/">
              <Button variant="outline" size="sm" className="gap-2">
                <ArrowLeft className="w-4 h-4" />
                Back to Home
              </Button>
            </Link>
            <div>
              <h1 className="text-4xl font-bold neon-glow bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-2">
                AAROGYA Yoga AI
              </h1>
              <p className="text-muted-foreground">Perfect your poses with AI-powered guidance</p>
            </div>
          </motion.div>
        </div>

        {/* Main Content - Compact Layout */}
        <div className="space-y-8">
          {/* Top Section - Pose Selection & Preview */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card p-8 rounded-2xl"
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left - Pose Selection */}
              <div>
                <div className="flex items-center gap-2 mb-6">
                  <Activity className="w-6 h-6 text-primary" />
                  <h2 className="text-2xl font-bold text-foreground">Select Your Pose</h2>
                </div>
                <PoseSelector
                  poseList={poseList}
                  currentPose={selectedPose}
                  setCurrentPose={setSelectedPose}
                />
                <Button
                  onClick={startYoga}
                  className="w-full mt-6 text-lg bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-4 px-6 rounded-lg shadow-md transition-all duration-300"
                >
                  Start AI Training
                </Button>
              </div>

              {/* Right - Pose Preview */}
              <div className="flex flex-col items-center">
                <div className="flex items-center gap-2 mb-6">
                  <Target className="w-6 h-6 text-secondary" />
                  <h2 className="text-2xl font-bold text-foreground">Pose Preview</h2>
                </div>
                <div className="flex-grow flex items-center justify-center">
                  <img 
                    src={poseImages[selectedPose as keyof typeof poseImages]}
                    alt={`${selectedPose} pose`} 
                    className="max-h-64 object-contain rounded-lg shadow-lg" 
                  />
                </div>
                <div className="mt-4 glass-card rounded-lg px-4 py-2 text-center">
                  <span className="text-xl font-bold text-foreground">{selectedPose} Pose</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Bottom Section - Instructions & Features Combined */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-1 xl:grid-cols-2 gap-8"
          >
            {/* Instructions */}
            <div className="glass-card p-6 rounded-2xl">
              <div className="flex items-center gap-2 mb-6">
                <Sparkles className="w-6 h-6 text-accent" />
                <h2 className="text-2xl font-bold text-foreground">Instructions</h2>
              </div>
              <PoseInstructions currentPose={selectedPose} />
            </div>

            {/* Features */}
            <div className="glass-card p-6 rounded-2xl">
              <div className="flex items-center gap-2 mb-6">
                <Users className="w-6 h-6 text-primary" />
                <h2 className="text-2xl font-bold text-foreground">AI Features</h2>
              </div>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                    <Activity className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-foreground font-medium mb-1">Real-time Analysis</h3>
                    <p className="text-muted-foreground text-sm">Get instant feedback on your form as you practice</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-secondary/20 flex items-center justify-center flex-shrink-0">
                    <Target className="w-4 h-4 text-secondary" />
                  </div>
                  <div>
                    <h3 className="text-foreground font-medium mb-1">Guided Corrections</h3>
                    <p className="text-muted-foreground text-sm">Receive personalized adjustments to improve your poses</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0">
                    <Users className="w-4 h-4 text-accent" />
                  </div>
                  <div>
                    <h3 className="text-foreground font-medium mb-1">Progress Tracking</h3>
                    <p className="text-muted-foreground text-sm">Monitor your improvement over time with detailed insights</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Yoga;
