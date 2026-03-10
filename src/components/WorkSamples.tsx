import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const FILTER_LABELS: Record<string, string> = {
  all: "All",
  branding: "Branding",
  web: "Web",
  advertising: "Advertising",
  social: "Social",
};

const CARD_COLORS = [
  "hsl(189 100% 50% / 0.12)",
  "hsl(265 100% 65% / 0.1)",
  "hsl(152 100% 50% / 0.1)",
  "hsl(210 100% 62% / 0.1)",
  "hsl(15 100% 65% / 0.1)",
  "hsl(189 100% 50% / 0.08)",
];

const GLOW_COLORS = [
  "hsl(189 100% 50%)",
  "hsl(265 100% 65%)",
  "hsl(152 100% 50%)",
  "hsl(210 100% 62%)",
  "hsl(15  100% 65%)",
  "hsl(189 100% 50%)",
];

const WorkSamples = () => {
  const [filter, setFilter] = useState("all");

  const categories = ["all", "branding", "web", "advertising", "social"];

  const projects = [
    { id: 1, title: "Brand Identity Design",  category: "branding",    tagline: "Visual identity system" },
    { id: 2, title: "E-commerce Platform",    category: "web",         tagline: "Headless storefront" },
    { id: 3, title: "Digital Campaign",        category: "advertising", tagline: "Paid media strategy" },
    { id: 4, title: "Social Media Strategy",  category: "social",      tagline: "Community growth" },
    { id: 5, title: "Corporate Website",      category: "web",         tagline: "High-performance site" },
    { id: 6, title: "Brand Guidelines",       category: "branding",    tagline: "Design system" },
  ];

  const filtered = filter === "all" ? projects : projects.filter(p => p.category === filter);

  return (
    <section id="work" className="py-28 md:py-40 relative overflow-hidden">
      {/* Deep ocean bg */}
      <div className="absolute inset-0 z-0 pointer-events-none"
        style={{ background: "radial-gradient(ellipse 70% 50% at 50% 80%, hsl(213 85% 5% / 0.95) 0%, transparent 80%)" }}
      />

      <div className="container mx-auto px-6 lg:px-12 relative z-10">
        {/* Header */}
        <motion.div
          className="text-center max-w-3xl mx-auto mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          viewport={{ once: true, margin: "-80px" }}
        >
          <span className="text-xs font-medium text-biolum-teal uppercase tracking-[0.25em]"
            style={{ textShadow: "0 0 12px hsl(189 100% 50% / 0.4)" }}
          >
            Portfolio
          </span>
          <h2 className="text-4xl md:text-5xl lg:text-7xl font-heading font-semibold mt-5 mb-6 tracking-tight text-foreground">
            Selected Work
          </h2>
          <p className="text-lg text-foreground/45 font-light">
            Deep-sea discoveries — curated specimens from our finest work.
          </p>
        </motion.div>

        {/* Sonar filter buttons */}
        <div className="flex flex-wrap justify-center gap-3 mb-14">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`relative px-5 py-2 rounded-full text-sm font-medium tracking-wide transition-all duration-300 overflow-hidden group ${
                filter === cat
                  ? "text-background"
                  : "text-foreground/55 hover:text-biolum-teal border border-biolum-teal/20 hover:border-biolum-teal/50"
              }`}
            >
              {filter === cat && (
                <span
                  className="absolute inset-0 rounded-full"
                  style={{ background: "hsl(189 100% 50%)", boxShadow: "0 0 16px hsl(189 100% 50% / 0.5)" }}
                />
              )}
              {filter === cat && (
                <span className="absolute inset-0 rounded-full animate-sonar opacity-0"
                  style={{ border: "1px solid hsl(189 100% 50% / 0.6)" }}
                />
              )}
              <span className="relative z-10">{FILTER_LABELS[cat]}</span>
            </button>
          ))}
        </div>

        {/* Projects grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
          <AnimatePresence mode="popLayout">
            {filtered.map((project, index) => {
              const glowColor = GLOW_COLORS[(project.id - 1) % GLOW_COLORS.length];
              const bgColor   = CARD_COLORS[(project.id - 1) % CARD_COLORS.length];
              return (
                <motion.div
                  key={project.id}
                  layout
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.88 }}
                  transition={{ duration: 0.4, delay: index * 0.06 }}
                  className="group relative cursor-pointer"
                >
                  <div
                    className="relative aspect-[4/3] rounded-2xl overflow-hidden glass-ocean transition-all duration-500"
                    style={{ background: bgColor }}
                  >
                    {/* Biolum creature expanding on hover */}
                    <div
                      className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                      style={{
                        background: `radial-gradient(ellipse 60% 80% at 50% 80%, ${glowColor}18 0%, transparent 70%)`,
                      }}
                    />

                    {/* Specimen label border glow */}
                    <div
                      className="absolute inset-0 rounded-2xl transition-all duration-500 opacity-0 group-hover:opacity-100"
                      style={{ boxShadow: `inset 0 0 0 1px ${glowColor}30, 0 0 30px ${glowColor}15` }}
                    />

                    {/* Gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/30 to-transparent" />

                    {/* Content */}
                    <div className="absolute inset-0 flex flex-col justify-end p-7 translate-y-2 group-hover:translate-y-0 transition-transform duration-500 ease-out">
                      <span
                        className="text-[10px] font-medium uppercase tracking-[0.25em] mb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-400"
                        style={{ color: glowColor }}
                      >
                        {project.tagline}
                      </span>
                      <h3 className="text-xl font-heading font-semibold text-foreground/95">
                        {project.title}
                      </h3>
                      {/* Biolum underline expands */}
                      <div
                        className="w-0 group-hover:w-10 h-px mt-3 transition-all duration-500 ease-out"
                        style={{ background: glowColor, boxShadow: `0 0 6px ${glowColor}` }}
                      />
                    </div>

                    {/* Category chip */}
                    <div
                      className="absolute top-4 left-4 px-2.5 py-1 rounded-full text-[10px] font-medium uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                      style={{
                        background: `${glowColor}15`,
                        border: `1px solid ${glowColor}30`,
                        color: glowColor,
                      }}
                    >
                      {project.category}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* CTA */}
        <div className="text-center mt-20">
          <Button
            asChild
            size="lg"
            variant="outline"
            className="border-biolum-teal/35 text-foreground/60 hover:text-biolum-teal hover:border-biolum-teal/60 hover:bg-biolum-teal/5 rounded-full px-10 font-light"
          >
            <Link to="/work">View All Projects</Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default WorkSamples;

