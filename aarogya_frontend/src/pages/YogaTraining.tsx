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
import { drawPoint, drawSegment } from "@/utils/yoga/poseHelpers";
import { count } from "@/utils/yoga/music";

// Global variables for pose detection
let skeletonColor = "rgb(30,30,30)";
let interval: NodeJS.Timeout | null = null;
let trainingInterval: NodeJS.Timeout | null = null;
let samplingInterval: NodeJS.Timeout | null = null;
let confidenceValues: number[] = [];
let currentConfidenceValue = 0;
let isCurrentlyTraining = false;
let flag = false;

function YogaTraining() {
  const { pose } = useParams<{ pose: string }>();
  const webcamRef = useRef<Webcam>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const detectorRef = useRef<poseDetection.PoseDetector | null>(null);
  const classifierRef = useRef<tf.LayersModel | null>(null);
  
  const [currentPose, setCurrentPose] = useState(pose || "Tree");
  const [isStartPose, setIsStartPose] = useState(false);
  const [isTraining, setIsTraining] = useState(false);
  const [countdown, setCountdown] = useState(10);
  const [currentConfidence, setCurrentConfidence] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [startingTime, setStartingTime] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [poseTime, setPoseTime] = useState(0);
  const [bestPerform, setBestPerform] = useState(0);
  const [score, setScore] = useState(0);
  const [samples, setSamples] = useState(0);
  const [predictedIQ, setPredictedIQ] = useState<string | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);

  // Pose detection helper functions
  function get_center_point(landmarks: tf.Tensor, left_bodypart: number, right_bodypart: number) {
    let left = tf.gather(landmarks, left_bodypart, 1);
    let right = tf.gather(landmarks, right_bodypart, 1);
    const center = tf.add(tf.mul(left, 0.5), tf.mul(right, 0.5));
    return center;
  }

  function get_pose_size(landmarks: tf.Tensor, torso_size_multiplier = 2.5) {
    let hips_center = get_center_point(landmarks, POINTS.LEFT_HIP, POINTS.RIGHT_HIP);
    let shoulders_center = get_center_point(landmarks, POINTS.LEFT_SHOULDER, POINTS.RIGHT_SHOULDER);
    let torso_size = tf.norm(tf.sub(shoulders_center, hips_center));
    let pose_center_new = get_center_point(landmarks, POINTS.LEFT_HIP, POINTS.RIGHT_HIP);
    pose_center_new = tf.expandDims(pose_center_new, 1);

    pose_center_new = tf.broadcastTo(pose_center_new, [1, 17, 2]);
    let d = tf.gather(tf.sub(landmarks, pose_center_new), 0, 0);
    let max_dist = tf.max(tf.norm(d, "euclidean", 0));

    let pose_size = tf.maximum(tf.mul(torso_size, torso_size_multiplier), max_dist);
    return pose_size;
  }

  function normalize_pose_landmarks(landmarks: tf.Tensor) {
    let pose_center = get_center_point(landmarks, POINTS.LEFT_HIP, POINTS.RIGHT_HIP);
    pose_center = tf.expandDims(pose_center, 1);
    pose_center = tf.broadcastTo(pose_center, [1, 17, 2]);
    landmarks = tf.sub(landmarks, pose_center);

    let pose_size = get_pose_size(landmarks);
    landmarks = tf.div(landmarks, pose_size);
    return landmarks;
  }

  function landmarks_to_embedding(landmarks: tf.Tensor) {
    landmarks = normalize_pose_landmarks(tf.expandDims(landmarks, 0));
    let embedding = tf.reshape(landmarks, [1, 34]);
    return embedding;
  }

  const runMovenet = async () => {
    try {
      // Ensure TensorFlow.js is ready and set the backend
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

      const countAudio = new Audio(count);
      countAudio.loop = true;

      if (interval) clearInterval(interval);

      interval = setInterval(() => {
        detectPose(detector, poseClassifier, countAudio);
      }, 100);
    } catch (error) {
      console.error("Error initializing models:", error);
      setError("Failed to initialize pose detection models. Please refresh the page.");
    }
  };

  const detectPose = async (detector: poseDetection.PoseDetector, poseClassifier: tf.LayersModel, countAudio: HTMLAudioElement) => {
    if (
      typeof webcamRef.current !== "undefined" &&
      webcamRef.current !== null &&
      webcamRef.current.video.readyState === 4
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
              let connections = keypointConnections[keypoint.name];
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

        (classification as tf.Tensor).array().then((data: any) => {
          const classNo = CLASS_NO[currentPose as keyof typeof CLASS_NO];
          const confidence = data[0][classNo] * 100;

          currentConfidenceValue = confidence;
          setCurrentConfidence(Math.round(confidence));

          if (confidence > 97) {
            if (!flag) {
              countAudio.play();
              setStartingTime(new Date(Date()).getTime());
              flag = true;
            }
            setCurrentTime(new Date(Date()).getTime());
            skeletonColor = "rgb(0,255,0)";
          } else {
            flag = false;
            skeletonColor = "rgb(30,30,30)";
            countAudio.pause();
            countAudio.currentTime = 0;
          }

          ctx.font = "bold 24px Arial";
          ctx.fillStyle = "rgb(30,30,30)";
          const canvasWidth = canvasRef.current!.width;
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
        console.log(
          "Added confidence:",
          currentConfidenceValue,
          "Total samples:",
          confidenceValues.length
        );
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
    console.log("Calculating final score...");
    console.log("Confidence values collected:", confidenceValues.length);

    if (confidenceValues.length === 0) {
      console.log("No confidence values recorded");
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
  };

  const startTraining = () => {
    console.log("Training started");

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
          clearInterval(trainingInterval!);
          clearInterval(samplingInterval!);
          setIsTraining(false);
          isCurrentlyTraining = false;

          calculateScore();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const startYoga = () => {
    console.log("Starting yoga session...");
    setIsStartPose(true);
    runMovenet();
  };

  // Cleanup function
  function cleanupAllIntervals() {
    if (interval) clearInterval(interval);
    if (trainingInterval) clearInterval(trainingInterval);
    if (samplingInterval) clearInterval(samplingInterval);
  }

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
    return () => {
      cleanupAllIntervals();
    };
  }, []);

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

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            {/* Left sidebar */}
            <div className="xl:col-span-1">
              {/* Performance metrics */}
              <div className="glass-card p-4 mb-6">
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
              </div>

              {/* Reference pose image */}
              <div className="glass-card p-4 mb-6">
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
              </div>

              {/* Training data */}
              <div className="glass-card p-4">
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
                  </div>
                )}

                {!isTraining && countdown !== 0 && (
                  <div className="text-muted-foreground italic text-center p-3 bg-muted/20 rounded-lg">
                    Start training to see your results
                  </div>
                )}
              </div>
            </div>

            {/* Right - webcam and controls */}
            <div className="xl:col-span-2">
              {/* Webcam container */}
              <div className="relative w-full max-w-md mx-auto mb-6 bg-muted/20 rounded-lg overflow-hidden border border-border" style={{ aspectRatio: '3/4' }}>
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
                  onUserMedia={(stream) => {
                    console.log("Camera access granted");
                  }}
                  onUserMediaError={(error) => {
                    console.error("Camera access error:", error);
                    setError("Camera access denied. Please allow camera access and refresh the page.");
                  }}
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
              </div>

              {/* Action buttons */}
              <div className="flex justify-center space-x-4 mb-6">
                <Link to="/yoga">
                  <Button variant="destructive" className="gap-2">
                    <ArrowLeft className="w-4 h-4" />
                    Back to Selection
                  </Button>
                </Link>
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
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-foreground">Instructions for {currentPose}</h3>
              <ul className="space-y-2">
                {poseInstructions[currentPose as keyof typeof poseInstructions]?.map((instruction, index) => (
                  <li key={index} className="text-muted-foreground leading-relaxed">
                    {instruction}
                  </li>
                ))}
              </ul>
            </div>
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
