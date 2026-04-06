import { Outlet, useLocation } from "react-router-dom";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { DepthProvider } from "@/context/DepthProvider";
import { useEffect, Component, ReactNode } from "react";
import { useLenis } from "@/hooks/useLenis";
import OceanCanvas from "@/components/ocean/OceanCanvas";
import CursorRipple from "@/components/ocean/CursorRipple";

// Prevents WebGL/R3F errors from crashing the whole page
class CanvasErrorBoundary extends Component<{ children: ReactNode }, { crashed: boolean }> {
  state = { crashed: false };
  static getDerivedStateFromError() { return { crashed: true }; }
  componentDidCatch(err: Error) { console.warn("[OceanCanvas] WebGL error caught:", err.message); }
  render() { return this.state.crashed ? null : this.props.children; }
}

const OceanLayout = () => {
    useLenis();
    return null;
};

const MainLayout = () => {
    const { pathname } = useLocation();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);

    const isHome = pathname === "/";

    return (
        <DepthProvider>
            {/* Smooth scroll */}
            <OceanLayout />

            {/* Custom cursor — desktop only */}
            <CursorRipple />

            {/* Fixed fullscreen Three.js ocean (home page only) */}
            {isHome && (
                <CanvasErrorBoundary>
                    <OceanCanvas />
                </CanvasErrorBoundary>
            )}

            {/* SurfaceTouchOverlay merged into CursorRipple */}

            <div className="relative z-10 min-h-screen flex flex-col">
                <Navigation />

                <main className="flex-grow">
                    <Outlet />
                </main>

                <Footer />
            </div>

            {/* Depth meter removed — zone storytelling is visual now */}
        </DepthProvider>
    );
};

export default MainLayout;

