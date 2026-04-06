import { lazy, Suspense } from "react";
import Hero from "@/components/Hero";

// Lazy load all below-the-fold sections
const WhoWeAre       = lazy(() => import("@/components/WhoWeAre"));
const Services       = lazy(() => import("@/components/Services"));
const WorkSamples    = lazy(() => import("@/components/WorkSamples"));
const ClientsMarquee = lazy(() => import("@/components/ClientsMarquee"));
const Team           = lazy(() => import("@/components/Team"));
const ContactCTA     = lazy(() => import("@/components/ContactCTA"));

/**
 * Index — Normal document flow over the fixed 3D canvas.
 *
 * The canvas is position:fixed (z=0) — always visible.
 * Content sections are position:relative (z=10) — scroll normally over it.
 * Each section has a semi-transparent glass-panel background so the ocean
 * shows through.
 *
 * Camera movement is driven by scrollYProgress (0→1) across the full page.
 * Total page height ~700vh gives enough scroll travel for the full dive.
 */
const Index = () => {
  return (
    <>
      {/* Hero — full viewport, sticky so the ocean surface stays visible */}
      <Hero />

      {/* ── Spacer: Zone transition — camera enters water ──────────────────
          80vh of "nothing" so user sees the water crossing before content */}
      <div style={{ height: "80vh" }} />

      {/* ── Zone 1: Shallow reef — Who We Are ─────────────────────────────── */}
      <section className="relative z-10 py-24">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="glass-panel p-8 lg:p-14">
            <Suspense fallback={null}>
              <WhoWeAre />
            </Suspense>
          </div>
        </div>
      </section>

      {/* ── Zone 1-2 transition spacer ──────────────────────────────────────── */}
      <div style={{ height: "40vh" }} />

      {/* ── Zone 2: Mid depth — Services ──────────────────────────────────── */}
      <section className="relative z-10 py-24">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="glass-panel p-8 lg:p-14">
            <Suspense fallback={null}>
              <Services />
            </Suspense>
          </div>
        </div>
      </section>

      {/* ── Zone 2-3 transition spacer ──────────────────────────────────────── */}
      <div style={{ height: "40vh" }} />

      {/* ── Zone 3: Deep ocean — Work Samples ─────────────────────────────── */}
      <section className="relative z-10 py-24">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="glass-panel p-8 lg:p-14">
            <Suspense fallback={null}>
              <WorkSamples />
            </Suspense>
          </div>
        </div>
      </section>

      {/* ── Zone 3: Team ──────────────────────────────────────────────────── */}
      <section className="relative z-10 py-16">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="glass-panel p-8 lg:p-14">
            <Suspense fallback={null}>
              <Team />
            </Suspense>
          </div>
        </div>
      </section>

      {/* ── Zone 3: Clients ───────────────────────────────────────────────── */}
      <section className="relative z-10 py-16">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="glass-panel p-8 lg:p-12">
            <Suspense fallback={null}>
              <ClientsMarquee />
            </Suspense>
          </div>
        </div>
      </section>

      {/* ── Zone 3-4 transition spacer — deep dive into the abyss ─────────── */}
      <div style={{ height: "120vh" }} />

      {/* ── Zone 4: Abyss — Octopus encounter header ──────────────────────── */}
      {/* Pointer-events none + transparent so the 3D octopus is the hero */}
      <section className="relative z-10 py-16 pointer-events-none select-none">
        <div className="container mx-auto px-6 lg:px-12 text-center">
          <p className="text-xs uppercase tracking-[0.4em] mb-4 text-purple-400/60">
            — Depth: Ocean Floor —
          </p>
          <h2
            className="text-4xl md:text-6xl font-heading font-semibold mb-6"
            style={{
              color: "hsl(265 100% 75%)",
              textShadow: "0 0 40px hsl(265 100% 65% / 0.5), 0 0 100px hsl(265 100% 65% / 0.2)",
            }}
          >
            Something Stirs Below
          </h2>
          <p className="text-base text-foreground/35 font-light max-w-md mx-auto">
            You've reached the deep. The octopus has been here all along.
          </p>
        </div>
      </section>

      {/* ── Extra scroll room so camera fully descends before Contact ──────── */}
      <div style={{ height: "80vh" }} />

      {/* ── Zone 4: Contact — no opaque background so octopus shows through ── */}
      <section className="relative z-10 pb-24">
        <div className="container mx-auto px-6 lg:px-12">
          {/* No glass-panel here — octopus tentacles bleed through the section */}
          <Suspense fallback={null}>
            <ContactCTA />
          </Suspense>
        </div>
      </section>

    </>
  );
};

export default Index;
