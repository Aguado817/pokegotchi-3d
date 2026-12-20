import * as THREE from 'three';

export class Environment {
  constructor(scene) {
    this.scene = scene;
    this.flowers = [];
    this.clouds = [];
    this.fireflies = [];
    this.waterMesh = null;
    this.stars = null;
    this.grassBlades = null;

    this.textures = {
      grass: this.createGrassTexture(),
      rock: this.createRockTexture(),
      bark: this.createBarkTexture(),
      waterNormal: this.createWaterBumpTexture(),
    };

    this.setupLights();
    this.buildSkyDome();
    this.buildIsland();
    this.buildGrassBlades();
    this.buildPond();
    this.buildTreesAndBushes();
    this.buildFlowers();
    this.buildClouds();
    this.buildStars();
    this.buildFireflies();

    this.setMode('day');
  }

  // --- GENERADORES DE TEXTURAS PROCEDURALES ---
  createGrassTexture() {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#3d7a37';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 18000; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const shade = Math.random();
      ctx.fillStyle =
        shade > 0.66 ? '#4f9142' : shade > 0.33 ? '#34692f' : '#5ea349';
      ctx.fillRect(x, y, 2 + Math.random() * 3, 2 + Math.random() * 5);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  createRockTexture() {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#6b5848';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 6000; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const w = 6 + Math.random() * 18;
      const h = 4 + Math.random() * 12;
      const v = 70 + Math.floor(Math.random() * 55);
      ctx.fillStyle = `rgb(${v + 12}, ${v}, ${v - 14})`;
      ctx.fillRect(x, y, w, h);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 2);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  createBarkTexture() {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#5c3c24';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 900; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      ctx.fillStyle = Math.random() > 0.5 ? '#422917' : '#734d31';
      ctx.fillRect(x, y, 2 + Math.random() * 4, 15 + Math.random() * 40);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  createWaterBumpTexture() {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 1200; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = 4 + Math.random() * 14;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(255,255,255,0.22)');
      g.addColorStop(1, 'rgba(128,128,128,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
  }

  // --- LUCES Y CIELO CON DEGRADADO ---
  setupLights() {
    this.hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x3f6212, 0.85);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff7ed, 2.2);
    this.sunLight.position.set(6, 10, 6);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 1;
    this.sunLight.shadow.camera.far = 28;
    this.sunLight.shadow.camera.left = -6;
    this.sunLight.shadow.camera.right = 6;
    this.sunLight.shadow.camera.top = 6;
    this.sunLight.shadow.camera.bottom = -6;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);
  }

