import { inject, Service } from '@angular/core';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { SECTION_POSITIONS } from '@core/services/game-state/game-state';
import { LoadingService } from '@core/services/loading/loading';

@Service()
export class WorldService {
  private readonly loadingService = inject(LoadingService);
  private readonly loader = new GLTFLoader(this.loadingService.manager);


  constructor() {
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
    this.loader.setDRACOLoader(dracoLoader);
  }

  async build(scene: THREE.Scene): Promise<void> {
    this.buildLightingProps(scene);

    const isMobile = window.innerWidth < 768;

    // ─── CRÍTICO — bloquea el loader, son los más livianos ─────────────
    const [plant, coffee, books] = await Promise.all([
      this.loader.loadAsync('/assets/models/plant1.glb'),
      this.loader.loadAsync('/assets/models/coffe.glb'),
      this.loader.loadAsync('/assets/models/books.glb'),
    ]);

    const DX = 7;
    const DZ = 3.8;

    const heroX = SECTION_POSITIONS[0];
    this.placeProp(scene, coffee.scene, heroX - DX, -DZ, 3.6, Math.PI / 4);
    this.placeProp(scene, books.scene,  heroX + DX,  DZ, 3.2, -0.4);

    const aboutX = SECTION_POSITIONS[1];
    this.placeProp(scene, plant.scene, aboutX - DX, -DZ, 4.0, 0.4);
    this.placeProp(scene, plant.scene, aboutX + DX,  DZ, 4.0, -0.6);

    const expX = SECTION_POSITIONS[3];
    this.placeProp(scene, plant.scene, expX - DX, -DZ, 4.0, 0.7);
    this.placeProp(scene, plant.scene, expX + DX,  DZ, 4.0, -0.2);

    const projX = SECTION_POSITIONS[4];
    this.placeProp(scene, plant.scene, projX - DX, -DZ, 4.0, 0.5);

    const achX = SECTION_POSITIONS[5];
    this.placeProp(scene, books.scene, achX - DX, -DZ, 3.2, -0.4);

    const contactX = SECTION_POSITIONS[6];
    this.placeProp(scene, plant.scene, contactX + DX, DZ, 4.0, -0.4);

    // ─── DECORATIVO PESADO — solo en desktop, NO bloquea, llega después ─
    if (!isMobile) {
      this.loadBackgroundProps(scene);
    }
  }

  // loader independiente, SIN el LoadingManager (no bloquea la barra de progreso)
  private loadBackgroundProps(scene: THREE.Scene): void {
    const bgLoader = new GLTFLoader(); // sin manager — invisible al loader principal
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
    bgLoader.setDRACOLoader(dracoLoader);

    const skillsX = SECTION_POSITIONS[2];
    const heroX   = SECTION_POSITIONS[0];
    const projX   = SECTION_POSITIONS[4];
    const achX    = SECTION_POSITIONS[5];
    const contactX = SECTION_POSITIONS[6];
    const DX = 7, DZ = 3.8;

    bgLoader.loadAsync('/assets/models/headphones.glb').then(g =>
      this.placeProp(scene, g.scene, skillsX - DX, -DZ, 2.6, 0.3)
    );
    bgLoader.loadAsync('/assets/models/pencils.glb').then(g => {
      this.placeProp(scene, g.scene, heroX + DX, -DZ, 3.0, -0.6);
      this.placeProp(scene, g.scene, projX + DX,  DZ, 3.0, -0.5);
    });
    bgLoader.loadAsync('/assets/models/paperclip.glb').then(g => {
      this.placeProp(scene, g.scene, heroX - DX,  DZ, 1.6, 0.8);
      this.placeProp(scene, g.scene, achX + DX,  DZ, 1.6, 0.8);
    });
    bgLoader.loadAsync('/assets/models/typewriter.glb').then(g =>
      this.placeProp(scene, g.scene, contactX - 10, -5.2, 3.2, 0.5)
    );
  }

  private buildLightingProps(scene: THREE.Scene): void {
    Object.values(SECTION_POSITIONS).forEach((x) => {
      const light = new THREE.PointLight('#fff4e0', 1.2, 14);
      light.position.set(x, 6, 0);
      scene.add(light);
    });
  }

  private placeProp(
    scene: THREE.Scene,
    model: THREE.Object3D,
    x: number,
    z: number,
    targetSize: number,
    rotationY: number
  ): void {
    const instance = model.clone();

    const box = new THREE.Box3().setFromObject(instance);
    const size = box.getSize(new THREE.Vector3());
    const maxDimension = Math.max(size.x, size.y, size.z);

    if (maxDimension > 0) {
      const scaleFactor = targetSize / maxDimension;
      instance.scale.setScalar(scaleFactor);
    }

    const centeredBox = new THREE.Box3().setFromObject(instance);
    const center = centeredBox.getCenter(new THREE.Vector3());
    instance.position.set(x - center.x, -centeredBox.min.y, z - center.z);

    instance.rotation.y = rotationY;
    this.enableShadows(instance);
    scene.add(instance);
  }

  private enableShadows(object: THREE.Object3D): void {
    object.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
  }

  update(delta: number): void {}
}
