import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, useTransform } from "framer-motion";
import { useDepth } from "@/context/DepthProvider";
import { Link } from "react-router-dom";

// Pre-calculated bubble configs — stable values, not recalculated on each render
const BUBBLES = [
  { size: 8,  delay: 0,   x: 15, travel: 440 },
  { size: 14, delay: 1.2, x: 35, travel: 510 },
  { size: 6,  delay: 2.5, x: 55, travel: 380 },
  { size: 10, delay: 0.7, x: 72, travel: 460 },
  { size: 5,  delay: 3.1, x: 85, travel: 490 },
  { size: 12, delay: 1.8, x: 22, travel: 420 },
];

// Decorative animated bubble
const Bubble = ({ size, delay, x, travel }: { size: number; delay: number; x: number; travel: number }) => (
  <motion.div
    className="absolute rounded-full border border-biolum-teal/30 bg-biolum-teal/5 pointer-events-none"
    style={{ width: size, height: size, left: `${x}%`, bottom: "10%" }}
    animate={{ y: [0, -travel], opacity: [0, 0.6, 0] }}
    transition={{ duration: 4 + delay * 0.4, delay, repeat: Infinity, ease: "easeOut" }}
  />
);

const Hero = () => {
  const { depth } = useDepth();

  // Content fades / rises as user scrolls away
  const textOpacity = useTransform(depth, [0, 0.22], [1, 0]);
  const parallaxY   = useTransform(depth, [0, 0.22], [0, 55]);

  return (
    <section
      id="home"
      className="relative min-h-[100dvh] w-full flex items-center justify-center overflow-hidden"
    >
      {/* Translucent caustic shimmer — sits on top of R3F canvas */}
      <div
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 70% 50% at 50% 30%, hsl(189 100% 50% / 0.05) 0%, transparent 70%)",
        }}
      />

      {/* Rising bubbles decor */}
      {BUBBLES.map((b, i) => (
        <Bubble key={i} {...b} />
      ))}

      {/* Main content */}
      <motion.div
        className="relative z-10 container mx-auto px-6 lg:px-12 pt-24"
        style={{ y: parallaxY, opacity: textOpacity, willChange: "transform, opacity" }}
      >
        <div className="max-w-5xl mx-auto text-center">

          {/* Badge */}
          <motion.div
            className="text-mask mb-10 inline-block"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
          >
            <div className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full glass-ocean border-biolum/15">
              {/* Mini octopus SVG */}
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <ellipse cx="8" cy="6" rx="4" ry="5" fill="#1a0530" stroke="#00d4ff" strokeWidth="0.7"/>
                <circle cx="6.2" cy="5" r="1" fill="#00d4ff"/>
                <circle cx="9.8" cy="5" r="1" fill="#00d4ff"/>
                {[0,1,2,3,4,5,6,7].map(i => {
                  const a = (i/8)*Math.PI*2 - Math.PI/2;
                  return <path key={i} d={`M ${8+Math.cos(a)*4} ${10+Math.sin(a)*0.6} Q ${8+Math.cos(a)*6} ${13} ${8+Math.cos(a)*7} ${14}`} stroke="#00d4ff" strokeWidth="0.7" strokeLinecap="round" fill="none" opacity="0.6"/>;
                })}
              </svg>
              <span className="text-xs font-medium tracking-[0.22em] text-biolum-teal uppercase">
                Premium Digital Agency
              </span>
            </div>
          </motion.div>

          {/* Headline */}
          <h1 className="text-6xl md:text-8xl lg:text-[8rem] font-heading font-semibold mb-6 leading-[1.0] tracking-tighter">
            <span className="text-mask inline-block pb-1">
              <motion.span
                className="block text-foreground"
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                transition={{ duration: 1, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
              >
                We Build
              </motion.span>
            </span>
            <br />
            <span className="text-mask inline-block">
              <motion.span
                className="block"
                style={{ color: "hsl(189 100% 50%)", textShadow: "0 0 40px hsl(189 100% 50% / 0.4), 0 0 80px hsl(189 100% 50% / 0.15)" }}
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                transition={{ duration: 1, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
              >
                Digital Worlds
              </motion.span>
            </span>
          </h1>

          {/* Rotating subheadline */}
          <motion.div
            className="mb-14"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.65 }}
          >
            <div className="h-8 md:h-11 overflow-hidden">
              <motion.div
                animate={{ y: [0, "-33.33%", "-66.66%", 0] }}
                transition={{ duration: 9, repeat: Infinity, times: [0, 0.33, 0.66, 1], ease: "circInOut" }}
                className="flex flex-col items-center"
              >
                <p className="text-lg md:text-xl text-foreground/55 font-light h-11 flex items-center">
                  Brands that cut through the noise.
                </p>
                <p className="text-lg md:text-xl text-foreground/55 font-light h-11 flex items-center">
                  Experiences that live in the deep.
                </p>
                <p className="text-lg md:text-xl text-foreground/55 font-light h-11 flex items-center">
                  Strategies engineered to scale.
                </p>
              </motion.div>
            </div>
          </motion.div>

          {/* CTAs */}
          <motion.div
            className="flex flex-col sm:flex-row gap-5 justify-center items-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
          >
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="relative group">
              {/* Glow halo */}
              <div className="absolute -inset-1 rounded-full bg-biolum-teal/20 blur-xl group-hover:bg-biolum-teal/35 transition-all duration-500" />
              <Button
                asChild
                size="lg"
                className="relative bg-biolum-teal text-background hover:bg-biolum-cyan font-semibold px-8 py-6 rounded-full text-base"
                style={{ boxShadow: "0 0 24px hsl(189 100% 50% / 0.35)" }}
              >
                <Link to="/start-project">
                  <span>Start Your Project</span>
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
            </motion.div>

            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-biolum-teal/35 text-foreground/70 hover:text-biolum-teal hover:border-biolum-teal/60 hover:bg-biolum-teal/5 px-8 py-6 rounded-full text-base backdrop-blur-sm"
              >
                <Link to="/work">View Our Work</Link>
              </Button>
            </motion.div>
          </motion.div>

          {/* Stats bar */}
          <motion.div
            className="mt-24 pt-10 border-t border-biolum-teal/10 grid grid-cols-2 lg:grid-cols-4 gap-8 max-w-3xl mx-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.9 }}
          >
            {[
              { label: "Projects Delivered", value: "150+" },
              { label: "Client Satisfaction", value: "99%" },
              { label: "Global Partners",     value: "50+" },
              { label: "Industry Awards",     value: "12" },
            ].map((stat, i) => (
              <div key={i} className="text-center group">
                <div
                  className="text-3xl font-heading font-semibold text-biolum-teal mb-2 transition-all duration-300 group-hover:scale-110 inline-block"
                  style={{ textShadow: "0 0 20px hsl(189 100% 50% / 0.5)" }}
                >
                  {stat.value}
                </div>
                <div className="text-xs text-foreground/40 uppercase tracking-widest">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </motion.div>

      {/* Scroll indicator — bubble floating up */}
      <motion.div
        className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-3"
        style={{ opacity: useTransform(depth, [0, 0.12], [1, 0]) }}
      >
        <span className="text-[9px] uppercase tracking-[0.35em] text-biolum-teal/50">Dive In</span>
        <motion.div
          className="w-4 h-4 rounded-full border border-biolum-teal/50 bg-biolum-teal/8"
          animate={{ y: [0, -18, 0], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.div>
    </section>
  );
};

export default Hero;
