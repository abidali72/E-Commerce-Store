// 3D Banner Engine - Three.js
class Banner3D {
  constructor(container) {
    this.container = container;
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.particles = [];
    this.floatingObjects = [];
    this.mouse = { x: 0, y: 0 };
    this.clock = new THREE.Clock();
    this.isMobile = window.innerWidth < 768;
    this.init();
  }

  init() {
    this.setupScene();
    this.createParticles();
    this.createFloatingObjects();
    this.createLights();
    this.setupEvents();
    this.animate();
  }

  setupScene() {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x000000, 0.0015);

    this.camera = new THREE.PerspectiveCamera(
      60,
      this.container.clientWidth / this.container.clientHeight,
      0.1,
      2000
    );
    this.camera.position.set(0, 0, 500);

    this.renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.container.appendChild(this.renderer.domElement);
  }

  createParticles() {
    const particleCount = this.isMobile ? 2000 : 5000;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);

    const goldColor = new THREE.Color(0xd4af37);
    const whiteColor = new THREE.Color(0xffffff);
    const cyanColor = new THREE.Color(0x00d4ff);

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;

      // Spread particles in a sphere
      const radius = 800;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = Math.cbrt(Math.random()) * radius;

      positions[i3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i3 + 2] = r * Math.cos(phi);

      // Random colors between gold, white, and cyan
      const colorChoice = Math.random();
      let color;
      if (colorChoice < 0.5) {
        color = goldColor;
      } else if (colorChoice < 0.8) {
        color = whiteColor;
      } else {
        color = cyanColor;
      }

      colors[i3] = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;

      sizes[i] = Math.random() * 3 + 1;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const material = new THREE.PointsMaterial({
      size: 2,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true
    });

    this.particleSystem = new THREE.Points(geometry, material);
    this.scene.add(this.particleSystem);
  }

  createFloatingObjects() {
    // Gold Torus
    const torusGeometry = new THREE.TorusKnotGeometry(80, 20, 128, 32);
    const torusMaterial = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      metalness: 0.9,
      roughness: 0.1,
      wireframe: true
    });
    this.torus = new THREE.Mesh(torusGeometry, torusMaterial);
    this.torus.position.set(-200, 50, -100);
    this.scene.add(this.torus);
    this.floatingObjects.push(this.torus);

    // Icosahedron
    const icoGeometry = new THREE.IcosahedronGeometry(60, 0);
    const icoMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.8,
      roughness: 0.2,
      wireframe: true
    });
    this.ico = new THREE.Mesh(icoGeometry, icoMaterial);
    this.ico.position.set(250, -80, -150);
    this.scene.add(this.ico);
    this.floatingObjects.push(this.ico);

    // Octahedron
    const octGeometry = new THREE.OctahedronGeometry(50, 0);
    const octMaterial = new THREE.MeshStandardMaterial({
      color: 0x00d4ff,
      metalness: 0.9,
      roughness: 0.1,
      wireframe: true
    });
    this.oct = new THREE.Mesh(octGeometry, octMaterial);
    this.oct.position.set(150, 120, -200);
    this.scene.add(this.oct);
    this.floatingObjects.push(this.oct);

    // Sphere wireframe
    const sphereGeometry = new THREE.SphereGeometry(100, 32, 32);
    const sphereMaterial = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      metalness: 0.5,
      roughness: 0.5,
      wireframe: true,
      transparent: true,
      opacity: 0.3
    });
    this.sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
    this.sphere.position.set(0, 0, -300);
    this.scene.add(this.sphere);
    this.floatingObjects.push(this.sphere);

    // Floating rings
    for (let i = 0; i < 5; i++) {
      const ringGeometry = new THREE.RingGeometry(120 + i * 40, 125 + i * 40, 64);
      const ringMaterial = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xd4af37 : 0x00d4ff,
        transparent: true,
        opacity: 0.2 - i * 0.03,
        side: THREE.DoubleSide
      });
      const ring = new THREE.Mesh(ringGeometry, ringMaterial);
      ring.position.set(0, 0, -400 - i * 50);
      ring.rotation.x = Math.PI / 2;
      this.scene.add(ring);
      this.floatingObjects.push(ring);
    }

    // Small floating cubes
    const cubeGeometry = new THREE.BoxGeometry(15, 15, 15);
    const cubeMaterial = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      metalness: 0.9,
      roughness: 0.1
    });

    for (let i = 0; i < 20; i++) {
      const cube = new THREE.Mesh(cubeGeometry, cubeMaterial.clone());
      cube.position.set(
        (Math.random() - 0.5) * 1000,
        (Math.random() - 0.5) * 600,
        (Math.random() - 0.5) * 500 - 200
      );
      cube.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
      );
      cube.material.opacity = Math.random() * 0.5 + 0.3;
      cube.material.transparent = true;
      this.scene.add(cube);
      this.floatingObjects.push(cube);
    }
  }

  createLights() {
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    this.scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(0xd4af37, 2, 1000);
    pointLight1.position.set(200, 200, 200);
    this.scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0x00d4ff, 1.5, 1000);
    pointLight2.position.set(-200, -200, 200);
    this.scene.add(pointLight2);

    const pointLight3 = new THREE.PointLight(0xffffff, 1, 1000);
    pointLight3.position.set(0, 0, 400);
    this.scene.add(pointLight3);
  }

  setupEvents() {
    window.addEventListener('resize', () => this.onResize());
    window.addEventListener('mousemove', (e) => this.onMouseMove(e));
    window.addEventListener('touchmove', (e) => this.onTouchMove(e));
  }

  onResize() {
    this.camera.aspect = this.container.clientWidth / this.container.clientHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    this.isMobile = window.innerWidth < 768;
  }

  onMouseMove(e) {
    this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
  }

  onTouchMove(e) {
    if (e.touches.length > 0) {
      this.mouse.x = (e.touches[0].clientX / window.innerWidth) * 2 - 1;
      this.mouse.y = -(e.touches[0].clientY / window.innerHeight) * 2 + 1;
    }
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const time = this.clock.getElapsedTime();
    const delta = this.clock.getDelta();

    // Rotate particle system
    if (this.particleSystem) {
      this.particleSystem.rotation.y = time * 0.05;
      this.particleSystem.rotation.x = time * 0.02;

      // Animate particles
      const positions = this.particleSystem.geometry.attributes.position.array;
      for (let i = 0; i < positions.length; i += 3) {
        positions[i + 1] += Math.sin(time + positions[i] * 0.01) * 0.2;
      }
      this.particleSystem.geometry.attributes.position.needsUpdate = true;
    }

    // Animate floating objects
    this.floatingObjects.forEach((obj, i) => {
      obj.rotation.x += 0.002 + i * 0.0005;
      obj.rotation.y += 0.003 + i * 0.0003;

      // Floating motion
      const floatSpeed = 0.5 + i * 0.1;
      const floatAmount = 10 + i * 2;
      obj.position.y += Math.sin(time * floatSpeed) * 0.3;
      obj.position.x += Math.cos(time * floatSpeed * 0.5) * 0.2;
    });

    // Camera follows mouse
    const targetX = this.mouse.x * 50;
    const targetY = this.mouse.y * 30;

    this.camera.position.x += (targetX - this.camera.position.x) * 0.02;
    this.camera.position.y += (targetY - this.camera.position.y) * 0.02;
    this.camera.lookAt(this.scene.position);

    // Sphere pulse
    if (this.sphere) {
      const scale = 1 + Math.sin(time) * 0.1;
      this.sphere.scale.set(scale, scale, scale);
    }

    this.renderer.render(this.scene, this.camera);
  }

  destroy() {
    this.renderer.dispose();
    this.container.removeChild(this.renderer.domElement);
  }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('banner3d');
  if (container) {
    window.banner3d = new Banner3D(container);
  }
});