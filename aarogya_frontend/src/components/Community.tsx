import { motion } from "framer-motion";
import { MessageCircle, Heart, TrendingUp } from "lucide-react";

const Community = () => {
  const avatars = [
    { id: 1, color: "bg-neon-aqua" },
    { id: 2, color: "bg-neon-pink" },
    { id: 3, color: "bg-neon-sky" },
    { id: 4, color: "bg-neon-purple" },
    { id: 5, color: "bg-neon-emerald" },
    { id: 6, color: "bg-neon-cyan" },
  ];

  return (
    <section className="py-20 px-4 relative overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-foreground">
            Join Our{" "}
            <span className="neon-glow bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Community
            </span>
          </h2>
          <p className="text-xl text-muted-foreground mb-8">
            Connect with 10,000+ users improving their health with Aarogya.AI
          </p>

          {/* Orbiting avatars */}
          <div className="relative w-64 h-64 mx-auto mb-12">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                <Heart className="w-10 h-10 text-primary-foreground" />
              </div>
            </div>
            {avatars.map((avatar, index) => (
              <motion.div
                key={avatar.id}
                className={`absolute w-12 h-12 ${avatar.color} rounded-full shadow-lg`}
                animate={{
                  rotate: 360,
                }}
                transition={{
                  duration: 10,
                  repeat: Infinity,
                  ease: "linear",
                  delay: index * 0.5,
                }}
                style={{
                  left: "50%",
                  top: "50%",
                  marginLeft: "-24px",
                  marginTop: "-24px",
                  transformOrigin: `${Math.cos((index * Math.PI * 2) / 6) * 100}px ${Math.sin((index * Math.PI * 2) / 6) * 100}px`,
                }}
              />
            ))}
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: MessageCircle,
              title: "Active Discussions",
              value: "1,500+",
              description: "Health topics discussed daily",
            },
            {
              icon: TrendingUp,
              title: "Success Stories",
              value: "5,000+",
              description: "Lives improved through AI",
            },
            {
              icon: Heart,
              title: "Community Support",
              value: "24/7",
              description: "Peer support anytime",
            },
          ].map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="glass-card p-8 rounded-2xl text-center"
              >
                <div className="flex justify-center mb-4">
                  <div className="p-4 rounded-xl bg-primary/10">
                    <Icon className="w-8 h-8 text-primary" />
                  </div>
                </div>
                <h3 className="text-3xl font-bold mb-2 text-primary">{stat.value}</h3>
                <p className="text-lg font-semibold mb-1 text-foreground">{stat.title}</p>
                <p className="text-sm text-muted-foreground">{stat.description}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Community;
