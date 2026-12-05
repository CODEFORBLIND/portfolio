# Chelsi Jain | Interactive Developer Portfolio

> **AI/ML Engineer • Agentic Workflows**

Welcome to the source code of my digital workspace. This repository houses my interactive developer portfolio, engineered to reflect my focus on intelligent systems, neural architectures, and agentic workflows.

## Architecture: Raw Data to Signal

Instead of a static background, this portfolio features a GPU-accelerated **3D Particle Pipeline** built with React Three Fiber and custom GLSL shaders, visualizing the transformation of unstructured data into organized systems.

- **Custom GLSL Particle Stream:** 3,000 particles computed entirely on the GPU via custom vertex and fragment shaders, ensuring smooth 60fps performance.
- **Funnel & Branching Tendrils:** As you scroll, an unlabelled scatter cloud funnels through a central pinch-point and branches along cubic Bézier curves into distinct geometric structures—a sphere, crescent, ring, and grid—representing Education, Experience, Projects, and Leadership.
- **Sticky Horizontal Scroll & DOM Sync:** Powered by Framer Motion (`useScroll`, `useTransform`) and a `ResizeObserver` layout pipeline that dynamically maps DOM section centers to WebGL camera and shader uniforms across screen sizes.
- **Interactive UI & Terminal HUD:** Features a monochrome technical HUD, cursor-reactive glassmorphic cards, and live interactive previews (including VAPT log decryption and real-time BPE subword tokenization).

## Tech Stack

- **Framework:** Next.js (App Router, Turbopack)
- **Language:** TypeScript
- **3D Graphics & Shaders:** Three.js, React Three Fiber (`@react-three/fiber`), Custom GLSL
- **Animation:** Framer Motion (Scroll-linked transforms & spring damping)
- **Styling:** Tailwind CSS

## Local Development

The core Next.js application is isolated within the `ui/` directory.

```bash
# 1. Clone the repository
git clone [https://github.com/CODEFORBLIND/portfolio.git](https://github.com/CODEFORBLIND/portfolio.git)

# 2. Navigate to the UI directory
cd portfolio/ui

# 3. Install dependencies
npm install

# 4. Initiate the local server
npm run dev

```

Open [http://localhost:3000](http://localhost:3000) to view the WebGL scene locally.

## Info

* **Resume:** [View / Download Resume](https://www.google.com/search?q=./ui/public/Resume_new_final.pdf)

## Connect

* **LinkedIn:** [Chelsi Jain](https://www.linkedin.com/in/chelsi-jain-978211321)

---

*SYS.INIT // v2.0.26 // STATUS: ONLINE*

```

```