  buildSkyDome() {
    const skyGeo = new THREE.SphereGeometry(48, 32, 24);
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color(0x2563eb) },
        bottomColor: { value: new THREE.Color(0xbae6fd) },
      },
      vertexShader: `
        varying vec3 vWorldPosition;
        void main() {
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPos.xyz;
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 bottomColor;
        varying vec3 vWorldPosition;
        void main() {
          float h = normalize(vWorldPosition).y;
          float t = pow(max(h, 0.0), 0.55);
          gl_FragColor = vec4(mix(bottomColor, topColor, t), 1.0);
        }
      `,
    });
    this.skyDome = new THREE.Mesh(skyGeo, this.skyMat);
    this.scene.add(this.skyDome);
  }

  // --- ISLA ESCULPIDA CON RELIEVE ---
  buildIsland() {
    this.islandGroup = new THREE.Group();
    this.scene.add(this.islandGroup);

    // Superficie de césped con relieve suave en los bordes (centro plano en y = 0 para el Pokémon)
    const grassGeo = new THREE.CylinderGeometry(4.3, 3.85, 0.6, 48, 4);
    const pos = grassGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const dist = Math.hypot(x, z);

      // Deformación orgánica del contorno
      const angle = Math.atan2(z, x);
      const edgeNoise = Math.sin(angle * 3) * 0.14 + Math.cos(angle * 5) * 0.08;
      if (dist > 1.2) {
        const factor = 1 + (edgeNoise * (dist / 4.3));
        pos.setX(i, x * factor);
        pos.setZ(i, z * factor);
      }
      // Pequeñas ondulaciones fuera del centro
      if (y > 0.2 && dist > 1.5) {
        const hill = Math.sin(x * 1.3) * Math.cos(z * 1.3) * 0.08 * Math.min(1, (dist - 1.5) / 2);
        pos.setY(i, y + hill);
      }
    }
    grassGeo.computeVertexNormals();

    const grassMat = new THREE.MeshStandardMaterial({
      map: this.textures.grass,
      bumpMap: this.textures.grass,
      bumpScale: 0.06,
      roughness: 0.92,
      metalness: 0.0,
    });

    const grass = new THREE.Mesh(grassGeo, grassMat);
    grass.position.y = -0.3;
    grass.receiveShadow = true;
    this.islandGroup.add(grass);

    // Base rocosa esculpida
    const rockGeo = new THREE.ConeGeometry(3.85, 3.1, 24, 6);
    const rPos = rockGeo.attributes.position;
    for (let i = 0; i < rPos.count; i++) {
      const x = rPos.getX(i);
      const y = rPos.getY(i);
      const z = rPos.getZ(i);
      const n = Math.sin(x * 2.1 + y * 1.7) * Math.cos(z * 2.3) * 0.22;
      rPos.setX(i, x + n);
      rPos.setZ(i, z + n);
    }
    rockGeo.computeVertexNormals();

    const rockMat = new THREE.MeshStandardMaterial({
      map: this.textures.rock,
      bumpMap: this.textures.rock,
      bumpScale: 0.14,
      roughness: 0.95,
      flatShading: true,
    });

    const rock = new THREE.Mesh(rockGeo, rockMat);
    rock.rotation.x = Math.PI;
    rock.position.y = -2.1;
    rock.receiveShadow = true;
    this.islandGroup.add(rock);
  }

  // --- CIENTOS DE BRIZNAS DE CÉSPED 3D ---
  buildGrassBlades() {
    const count = 420;
    const bladeGeo = new THREE.ConeGeometry(0.032, 0.22, 3);
    bladeGeo.translate(0, 0.11, 0);

    const bladeMat = new THREE.MeshStandardMaterial({
      color: 0x4d9442,
      roughness: 0.85,
    });

    const instanced = new THREE.InstancedMesh(bladeGeo, bladeMat, count);
    instanced.receiveShadow = true;

    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    this.grassData = [];

    let placed = 0;
    while (placed < count) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 1.15 + Math.random() * 2.85;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;

      // Evitar poner césped dentro del estanque
      if (Math.hypot(x - 2.05, z - 1.35) < 1.25) continue;

      const scaleY = 0.7 + Math.random() * 1.1;
      const rotY = Math.random() * Math.PI * 2;
      dummy.position.set(x, -0.02, z);
      dummy.rotation.set(0, rotY, 0);
      dummy.scale.set(1, scaleY, 1);
      dummy.updateMatrix();
      instanced.setMatrixAt(placed, dummy.matrix);

      color.setHSL(0.28 + (Math.random() - 0.5) * 0.05, 0.48, 0.32 + Math.random() * 0.14);
      instanced.setColorAt(placed, color);

      this.grassData.push({ x, z, rotY, scaleY, phase: Math.random() * Math.PI * 2 });
      placed++;
    }

    instanced.instanceMatrix.needsUpdate = true;
    if (instanced.instanceColor) instanced.instanceColor.needsUpdate = true;
    this.grassBlades = instanced;
    this.islandGroup.add(instanced);
  }

  // --- ESTANQUE CON AGUA REFLECTANTE ---
  buildPond() {
    // Fondo oscuro del estanque para dar sensación de profundidad
    const bed = new THREE.Mesh(
      new THREE.CylinderGeometry(1.12, 1.0, 0.05, 32),
      new THREE.MeshStandardMaterial({ color: 0x164e63, roughness: 0.95 })
    );
    bed.position.set(2.05, -0.02, 1.35);
    bed.scale.set(1.15, 1, 0.85);
    this.islandGroup.add(bed);

    // Superficie de agua física reflectante
    const waterGeo = new THREE.CylinderGeometry(1.08, 1.08, 0.03, 32);
    const waterMat = new THREE.MeshPhysicalMaterial({
      color: 0x0ea5e9,
      roughness: 0.08,
      metalness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      bumpMap: this.textures.waterNormal,
      bumpScale: 0.025,
      transparent: true,
      opacity: 0.82,
    });
    this.waterMesh = new THREE.Mesh(waterGeo, waterMat);
    this.waterMesh.position.set(2.05, 0.015, 1.35);
    this.waterMesh.scale.set(1.15, 1, 0.85);
    this.waterMesh.receiveShadow = true;
    this.islandGroup.add(this.waterMesh);

    // Rocas naturales alrededor del estanque
    const stoneMat = new THREE.MeshStandardMaterial({
      map: this.textures.rock,
      bumpMap: this.textures.rock,
      bumpScale: 0.08,
      color: 0x9ca3af,
      roughness: 0.88,
    });
    const stonePositions = [
      [0.95, 1.05, 0.25],
      [1.22, 1.9, 0.2],
      [2.9, 0.72, 0.28],
      [3.08, 1.55, 0.21],
      [2.2, 2.15, 0.24],
      [1.55, 0.65, 0.16],
    ];
    stonePositions.forEach(([x, z, r]) => {
      const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), stoneMat);
      stone.position.set(x, r * 0.35, z);
      stone.scale.set(1.3, 0.62, 1.05);
      stone.rotation.set(Math.random(), Math.random(), Math.random());
      stone.castShadow = true;
      stone.receiveShadow = true;
      this.islandGroup.add(stone);
    });
  }

  // --- ÁRBOLES FRONDOSOS Y ARBUSTOS ---
  buildTreesAndBushes() {
    const barkMat = new THREE.MeshStandardMaterial({
      map: this.textures.bark,
      bumpMap: this.textures.bark,
      bumpScale: 0.08,
      roughness: 0.95,
    });

    const leafColors = [0x2d6a31, 0x3a7d3c, 0x4b9446, 0x245728];

    const createTree = (x, z, scale = 1) => {
      const tree = new THREE.Group();

      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.2, 1.05, 10), barkMat);
      trunk.position.y = 0.52;
      trunk.castShadow = true;
      trunk.receiveShadow = true;
      tree.add(trunk);

      // Varias agrupaciones de hojas orgánicas
      const clusters = [
        [0, 1.25, 0, 0.58],
        [-0.36, 1.12, 0.2, 0.42],
        [0.36, 1.15, -0.15, 0.44],
        [0.12, 1.62, 0.12, 0.42],
        [-0.18, 1.48, -0.25, 0.38],
      ];

      clusters.forEach(([cx, cy, cz, r], idx) => {
        const mat = new THREE.MeshStandardMaterial({
          color: leafColors[idx % leafColors.length],
          roughness: 0.88,
        });
        const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mat);
        puff.position.set(cx, cy, cz);
        puff.scale.set(1.1, 0.85, 1.05);
        puff.castShadow = true;
        puff.receiveShadow = true;
        tree.add(puff);
      });

      tree.position.set(x, 0, z);
      tree.scale.setScalar(scale);
      tree.rotation.y = Math.random() * Math.PI * 2;
      this.islandGroup.add(tree);
    };

    createTree(-2.75, -1.75, 1.08);
    createTree(2.55, -2.15, 0.92);
    createTree(-3.0, 1.35, 0.82);

    // Arbustos más suaves
    const bushMat = new THREE.MeshStandardMaterial({ color: 0x2b6e38, roughness: 0.9 });
    [
      [-2.1, -2.35, 0.36],
      [1.8, -2.45, 0.32],
      [-2.45, 1.95, 0.3],
    ].forEach(([x, z, r]) => {
      const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), bushMat);
      bush.position.set(x, r * 0.55, z);
      bush.scale.set(1.2, 0.78, 1.1);
      bush.castShadow = true;
      bush.receiveShadow = true;
      this.islandGroup.add(bush);
    });
  }

  buildFlowers() {
    const colors = [0xff6b9d, 0xfacc15, 0xffffff, 0xc084fc, 0xfb923c];
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.85 });

    const spots = [
      [-1.5, 1.8], [-1.9, 1.4], [-1.3, -1.9], [-0.6, -2.5],
      [0.9, -2.3], [1.6, -1.6], [0.5, 2.3], [-0.4, 2.5],
      [2.8, -0.5], [-3.1, -0.2],
    ];

    spots.forEach(([x, z], idx) => {
      const flower = new THREE.Group();
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.22, 6), stemMat);
      stem.position.y = 0.11;
      flower.add(stem);

      const petal = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.075, 1),
        new THREE.MeshStandardMaterial({ color: colors[idx % colors.length], roughness: 0.6 })
      );
      petal.position.y = 0.23;
      flower.add(petal);

      flower.position.set(x, 0, z);
      flower.userData.phase = Math.random() * Math.PI * 2;
      this.islandGroup.add(flower);
      this.flowers.push(flower);
    });
  }

  buildClouds() {
    this.cloudMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.95,
      transparent: true,
      opacity: 0.88,
    });

    const cloudConfigs = [
      { angle: 0.5, radius: 10.5, y: 4.4, speed: 0.04, scale: 1.15 },
      { angle: 2.3, radius: 12, y: 5.2, speed: 0.03, scale: 1.4 },
      { angle: 4.1, radius: 9.5, y: 3.8, speed: 0.05, scale: 1.0 },
      { angle: 5.5, radius: 13, y: 4.8, speed: 0.035, scale: 1.25 },
    ];

    cloudConfigs.forEach((cfg) => {
      const cloud = new THREE.Group();
      [
        [0, 0, 0, 0.68],
        [-0.58, -0.08, 0.05, 0.5],
        [0.58, -0.06, -0.05, 0.54],
        [0.15, 0.28, 0, 0.46],
      ].forEach(([ox, oy, oz, r]) => {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 16), this.cloudMat);
        puff.position.set(ox, oy, oz);
        cloud.add(puff);
      });
      cloud.scale.setScalar(cfg.scale);
      cloud.userData = { ...cfg };
      this.scene.add(cloud);
      this.clouds.push(cloud);
    });
  }

  buildStars() {
    const count = 380;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = 0.08 * Math.PI + Math.random() * (Math.PI * 0.44);
      const r = 30 + Math.random() * 8;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi) + 1;
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 2.4,
      sizeAttenuation: false,
      fog: false,
      transparent: true,
      opacity: 0,
    });
    this.stars = new THREE.Points(geo, mat);
    this.scene.add(this.stars);
  }

  buildFireflies() {
    const mat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.9 });
    for (let i = 0; i < 18; i++) {
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), mat.clone());
      mesh.userData = {
        angle: Math.random() * Math.PI * 2,
        radius: 1.3 + Math.random() * 2.6,
        baseY: 0.45 + Math.random() * 1.8,
        speed: 0.35 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
      };
      this.scene.add(mesh);
      this.fireflies.push(mesh);
    }
  }

  setMode(mode) {
    this.mode = mode;

    if (mode === 'night') {
      this.skyMat.uniforms.topColor.value.setHex(0x020617);
      this.skyMat.uniforms.bottomColor.value.setHex(0x1e293b);
      this.scene.fog.color.setHex(0x0f172a);
      this.sunLight.intensity = 0.55;
      this.sunLight.color.setHex(0x93c5fd);
      this.hemiLight.intensity = 0.35;
      this.cloudMat.color.setHex(0x334155);
      this.stars.material.opacity = 0.92;
    } else if (mode === 'sunset') {
      this.skyMat.uniforms.topColor.value.setHex(0x4c1d95);
      this.skyMat.uniforms.bottomColor.value.setHex(0xfb923c);
      this.scene.fog.color.setHex(0xfdba74);
      this.sunLight.intensity = 1.9;
      this.sunLight.color.setHex(0xffedd5);
      this.hemiLight.intensity = 0.7;
      this.cloudMat.color.setHex(0xfed7aa);
      this.stars.material.opacity = 0.25;
    } else {
      this.skyMat.uniforms.topColor.value.setHex(0x2563eb);
      this.skyMat.uniforms.bottomColor.value.setHex(0xbae6fd);
      this.scene.fog.color.setHex(0xbae6fd);
      this.sunLight.intensity = 2.2;
      this.sunLight.color.setHex(0xfff7ed);
      this.hemiLight.intensity = 0.9;
      this.cloudMat.color.setHex(0xffffff);
      this.stars.material.opacity = 0;
    }
  }

  update(delta, elapsed) {
    // Ondulación del agua del estanque
    if (this.waterMesh) {
      this.textures.waterNormal.offset.x = elapsed * 0.04;
      this.textures.waterNormal.offset.y = elapsed * 0.03;
    }

    // Flores meciéndose
    this.flowers.forEach((f) => {
      f.rotation.z = Math.sin(elapsed * 2.2 + f.userData.phase) * 0.14;
    });

    // Briznas de césped meciéndose con la brisa
    if (this.grassBlades) {
      const dummy = new THREE.Object3D();
      for (let i = 0; i < this.grassData.length; i++) {
        const g = this.grassData[i];
        dummy.position.set(g.x, -0.02, g.z);
        dummy.rotation.set(
          Math.sin(elapsed * 2.0 + g.phase) * 0.12,
          g.rotY,
          Math.cos(elapsed * 1.7 + g.phase) * 0.1
        );
        dummy.scale.set(1, g.scaleY, 1);
        dummy.updateMatrix();
        this.grassBlades.setMatrixAt(i, dummy.matrix);
      }
      this.grassBlades.instanceMatrix.needsUpdate = true;
    }

    // Nubes
    this.clouds.forEach((c) => {
      c.userData.angle += c.userData.speed * delta;
      c.position.x = Math.cos(c.userData.angle) * c.userData.radius;
      c.position.z = Math.sin(c.userData.angle) * c.userData.radius;
      c.position.y = c.userData.y + Math.sin(elapsed * 0.8 + c.userData.angle) * 0.15;
    });

    // Luciérnagas / polen
    const isNight = this.mode === 'night';
    this.fireflies.forEach((ff) => {
      const d = ff.userData;
      d.angle += d.speed * delta;
      ff.position.x = Math.cos(d.angle) * d.radius;
      ff.position.z = Math.sin(d.angle) * d.radius;
      ff.position.y = d.baseY + Math.sin(elapsed * 2.5 + d.phase) * 0.35;

      ff.material.color.setHex(isNight ? 0xfef08a : 0xffffff);
      ff.material.opacity = isNight
        ? 0.45 + 0.55 * Math.abs(Math.sin(elapsed * 3 + d.phase))
        : 0.3;
    });
  }
}