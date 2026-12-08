/** A short confetti burst from both bottom corners, drawn on a temporary canvas. No dependency. */

const PARTICLES_PER_SIDE = 80;
const DURATION_MS = 2800;
const GRAVITY = 0.32;
const AIR_DRAG = 0.985;
const MIN_SPEED = 11;
const SPEED_RANGE = 9;
/** Launch angle from straight up, in radians; each side aims towards the centre. */
const MIN_ANGLE = 0.25;
const ANGLE_RANGE = 0.45;
const FADE_START_RATIO = 0.7;
const CANVAS_Z_INDEX = "60";
const COLORS = ["#4f5df0", "#8b93ff", "#f5a524", "#ff7a59", "#17c964", "#f31260", "#ffffff"];

interface Particle {
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  rotation: number;
  spin: number;
  width: number;
  height: number;
  color: string;
}

function createParticles(width: number, height: number): Particle[] {
  return [0, width].flatMap((originX) => {
    const direction = originX === 0 ? 1 : -1;
    return Array.from({ length: PARTICLES_PER_SIDE }, () => {
      const angle = MIN_ANGLE + Math.random() * ANGLE_RANGE;
      const speed = MIN_SPEED + Math.random() * SPEED_RANGE;
      return {
        x: originX,
        y: height,
        velocityX: Math.sin(angle) * speed * direction,
        velocityY: -Math.cos(angle) * speed * (height / 800 + 0.6),
        rotation: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 0.3,
        width: 6 + Math.random() * 6,
        height: 3 + Math.random() * 4,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      };
    });
  });
}

export function launchConfetti(): void {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) return;

  const pixelRatio = window.devicePixelRatio || 1;
  const { innerWidth: width, innerHeight: height } = window;
  canvas.width = width * pixelRatio;
  canvas.height = height * pixelRatio;
  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: "100%",
    height: "100%",
    pointerEvents: "none",
    zIndex: CANVAS_Z_INDEX,
  });
  canvas.setAttribute("aria-hidden", "true");
  context.scale(pixelRatio, pixelRatio);
  document.body.appendChild(canvas);

  const particles = createParticles(width, height);
  const startTime = performance.now();

  const drawFrame = (now: number) => {
    const elapsed = now - startTime;
    if (elapsed >= DURATION_MS) {
      canvas.remove();
      return;
    }

    const fadeProgress = (elapsed / DURATION_MS - FADE_START_RATIO) / (1 - FADE_START_RATIO);
    context.clearRect(0, 0, width, height);
    context.globalAlpha = Math.min(1, Math.max(0, 1 - fadeProgress));

    for (const particle of particles) {
      particle.velocityX *= AIR_DRAG;
      particle.velocityY = particle.velocityY * AIR_DRAG + GRAVITY;
      particle.x += particle.velocityX;
      particle.y += particle.velocityY;
      particle.rotation += particle.spin;

      context.save();
      context.translate(particle.x, particle.y);
      context.rotate(particle.rotation);
      context.fillStyle = particle.color;
      context.fillRect(-particle.width / 2, -particle.height / 2, particle.width, particle.height);
      context.restore();
    }

    requestAnimationFrame(drawFrame);
  };

  requestAnimationFrame(drawFrame);
}
