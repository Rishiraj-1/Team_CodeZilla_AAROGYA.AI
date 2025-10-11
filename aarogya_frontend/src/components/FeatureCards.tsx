import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Activity, AlertCircle, Users, Sparkles, Brain, Stethoscope } from "lucide-react";
import { Link } from "react-router-dom";

const features = [
  {
    icon: Activity,
    title: "Smart Health Scheduler",
    description: "AI-powered task scheduling, diet planning, and wellness advisor for personalized health management.",
    gradient: "from-neon-blue to-neon-purple",
  },
  {
    icon: Sparkles,
    title: "AI Yoga Trainer",
    description: "Perfect your yoga poses with real-time AI feedback, pose detection, and personalized guidance.",
    gradient: "from-neon-purple to-neon-pink",
  },
  {
    icon: AlertCircle,
    title: "Emergency Detection",
    description: "AI-powered fall detection and emergency alerts for immediate assistance when needed.",
    gradient: "from-neon-purple to-neon-pink",
  },
  {
    icon: Users,
    title: "Health Community",
    description: "Connect with peers, share tips, and learn from verified medical content and experts.",
    gradient: "from-neon-emerald to-neon-cyan",
  },
  {
    icon: Brain,
    title: "Medical AI Assistant",
    description: "Comprehensive AI-powered medical consultation combining text-based health conversations, symptom analysis with risk assessment, and advanced RAG-powered document analysis for complete health guidance.",
    gradient: "from-neon-cyan to-neon-aqua",
  },
];

const FeatureCards = () => {
  return (
    <section className="py-20 px-6 relative">
      <div className="max-w-8xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-foreground">
            AI-Powered{" "}
            <span className="neon-glow bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Features
            </span>
          </h2>
          <p className="text-xl text-muted-foreground">
            Experience the future of preventive healthcare
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ scale: 1.02, scaleY: 0.98 }}
                className="glass-card p-6 rounded-2xl group cursor-pointer relative overflow-hidden"
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />
                
                <div className="relative z-10">
                  <div className="mb-4 flex justify-center">
                    <div className={`p-4 rounded-xl bg-gradient-to-br ${feature.gradient} opacity-20 group-hover:opacity-30 transition-opacity`}>
                      <Icon className="w-8 h-8 text-foreground" />
                    </div>
                  </div>
                  
                  <h3 className="text-xl font-bold mb-2 text-center text-foreground">
                    {feature.title}
                  </h3>
                  
                  <p className="text-muted-foreground text-center mb-4 leading-relaxed">
                    {feature.description}
                  </p>
                  
                  <div className="flex justify-center">
                    {feature.title === "AI Yoga Trainer" ? (
                      <Link to="/yoga">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-primary hover:text-primary-foreground hover:bg-primary/20"
                        >
                          Try Yoga AI →
                        </Button>
                      </Link>
                    ) : feature.title === "Medical AI Assistant" ? (
                      <Link to="/rag">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-primary hover:text-primary-foreground hover:bg-primary/20"
                        >
                          Try Medical AI →
                        </Button>
                      </Link>
                    ) : feature.title === "Smart Health Scheduler" ? (
                      <Link to="/fitness">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-primary hover:text-primary-foreground hover:bg-primary/20"
                        >
                          Try Smart Scheduler →
                        </Button>
                      </Link>
                    ) : feature.title === "Health Community" ? (
                      <Link to="/community">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-primary hover:text-primary-foreground hover:bg-primary/20"
                        >
                          Join Community →
                        </Button>
                      </Link>
                    ) : feature.title === "Emergency Detection" ? (
                      <Link to="/emergency">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-primary hover:text-primary-foreground hover:bg-primary/20"
                        >
                          Try Emergency AI →
                        </Button>
                      </Link>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-primary hover:text-primary-foreground hover:bg-primary/20"
                      >
                        Try Demo →
                      </Button>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FeatureCards;
