import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { MotionConfig } from 'motion/react'
import { useEffect } from 'react'
import { About } from './components/About'
import { Contact } from './components/Contact'
import { Experience } from './components/Experience'
import { Footer } from './components/Footer'
import { Hero } from './components/Hero'
import { Hud } from './components/Hud'
import { Life } from './components/Life'
import { Nav } from './components/Nav'
import { Projects } from './components/Projects'
import ClickSpark from './components/reactbits/ClickSpark'
import { Skills } from './components/Skills'
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion'

/** Inertial smooth scrolling (off under prefers-reduced-motion). */
function useSmoothScroll(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return
    const lenis = new Lenis({
      autoRaf: true,
      // Wheel: a light glide that keeps up with the wheel (a fixed 1.2 s ease
      // per notch felt sluggish). Touch keeps the phone's native scrolling.
      lerp: 0.14,
      wheelMultiplier: 1.1,
      // In-page anchors scroll smoothly; sections' scroll-margin-top keeps them below the fixed nav.
      anchors: true,
      // Let dialogs and the mobile menu scroll natively.
      prevent: (node) => !!node.closest?.('dialog, #mobile-menu'),
    })
    return () => lenis.destroy()
  }, [enabled])
}

export default function App() {
  const reduce = usePrefersReducedMotion()
  useSmoothScroll(!reduce)

  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-fg focus:px-4 focus:py-2 focus:text-ink-950"
      >
        Skip to content
      </a>
      <Nav />
      {/* React Bits ClickSpark: a small ember burst on click. Wraps page content
          only, so the fixed Nav and HUD stay outside its stacking context. */}
      <ClickSpark
        sparkColor={['#e0794f', '#edeae6']}
        sparkCount={7}
        sparkRadius={22}
        sparkSize={9}
        sparkWidth={1.5}
        duration={420}
        disabled={reduce}
      >
        <main id="main" tabIndex={-1} className="outline-none">
          <Hero />
          {/* Content sheet: rises over the last frame of the pinned hero. */}
          <div
            className={
              reduce
                ? 'relative'
                : 'relative z-10 -mt-[100svh] bg-[linear-gradient(to_bottom,transparent,var(--color-ink-950)_30svh)] pt-[22svh]'
            }
          >
            <About />
            <Experience />
            <Projects />
            <Skills />
            <Life />
            <Contact />
          </div>
        </main>
        <Footer />
      </ClickSpark>
      <Hud />
      <div className="grain" aria-hidden="true" />
    </MotionConfig>
  )
}
