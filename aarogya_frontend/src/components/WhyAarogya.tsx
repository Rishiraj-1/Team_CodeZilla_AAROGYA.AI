import { motion } from "framer-motion";
import { MessageSquare, Brain, Lock, Camera } from "lucide-react";

const features = [
  {
    icon: MessageSquare,
    title: "Voice & Vision — the New Age of Health AI",
    description: "Natural conversations meet advanced computer vision for a truly intelligent health companion.",
  },
  {
    icon: Brain,
    title: "Built on Vision Transformers, LLMs & OpenCV",
    description: "Powered by cutting-edge AI technologies for accurate diagnostics and personalized guidance.",
  },
  {
    icon: Lock,
    title: "Privacy-first with Offline AI (RAG-based Llama2)",
    description: "Your health data stays on your device with local processing using advanced RAG technology.",
  },
  {
    icon: Camera,
    title: "No IoT needed — Camera-only intelligent monitoring",
    description: "Advanced pose estimation and activity recognition using just your device camera.",
  },
];

const WhyAarogya = () => {
  return (
    <section className="py-20 px-4 relative">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-foreground">
            Why{" "}
            <span className="neon-glow bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Aarogya.AI?
            </span>
          </h2>
          <p className="text-xl text-muted-foreground">
            The most advanced AI health platform designed for your privacy and wellness
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ scale: 1.02, y: -5 }}
                className="glass-card p-8 rounded-2xl group cursor-pointer"
              >
                <div className="flex items-start gap-4">
                  <div className="p-4 rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
                    <Icon className="w-8 h-8 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-2 text-foreground group-hover:text-primary transition-colors">
                      {feature.title}
                    </h3>
                    <p className="text-muted-foreground leading-relaxed">
                      {feature.description}
                    </p>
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

export default WhyAarogya;
