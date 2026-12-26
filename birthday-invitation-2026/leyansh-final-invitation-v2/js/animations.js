// Particles, confetti, balloons, scroll reveal and 3D tilt
const FX = (() => {
  const c = document.getElementById("fx"), x = c.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const colors = ["#e8c372", "#f4a6c1", "#f8e9c8", "#b57be0"];
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = () => colors[Math.random() * colors.length | 0];
  const resize = () => { c.width = innerWidth; c.height = innerHeight; };
  resize(); addEventListener("resize", resize);
  const make = (type, o = {}) => ({ type, x: rand(0, innerWidth), y: rand(0, innerHeight), vx: rand(-.3, .3), vy: rand(-.5, -.1), s: rand(1, 3), color: pick(), a: rand(0, 6), ...o });
  let parts = Array.from({ length: innerWidth < 600 ? 30 : 70 }, (_, i) => make(i % 9 ? "dust" : "heart"));
  const burst = (n = 140) => {
    for (let i = 0; i < n; i++) parts.push(make("confetti", { y: rand(-innerHeight / 2, 0), vx: rand(-2, 2), vy: rand(2, 5), s: rand(5, 10) }));
  };
  const draw = () => {
    x.clearRect(0, 0, c.width, c.height);
    parts = parts.filter(p => p.type !== "confetti" || p.y < c.height + 20);
    for (const p of parts) {
      p.x += p.vx; p.y += p.vy; p.a += .05;
      if (p.y < -20 && p.type !== "confetti") p.y = c.height + 20;
      x.fillStyle = p.color;
      x.globalAlpha = p.type === "confetti" ? 1 : .35 + .35 * Math.sin(p.a);
      if (p.type === "heart") { x.font = p.s * 7 + "px serif"; x.fillText("♥", p.x, p.y); }
      else if (p.type === "confetti") x.fillRect(p.x, p.y, p.s, p.s * Math.abs(Math.sin(p.a)) + 1);
      else { x.beginPath(); x.arc(p.x, p.y, p.s, 0, 7); x.fill(); }
    }
    requestAnimationFrame(draw);
  };
  if (!still) {
    draw(); burst(90);
    for (let i = 0; i < (innerWidth < 600 ? 5 : 10); i++) {
      const b = document.createElement("span");
      b.className = "balloon";
      b.style.cssText = `left:${rand(0, 92)}%;background:radial-gradient(circle at 30% 30%,#fff,${pick()} 35%,#3d1760);animation-duration:${rand(14, 26)}s;animation-delay:-${rand(0, 20)}s`;
      document.getElementById("balloons").append(b);
    }
  }
  const watch = () => {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add("show"); io.unobserve(e.target);
      if (e.target.tagName === "FOOTER") burst();
    }), { threshold: .2 });
    document.querySelectorAll(".reveal, footer").forEach(el => io.observe(el));
    if (!still) document.querySelectorAll("figure, .portrait").forEach(f => {
      f.onpointermove = e => {
        const r = f.getBoundingClientRect();
        f.style.transform = `rotateY(${((e.clientX - r.left) / r.width - .5) * 14}deg) rotateX(${(.5 - (e.clientY - r.top) / r.height) * 14}deg)`;
      };
      f.onpointerleave = () => f.style.transform = "";
    });
  };
  return { burst, watch };
})();
