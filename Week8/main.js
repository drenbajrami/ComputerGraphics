import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import GUI from 'three/examples/jsm/libs/lil-gui.module.min.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xcccccc);

const camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.5, 100);
camera.position.set(0, 4, 10);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
const directionalLight = new THREE.DirectionalLight(0xffffff, 2.5);
directionalLight.position.set(5, 7, 4);
scene.add(new THREE.AmbientLight(0xffffff, 0.5), directionalLight);
scene.add(new THREE.GridHelper(40, 40));

const cubeGeometry = new THREE.BoxGeometry(1.5, 1.5, 1.5);
const colors = [0xe8431c, 0x1e40ff, 0xf5c518, 0x3ecf8e];

for (let i = 0; i < colors.length; i++) {
  const cube = new THREE.Mesh(
    cubeGeometry,
    new THREE.MeshStandardMaterial({ color: colors[i] })
  );
  cube.position.set(-2.4 + i * 2, 0.75, 5 - i * 4);
  scene.add(cube);
}

const planeGeometry = new THREE.PlaneGeometry(6, 6);
const planeA = new THREE.Mesh(
  planeGeometry,
  new THREE.MeshStandardMaterial({ color: 0xff0000, side: THREE.DoubleSide })
);
const planeB = new THREE.Mesh(
  planeGeometry,
  new THREE.MeshStandardMaterial({ color: 0x0000ff, side: THREE.DoubleSide })
);
planeA.position.set(0, 3, -8);
planeB.position.set(0, 3, -8.001);
scene.add(planeA, planeB);

const depthMaterial = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide });
scene.overrideMaterial = depthMaterial;

const settings = { near: camera.near, far: camera.far, depth: true };

function applyClipping() {
  camera.near = settings.near;
  camera.far = settings.far;
  camera.updateProjectionMatrix();
}

const gui = new GUI();
gui.add(settings, 'depth').name('Depth mode').onChange(enabled => {
  scene.overrideMaterial = enabled ? depthMaterial : null;
});
gui.add(settings, 'near', 0.001, 5, 0.001).name('Near plane').onChange(applyClipping);
gui.add(settings, 'far', 20, 10000, 10).name('Far plane').onChange(applyClipping);

window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

renderer.setAnimationLoop(() => {
  controls.update();
  renderer.render(scene, camera);
});
