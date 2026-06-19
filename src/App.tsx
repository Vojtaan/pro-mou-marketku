import { useState, useEffect, useRef } from 'react';
import { Heart, Sparkles, Gift, Clock, RefreshCw } from 'lucide-react';

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  type: 'heart' | 'petal';
  size: number;
  rotation: number;
  rotationSpeed: number;
  color: string;
}

interface Bubble {
  id: string;
  text: string;
  x: number;
  y: number;
  duration: number;
  isPopped: boolean;
  spawnTime: number;
  isFadingOut: boolean;
}

const BUBBLE_TEXTS = [
  "Miluju tvůj krásný úsměv 🥰", "Jsi moje všechno 🌍", "Jsi ta nejlepší osůbka ❤️", 
  "Děláš mě šťastným 🌸", "Moje nejoblíbenější část dne jsi ty ☀️", "Děkuju za to, že jsi 💖",
  "Můj nejkrásnější měsíc ✨", "Miluju tvoje očka 👀", "S tebou je svět hezčí 🌟", 
  "Jsi můj splněný sen 🌙", "Miluju tvůj smích 😂", "Nemůžu se tě nabažit 🤤", 
  "Jsi moje štěstí 🍀", "Každý den tě miluju víc ❤️", "Jsi moje sluníčko 🌞", 
  "Znamenáš pro mě všechno 💎", "Miluju tvoje objetí 🤗", "Jsi nejkrásnější pod sluncem 🌹", 
  "Děláš ze mě lepšího člověka 🕊️", "Miluju trávit čas s tebou ⏳", "S tebou dává všechno smysl 🧩", 
  "Tvoje pusy jsou nejlepší 💋", "Jsi moje princezna 👑", "Miluju tvůj hlas 🎵", 
  "Cítím se s tebou tak úžasně 🥰", "Jsi to nejlepší, co mě potkalo 🎁", "Máš to nejlepší srdce ❤️", 
  "Chci s tebou být napořád ♾️", "Jsi moje dokonalost 🤌", "Rozbušíš mi srdce pokaždé 💓",
  "S tebou se cítím v bezpečí 🛡️", "Miluju tvoji vůni 🌸", "Jsi můj poklad 💎",
  "Hřeješ mě u srdce 🔥", "Nedokážu na tebe přestat myslet 💭", "S tebou je i pondělí fajn ☕",
  "Jsi moje opora ⚓", "Zbožňuju tvoje nápady 💡", "Děláš můj život barevnější 🎨",
  "Miluju naše společné chvíle 🥂", "Jsi moje radost 🎈", "S tebou chci zažít všechno ✈️",
  "Jsi střed mého vesmíru 🪐", "Každá vteřina s tebou stojí za to ⏱️", "Miluju tě od hlavy až k patě 🥰",
  "Jsi úžasná taková, jaká jsi ✨", "Můj domov je tam, kde jsi ty 🏡", "Jsi můj anděl 👼",
  "Nikdy tě nechci ztratit 🔒", "Děláš ze mě toho nejšťastnějšího kluka 🤴"
];

// Helper to draw a single custom 3D petal rose
function drawRose(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.save();
  
  // Outer glowing aura of the flower
  const shadowGrad = ctx.createRadialGradient(x, y, r * 0.1, x, y, r * 1.3);
  shadowGrad.addColorStop(0, 'rgba(235, 15, 63, 0.25)');
  shadowGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = shadowGrad;
  ctx.beginPath();
  ctx.arc(x, y, r * 1.3, 0, Math.PI * 2);
  ctx.fill();

  // Majestic velvet red-rose gradient
  const grad = ctx.createRadialGradient(x - r / 4, y - r / 4, r / 8, x, y, r);
  grad.addColorStop(0, '#ff4d6d');   // bright rose red
  grad.addColorStop(0.3, '#ff0f3f'); // rich crimson
  grad.addColorStop(0.8, '#a2001d'); // velvety dark red
  grad.addColorStop(1, '#50000a');   // deep shadow
  
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  // Spiral grooves / cuts with background color (#0a0205) for highly stylized 3D petal effects
  ctx.strokeStyle = '#0a0205';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  
  // Tight spiral inside center of the rose
  ctx.beginPath();
  for (let theta = 0; theta < Math.PI * 4.5; theta += 0.1) {
    const scale = 0.18 + (theta / (Math.PI * 4.5)) * 0.75;
    const px = x + Math.cos(theta) * r * scale;
    const py = y + Math.sin(theta) * r * scale;
    if (theta === 0) {
      ctx.moveTo(px, py);
    } else {
      ctx.lineTo(px, py);
    }
  }
  ctx.stroke();

  // Additional petal overlap arcs for lush fullness
  ctx.beginPath();
  ctx.arc(x, y, r * 0.9, -0.2, 1.8);
  ctx.moveTo(x + r * 0.9 * Math.cos(2.2), y + r * 0.9 * Math.sin(2.2));
  ctx.arc(x, y, r * 0.9, 2.2, 4.2);
  ctx.moveTo(x + r * 0.9 * Math.cos(4.6), y + r * 0.9 * Math.sin(4.6));
  ctx.arc(x, y, r * 0.9, 4.6, 6.0);

  ctx.moveTo(x + r * 0.6 * Math.cos(0.5), y + r * 0.6 * Math.sin(0.5));
  ctx.arc(x, y, r * 0.6, 0.5, 3.0);
  ctx.moveTo(x + r * 0.6 * Math.cos(3.5), y + r * 0.6 * Math.sin(3.5));
  ctx.arc(x, y, r * 0.6, 3.5, 5.8);
  
  ctx.stroke();

  // Gorgeous highlight for a volumetric glimmer
  ctx.strokeStyle = 'rgba(255, 180, 190, 0.35)'; 
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x - r / 6, y - r / 6, r * 0.45, 1.6, 3.8);
  ctx.stroke();

  ctx.restore();
}

