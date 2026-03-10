import { motion } from "framer-motion";

const WhoWeAre = () => {
  const highlights = [
    "Award-Winning Creative Team",
    "Data-Driven Strategies",
    "ROI-Focused Approach"
  ];

  return (
    <section className="py-28 md:py-40 relative overflow-hidden">
      {/* Reef shimmer overlay */}
      <div
        className="absolute inset-0 z-0 pointer-events-none opacity-20"
        style={{
          backgroundImage: `radial-gradient(ellipse 60% 40% at 60% 40%, hsl(197 70% 22% / 0.6) 0%, transparent 70%),
                            radial-gradient(ellipse 40% 60% at 20% 70%, hsl(265 100% 65% / 0.08) 0%, transparent 70%)`,
        }}
      />

      <div className="container mx-auto px-6 lg:px-12 relative z-10">
        <div className="grid lg:grid-cols-2 gap-14 lg:gap-24 items-center">

          {/* Left Content */}
          <motion.div
            className="space-y-7"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            viewport={{ once: true, margin: "-100px" }}
          >
            <span className="inline-block text-xs font-medium text-biolum-teal uppercase tracking-[0.25em]"
              style={{ textShadow: "0 0 12px hsl(189 100% 50% / 0.4)" }}
            >
              Who We Are
            </span>

            <h2 className="text-4xl md:text-5xl lg:text-6xl font-heading font-semibold leading-tight text-foreground tracking-tight">
              A creative studio where strategy, design, and{" "}
              <span className="text-biolum-teal" style={{ textShadow: "0 0 30px hsl(189 100% 50% / 0.35)" }}>
                technology converge.
              </span>
            </h2>

            <p className="text-lg text-foreground/60 leading-relaxed font-light">
              We work with ambitious startups and global brands that want more than aesthetics — they demand{" "}
              <strong className="text-foreground font-medium">clarity, consistency, and scalable results</strong>.
            </p>

            <p className="text-lg text-foreground/55 leading-relaxed font-light">
              From iconic brand identities to high-performance web applications and data-driven campaigns — every project is approached with uncompromising precision.
            </p>

            {/* Highlights with biolum check */}
            <div className="space-y-4 pt-3">
              {[
                "Strategy-first creative thinking",
                "Design that communicates, not decorates",
                "Technology engineered for scale",
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-4">
                  <div
                    className="flex-shrink-0 w-5 h-5 rounded-full border border-biolum-teal/50 flex items-center justify-center"
                    style={{ boxShadow: "0 0 8px hsl(189 100% 50% / 0.3)" }}
                  >
                    <div className="w-2 h-2 rounded-full bg-biolum-teal" />
                  </div>
                  <span className="text-foreground/75 font-light">{item}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right — bioluminescent proof card */}
          <motion.div
            className="relative"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            viewport={{ once: true, margin: "-100px" }}
          >
            <div className="relative aspect-square rounded-3xl overflow-hidden glass-reef animate-biolum-glow">
              {/* Bioluminescent pulsing glow bg */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    "radial-gradient(ellipse 70% 70% at 50% 40%, hsl(189 100% 50% / 0.07) 0%, transparent 70%)",
                }}
              />
              {/* Coral SVG decoration */}
              <svg className="absolute bottom-0 left-0 right-0 w-full opacity-15" viewBox="0 0 400 120" fill="none">
                {[40,90,150,200,260,310,360].map((x, i) => (
                  <g key={i}>
                    <line x1={x} y1="120" x2={x} y2={120 - 30 - i*8} stroke="#00d4ff" strokeWidth="2"/>
                    {[-12,0,12].map((dx, j) => (
                      <line key={j} x1={x} y1={120 - 50 - i*6} x2={x+dx} y2={120 - 65 - i*6} stroke="#00d4ff" strokeWidth="1.2"/>
                    ))}
                  </g>
                ))}
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center p-12 text-center">
                <div
                  className="text-7xl md:text-8xl font-heading font-semibold text-biolum-teal mb-5 tracking-tighter"
                  style={{ textShadow: "0 0 40px hsl(189 100% 50% / 0.55), 0 0 80px hsl(189 100% 50% / 0.2)" }}
                >
                  100<span className="text-biolum-teal/45">%</span>
                </div>
                <div className="text-xl font-light text-foreground mb-5 tracking-wide">Client Satisfaction</div>
                <div className="w-10 h-px mb-6" style={{ background: "linear-gradient(90deg, transparent, hsl(189 100% 50% / 0.5), transparent)" }} />
                <p className="text-foreground/45 max-w-[260px] font-light leading-relaxed text-sm">
                  Long-term partnerships built on tangible business outcomes, not one-off deliverables.
                </p>
              </div>
            </div>
            {/* Outer glow */}
            <div className="absolute -inset-px rounded-3xl" style={{ boxShadow: "0 0 40px hsl(189 100% 50% / 0.08)" }} />
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default WhoWeAre;
