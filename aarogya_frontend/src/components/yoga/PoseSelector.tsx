import React from 'react';
import { poseImages } from '../../utils/yoga/poseImages';

interface PoseSelectorProps {
  poseList: string[];
  currentPose: string;
  setCurrentPose: (pose: string) => void;
}

export default function PoseSelector({ poseList, currentPose, setCurrentPose }: PoseSelectorProps) {
  const handleSelectPose = (pose: string) => {
    setCurrentPose(pose);
  };

  return (
    <div className="flex flex-wrap gap-4 px-2 rounded-lg items-center py-2">
      {poseList.map((pose) => (
        <div
          key={pose}
          onClick={() => handleSelectPose(pose)}
          className={`cursor-pointer flex flex-col items-center gap-2 p-3 rounded-lg transition-all duration-200 ${
            currentPose === pose
              ? 'bg-primary/20 text-primary border-2 border-primary shadow-lg'
              : 'bg-background/50 text-foreground hover:bg-primary/10 hover:text-primary border border-border shadow-sm'
          }`}
        >
          <div className="w-20 h-20 flex items-center justify-center rounded-full border-2 border-border bg-background/50">
            <img
              src={poseImages[pose as keyof typeof poseImages]}
              alt={pose}
              style={{ width: '150px', height: '100px' }}
              className="object-contain"
            />
          </div>
          <p className="text-sm font-medium">{pose}</p>
        </div>
      ))}
    </div>
  );
}
