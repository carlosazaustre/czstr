const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

// §2.3: the prompt types itself character by character, then Enter prints the release line
function typePrompt() {
  const typed = document.querySelector("[data-type]");
  const out = document.querySelector("[data-out]");
  if (!typed || !out || reduceMotion) return;

  const line = typed.closest(".term-line");
  const text = typed.textContent;
  const TYPE_MS = 1200;
  const start = performance.now();

  typed.textContent = "";
  out.hidden = true;
  line.classList.add("is-typing");

  // progress comes from elapsed time, so a throttled background tab still finishes on schedule
  const tick = () => {
    const chars = Math.min(text.length, Math.floor(((performance.now() - start) / TYPE_MS) * text.length));
    typed.textContent = text.slice(0, chars);
    if (chars < text.length) return setTimeout(tick, 30);
    setTimeout(() => {
      out.hidden = false;
      line.classList.remove("is-typing");
    }, 180);
  };
  tick();
}

// Spotify Canvas loops: fetched only near the viewport, played on hover (or in view on touch screens)
function wireCanvases() {
  if (reduceMotion) return;
  const figures = document.querySelectorAll("[data-canvas]");
  const canHover = matchMedia("(hover: hover)").matches;

  const play = (fig) => {
    const video = fig.querySelector("video");
    video.play().then(() => fig.classList.add("is-playing")).catch(() => {});
  };
  const stop = (fig) => {
    fig.classList.remove("is-playing");
    fig.querySelector("video").pause();
  };

  const loader = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      const video = target.querySelector("video");
      video.src = video.dataset.src;
      loader.unobserve(target);
    }
  }, { rootMargin: "300px" });

  const viewer = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) isIntersecting ? play(target) : stop(target);
  }, { threshold: 0.6 });

  for (const fig of figures) {
    loader.observe(fig);
    if (canHover) {
      const card = fig.closest(".release");
      card.addEventListener("pointerenter", () => play(fig));
      card.addEventListener("pointerleave", () => stop(fig));
    } else {
      viewer.observe(fig);
    }
  }
}

function wireCopyButtons() {
  for (const button of document.querySelectorAll("[data-copy]")) {
    button.addEventListener("click", async () => {
      const source = document.getElementById(button.dataset.copy);
      const text = [...source.querySelectorAll("p")].map((p) => p.textContent.trim()).join("\n\n");
      await navigator.clipboard.writeText(text);
      button.textContent = "copiado";
      setTimeout(() => { button.textContent = "copiar"; }, 1600);
    });
  }
}

typePrompt();
wireCanvases();
wireCopyButtons();
