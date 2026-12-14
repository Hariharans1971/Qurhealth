/**
 * QurHealth Real WebGL GLSL Fluid Aurora Shader & Spring Sibling Physics
 * 1. Custom GLSL Fragment Shader (FBM Fluid Silk Waves in Bioluminescent Mint, Champagne Gold & Molten Coral)
 *    - Runs on #section-platform & .hc-3d-stage (dark stages) with mouse-reactive u_mouse & u_time
 *    - Gracefully skips if WebGL is unavailable or prefers-reduced-motion: reduce is set
 * 2. Spring Sibling Card Physics (Hovering a card subtly nudges neighboring sibling cards with elastic weight)
 */

export function initWebGLAndPhysics() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (reducedMotion) return;

  initFluidWebGLShader(finePointer);

  if (finePointer) {
    initSiblingSpringPhysics();
  }
}

/**
 * 1. Real WebGL GLSL Fluid Silk Shader (Bioluminescent Emerald, Champagne Gold & Molten Coral)
 */
function initFluidWebGLShader(finePointer) {
  const hosts = [...document.querySelectorAll('#section-platform, .hc-3d-stage')].filter(
    (el) => !el.dataset.webglBound
  );

  const vertSrc = `
    attribute vec2 a_pos;
    varying vec2 v_uv;
    void main() {
      v_uv = a_pos * 0.5 + 0.5;
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  const fragSrc = `
    precision mediump float;
    varying vec2 v_uv;
    uniform float u_time;
    uniform vec2 u_mouse;

    float wave(vec2 p, float t) {
      return sin(p.x * 3.1 + t * 0.7) * cos(p.y * 2.6 - t * 0.55)
           + 0.5 * sin((p.x + p.y) * 4.2 - t * 0.9);
    }

    void main() {
      vec2 uv = v_uv;
      vec2 m = (u_mouse - 0.5) * 0.35;
      float w1 = wave(uv + m, u_time);
      float w2 = wave(uv * 1.35 - m * 0.7, u_time * 0.8 + 2.1);
      float blend = smoothstep(-1.1, 1.1, w1 * 0.6 + w2 * 0.4);

      vec3 midnight = vec3(0.039, 0.231, 0.259);
      vec3 cobalt   = vec3(0.055, 0.333, 0.369);
      vec3 aquaGlow = vec3(0.369, 0.918, 0.831);
      vec3 iceGlow  = vec3(0.655, 0.953, 0.816);
      vec3 spark    = vec3(0.910, 0.349, 0.235);

      vec3 col = mix(midnight, cobalt, blend);
      float silk1 = smoothstep(0.54, 1.0, sin(uv.x * 4.5 + w1 * 1.4 + u_time * 0.48));
      float silk2 = smoothstep(0.60, 1.0, cos(uv.y * 4.0 - w2 * 1.3 - u_time * 0.40));

      col += aquaGlow * silk1 * 0.16;
      col += iceGlow  * silk2 * 0.10;
      col += spark    * smoothstep(0.76, 1.0, w1 * w2) * 0.11;

      gl_FragColor = vec4(col, 0.72);
    }
  `;

  for (const host of hosts) {
    host.dataset.webglBound = '1';

    const canvas = document.createElement('canvas');
    canvas.className = 'webgl-shader-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;opacity:0.75;';

    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'low-power' });
    if (!gl) continue;

    const compile = (type, src) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, vertSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fragSrc);
    if (!vs || !fs) continue;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) continue;

    host.insertBefore(canvas, host.firstChild);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const posLoc = gl.getAttribLocation(prog, 'a_pos');
    const timeLoc = gl.getUniformLocation(prog, 'u_time');
    const mouseLoc = gl.getUniformLocation(prog, 'u_mouse');

    let mx = 0.5;
    let my = 0.5;
    let tmx = 0.5;
    let tmy = 0.5;
    let t = 0;
    let visible = false;
    let rafId = 0;

    function resize() {
      const w = Math.max(240, Math.round((host.clientWidth || 800) * 0.45));
      const h = Math.max(160, Math.round((host.clientHeight || 420) * 0.45));
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }

    if (finePointer) {
      host.addEventListener('pointermove', (e) => {
        const r = host.getBoundingClientRect();
        tmx = (e.clientX - r.left) / Math.max(1, r.width);
        tmy = 1 - (e.clientY - r.top) / Math.max(1, r.height);
      }, { passive: true });
    }

    function render() {
      if (!visible || document.hidden) {
        rafId = 0;
        return;
      }
      t += 0.016;
      mx += (tmx - mx) * 0.06;
      my += (tmy - my) * 0.06;

      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
      gl.uniform1f(timeLoc, t);
      gl.uniform2f(mouseLoc, mx, my);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      rafId = requestAnimationFrame(render);
    }

    resize();
    visible = true;
    render();
    visible = false;
    window.addEventListener('resize', resize, { passive: true });

    if (typeof IntersectionObserver !== 'undefined') {
      const io = new IntersectionObserver(
        (entries) => {
          visible = entries.some((e) => e.isIntersecting);
          if (visible && !rafId) rafId = requestAnimationFrame(render);
        },
        { threshold: 0.02 }
      );
      io.observe(host);
    } else {
      visible = true;
      rafId = requestAnimationFrame(render);
    }
  }
}

/**
 * 2. Spring Sibling Card Physics (Hovering a card subtly nudges its neighbors with natural weight)
 */
function initSiblingSpringPhysics() {
  const grids = [...document.querySelectorAll('.subpage-grid, .workflows__grid, .platform__grid, .trust__usecases')].filter(
    (g) => !g.dataset.siblingPhysicsBound
  );

  for (const grid of grids) {
    grid.dataset.siblingPhysicsBound = '1';
    const cards = [...grid.children];
    if (cards.length < 2) continue;

    cards.forEach((card, idx) => {
      card.addEventListener('pointerenter', () => {
        cards.forEach((sib, sIdx) => {
          if (sIdx === idx) return;
          const dir = sIdx < idx ? -4 : 4;
          sib.style.transition = 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease-out';
          sib.style.transform = `translate3d(${dir}px, 0, 0) scale(0.985)`;
        });
      });

      card.addEventListener('pointerleave', () => {
        cards.forEach((sib, sIdx) => {
          if (sIdx === idx) return;
          sib.style.transform = '';
        });
      });
    });
  }
}