// Draw forest green stems and leaves
function drawLeaf(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  const leafGrad = ctx.createLinearGradient(-15, 0, 15, 0);
  leafGrad.addColorStop(0, '#2b9348');
  leafGrad.addColorStop(1, '#0b3c10');

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(15, -12, 28, 0);
  ctx.quadraticCurveTo(15, 12, 0, 0);
  ctx.fillStyle = leafGrad;
  ctx.fill();

  // Vein
  ctx.strokeStyle = '#38b000';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(24, 0);
  ctx.stroke();

  ctx.restore();
}

function drawStemsAndLeaves(ctx: CanvasRenderingContext2D) {
  ctx.save();
  
  const stemGrad = ctx.createLinearGradient(170, 150, 170, 480);
  stemGrad.addColorStop(0, '#38b000');
  stemGrad.addColorStop(0.5, '#007200');
  stemGrad.addColorStop(1, '#004b23');

  ctx.strokeStyle = stemGrad;
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';

  const roses = [
    { x: 170, y: 160 },
    { x: 120, y: 210 },
    { x: 220, y: 210 },
    { x: 170, y: 235 },
    { x: 105, y: 285 },
    { x: 170, y: 310 },
    { x: 235, y: 285 }
  ];

  // Draw natural stems cascading from bottom crossing point to flower buds
  roses.forEach(p => {
    ctx.beginPath();
    ctx.moveTo(170, 430);
    const ctrlX = 170 + (p.x - 170) * 0.65;
    const ctrlY = 320;
    ctx.quadraticCurveTo(ctrlX, ctrlY, p.x, p.y + 10);
    ctx.stroke();

    // Draw leaf attached along the stems
    const leafX = (170 + p.x) / 2;
    const leafY = (430 + p.y) / 2 + 10;
    drawLeaf(ctx, leafX, leafY, p.x < 170 ? -Math.PI / 4.5 : Math.PI / 4.5);
  });

  ctx.restore();
}

// Draw big shiny red satin ribbon bow
function drawBow(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  ctx.save();
  
  // Left large loop
  const leftGrad = ctx.createRadialGradient(cx - 32, cy - 12, 4, cx - 32, cy - 12, 45);
  leftGrad.addColorStop(0, '#ff3355');
  leftGrad.addColorStop(0.7, '#cc0020');
  leftGrad.addColorStop(1, '#550005');
  
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.bezierCurveTo(cx - 55, cy - 45, cx - 85, cy + 12, cx, cy + 12);
  ctx.fillStyle = leftGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 204, 213, 0.5)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Right large loop
  const rightGrad = ctx.createRadialGradient(cx + 32, cy - 12, 4, cx + 32, cy - 12, 45);
  rightGrad.addColorStop(0, '#ff3355');
  rightGrad.addColorStop(0.7, '#cc0020');
  rightGrad.addColorStop(1, '#550005');

  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.bezierCurveTo(cx + 55, cy - 45, cx + 85, cy + 12, cx, cy + 12);
  ctx.fillStyle = rightGrad;
  ctx.fill();
  ctx.stroke();

  // Loop inner cuts for depth
  ctx.strokeStyle = '#3a0201';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 2);
  ctx.quadraticCurveTo(cx - 40, cy - 10, cx - 45, cy + 5);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx, cy + 2);
  ctx.quadraticCurveTo(cx + 40, cy - 10, cx + 45, cy + 5);
  ctx.stroke();

  // Bow ribbon tails
  ctx.fillStyle = '#990012';
  
  ctx.beginPath();
  ctx.moveTo(cx - 8, cy + 8);
  ctx.bezierCurveTo(cx - 35, cy + 55, cx - 25, cy + 85, cx - 42, cy + 105);
  ctx.lineTo(cx - 20, cy + 85);
  ctx.lineTo(cx, cy + 8);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(cx + 8, cy + 8);
  ctx.bezierCurveTo(cx + 35, cy + 55, cx + 25, cy + 85, cx + 42, cy + 105);
  ctx.lineTo(cx + 20, cy + 85);
  ctx.lineTo(cx, cy + 8);
  ctx.fill();

  // Elegant gold borders on tails
  ctx.strokeStyle = 'rgba(255, 185, 0, 0.3)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Shiny center knot
  const knotGrad = ctx.createRadialGradient(cx, cy + 4, 2, cx, cy + 4, 15);
  knotGrad.addColorStop(0, '#ff6b84');
  knotGrad.addColorStop(0.6, '#cf0024');
  knotGrad.addColorStop(1, '#3d0004');
  
  ctx.beginPath();
  ctx.arc(cx, cy + 4, 13, 0, Math.PI * 2);
  ctx.fillStyle = knotGrad;
  ctx.fill();
  
  ctx.strokeStyle = '#ffa3b1';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.restore();
}

