export { arrowDefs, drawDiagram, svgTxt } from '../../assets/figure-tools.js?v=3';

const vertexSource = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }';
const quad = new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]);

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  const message = gl.getShaderInfoLog(shader);
  gl.deleteShader(shader);
  throw new Error(message);
}

function buildProgram(gl, source) {
  const fragmentSource = /precision\s+\w+\s+float/.test(source) ? source : 'precision mediump float;\n' + source;
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  let vertex;
  try {
    vertex = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
    const program = gl.createProgram();
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.bindAttribLocation(program, 0, 'p');
    gl.linkProgram(program);
    if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
    const message = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(message);
  } finally {
    if (vertex) gl.deleteShader(vertex);
    gl.deleteShader(fragment);
  }
}

function uploadTexture(gl, image) {
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
}

export function glsl(id, originalSource, options = {}) {
  const canvas = document.getElementById(id);
  if (!canvas) return null;
  const editor = document.getElementById(`${id}-src`);
  const reset = document.getElementById(`${id}-reset`);
  const error = document.getElementById(`${id}-err`);
  const start = performance.now();
  const uniforms = Object.entries(options.uniforms ?? {});
  let gl;
  let program;
  let locations;
  let mouse;
  let animation;
  let pendingEdit;
  let source = originalSource;

  function report(message = '') {
    if (!error) return;
    error.textContent = message;
    error.hidden = !message;
  }

  function location(name) {
    if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name));
    return locations.get(name);
  }

  function redraw() {
    if (!program) return;
    const ratio = Math.min(2, devicePixelRatio || 1);
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    if (!width || !height) return;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;

    gl.viewport(0, 0, width, height);
    gl.useProgram(program);
    gl.uniform2f(location('u_resolution'), width, height);
    gl.uniform1f(location('u_time'), options.time ? options.time() : (performance.now() - start) / 1000);
    const point = mouse ?? [canvas.clientWidth / 2, canvas.clientHeight / 2];
    gl.uniform2f(location('u_mouse'), point[0] * ratio, point[1] * ratio);
    gl.uniform1i(location('u_tex'), 0);
    for (const [name, value] of uniforms) {
      const target = location(name);
      if (target === null) continue;
      const next = value();
      if (typeof next === 'number') gl.uniform1f(target, next);
      else if (next.length === 2) gl.uniform2fv(target, next);
      else if (next.length === 3) gl.uniform3fv(target, next);
      else gl.uniform4fv(target, next);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  function compile(nextSource) {
    source = nextSource;
    if (!gl || gl.isContextLost()) return;
    try {
      const next = buildProgram(gl, source);
      if (program) gl.deleteProgram(program);
      program = next;
      locations = new Map();
      report();
      redraw();
    } catch (error) {
      report(`Shader error: ${error.message.trim().split('\n')[0]}`);
    }
  }

  function initialize() {
    gl = canvas.getContext('webgl', { antialias: false, preserveDrawingBuffer: true });
    if (!gl) {
      report('WebGL is not available here, so this live figure cannot run.');
      return;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    if (options.texture) uploadTexture(gl, options.texture());
    compile(source);
  }

  function movePointer(event) {
    const bounds = canvas.getBoundingClientRect();
    mouse = [event.clientX - bounds.left, bounds.bottom - event.clientY];
    redraw();
  }

  if (editor) {
    editor.value = source;
    editor.addEventListener('input', () => {
      clearTimeout(pendingEdit);
      pendingEdit = setTimeout(() => compile(editor.value), 350);
    });
    reset?.addEventListener('click', () => {
      clearTimeout(pendingEdit);
      editor.value = originalSource;
      compile(originalSource);
    });
  }
  canvas.addEventListener('pointerdown', movePointer);
  canvas.addEventListener('pointermove', movePointer);
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    program = undefined;
    report('WebGL paused while its drawing context reconnects.');
  });
  canvas.addEventListener('webglcontextrestored', initialize);
  new ResizeObserver(redraw).observe(canvas);

  if (options.animate) {
    const drawFrame = () => {
      redraw();
      animation = requestAnimationFrame(drawFrame);
    };
    new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(animation);
      if (entry.isIntersecting) animation = requestAnimationFrame(drawFrame);
    }).observe(canvas);
  }
  requestAnimationFrame(initialize);
  return { redraw };
}
