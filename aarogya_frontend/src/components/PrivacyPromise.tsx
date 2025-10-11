import { motion } from "framer-motion";
import { Shield, Lock, Eye, Database } from "lucide-react";

const PrivacyPromise = () => {
  return (
    <section className="py-20 px-4 relative">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="glass-card p-12 rounded-3xl text-center relative overflow-hidden"
        >
          {/* Animated glow effect */}
          <div className="absolute inset-0 opacity-30">
            <motion.div
              className="absolute inset-0 bg-gradient-radial from-primary/20 to-transparent"
              animate={{
                scale: [1, 1.2, 1],
                opacity: [0.3, 0.5, 0.3],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          </div>

          <div className="relative z-10">
            <motion.div
              animate={{
                scale: [1, 1.1, 1],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="mb-6"
            >
              <Shield className="w-16 h-16 mx-auto text-primary" />
            </motion.div>

            <h2 className="text-4xl md:text-5xl font-bold mb-6 text-foreground">
              Your Health. Your Data.{" "}
              <span className="neon-glow bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Your Control.
              </span>
            </h2>

            <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto leading-relaxed">
              All reports are processed offline with RAG-based local AI, ensuring total privacy.
              Your sensitive health data never leaves your device.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
              {[
                {
                  icon: Lock,
                  title: "End-to-End Encryption",
                  description: "Military-grade security",
                },
                {
                  icon: Eye,
                  title: "No Data Sharing",
                  description: "Zero third-party access",
                },
                {
                  icon: Database,
                  title: "Local Processing",
                  description: "Offline AI capabilities",
                },
              ].map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    className="flex flex-col items-center"
                  >
                    <div className="p-3 rounded-lg bg-primary/10 mb-3">
                      <Icon className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="font-semibold text-foreground mb-1">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default PrivacyPromise;