// Master renderer for drawing the interactive cover
function drawInitialBouquet(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  // Clear layout with the exact background requested (#0a0205)
  ctx.fillStyle = '#0a0205';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Background ambient sparkles
  ctx.save();
  for (let i = 0; i < 24; i++) {
    const rx = Math.random() * canvas.width;
    const ry = Math.random() * canvas.height;
    const rSize = 1 + Math.random() * 2;
    ctx.fillStyle = `rgba(255, 192, 203, ${0.15 + Math.random() * 0.45})`;
    ctx.beginPath();
    ctx.arc(rx, ry, rSize, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Stems & Leaves
  drawStemsAndLeaves(ctx);

  // Ribbon Bow
  drawBow(ctx, 170, 420);

  // Roses pyramide layout
  const rosePositions = [
    { x: 170, y: 160, r: 35 },
    { x: 120, y: 210, r: 34 },
    { x: 220, y: 210, r: 34 },
    { x: 170, y: 235, r: 36 },
    { x: 105, y: 285, r: 32 },
    { x: 170, y: 310, r: 35 },
    { x: 235, y: 285, r: 32 }
  ];

  rosePositions.forEach(rose => {
    drawRose(ctx, rose.x, rose.y, rose.r);
  });

  // Glowing white header instructions text centered at top
  ctx.save();
  ctx.font = 'bold 22px Montserrat, "Helvetica Neue", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  
  // Neon glow effects
  ctx.shadowColor = '#ff2163';
  ctx.shadowBlur = 12;
  ctx.fillStyle = '#ffffff';
  ctx.fillText('✨ Setři nás ✨', 170, 60);

  // Decorative double line below text
  ctx.strokeStyle = 'rgba(255, 77, 109, 0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(110, 80);
  ctx.lineTo(230, 80);
  ctx.stroke();
  
  ctx.restore();
}

// Efficient transparent pixel measurement
const checkScratchPercentage = (canvas: HTMLCanvasElement): number => {
  const ctx = canvas.getContext('2d');
  if (!ctx) return 0;
  const W = canvas.width;
  const H = canvas.height;
  const rows = 12;
  const cols = 8;
  let cleared = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = Math.floor((W / cols) * (c + 0.5));
      const y = Math.floor((H / rows) * (r + 0.5));
      try {
        const imgData = ctx.getImageData(x, y, 1, 1);
        if (imgData.data[3] === 0) {
          cleared++;
        }
      } catch (err) {
        // Fallback context checks
        return 20;
      }
    }
  }
  return (cleared / (rows * cols)) * 100;
};

