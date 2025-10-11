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

        {/* Main Content - Yoga Selection Layout */}
        <div className="space-y-8">
          {/* Top Section - Pose Selection */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card p-8 rounded-2xl"
          >
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-foreground mb-4">Select Your Yoga Pose</h2>
              <p className="text-muted-foreground">Choose a pose to start your AI-powered yoga training</p>
            </div>
            
            <PoseSelector
              poseList={poseList}
              currentPose={selectedPose}
              setCurrentPose={setSelectedPose}
            />
            
            <div className="flex justify-center mt-8">
              <Button
                onClick={startYoga}
                size="lg"
                className="text-xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-4 px-8 rounded-lg shadow-md transition-all duration-300"
              >
                <Activity className="w-6 h-6 mr-3" />
                Start Pose
              </Button>
            </div>
          </motion.div>

          {/* Bottom Section - Instructions & Preview */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-1 xl:grid-cols-2 gap-8"
          >
            {/* Left - Instructions */}
            <div className="glass-card p-6 rounded-2xl">
              <div className="flex items-center gap-2 mb-6">
                <Sparkles className="w-6 h-6 text-accent" />
                <h2 className="text-2xl font-bold text-foreground">Instructions</h2>
              </div>
              <PoseInstructions currentPose={selectedPose} />
            </div>

            {/* Right - Pose Preview */}
            <div className="glass-card p-6 rounded-2xl flex flex-col items-center">
              <div className="flex items-center gap-2 mb-6">
                <Target className="w-6 h-6 text-secondary" />
                <h2 className="text-2xl font-bold text-foreground">Pose Preview</h2>
              </div>
              <div className="flex-grow flex items-center justify-center w-full">
                <img 
                  src={poseImages[selectedPose as keyof typeof poseImages]}
                  alt={`${selectedPose} pose`} 
                  className="max-h-80 w-full object-contain rounded-lg shadow-lg" 
                />
              </div>
              <div className="mt-4 glass-card rounded-lg px-4 py-2 text-center w-full">
                <span className="text-xl font-bold text-foreground">{selectedPose} Pose</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Yoga;
