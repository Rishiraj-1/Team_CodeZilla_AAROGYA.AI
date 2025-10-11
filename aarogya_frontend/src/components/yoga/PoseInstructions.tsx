import React, { useState, useEffect } from 'react';
import { poseInstructions } from '../../utils/yoga/poseData';
import { poseImages } from '../../utils/yoga/poseImages';
import { Button } from '../ui/button';
import { Volume2, VolumeOff } from 'lucide-react';

interface PoseInstructionsProps {
  currentPose: string;
}

export default function PoseInstructions({ currentPose }: PoseInstructionsProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  // Function to read instructions aloud
  const speakInstructions = (instructions: string[]) => {
    const speech = new SpeechSynthesisUtterance();
    speech.lang = 'en-US';
    speech.text = instructions.join('. ');
    speech.rate = 1;
    speech.pitch = 1;

    window.speechSynthesis.speak(speech);
  };

  // Function to stop the speech
  const stopSpeech = () => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
  };

  // Function to play the instructions
  const playSpeech = () => {
    if (poseInstructions[currentPose as keyof typeof poseInstructions]) {
      speakInstructions(poseInstructions[currentPose as keyof typeof poseInstructions]);
      setIsPlaying(true);
    }
  };

  useEffect(() => {
    if (poseInstructions[currentPose as keyof typeof poseInstructions] && !isPlaying) {
      playSpeech();
    }
  }, [currentPose]);

  return (
    <div className="flex flex-col lg:flex-row w-full gap-8 p-8 rounded-lg shadow-xl bg-gradient-to-r from-primary/10 via-secondary/10 to-accent/10 border border-primary/20">
      {/* Text Section with Card Styling */}
      <div className="flex-1 p-10 rounded-lg shadow-lg border border-border bg-background/50 backdrop-blur-sm">
        <h3 className="text-lg font-semibold text-foreground mb-4">Instructions for {currentPose}</h3>
        <ul className="space-y-4">
          {poseInstructions[currentPose as keyof typeof poseInstructions]?.map((instruction, index) => {
            return (
              <li key={index} className="text-muted-foreground leading-relaxed">
                {instruction}
              </li>
            );
          })}
        </ul>
      </div>

      {/* Image Section with Padding */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 rounded-lg shadow-lg border border-border bg-background/50 backdrop-blur-sm">
        {!isPlaying && (
          <div onClick={playSpeech} className="p-4">
            <Button variant="outline" className="gap-2">
              <Volume2 className="w-4 h-4" />
              Play Instructions
            </Button>
          </div>
        )}
        {isPlaying && (
          <div onClick={stopSpeech} className="p-4">
            <Button variant="destructive" className="gap-2">
              <VolumeOff className="w-4 h-4" />
              Stop
            </Button>
          </div>
        )}
        <img
          className="rounded-lg shadow-xl object-cover"
          style={{ width: '400px', height: '350px' }}
          src={poseImages[currentPose as keyof typeof poseImages]}
          alt={currentPose}
        />
      </div>
    </div>
  );
}
