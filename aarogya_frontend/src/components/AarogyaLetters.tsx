import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Mic, FileText, Eye, Activity, AlertCircle, Users, Shield } from "lucide-react";

const letterFeatures = [
  {
    letter: "A",
    color: "from-medical-teal to-medical-cyan",
    glowColor: "hsl(174 62% 47%)",
    name: "Voice-Powered Health Assistant",
    description: "AI-driven voice agent for natural health conversations — plan routines, ask health queries, and get daily guidance.",
    icon: Mic,
  },
  {
    letter: "A",
    color: "from-medical-blue to-medical-sky",
    glowColor: "hsl(205 87% 58%)",
    name: "Symptom & Report Assistant",
    description: "Describe your symptoms and get structured analysis, risk level, and nearby doctor recommendations.",
    icon: FileText,
  },
  {
    letter: "R",
    color: "from-medical-sky to-medical-cyan",
    glowColor: "hsl(195 79% 61%)",
    name: "AI Diagnostics with Vision Transformers",
    description: "Upload an X-ray or MRI — the AI uses Vision Transformers to detect possible anomalies and generate insights.",
    icon: Eye,
  },
  {
    letter: "O",
    color: "from-medical-mint to-medical-green",
    glowColor: "hsl(158 64% 52%)",
    name: "Fitness & Wellness Monitoring",
    description: "Get real-time feedback during yoga or workouts using camera-based pose tracking and posture correction.",
    icon: Activity,
  },
  {
    letter: "G",
    color: "from-medical-green to-medical-teal",
    glowColor: "hsl(142 71% 45%)",
    name: "Emergency Response & Alerts",
    description: "AI detects critical incidents like falls or unconsciousness and instantly prompts alerts for emergency help.",
    icon: AlertCircle,
  },
  {
    letter: "Y",
    color: "from-medical-purple to-medical-blue",
    glowColor: "hsl(259 55% 58%)",
    name: "Community & Knowledge Sharing",
    description: "Engage with peers, ask questions, share fitness tips, and learn from verified medical content.",
    icon: Users,
  },
  {
    letter: "A",
    color: "from-medical-cyan to-medical-teal",
    glowColor: "hsl(187 85% 53%)",
    name: "Privacy-Focused Report Generation",
    description: "Offline RAG-powered AI generates personal health reports without cloud data dependency — full privacy ensured.",
    icon: Shield,
  },
];

const AarogyaLetters = () => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  return (
    <section className="relative min-h-screen py-20 px-4 overflow-hidden flex items-center justify-center">
      {/* Background ambient glow */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-background to-card/50 pointer-events-none" />
      
      <div className="relative z-10 w-full max-w-7xl mx-auto">
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-black text-foreground mb-4 medical-glow">
            Discover AAROGYA
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Hover to preview each feature of Aarogya.AI — your complete health companion
          </p>
        </motion.div>

        {/* Vertical Letter Display */}
        <div className="flex flex-col items-center justify-center space-y-2 md:space-y-4">
          {letterFeatures.map((feature, index) => {
            const Icon = feature.icon;
            const isHovered = hoveredIndex === index;
            const isOtherHovered = hoveredIndex !== null && !isHovered;
            
            return (
              <motion.div
                key={index}
                className="relative cursor-pointer"
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ 
                  opacity: isOtherHovered ? 0.2 : 1,
                  scale: 1,
                  filter: isOtherHovered ? 'blur(4px)' : 'blur(0px)'
                }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
              >
                <motion.h1
                  className={`font-black text-[6rem] md:text-[12rem] lg:text-[16rem] leading-none bg-gradient-to-r ${feature.color} bg-clip-text text-transparent transition-all duration-300`}
                  style={{
                    textShadow: isHovered ? `0 0 60px ${feature.glowColor}` : `0 0 30px ${feature.glowColor}40`,
                  }}
                  animate={{
                    scale: isHovered ? 1.15 : 1,
                  }}
                  transition={{ duration: 0.3 }}
                >
                  {feature.letter}
                </motion.h1>

                {/* Glassmorphic Card on hover - Full Screen */}
                <AnimatePresence>
                  {isHovered && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.3, ease: "easeOut" }}
                      className="fixed inset-0 flex items-center justify-center z-50 px-4 md:px-8 bg-background/80 backdrop-blur-sm"
                    >
                      <div 
                        className="w-4/5 max-w-5xl h-32 rounded-xl border p-6 md:p-8"
                        style={{
                          background: "color-mix(in oklab, var(--background) 10%, transparent)",
                          boxShadow: "0 24px 80px color-mix(in oklab, var(--primary) 10%, transparent), 0 4px 24px rgba(0,0,0,0.35)"
                        }}
                      >
                        <div className="flex flex-row items-center gap-6 lg:gap-8 h-full">
                          {/* Icon */}
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
                            className="flex-shrink-0"
                          >
                            <Icon 
                              className="w-12 h-12 lg:w-16 lg:h-16 text-foreground" 
                              strokeWidth={1.5}
                              style={{ filter: `drop-shadow(0 0 12px ${feature.glowColor})` }}
                            />
                          </motion.div>

                          {/* Text */}
                          <div className="text-left flex-1">
                            {/* Feature Name */}
                            <motion.h3
                              initial={{ y: 10, opacity: 0 }}
                              animate={{ y: 0, opacity: 1 }}
                              transition={{ delay: 0.15 }}
                              className="text-xl lg:text-2xl font-bold text-foreground mb-2 leading-tight"
                            >
                              {feature.name}
                            </motion.h3>

                            {/* Description */}
                            <motion.p
                              initial={{ y: 10, opacity: 0 }}
                              animate={{ y: 0, opacity: 1 }}
                              transition={{ delay: 0.2 }}
                              className="text-sm lg:text-base text-muted-foreground leading-relaxed"
                            >
                              {feature.description}
                            </motion.p>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default AarogyaLetters;
