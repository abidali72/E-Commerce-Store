// 3D Engine and Animation Setup
// Using CDN versions of Three.js, GSAP, and Lenis

class Premium3DEngine {
  constructor() {
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.lenis = null;
    this.particles = [];
    this.mouse = new THREE.Vector2();
    this.windowHalf = window.innerWidth / 2;
    this.windowQuarter = window.innerHeight / 4;
    this.isMobile = window.innerWidth < 768;
    this.init();
  }

  init() {
    this.initLenis();
    this.initThreeJS();
    this.createParticleSystem();
    this.setupEventListeners();
    this.animate();
  }

  initLenis() {
    this.lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smooth: true,
      smoothTouch: true,
      touchMultiplier: 2,
    });

    this.lenis.on('scroll', (e) => {
      console.log(e);
    });

    const scrollFn = (time) => {
      this.lenis.raf(time);
      requestAnimationFrame(scrollFn);
    };
    requestAnimationFrame(scrollFn);
  }

  initThreeJS() {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x000000, 0.002);

    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.camera.position.z = 50;

    this.renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    const canvas = document.querySelector('#hero-canvas');
    if (canvas) {
      canvas.appendChild(this.renderer.domElement);
    }

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0xffffff, 1);
    pointLight.position.set(10, 10, 10);
    this.scene.add(pointLight);

    const pointLight2 = new THREE.PointLight(0xd4af37, 0.8);
    pointLight2.position.set(-10, -10, -10);
    this.scene.add(pointLight2);
  }

  createParticleSystem() {
    const geometry = new THREE.BufferGeometry();
    const particleCount = this.isMobile ? 500 : 2000;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 200;
      positions[i3 + 1] = (Math.random() - 0.5) * 200;
      positions[i3 + 2] = (Math.random() - 0.5) * 200;

      const colorChoice = Math.random() > 0.5 ? 0xd4af37 : 0xffffff;
      colors[i3] = (colorChoice >> 16) / 255;
      colors[i3 + 1] = ((colorChoice & 0xff00) >> 8) / 255;
      colors[i3 + 2] = (colorChoice & 0xff) / 255;

      sizes[i] = Math.random() * 2 + 1;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const material = new THREE.PointsMaterial({
      size: 0.5,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
    });

    const particles = new THREE.Points(geometry, material);
    this.scene.add(particles);
    this.particles.push(particles);
  }

  setupEventListeners() {
    window.addEventListener('resize', () => {
      this.onWindowResize();
    });

    window.addEventListener('mousemove', (event) => {
      this.onMouseMove(event);
    });

    // Touch events for mobile
    window.addEventListener('touchstart', (event) => {
      if (event.touches.length > 0) {
        this.onTouchStart(event.touches[0]);
      }
    });

    window.addEventListener('touchmove', (event) => {
      if (event.touches.length > 0) {
        this.onTouchMove(event.touches[0]);
      }
    });
  }

  onWindowResize() {
    this.windowHalf = window.innerWidth / 2;
    this.windowQuarter = window.innerHeight / 4;
    this.isMobile = window.innerWidth < 768;

    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }

  onMouseMove(event) {
    this.mouse.x = (event.clientX - this.windowHalf) / 100;
    this.mouse.y = (event.clientY - this.windowQuarter) / 100;

    gsap.to(this.camera.position, {
      duration: 1,
      x: this.mouse.x + 50,
      y: -this.mouse.y + 50,
      z: 50 + Math.abs(this.mouse.x) * 0.5,
      ease: 'power2.out',
    });

    gsap.to(this.camera.lookAt, {
      duration: 1,
      x: this.mouse.x,
      y: this.mouse.y,
      z: 0,
      ease: 'power2.out',
    });
  }

  onTouchStart(event) {
    this.mouse.x = (event.clientX - this.windowHalf) / 50;
    this.mouse.y = (event.clientY - this.windowQuarter) / 50;
  }

  onTouchMove(event) {
    this.mouse.x = (event.clientX - this.windowHalf) / 50;
    this.mouse.y = (event.clientY - this.windowQuarter) / 50;

    gsap.to(this.camera.position, {
      duration: 1.5,
      x: this.mouse.x + 50,
      y: -this.mouse.y + 50,
      z: 50 + Math.abs(this.mouse.x) * 0.5,
      ease: 'power2.out',
    });
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const time = Date.now() * 0.0005;

    // Animate particles
    this.particles.forEach((particles) => {
      particles.rotation.y = time * 0.1;
      particles.rotation.x = time * 0.05;

      const positions = particles.geometry.attributes.position.array;
      for (let i = 0; i < positions.length; i += 3) {
        positions[i + 1] += Math.sin(time + positions[i]) * 0.02;
      }
      particles.geometry.attributes.position.needsUpdate = true;
    });

    // Subtle camera movement
    this.camera.position.x += (0 - this.camera.position.x) * 0.02;
    this.camera.position.y += (0 - this.camera.position.y) * 0.02;
    this.camera.lookAt(this.scene.position);

    this.renderer.render(this.scene, this.camera);

    // Update Lenis
    this.lenis.update();
  }
}

// Initialize the engine when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    window.premium3DEngine = new Premium3DEngine();
  });
} else {
  window.premium3DEngine = new Premium3DEngine();
}

export default Premium3DEngine;