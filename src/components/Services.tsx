import { Palette, Megaphone, Share2, Code, ChartBar } from "lucide-react";
import { motion } from "framer-motion";

// Per-service bioluminescent color
const SERVICE_COLORS: Record<string, string> = {
  "Brand Architecture":  "hsl(265 100% 65%)",
  "Digital Platforms":   "hsl(189 100% 50%)",
  "Strategic Campaigns": "hsl(15 100% 65%)",
  "Growth & Social":     "hsl(152 100% 50%)",
  "Data & Analytics":    "hsl(210 100% 62%)",
};

const Services = () => {
  return (
    <section id="services" className="py-28 md:py-40 relative overflow-hidden">
      {/* Deep twilight ambient */}
      <div className="absolute inset-0 z-0 pointer-events-none"
        style={{ background: "radial-gradient(ellipse 80% 50% at 50% 60%, hsl(213 80% 7% / 0.9) 0%, transparent 80%)" }}
      />

      <div className="container mx-auto px-6 lg:px-12 relative z-10">
        {/* Section Header */}
        <motion.div
          className="text-center max-w-4xl mx-auto mb-20"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          viewport={{ once: true, margin: "-80px" }}
        >
          <span className="text-xs font-medium text-biolum-teal uppercase tracking-[0.25em]"
            style={{ textShadow: "0 0 12px hsl(189 100% 50% / 0.4)" }}
          >
            Our Expertise
          </span>
          <h2 className="text-4xl md:text-5xl lg:text-7xl font-heading font-semibold mt-6 mb-8 tracking-tight text-foreground leading-tight">
            Engineered to scale.{" "}
            <span className="text-biolum-teal" style={{ textShadow: "0 0 25px hsl(189 100% 50% / 0.3)" }}>
              Designed to perform.
            </span>
          </h2>
          <p className="text-xl text-foreground/50 font-light max-w-2xl mx-auto">
            Comprehensive digital solutions that elevate your brand and drive measurable outcomes.
          </p>
        </motion.div>

        {/* Services Grid — specimen jar cards */}
        <ul className="grid grid-cols-1 gap-5 md:grid-cols-12 md:grid-rows-3 lg:gap-5 xl:max-h-[36rem] xl:grid-rows-2">
          {[
            {
              icon: Palette,
              title: "Brand Architecture",
              headline: "Iconic, memorable identities.",
              description: "We build authoritative brand systems — from core messaging to visual language — ensuring confident positioning in competitive markets.",
              area: "md:[grid-area:1/1/2/7] xl:[grid-area:1/1/2/5]",
            },
            {
              icon: Code,
              title: "Digital Platforms",
              headline: "High-performance web applications.",
              description: "Robust, scalable, and obsessively engineered digital products designed for speed, security, and exceptional user experience.",
              area: "md:[grid-area:1/7/2/13] xl:[grid-area:1/8/2/13]",
            },
            {
              icon: Megaphone,
              title: "Strategic Campaigns",
              headline: "Precision-targeted marketing.",
              description: "Data-driven advertising strategies built to acquire users, enhance lifetime value, and maximise return on ad spend.",
              area: "md:[grid-area:2/1/3/7] xl:[grid-area:2/1/3/5]",
            },
            {
              icon: Share2,
              title: "Growth & Social",
              headline: "Building audience momentum.",
              description: "Cultivating engaged communities and driving viral growth through intelligent, platform-native content strategies.",
              area: "md:[grid-area:2/7/3/13] xl:[grid-area:1/5/3/8]",
            },
            {
              icon: ChartBar,
              title: "Data & Analytics",
              headline: "Decisions backed by truth.",
              description: "Advanced tracking architectures and actionable intelligence that turn raw data into significant business leverage.",
              area: "md:[grid-area:3/1/4/13] xl:[grid-area:2/8/3/13]",
            },
          ].map((service, index) => {
            const color = SERVICE_COLORS[service.title];
            return (
              <motion.li
                key={index}
                className={`min-h-[15rem] list-none group relative h-full rounded-[1.5rem] p-px cursor-default ${service.area}`}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
                viewport={{ once: true, margin: "-60px" }}
              >
                {/* Animated biolum border */}
                <div
                  className="absolute inset-0 rounded-[1.5rem] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                  style={{ background: `radial-gradient(ellipse at 50% 0%, ${color}30 0%, transparent 70%)` }}
                />
                <div
                  className="absolute inset-0 rounded-[1.5rem] transition-all duration-500 pointer-events-none"
                  style={{
                    border: `1px solid ${color}15`,
                    boxShadow: `0 0 0 0 ${color}00`,
                  }}
                />

                <div className="relative flex h-full flex-col justify-between gap-5 overflow-hidden rounded-[1.4rem] glass-ocean p-8 transition-all duration-500 group-hover:bg-[hsl(213_80%_6%/0.65)]">
                  {/* Specimen glow spot — top right */}
                  <div
                    className="absolute top-0 right-0 w-40 h-40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none blur-2xl"
                    style={{ background: `radial-gradient(circle, ${color}22 0%, transparent 70%)` }}
                  />

                  {/* Particle dots inside jar */}
                  <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-[1.4rem]">
                    {[0,1,2].map(j => (
                      <motion.div
                        key={j}
                        className="absolute w-0.5 h-0.5 rounded-full opacity-0 group-hover:opacity-100"
                        style={{
                          background: color,
                          left: `${25 + j*25}%`,
                          top: `${40 + j*15}%`,
                          boxShadow: `0 0 4px ${color}`,
                        }}
                        animate={{ y: [0, -16, 0], opacity: [0, 0.8, 0] }}
                        transition={{ duration: 2.5 + j, repeat: Infinity, delay: j * 0.7 }}
                      />
                    ))}
                  </div>

                  <div className="relative flex flex-1 flex-col justify-between gap-4">
                    {/* Icon */}
                    <div
                      className="w-11 h-11 rounded-full border flex items-center justify-center transition-all duration-500 group-hover:scale-110"
                      style={{
                        borderColor: `${color}40`,
                        background: `${color}10`,
                        boxShadow: `0 0 0 0 ${color}00`,
                      }}
                    >
                      <service.icon
                        className="w-5 h-5 transition-all duration-500"
                        style={{ color }}
                      />
                    </div>

                    {/* Content */}
                    <div className="space-y-3">
                      <h3
                        className="text-xl font-heading font-semibold tracking-tight text-foreground/90 group-hover:text-foreground transition-all duration-300"
                        style={{}}
                      >
                        {service.title}
                      </h3>
                      <p
                        className="font-medium text-sm tracking-wide transition-colors duration-300"
                        style={{ color: `${color}cc` }}
                      >
                        {service.headline}
                      </p>
                      <p className="font-light text-foreground/45 leading-relaxed text-sm">
                        {service.description}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};

export default Services;
