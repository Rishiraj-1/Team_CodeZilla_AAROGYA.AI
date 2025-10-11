import { motion } from "framer-motion";
import { Linkedin, Github, Mail } from "lucide-react";

const teamMembers = [
  {
    name: "Rishiraj Kushwah",
    role: "Project Lead & AI Engineer",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Rishiraj",
    linkedin: "#",
    github: "#",
    email: "rishiraj@aarogya.ai",
  },
  {
    name: "AI Specialist",
    role: "ML Engineer",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=ML",
    linkedin: "#",
    github: "#",
    email: "ml@aarogya.ai",
  },
  {
    name: "Frontend Developer",
    role: "UI/UX Engineer",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Frontend",
    linkedin: "#",
    github: "#",
    email: "frontend@aarogya.ai",
  },
  {
    name: "Data Scientist",
    role: "Healthcare Analytics",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Data",
    linkedin: "#",
    github: "#",
    email: "data@aarogya.ai",
  },
];

const Team = () => {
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
            Meet the{" "}
            <span className="neon-glow bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Team
            </span>
          </h2>
          <p className="text-xl text-muted-foreground">
            Passionate innovators dedicated to revolutionizing healthcare
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {teamMembers.map((member, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ y: -10 }}
              className="glass-card p-6 rounded-2xl text-center group"
            >
              <div className="relative mb-4">
                <div className="w-32 h-32 mx-auto rounded-full overflow-hidden border-4 border-primary/20 group-hover:border-primary/50 transition-colors">
                  <img
                    src={member.image}
                    alt={member.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <motion.div
                  className="absolute inset-0 rounded-full bg-gradient-to-br from-primary/0 to-secondary/0 group-hover:from-primary/20 group-hover:to-secondary/20 transition-all"
                  initial={false}
                />
              </div>

              <h3 className="text-xl font-bold mb-1 text-foreground">{member.name}</h3>
              <p className="text-sm text-muted-foreground mb-4">{member.role}</p>

              <div className="flex justify-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <a
                  href={member.linkedin}
                  className="p-2 rounded-lg bg-primary/10 hover:bg-primary/20 transition-colors"
                >
                  <Linkedin className="w-4 h-4 text-primary" />
                </a>
                <a
                  href={member.github}
                  className="p-2 rounded-lg bg-primary/10 hover:bg-primary/20 transition-colors"
                >
                  <Github className="w-4 h-4 text-primary" />
                </a>
                <a
                  href={`mailto:${member.email}`}
                  className="p-2 rounded-lg bg-primary/10 hover:bg-primary/20 transition-colors"
                >
                  <Mail className="w-4 h-4 text-primary" />
                </a>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Team;
