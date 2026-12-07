// Adapted from the supplied Roomify demo's dependency-free WebGL viewer.
// The media is an equirectangular capture, not a freely navigable 3D mesh.
export default class RoomifyPanorama {
  constructor(canvas, video, onFailure) {
    this.canvas = canvas;
    this.video = video;
    this.onFailure = onFailure;
    this.yaw = 0;
    this.pitch = 0;
    this.fov = 75;
    this.dirty = true;
    this.lastTime = -1;
    this.events = new AbortController();
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (!gl) throw new Error('WebGL unavailable');
    this.gl = gl;
    this.shaders = [];
    try {
      this.program = gl.createProgram();
      const shader = (type, code) => {
        const result = gl.createShader(type);
        this.shaders.push(result);
        gl.shaderSource(result, code);
        gl.compileShader(result);
        if (!gl.getShaderParameter(result, gl.COMPILE_STATUS)) throw new Error('Shader compilation failed');
        gl.attachShader(this.program, result);
      };
      shader(gl.VERTEX_SHADER, 'attribute vec2 position; varying vec2 screen; void main(){screen=position;gl_Position=vec4(position,0.,1.);}');
      shader(gl.FRAGMENT_SHADER, `precision highp float;
        varying vec2 screen; uniform sampler2D panorama; uniform float aspect;
        uniform float yaw; uniform float pitch; uniform float lens;
        void main(){
          vec3 ray=normalize(vec3(screen.x*aspect*lens,screen.y*lens,-1.));
          float cp=cos(pitch),sp=sin(pitch),cy=cos(yaw),sy=sin(yaw);
          ray=vec3(ray.x,cp*ray.y-sp*ray.z,sp*ray.y+cp*ray.z);
          ray=vec3(cy*ray.x-sy*ray.z,ray.y,sy*ray.x+cy*ray.z);
          vec2 uv=vec2(fract(atan(ray.x,-ray.z)/6.28318530718+0.5),0.5-asin(clamp(ray.y,-1.,1.))/3.14159265359);
          gl_FragColor=texture2D(panorama,uv);
        }`);
      gl.linkProgram(this.program);
      if (!gl.getProgramParameter(this.program, gl.LINK_STATUS)) throw new Error('Shader linking failed');
      gl.useProgram(this.program);
      this.buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const position = gl.getAttribLocation(this.program, 'position');
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
      this.uniforms = Object.fromEntries(['aspect', 'yaw', 'pitch', 'lens'].map(key => [key, gl.getUniformLocation(this.program, key)]));
      this.texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, this.texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([31, 38, 34]));
      gl.uniform1i(gl.getUniformLocation(this.program, 'panorama'), 0);
    } catch (error) {
      this.dispose();
      throw error;
    }

    const listen = (type, handler, options = {}) => canvas.addEventListener(type, handler, { ...options, signal: this.events.signal });
    listen('pointerdown', event => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      canvas.focus({ preventScroll: true });
      canvas.setPointerCapture(event.pointerId);
      this.drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
    });
    listen('pointermove', event => {
      if (!this.drag || event.pointerId !== this.drag.id) return;
      this.yaw -= (event.clientX - this.drag.x) * .004;
      this.pitch += (event.clientY - this.drag.y) * .004;
      this.constrain();
      this.drag.x = event.clientX;
      this.drag.y = event.clientY;
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => listen(type, () => { this.drag = null; }));
    // Ordinary wheel/touch scrolling must still reach the rest of the case study.
    listen('wheel', event => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      this.zoom(event.deltaY * .025);
    }, { passive: false });
    listen('keydown', event => {
      const actions = {
        ArrowLeft: () => { this.yaw -= .1; }, ArrowRight: () => { this.yaw += .1; },
        ArrowUp: () => { this.pitch += .1; }, ArrowDown: () => { this.pitch -= .1; },
        '+': () => this.zoom(-5), '=': () => this.zoom(-5), '-': () => this.zoom(5), Home: () => this.reset(),
      };
      if (actions[event.key]) { event.preventDefault(); actions[event.key](); this.constrain(); }
    });
    listen('webglcontextlost', event => { event.preventDefault(); this.fail(); });
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(canvas);
    this.resize();
  }

  constrain() {
    this.pitch = Math.max(-1.48, Math.min(1.48, this.pitch));
    this.fov = Math.max(40, Math.min(100, this.fov));
    this.dirty = true;
  }
  zoom(delta) { this.fov += delta; this.constrain(); }
  reset() { this.yaw = 0; this.pitch = 0; this.fov = 75; this.dirty = true; }
  invalidate() { this.lastTime = -1; this.dirty = true; }
  resize() {
    const scale = Math.min(window.devicePixelRatio || 1, 1.5);
    this.canvas.width = Math.max(1, Math.round(this.canvas.clientWidth * scale));
    this.canvas.height = Math.max(1, Math.round(this.canvas.clientHeight * scale));
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    this.dirty = true;
  }
  setActive(active) {
    if (this.active === active || this.failed || this.disposed) return;
    this.active = active;
    cancelAnimationFrame(this.frame);
    if (active) { this.dirty = true; this.render(); }
  }
  fail() {
    if (this.failed) return;
    this.failed = true;
    cancelAnimationFrame(this.frame);
    this.onFailure();
  }
  render = () => {
    if (!this.active || this.failed || this.disposed) return;
    const gl = this.gl;
    if (this.video.readyState >= 2) {
      if (this.video.currentTime !== this.lastTime) {
        try {
          gl.bindTexture(gl.TEXTURE_2D, this.texture);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, this.video);
        } catch { this.fail(); return; }
        this.lastTime = this.video.currentTime;
        this.dirty = true;
      }
      if (this.dirty) {
        gl.uniform1f(this.uniforms.aspect, this.canvas.width / this.canvas.height);
        gl.uniform1f(this.uniforms.yaw, this.yaw);
        gl.uniform1f(this.uniforms.pitch, this.pitch);
        gl.uniform1f(this.uniforms.lens, Math.tan(this.fov * Math.PI / 360));
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        this.dirty = false;
      }
    }
    this.frame = requestAnimationFrame(this.render);
  };
  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frame);
    this.events.abort();
    this.observer?.disconnect();
    const gl = this.gl;
    if (!gl) return;
    if (this.texture) gl.deleteTexture(this.texture);
    if (this.buffer) gl.deleteBuffer(this.buffer);
    gl.useProgram(null);
    if (this.program) gl.deleteProgram(this.program);
    this.shaders.forEach(shader => gl.deleteShader(shader));
    // Keep the context reusable during React Strict Mode's setup/cleanup replay.
  }
}
