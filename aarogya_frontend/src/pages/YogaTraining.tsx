import * as poseDetection from "@tensorflow-models/pose-detection";
import * as tf from "@tensorflow/tfjs";
import React, { useRef, useState, useEffect } from "react";
import backend from "@tensorflow/tfjs-backend-webgl";
import Webcam from "react-webcam";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Activity, Target, Timer, TrendingUp } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { poseImages } from "@/utils/yoga/poseImages";
import { poseInstructions, POINTS, keypointConnections, CLASS_NO } from "@/utils/yoga/poseData";
import { drawPoint, drawSegment, landmarks_to_embedding } from "@/utils/yoga/poseHelpers";

// Change skeleton color to be visible on white background
let skeletonColor = "rgb(30,30,30)";
let poseList = [
  "Tree", "Chair", "Cobra", "Warrior", "Dog",
  "Shoulderstand", "Traingle",
];

let interval: NodeJS.Timeout;
let trainingInterval: NodeJS.Timeout;
let samplingInterval: NodeJS.Timeout;
let confidenceValues: number[] = [];
let currentConfidenceValue = 0;
let isCurrentlyTraining = false;
let flag = false;
let nextPoseTimeout: NodeJS.Timeout | null = null;

function YogaTraining() {
  const { pose } = useParams<{ pose: string }>();
  const webcamRef = useRef<Webcam>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const detectorRef = useRef<poseDetection.PoseDetector | null>(null);
  const classifierRef = useRef<tf.LayersModel | null>(null);
  
  const [showConfetti, setShowConfetti] = useState(false);
  const [startingTime, setStartingTime] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [poseTime, setPoseTime] = useState(0);
  const [bestPerform, setBestPerform] = useState(0);
  const [currentPose, setCurrentPose] = useState(pose || "Tree");
  const [isStartPose, setIsStartPose] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [score, setScore] = useState(0);
  const [isTraining, setIsTraining] = useState(false);
  const [samples, setSamples] = useState(0);
  const [currentConfidence, setCurrentConfidence] = useState(0);
  const [predictedIQ, setPredictedIQ] = useState<string | null>(null);

  // New state variables for transitions
  const [autoProgress, setAutoProgress] = useState(true);
  const [showPoseTransition, setShowPoseTransition] = useState(false);
  const [nextPoseName, setNextPoseName] = useState("");
  const [transitionCountdown, setTransitionCountdown] = useState(3);
  const [showSequenceProgress, setShowSequenceProgress] = useState(false);
  const [completedPoses, setCompletedPoses] = useState<string[]>([]);
  const [isAutoProgressPending, setIsAutoProgressPending] = useState(false);

  useEffect(() => {
    const timeDiff = (currentTime - startingTime) / 1000;
    if (flag) {
      setPoseTime(timeDiff);
    }
    if ((currentTime - startingTime) / 1000 > bestPerform) {
      setBestPerform(timeDiff);
    }
  }, [currentTime]);

  useEffect(() => {
    setCurrentTime(0);
    setPoseTime(0);
    setBestPerform(0);
  }, [currentPose]);

  useEffect(() => {
    return () => {
      cleanupAllIntervals();
      if (nextPoseTimeout) {
        clearTimeout(nextPoseTimeout);
        nextPoseTimeout = null;
      }
    };
  }, []);

  // Transition countdown effect
  useEffect(() => {
    let transitionTimer: NodeJS.Timeout;
    if (showPoseTransition && transitionCountdown > 0) {
      transitionTimer = setTimeout(() => {
        setTransitionCountdown((prev) => prev - 1);
      }, 1000);
    } else if (showPoseTransition && transitionCountdown === 0) {
      setCurrentPose(nextPoseName);
      setShowPoseTransition(false);
      setTransitionCountdown(3);

      setScore(0);
      setSamples(0);
      setPredictedIQ(null);

      setTimeout(() => {
        startTraining();
      }, 500);
    }

    return () => {
      if (transitionTimer) clearTimeout(transitionTimer);
    };
  }, [showPoseTransition, transitionCountdown, nextPoseName]);

  function cleanupAllIntervals() {
    if (interval) clearInterval(interval);
    if (trainingInterval) clearInterval(trainingInterval);
    if (samplingInterval) clearInterval(samplingInterval);
  }

  const runMovenet = async () => {
    try {
      await tf.ready();
      await tf.setBackend("webgl");

      const detectorConfig = {
        modelType: poseDetection.movenet.modelType.SINGLEPOSE_THUNDER,
      };
      const detector = await poseDetection.createDetector(
        poseDetection.SupportedModels.MoveNet,
        detectorConfig
      );
      const poseClassifier = await tf.loadLayersModel(
        "https://models.s3.jp-tok.cloud-object-storage.appdomain.cloud/model.json"
      );

      detectorRef.current = detector;
      classifierRef.current = poseClassifier;

      if (interval) clearInterval(interval);

      interval = setInterval(() => {
        detectPose(detector, poseClassifier);
      }, 100);

      setShowSequenceProgress(true);
      setCompletedPoses([]);
    } catch (error) {
      console.error("Error initializing models:", error);
    }
  };

  const detectPose = async (detector: poseDetection.PoseDetector, poseClassifier: tf.LayersModel) => {
    if (
      typeof webcamRef.current !== "undefined" &&
      webcamRef.current !== null &&
      webcamRef.current.video?.readyState === 4
    ) {
      try {
        let notDetected = 0;
        const video = webcamRef.current.video;
        const pose = await detector.estimatePoses(video);
        const ctx = canvasRef.current?.getContext("2d");

        if (!ctx || !canvasRef.current) return;

        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);

        ctx.save();
        ctx.scale(-1, 1);
        ctx.translate(-canvasRef.current.width, 0);

        const keypoints = pose[0].keypoints;

        let input = keypoints.map((keypoint) => {
          if (keypoint.score > 0.4) {
            if (
              !(keypoint.name === "left_eye" || keypoint.name === "right_eye")
            ) {
              drawPoint(ctx, keypoint.x, keypoint.y, 8, "rgb(30,30,30)");
              let connections = keypointConnections[keypoint.name as keyof typeof keypointConnections];
              try {
                connections.forEach((connection) => {
                  let conName = connection.toUpperCase();
                  drawSegment(
                    ctx,
                    [keypoint.x, keypoint.y],
                    [
                      keypoints[POINTS[conName as keyof typeof POINTS]].x,
                      keypoints[POINTS[conName as keyof typeof POINTS]].y,
                    ],
                    skeletonColor
                  );
                });
              } catch (err) {}
            }
          } else {
            notDetected += 1;
          }
          return [keypoint.x, keypoint.y];
        });

        if (notDetected > 4) {
          skeletonColor = "rgb(30,30,30)";
          ctx.restore();
          return;
        }

        const processedInput = landmarks_to_embedding(tf.tensor(input));
        const classification = poseClassifier.predict(processedInput);

        classification.array().then((data) => {
          const classNo = CLASS_NO[currentPose as keyof typeof CLASS_NO];
          const confidence = data[0][classNo] * 100;

          currentConfidenceValue = confidence;
          setCurrentConfidence(Math.round(confidence));

          if (confidence > 97) {
            if (!flag) {
              setStartingTime(new Date().getTime());
              flag = true;
            }
            setCurrentTime(new Date().getTime());
            skeletonColor = "rgb(0,255,0)";
          } else {
            flag = false;
            skeletonColor = "rgb(30,30,30)";
          }

          ctx.font = "bold 24px Arial";
          ctx.fillStyle = "rgb(30,30,30)";
          const canvasWidth = canvasRef.current?.width || 640;
          ctx.fillText(`Pose: ${currentPose}`, canvasWidth - 200, 50);
          ctx.fillText(`Confidence: ${Math.round(confidence)}%`, 50, 50);

          if (isCurrentlyTraining) {
            ctx.fillText(`Training: ${countdown}s`, canvasWidth - 200, 90);
            ctx.fillText(`Samples: ${confidenceValues.length}`, 50, 90);
          }

          ctx.restore();
        });
      } catch (err) {
        console.log("Error in pose detection:", err);
      }
    }
  };

  const startSamplingConfidence = () => {
    confidenceValues = [];

    samplingInterval = setInterval(() => {
      if (isCurrentlyTraining && currentConfidenceValue > 0) {
        confidenceValues.push(currentConfidenceValue);
        setSamples(confidenceValues.length);
      }
    }, 100);
  };

  const predictIQ = (score: number) => {
    if (score >= 9) {
      return "140-160 (Genius)";
    } else if (score >= 8) {
      return "120-140 (Highly Intelligent)";
    } else if (score >= 7) {
      return "110-120 (Above Average)";
    } else if (score >= 6) {
      return "90-110 (Average)";
    } else if (score >= 5) {
      return "80-90 (Below Average)";
    } else {
      return "70-80 (Low)";
    }
  };

  const calculateScore = () => {
    if (confidenceValues.length === 0) {
      setScore(0);
      setPredictedIQ("N/A");
      return;
    }

    const totalConfidence = confidenceValues.reduce(
      (sum, score) => sum + score,
      0
    );
    const averageConfidence = totalConfidence / confidenceValues.length;

    const finalScore = (averageConfidence / 100) * 10;
    setScore(finalScore.toFixed(2) as any);
    setSamples(confidenceValues.length);

    const iqRange = predictIQ(finalScore);
    setPredictedIQ(iqRange);

    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 5000);

    if (!completedPoses.includes(currentPose)) {
      setCompletedPoses((prev) => [...prev, currentPose]);
    }

    if (autoProgress) {
      if (nextPoseTimeout) {
        clearTimeout(nextPoseTimeout);
      }

      setIsAutoProgressPending(true);

      nextPoseTimeout = setTimeout(() => {
        moveToNextPose();
        setIsAutoProgressPending(false);
        nextPoseTimeout = null;
      }, 3000);
    }
  };

  const moveToNextPose = () => {
    if (nextPoseTimeout) {
      clearTimeout(nextPoseTimeout);
      nextPoseTimeout = null;
    }

    setIsAutoProgressPending(false);

    const currentIndex = poseList.indexOf(currentPose);
    const nextIndex = (currentIndex + 1) % poseList.length;
    const nextPose = poseList[nextIndex];

    setNextPoseName(nextPose);
    setShowPoseTransition(true);
    setTransitionCountdown(3);
  };

  useEffect(() => {
    if (countdown == 0 && autoProgress) {
      moveToNextPose();
    }
  }, [countdown]);

  const startTraining = () => {
    setIsTraining(true);
    isCurrentlyTraining = true;

    setCountdown(10);
    setScore(0);
    setSamples(0);
    confidenceValues = [];

    startSamplingConfidence();

    if (trainingInterval) clearInterval(trainingInterval);

    trainingInterval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(trainingInterval);
          clearInterval(samplingInterval);
          setIsTraining(false);
          isCurrentlyTraining = false;

          calculateScore();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const stopPose = () => {
    if (nextPoseTimeout) {
      clearTimeout(nextPoseTimeout);
      nextPoseTimeout = null;
    }

    setIsAutoProgressPending(false);
    setIsStartPose(false);
    cleanupAllIntervals();
    isCurrentlyTraining = false;
    setShowSequenceProgress(false);
  };

  const startYoga = () => {
    setIsStartPose(true);
    runMovenet();
  };

  if (isStartPose) {
    return (
      <div className="min-h-screen p-6 bg-gradient-to-br from-background via-background to-primary/5">
        <div className="max-w-8xl mx-auto">
          {/* Page header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <Link to="/yoga">
                <Button variant="outline" size="sm" className="gap-2">
                  <ArrowLeft className="w-4 h-4" />
                  Back to Yoga
                </Button>
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-foreground mb-2">
                  Training: {currentPose} Pose
                </h1>
                <p className="text-muted-foreground">
                  Follow the reference image and maintain the correct posture
                </p>
              </div>
            </div>
          </div>

          {/* Pose sequence progress */}
          {showSequenceProgress && (
            <div className="flex justify-center mb-6">
              <div className="glass-card rounded-full px-4 py-2">
                <div className="flex items-center space-x-2">
                  {poseList.map((pose, index) => (
                    <div
                      key={pose}
                      className={`w-3 h-3 rounded-full ${
                        pose === currentPose
                          ? "bg-primary ring-2 ring-primary/50"
                          : completedPoses.includes(pose)
                          ? "bg-green-500"
                          : "bg-muted"
                      }`}
                      title={pose}
                    />
                  ))}
                  <span className="text-muted-foreground text-sm ml-2">
                    {poseList.indexOf(currentPose) + 1}/{poseList.length}
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            {/* Left sidebar for stats */}
            <div className="lg:col-span-1">
              {/* Performance metrics */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card p-4 mb-6"
              >
                <h3 className="text-xl font-bold text-foreground mb-4 border-b border-border pb-2">
                  Performance
                </h3>
                <div className="text-muted-foreground">
                  <div className="flex justify-between mb-2">
                    <span>Pose Time:</span>
                    <span className="font-semibold text-foreground">
                      {poseTime.toFixed(1)} s
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Best Time:</span>
                    <span className="font-semibold text-foreground">
                      {bestPerform.toFixed(1)} s
                    </span>
                  </div>
                </div>
              </motion.div>

              {/* Reference pose image */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="glass-card p-4 mb-6"
              >
                <h3 className="text-xl font-bold text-foreground mb-4 border-b border-border pb-2">
                  Reference Pose
                </h3>
                <div className="flex justify-center bg-muted/20 p-4 rounded-lg">
                  <img
                    src={poseImages[currentPose as keyof typeof poseImages]}
                    alt={`${currentPose} pose`}
                    className="max-h-60 object-contain"
                  />
                </div>
              </motion.div>

              {/* Training data */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="glass-card p-4"
              >
                <h3 className="text-xl font-bold text-foreground mb-4 border-b border-border pb-2">
                  {isTraining ? "Training in Progress" : "Training Results"}
                </h3>

                {isTraining && (
                  <div className="text-muted-foreground">
                    <div className="flex justify-between mb-2">
                      <span>Time Left:</span>
                      <span className="font-semibold text-foreground">{countdown}s</span>
                    </div>
                    <div className="flex justify-between mb-2">
                      <span>Confidence:</span>
                      <span className="font-semibold text-foreground">
                        {currentConfidence}%
                      </span>
                    </div>
                    <div className="flex justify-between mb-2">
                      <span>Samples:</span>
                      <span className="font-semibold text-foreground">{samples}</span>
                    </div>

                    {/* Progress bar */}
                    <div className="mt-3 relative pt-1">
                      <div className="overflow-hidden h-2 text-xs flex rounded bg-muted">
                        <div
                          style={{ width: `${((10 - countdown) / 10) * 100}%` }}
                          className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-primary"
                        ></div>
                      </div>
                    </div>
                  </div>
                )}

                {!isTraining && countdown === 0 && (
                  <div className="text-muted-foreground">
                    <div className="flex justify-between mb-2">
                      <span>Your Score:</span>
                      <span className="font-semibold text-foreground">{score}/10</span>
                    </div>
                    <div className="flex justify-between mb-2">
                      <span>Predicted IQ:</span>
                      <span className="font-semibold text-foreground">{predictedIQ}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Based on:</span>
                      <span className="font-semibold text-foreground">{samples} samples</span>
                    </div>

                    {autoProgress && isAutoProgressPending && (
                      <div className="mt-4 text-center">
                        <div className="flex justify-center">
                          <div className="animate-spin h-5 w-5 mr-2 text-primary border-2 border-primary border-t-transparent rounded-full"></div>
                          <p className="text-muted-foreground text-sm">
                            Moving to next pose in 3 seconds...
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {!isTraining && countdown !== 0 && (
                  <div className="text-muted-foreground italic text-center p-3 bg-muted/20 rounded-lg">
                    Start training to see your results
                  </div>
                )}
              </motion.div>

              {/* Auto-progress toggle */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mt-6 glass-card p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground font-medium">
                    Auto-progress through poses
                  </span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={autoProgress}
                      onChange={() => {
                        setAutoProgress(!autoProgress);
                        if (autoProgress) {
                          if (nextPoseTimeout) {
                            clearTimeout(nextPoseTimeout);
                            nextPoseTimeout = null;
                          }
                          setIsAutoProgressPending(false);
                        }
                      }}
                    />
                    <div className="w-11 h-6 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-muted after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>
              </motion.div>
            </div>

            {/* Right - webcam and controls */}
            <div className="xl:col-span-2">
              {/* Webcam container with properly aligned canvas */}
              <div className="relative w-full h-[480px] mb-6 bg-muted/20 rounded-lg overflow-hidden border border-border">
                <Webcam
                  width="100%"
                  height="100%"
                  id="webcam"
                  ref={webcamRef}
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                  mirrored={true}
                />
                <canvas
                  ref={canvasRef}
                  id="my-canvas"
                  width="640"
                  height="480"
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    width: "100%",
                    height: "100%",
                    zIndex: 1,
                  }}
                />

                {/* Current pose indicator overlay */}
                <div className="absolute top-4 left-4 glass-card px-3 py-2 rounded-lg z-10">
                  <span className="text-foreground font-bold">{currentPose}</span>
                </div>

                {/* Confidence indicator overlay */}
                <div className="absolute top-4 right-4 glass-card px-3 py-2 rounded-lg z-10">
                  <span className="text-foreground font-bold">
                    Confidence: {currentConfidence}%
                  </span>
                </div>

                {/* Training indicator */}
                {isTraining && (
                  <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-primary px-4 py-2 rounded-lg z-10 flex items-center">
                    <div className="animate-spin -ml-1 mr-2 h-5 w-5 text-white border-2 border-white border-t-transparent rounded-full"></div>
                    <span className="text-white font-semibold">
                      Training: {countdown}s
                    </span>
                  </div>
                )}

                {/* Auto-progress countdown overlay */}
                {!isTraining && isAutoProgressPending && (
                  <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-green-500 px-4 py-2 rounded-lg z-10 flex items-center">
                    <div className="animate-spin h-5 w-5 mr-2 text-white border-2 border-white border-t-transparent rounded-full"></div>
                    <span className="text-white font-semibold">
                      Moving to next pose in 3 seconds...
                    </span>
                  </div>
                )}

                {/* Completed session message */}
                {completedPoses.length === poseList.length && (
                  <div className="absolute inset-0 bg-background/90 flex items-center justify-center z-20">
                    <div className="glass-card p-6 max-w-md text-center">
                      <h2 className="text-2xl font-bold text-foreground mb-3">
                        Great Job!
                      </h2>
                      <p className="text-muted-foreground mb-4">
                        You've completed all poses in the sequence!
                      </p>
                      <button
                        onClick={stopPose}
                        className="bg-primary text-primary-foreground font-bold py-2 px-4 rounded-lg hover:bg-primary/90"
                      >
                        Finish Session
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Action buttons */}
              <div className="flex justify-center space-x-4 mb-6">
                <Button
                  onClick={stopPose}
                  variant="destructive"
                  className="gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Selection
                </Button>
                <Button
                  onClick={startTraining}
                  disabled={isTraining}
                  className={`gap-2 ${
                    isTraining
                      ? "opacity-75 cursor-not-allowed"
                      : ""
                  }`}
                >
                  {isTraining ? (
                    <>
                      <div className="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full"></div>
                      Training...
                    </>
                  ) : (
                    <>
                      <Activity className="w-4 h-4" />
                      Start Training
                    </>
                  )}
                </Button>

                {!isTraining && countdown === 0 && (
                  <Button
                    onClick={moveToNextPose}
                    variant="outline"
                    className="gap-2"
                  >
                    <Target className="w-4 h-4" />
                    {isAutoProgressPending ? "Skip Wait" : "Next Pose"}
                  </Button>
                )}
              </div>

              {/* Tips section */}
              <div className="glass-card p-4">
                <h3 className="text-xl font-bold text-foreground mb-4 border-b border-border pb-2">
                  Training Tips
                </h3>
                <ul className="text-muted-foreground space-y-2 pl-1">
                  <li className="flex items-start">
                    <div className="w-5 h-5 text-green-500 mr-2 mt-0.5">✓</div>
                    Stand in a well-lit area to improve pose detection accuracy
                  </li>
                  <li className="flex items-start">
                    <div className="w-5 h-5 text-green-500 mr-2 mt-0.5">✓</div>
                    The skeleton turns green when your pose is detected correctly
                  </li>
                  <li className="flex items-start">
                    <div className="w-5 h-5 text-green-500 mr-2 mt-0.5">✓</div>
                    Training mode monitors your pose for 10 seconds to calculate your score
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Pose transition overlay */}
        {showPoseTransition && (
          <div className="fixed inset-0 flex items-center justify-center z-50 bg-background/90">
            <div className="glass-card p-8 rounded-xl max-w-md text-center">
              <h2 className="text-2xl font-bold text-foreground mb-4">
                Moving to Next Pose
              </h2>
              <div className="w-32 h-32 mx-auto mb-4 bg-muted/20 rounded-lg p-2 flex items-center justify-center">
                <img
                  src={poseImages[nextPoseName as keyof typeof poseImages]}
                  alt={nextPoseName}
                  className="object-contain max-h-full"
                />
              </div>
              <p className="text-xl text-foreground font-semibold mb-2">
                {nextPoseName} Pose
              </p>
              <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center mx-auto mt-4 mb-2">
                <span className="text-2xl font-bold text-primary-foreground">
                  {transitionCountdown}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">Get ready to begin...</p>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Selection page
  return (
    <div className="min-h-screen p-6 bg-gradient-to-br from-background via-background to-primary/5">
      <div className="max-w-8xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Link to="/yoga">
            <Button variant="outline" size="sm" className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back to Yoga
            </Button>
          </Link>
          <div>
            <h1 className="text-4xl font-bold text-foreground mb-2">
              AAROGYA Yoga AI Training
            </h1>
            <p className="text-muted-foreground">
              Perfect your {currentPose} pose with AI-powered guidance
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          <div className="glass-card p-6 rounded-2xl">
            <h2 className="text-2xl font-bold text-foreground mb-6">Pose Instructions</h2>
            <PoseInstructions currentPose={currentPose} />
          </div>

          <div className="glass-card p-6 rounded-2xl flex flex-col items-center justify-center">
            <img
              src={poseImages[currentPose as keyof typeof poseImages]}
              alt={`${currentPose} pose`}
              className="max-h-80 object-contain mb-6"
            />
            <Button
              onClick={startYoga}
              size="lg"
              className="w-full text-lg py-6"
            >
              <Activity className="w-5 h-5 mr-2" />
              Start AI Training
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default YogaTraining;
