import { motion } from "framer-motion";
import { User } from "lucide-react";
import AshishImg from "@/assets/Gemini_Generated_.png";

const ROLE_COLORS = [
  "hsl(265 100% 65%)",
  "hsl(189 100% 50%)",
  "hsl(152 100% 50%)",
  "hsl(210 100% 62%)",
  "hsl(15 100% 65%)",
];

const Team = () => {
  const teamMembers = [
    { name: "Saril KS",   role: "Chief Creative Officer", bio: "Visionary at the helm — shaping digital identities with authority and imagination." },
    { name: "Ashish S",   role: "Developer",              bio: "Crafting beautiful and functional web experiences.", image: AshishImg },
    { name: "Nibin N",    role: "Visual Designer",        bio: "Creating stunning visuals that tell compelling stories." },
    { name: "Ajmal S",    role: "Developer",              bio: "Building robust and scalable solutions." },
    { name: "Rythwik M",  role: "Developer",              bio: "Building scalable tech solutions with precision." },
  ];

  return (
    <section id="team" className="py-28 md:py-40 relative overflow-hidden">
      {/* Deep water ambient glow */}
      <div className="absolute inset-0 z-0 pointer-events-none"
        style={{ background: "radial-gradient(ellipse 70% 60% at 50% 40%, hsl(213 82% 6% / 0.95) 0%, transparent 70%)" }}
      />

      <div className="container mx-auto px-6 lg:px-12 relative z-10">
        {/* Header */}
        <motion.div
          className="text-center max-w-3xl mx-auto mb-20"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          viewport={{ once: true, margin: "-80px" }}
        >
          <span className="text-xs font-medium text-biolum-teal uppercase tracking-[0.25em]"
            style={{ textShadow: "0 0 12px hsl(189 100% 50% / 0.4)" }}
          >
            Our Crew
          </span>
          <h2 className="text-4xl md:text-5xl lg:text-7xl font-heading font-semibold mt-6 mb-6 tracking-tight text-foreground">
            Crew of the Deep
          </h2>
          <p className="text-lg text-foreground/45 font-light">
            Designers, developers, and strategists — diving deep to surface exceptional digital work.
          </p>
        </motion.div>

        {/* Team grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {teamMembers.map((member, index) => {
            const color = ROLE_COLORS[index % ROLE_COLORS.length];
            return (
              <motion.div
                key={index}
                className="group cursor-default"
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
                viewport={{ once: true, margin: "-60px" }}
              >
                <div className="relative rounded-2xl overflow-hidden glass-ocean border border-white/5 group-hover:border-opacity-30 transition-all duration-500"
                  style={{ "--tw-border-opacity": "1" } as React.CSSProperties}
                >
                  {/* Abyss spotlight from above on hover */}
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
                    style={{
                      background: `radial-gradient(ellipse 60% 45% at 50% 0%, ${color}18 0%, transparent 65%)`,
                    }}
                  />

                  {/* Avatar section */}
                  <div className="relative aspect-square overflow-hidden"
                    style={{ background: `radial-gradient(ellipse at 50% 100%, ${color}1a 0%, hsl(213 88% 3%) 65%)` }}
                  >
                    <div className="absolute inset-0 flex items-center justify-center">
                      {member.image ? (
                        <img src={member.image} alt={member.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-28 h-28 rounded-full flex items-center justify-center border"
                          style={{
                            borderColor: `${color}30`,
                            background: `${color}10`,
                            boxShadow: `0 0 40px ${color}15`,
                          }}
                        >
                          <User className="w-12 h-12" style={{ color: `${color}60` }} />
                        </div>
                      )}
                    </div>

                    {/* Gradient overlay always present */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[hsl(213_88%_3%)] via-[hsl(213_88%_3%/0.2)] to-transparent" />

                    {/* Name + role slide up on hover */}
                    <div className="absolute inset-x-0 bottom-0 p-6 translate-y-2 group-hover:translate-y-0 transition-transform duration-500 ease-out">
                      <p className="text-xl font-heading font-semibold text-foreground/90">{member.name}</p>
                      <p className="text-sm font-medium mt-0.5" style={{ color }}>{member.role}</p>
                    </div>
                  </div>

                  {/* Bio */}
                  <div className="p-6 pt-4">
                    <p className="text-sm text-foreground/45 leading-relaxed font-light">{member.bio}</p>
                    {/* Biolum divider */}
                    <div className="w-6 h-px mt-5 transition-all duration-500 group-hover:w-12"
                      style={{ background: color, boxShadow: `0 0 6px ${color}` }}
                    />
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

export default Team;