export default function App() {
  const [particles, setParticles] = useState<Particle[]>([]);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [isRevealed, setIsRevealed] = useState(false);
  const [percentCleared, setPercentCleared] = useState(0);

  // Time difference state starting from May 21, 2026 at 18:30
  const [timeDiff, setTimeDiff] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastXRef = useRef(0);
  const lastYRef = useRef(0);
  const isRevealedRef = useRef(false);

  // High performance particle spawning via stable ref reference
  const spawnParticlesRef = useRef<(clientX: number, clientY: number) => void>(() => {});

  // Init stable particle generation
  useEffect(() => {
    spawnParticlesRef.current = (clientX, clientY) => {
      const newParticles: Particle[] = [];
      const colors = ['#ff4d6d', '#ff0054', '#ff85a1', '#f72585', '#ff1493', '#ffa6c9'];
      // Generate small neon rose pink petals and hearts flying random paths
      for (let i = 0; i < 4; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.5 + Math.random() * 4.0;
        newParticles.push({
          id: Math.random() * 10000000 + Date.now(),
          x: clientX,
          y: clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2.0, // initial upward lift
          type: Math.random() > 0.5 ? 'heart' : 'petal',
          size: 14 + Math.random() * 14,
          rotation: Math.random() * 360,
          rotationSpeed: -8 + Math.random() * 16,
          color: colors[Math.floor(Math.random() * colors.length)]
        });
      }
      setParticles(prev => [...prev, ...newParticles].slice(-45)); // Keep active list capped to prevent performance issues
    };
  }, []);

  // Chronometer count-up from May 21, 2026, 18:30
  useEffect(() => {
    const startDate = new Date('2026-05-21T18:30:00');
    
    const updateTimer = () => {
      const now = new Date();
      const diffMs = now.getTime() - startDate.getTime();

      if (diffMs <= 0) {
        setTimeDiff({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);

      setTimeDiff({ days, hours, minutes, seconds });
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, []);

  // Animating the particle physics via requestAnimationFrame
  useEffect(() => {
    if (particles.length === 0) return;
    const frame = requestAnimationFrame(() => {
      const now = Date.now();
      setParticles(prev => 
        prev
          .filter(p => now - p.id < 800) // 0.8s lifetime restriction
          .map(p => ({
            ...p,
            x: p.x + p.vx,
            y: p.y + p.vy,
            vy: p.vy + 0.12, // subtle gravity curve
            rotation: p.rotation + p.rotationSpeed
          }))
      );
    });
    return () => cancelAnimationFrame(frame);
  }, [particles]);

  // Collison-proof float bubble spawning mechanism
  const spawnBubble = () => {
    const container = document.getElementById('scratch-card-container');
    let cardRect = { left: 0, right: 0, top: 0, bottom: 0 };
    
    const sW = window.innerWidth;
    const sH = window.innerHeight;

    if (container) {
      cardRect = container.getBoundingClientRect();
    } else {
      // Estimated defaults centered on viewport
      cardRect = {
        left: sW / 2 - 170,
        right: sW / 2 + 170,
        top: sH / 2 - 260,
        bottom: sH / 2 + 260
      };
    }

    const bubbleW = 210;
    const bubbleH = 75;
    const padding = 20;

    let cx = 0;
    let cy = 0;
    let success = false;

    // Run safe trial attempts to eliminate placement overlaps
    for (let attempt = 0; attempt < 100; attempt++) {
      cx = padding + Math.random() * (sW - bubbleW - padding * 2);
      cy = padding + Math.random() * (sH - bubbleH - padding * 2);

      const bMinX = cx;
      const bMaxX = cx + bubbleW;
      const bMinY = cy;
      const bMaxY = cy + bubbleH;

      const cardMinX = cardRect.left - padding;
      const cardMaxX = cardRect.right + padding;
      const cardMinY = cardRect.top - padding;
      const cardMaxY = cardRect.bottom + padding;

      // Overlap calculation formula
      const intersects = !(
        bMaxX < cardMinX ||
        bMinX > cardMaxX ||
        bMaxY < cardMinY ||
        bMinY > cardMaxY
      );

      if (!intersects) {
        success = true;
        break;
      }
    }

    // Smart fallback placement on tight bounds (e.g. narrow phone screens)
    if (!success) {
      const spaceAbove = cardRect.top;
      const spaceBelow = sH - cardRect.bottom;
      
      if (spaceBelow > bubbleH + padding) {
        cx = padding + Math.random() * (sW - bubbleW - padding * 2);
        cy = cardRect.bottom + padding + Math.random() * (spaceBelow - bubbleH - padding);
      } else if (spaceAbove > bubbleH + padding) {
        cx = padding + Math.random() * (sW - bubbleW - padding * 2);
        cy = padding + Math.random() * (spaceAbove - bubbleH - padding);
      } else {
        // Edge aligners
        cx = Math.max(10, Math.min(sW - bubbleW - 10, Math.random() * sW));
        cy = Math.random() > 0.5 ? 20 : sH - bubbleH - 20;
      }
    }

    // Pick random romantický citát
    const randomText = BUBBLE_TEXTS[Math.floor(Math.random() * BUBBLE_TEXTS.length)];
    const duration = 4000 + Math.random() * 3000; // 4 to 7 seconds duration
    const id = 'bubble_' + Math.random().toString(36).substring(2, 10);
    const spawnTime = Date.now();

    const newBubble: Bubble = {
      id,
      text: randomText,
      x: cx,
      y: cy,
      duration,
      isPopped: false,
      spawnTime,
      isFadingOut: false
    };

    setBubbles(prev => [...prev, newBubble]);

    // Cleanup countdown
    setTimeout(() => {
      setBubbles(prev => 
        prev.map(b => b.id === id ? { ...b, isFadingOut: true } : b)
      );
      setTimeout(() => {
        setBubbles(prev => prev.filter(b => b.id !== id));
      }, 500);
    }, duration);
  };

  // Run bubble dispatcher on standard intervals
  useEffect(() => {
    // Dispatch an initial bubble right after mounting
    const initialTimer = setTimeout(() => {
      spawnBubble();
    }, 1200);

    const interval = setInterval(() => {
      spawnBubble();
    }, 2500);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, []);

  // Scratch mouse/touch events hookups
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      drawInitialBouquet(canvas, ctx);
    }

    const getPos = (e: MouseEvent | TouchEvent) => {
      const rect = canvas.getBoundingClientRect();
      if ('touches' in e) {
        if (e.touches.length === 0) return null;
        return {
          x: e.touches[0].clientX - rect.left,
          y: e.touches[0].clientY - rect.top,
          clientX: e.touches[0].clientX,
          clientY: e.touches[0].clientY
        };
      } else {
        return {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          clientX: e.clientX,
          clientY: e.clientY
        };
      }
    };

    const startScratch = (clientX: number, clientY: number, x: number, y: number) => {
      if (isRevealedRef.current) return;
      isDrawingRef.current = true;
      lastXRef.current = x;
      lastYRef.current = y;
      spawnParticlesRef.current(clientX, clientY);
    };

    const moveScratch = (clientX: number, clientY: number, x: number, y: number) => {
      if (!isDrawingRef.current || isRevealedRef.current) return;
      const canvasCtx = canvas.getContext('2d');
      if (!canvasCtx) return;

      canvasCtx.save();
      // 'destination-out' creates transparent cut out paths on the painted bouquet
      canvasCtx.globalCompositeOperation = 'destination-out';
      canvasCtx.lineWidth = 60; // broad elegant scratch stroke
      canvasCtx.lineCap = 'round';
      canvasCtx.lineJoin = 'round';

      canvasCtx.beginPath();
      canvasCtx.moveTo(lastXRef.current, lastYRef.current);
      canvasCtx.lineTo(x, y);
      canvasCtx.stroke();
      canvasCtx.restore();

      lastXRef.current = x;
      lastYRef.current = y;

      spawnParticlesRef.current(clientX, clientY);

      // Inspect transparency levels on progress
      const pct = checkScratchPercentage(canvas);
      setPercentCleared(Math.floor(pct));
      if (pct > 42) {
        isRevealedRef.current = true;
        setIsRevealed(true);
      }
    };

    const stopScratch = () => {
      if (!isDrawingRef.current) return;
      isDrawingRef.current = false;
      const pct = checkScratchPercentage(canvas);
      setPercentCleared(Math.floor(pct));
      if (pct > 42) {
        isRevealedRef.current = true;
        setIsRevealed(true);
      }
    };

    const onMouseDown = (e: MouseEvent) => {
      const pos = getPos(e);
      if (!pos) return;
      startScratch(pos.clientX, pos.clientY, pos.x, pos.y);
    };

    const onMouseMove = (e: MouseEvent) => {
      const pos = getPos(e);
      if (!pos) return;
      moveScratch(pos.clientX, pos.clientY, pos.x, pos.y);
    };

    const onMouseUp = () => {
      stopScratch();
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.cancelable) e.preventDefault();
      const pos = getPos(e);
      if (!pos) return;
      startScratch(pos.clientX, pos.clientY, pos.x, pos.y);
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.cancelable) e.preventDefault();
      const pos = getPos(e);
      if (!pos) return;
      moveScratch(pos.clientX, pos.clientY, pos.x, pos.y);
    };

    const onTouchEnd = () => {
      stopScratch();
    };

    canvas.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    canvas.addEventListener('touchstart', onTouchStart, { passive: false });
    canvas.addEventListener('touchmove', onTouchMove, { passive: false });
    canvas.addEventListener('touchend', onTouchEnd);

    return () => {
      canvas.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);

      canvas.removeEventListener('touchstart', onTouchStart);
      canvas.removeEventListener('touchmove', onTouchMove);
      canvas.removeEventListener('touchend', onTouchEnd);
    };
  }, []);

  // Bubble click/pop animator
  const handleBubbleClick = (bubbleId: string) => {
    setBubbles(prev => 
      prev.map(b => {
        if (b.id === bubbleId && !b.isPopped) {
          return { 
            ...b, 
            isPopped: true, 
            text: "MILUJI TĚ! ❤️"
          };
        }
        return b;
      })
    );

    // Stay popped state for 1.5 seconds, then dissipate
    setTimeout(() => {
      setBubbles(prev => 
        prev.map(b => b.id === bubbleId ? { ...b, isFadingOut: true } : b)
      );
      setTimeout(() => {
        setBubbles(prev => prev.filter(b => b.id !== bubbleId));
      }, 500);
    }, 1500);
  };

  // Reset scratch card for infinite fun
  const handleResetCard = () => {
    setIsRevealed(false);
    isRevealedRef.current = false;
    setPercentCleared(0);
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        drawInitialBouquet(canvas, ctx);
      }
    }
  };

  return (
    <div className="min-h-screen relative flex flex-col items-center justify-between py-6 px-4 select-none overflow-hidden select-none">
      
      {/* Immersive radial glows */}
      <div className="absolute top-[-100px] left-[-100px] w-[350px] md:w-[450px] h-[350px] md:h-[450px] rounded-full bg-pink-900/10 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-100px] right-[-100px] w-[350px] md:w-[450px] h-[350px] md:h-[450px] rounded-full bg-rose-950/15 blur-[120px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] md:w-[400px] h-[300px] md:h-[400px] rounded-full bg-red-950/5 blur-[90px] pointer-events-none" />

      {/* Floating Sparkly Stars background decoration */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <div className="absolute top-[12%] left-[18%] w-1.5 h-1.5 bg-pink-300 rounded-full animate-pulse" />
        <div className="absolute top-[28%] left-[82%] w-1 h-1 bg-white rounded-full animate-ping [animation-duration:3s]" />
        <div className="absolute top-[68%] left-[10%] w-1.5 h-1.5 bg-rose-400 rounded-full animate-pulse [animation-duration:2.5s]" />
        <div className="absolute top-[82%] left-[74%] w-1 h-1 bg-pink-200 rounded-full animate-pulse" />
        <div className="absolute top-[45%] left-[88%] w-1.5 h-1.5 bg-white rounded-full animate-ping" />
      </div>

      {/* TOP HEADER SECTION */}
      <header className="z-10 text-center flex flex-col items-center mt-2 max-w-md">
        <div className="inline-flex items-center gap-1.5 bg-pink-500/10 border border-pink-500/20 px-3 py-1 rounded-full mb-2">
          <Heart className="w-3.5 h-3.5 text-pink-500 fill-pink-500 animate-pulse" />
          <span className="text-[10px] tracking-widest uppercase text-pink-300 font-bold">Láska na první pohled</span>
        </div>
        <h1 className="font-cursive text-5xl md:text-6xl text-white text-transparent bg-clip-text bg-gradient-to-r from-pink-300 via-rose-200 to-pink-100 font-semibold tracking-wide drop-shadow-[0_2px_15px_rgba(244,63,94,0.45)] animate-heartbeat">
          1. Měsíc
        </h1>
        <p className="subtitle mt-3 text-sm md:text-base text-pink-200/80 font-light max-w-[280px] drop-shadow-md">
          A každý den je s tebou krásnější... ❤️
        </p>
      </header>

      {/* FIXED POSITION FLOATING ROMANTIC QUOTES */}
      <div className="absolute inset-0 pointer-events-none z-30 overflow-hidden">
        {bubbles.map((b) => (
          <div
            key={b.id}
            onClick={() => handleBubbleClick(b.id)}
            style={{
              left: `${b.x}px`,
              top: `${b.y}px`,
            }}
            className={`absolute pointer-events-auto transition-bubble select-none max-w-[240px] px-4 py-2.5 rounded-full flex items-center justify-center text-center cursor-pointer select-none ring-1 active:scale-95 duration-500
              ${b.isPopped 
                ? 'scale-110 bg-gradient-to-r from-red-600 to-rose-600 text-white border-red-400 font-bold shadow-[0_0_20px_rgba(239,68,68,0.85)] ring-red-400 z-50 text-xs tracking-wide' 
                : 'bg-white/10 backdrop-blur-md border border-white/15 text-[#ffd1d1] shadow-[0_4px_14px_rgba(255,200,200,0.15)] ring-white/5 text-[11px] font-medium hover:bg-white/20 hover:border-white/25 hover:scale-[1.03]'
              }
              ${b.isFadingOut ? 'opacity-0 scale-75' : 'opacity-100 scale-100'}
            `}
          >
            {b.isPopped && <Sparkles className="w-3.5 h-3.5 text-yellow-300 fill-yellow-300 mr-1.5 animate-spin" />}
            <span>{b.text}</span>
          </div>
        ))}
      </div>

      {/* CENTER INTERACTIVE CAROUSEL CONTAINER */}
      <main className="z-10 my-6 flex flex-col items-center">
        
        {/* Progress status for scratch-off */}
        {!isRevealed && percentCleared > 0 && (
          <div className="mb-2 text-center text-[10px] text-pink-300/70 font-semibold uppercase tracking-widest flex items-center gap-1 animate-pulse">
            <span>Stíráš: {percentCleared}%</span>
            <div className="w-12 h-1 bg-white/10 rounded-full overflow-hidden inline-block ml-1">
              <div 
                className="h-full bg-pink-500 transition-all duration-300"
                style={{ width: `${Math.min(100, (percentCleared / 42) * 100)}%` }}
              />
            </div>
          </div>
        )}

        <div className="relative">
          {/* Main Card Element */}
          <div 
            id="scratch-card-container"
            className="relative w-[340px] h-[520px] rounded-[22px] overflow-hidden shadow-[0_0_40px_rgba(244,63,94,0.2),_0_20px_35px_rgba(0,0,0,0.85)] border border-white/10 bg-[#120208]/70 backdrop-blur-xl transition-all duration-500 glass"
          >
            
            {/* CANVAS COVER (STÍRACÍ VRSTVA) - ALWAYS ON TOP UNTIL REVEALED */}
            <canvas
              ref={canvasRef}
              width={340}
              height={520}
              className={`absolute inset-0 z-20 w-full h-full rounded-[22px] cursor-pointer transition-all duration-1000 origin-center
                ${isRevealed ? 'opacity-0 scale-95 pointer-events-none translate-y-4 filter blur-sm' : 'opacity-100'}
              `}
            />

            {/* SKRYTÝ ROMANTICKÝ OBSAH (SECRET MESSAGE) WITH LIVE TIMER */}
            <div className="absolute inset-0 z-10 w-full h-full bg-gradient-to-b from-[#18030b] via-[#100106] to-[#070003] p-5 flex flex-col justify-between items-center text-center">
              
              {/* Heart and sparkles header */}
              <div className="mt-2 flex items-center justify-center gap-2">
                <Sparkles className="w-4 h-4 text-pink-400 animate-pulse" />
                <div className="w-12 h-[1px] bg-gradient-to-r from-transparent to-pink-500/50" />
                <Heart className="w-5 h-5 text-rose-500 fill-rose-500 animate-beat scale-100" />
                <div className="w-12 h-[1px] bg-gradient-to-l from-transparent to-pink-500/50" />
                <Sparkles className="w-4 h-4 text-pink-400 animate-pulse" />
              </div>

              {/* Devotional Heading */}
              <div className="flex flex-col gap-0.5">
                <h2 className="font-cursive text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-rose-300 to-pink-200 drop-shadow-[0_2px_10px_rgba(244,63,94,0.35)]">
                  Miluji tě! ❤️
                </h2>
                <span className="text-[10px] text-pink-400/40 uppercase tracking-widest font-mono">Navždy & Pořád</span>
              </div>

              {/* Romantic Joke text */}
              <p className="love-text text-xs text-pink-100/90 leading-relaxed max-w-[280px] bg-pink-500/5 border border-pink-500/10 py-2.5 px-3 rounded-2xl">
                Markétko, snad sis nemyslela, že k našemu výročí dostaneš jenom Lego... 😂
              </p>

              {/* Hint Gift clue */}
              <div className="w-full max-w-[280px] px-3.5 py-3 rounded-2xl bg-gradient-to-br from-pink-500/10 to-rose-950/20 border border-pink-500/20 shadow-[inset_0_2px_8px_rgba(0,0,0,0.5)] relative group">
                <div className="absolute -top-2.5 left-4 bg-[#ff2257] text-[9px] uppercase tracking-wider font-extrabold px-2.5 py-0.5 rounded-full shadow flex items-center gap-1">
                  <Gift className="w-2.5 h-2.5" />
                  <span>Dáreček</span>
                </div>
                <p className="hint-text text-xs text-rose-100 leading-normal font-medium text-left mt-1">
                  Běž se podívat ke mně do batohu ➔ tam je ten opravdový dáreček pro tebe! 🎁
                </p>
              </div>

              {/* Chronometer intro */}
              <div className="flex flex-col items-center gap-1.5 w-full">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-pink-400" />
                  <span className="time-intro text-[9px] uppercase tracking-widest text-pink-300/70 font-semibold">
                    Oficiálně jsme spolu již:
                  </span>
                </div>

                {/* COUNT-UP LIVE GRID TIMER */}
                <div className="grid grid-cols-4 gap-2 w-full max-w-[290px]">
                  {/* Days */}
                  <div className="glass py-2 flex flex-col items-center shadow-lg shadow-black/40">
                    <span className="text-xl font-bold text-pink-400 drop-shadow-[0_0_8px_rgba(244,63,94,0.5)] font-mono">
                      {timeDiff.days}
                    </span>
                    <span className="text-[9px] text-pink-200/50 uppercase font-medium tracking-wider">Dní</span>
                  </div>

                  {/* Hours */}
                  <div className="glass py-2 flex flex-col items-center shadow-lg shadow-black/40">
                    <span className="text-xl font-bold text-pink-400 drop-shadow-[0_0_8px_rgba(244,63,94,0.5)] font-mono">
                      {timeDiff.hours}
                    </span>
                    <span className="text-[9px] text-pink-200/50 uppercase font-medium tracking-wider">Hodin</span>
                  </div>

                  {/* Minutes */}
                  <div className="glass py-2 flex flex-col items-center shadow-lg shadow-black/40">
                    <span className="text-xl font-bold text-pink-400 drop-shadow-[0_0_8px_rgba(244,63,94,0.5)] font-mono">
                      {timeDiff.minutes}
                    </span>
                    <span className="text-[9px] text-pink-200/50 uppercase font-medium tracking-wider">Minut</span>
                  </div>

                  {/* Seconds */}
                  <div className="glass py-2 flex flex-col items-center shadow-lg border border-pink-500/30">
                    <span className="text-xl font-bold text-rose-400 drop-shadow-[0_0_10px_rgba(244,63,94,0.85)] font-mono animate-pulse">
                      {timeDiff.seconds}
                    </span>
                    <span className="text-[9px] text-rose-200/80 uppercase font-bold tracking-widest">Vteřin</span>
                  </div>
                </div>
              </div>

              {/* Love stamp */}
              <span className="text-[9px] text-pink-500/40 tracking-wider mb-1 font-serif italic">
                - záchrana tvého světa před nudou -
              </span>
            </div>

          </div>

          {/* Sparkly corner overlays when cover is active */}
          {!isRevealed && (
            <>
              <div className="absolute -top-2.5 -left-2.5 bg-pink-500/10 border border-pink-500/20 p-1.5 rounded-full z-30 animate-pulse">
                <Sparkles className="w-3 text-pink-400 h-3" />
              </div>
              <div className="absolute -bottom-2.5 -right-2.5 bg-rose-500/10 border border-rose-500/20 p-1.5 rounded-full z-30 animate-pulse [animation-duration:3s]">
                <Heart className="w-3 text-rose-400 h-3 fill-rose-500" />
              </div>
            </>
          )}
        </div>

        {/* BOTTOM INSTRUCTION GUIDES */}
        <div className="mt-4 min-h-[30px] flex items-center justify-center">
          {!isRevealed ? (
            <p className="instruction text-xs text-pink-300/80 animate-bounce tracking-wide flex items-center gap-1 drop-shadow font-medium">
              ↑ Setři tuhle kytici prstem ↑
            </p>
          ) : (
            <button 
              onClick={handleResetCard}
              className="z-10 group flex items-center gap-1.5 bg-white/5 hover:bg-pink-500/15 border border-pink-500/20 hover:border-pink-500/30 text-[10px] uppercase font-bold tracking-widest text-pink-200/90 hover:text-white px-4 py-2 rounded-full cursor-pointer transition-all duration-300 hover:scale-105 active:scale-95 shadow-lg shadow-black/20"
            >
              <RefreshCw className="w-3 h-3 text-pink-400 group-hover:rotate-180 transition-all duration-700" />
              <span>Darovat kytici znovu</span>
            </button>
          )}
        </div>

      </main>

      {/* FLYING SPARKLES / PETAL PARTICLES OVERLAY */}
      <div className="fixed inset-0 pointer-events-none z-50">
        {particles.map((p) => (
          <div
            key={p.id}
            style={{
              position: 'absolute',
              left: `${p.x}px`,
              top: `${p.y}px`,
              transform: `translate(-50%, -50%) rotate(${p.rotation}deg)`,
              opacity: Math.max(0, (800 - (Date.now() - p.id)) / 800),
              fontSize: `${p.size}px`,
              color: p.color,
              textShadow: `0 0 10px ${p.color}`,
              lineHeight: 1,
            }}
            className="select-none pointer-events-none text-center"
          >
            {p.type === 'heart' ? '❤️' : '🌸'}
          </div>
        ))}
      </div>

      {/* FOOTER SECTION */}
      <footer className="z-10 mt-2 mb-1 text-center max-w-sm px-4">
        <p className="text-[10px] md:text-sm font-cursive text-transparent bg-clip-text bg-gradient-to-r from-pink-400/70 via-rose-300/70 to-pink-400/70 font-semibold tracking-wider italic">
          S láskou nakódoval Vojtíšek pro svou úžasnou Markétku ❤️
        </p>
      </footer>

    </div>
  );
}
