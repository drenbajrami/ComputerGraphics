import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.186.0/+esm';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.186.0/examples/jsm/controls/OrbitControls.js/+esm';
import GUI from 'https://cdn.jsdelivr.net/npm/three@0.186.0/examples/jsm/libs/lil-gui.module.min.js/+esm';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xcccccc);

const camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.01, 10000);
camera.position.set(3, 5, 10);

let renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
document.body.appendChild(renderer.domElement);

const orbit = new OrbitControls(camera, renderer.domElement);
orbit.target.set(0, 3, -40);
orbit.enablePan = false;
orbit.minAzimuthAngle = -Math.PI / 3;
orbit.maxAzimuthAngle = Math.PI / 3;
orbit.minDistance = 5;
orbit.maxDistance = 180;
orbit.update();

const planeGeometry = new THREE.PlaneGeometry(10, 10);
const planeA = new THREE.Mesh(
  planeGeometry,
  new THREE.MeshBasicMaterial({ color: 0xff0000, side: THREE.DoubleSide })
);
const planeB = new THREE.Mesh(
  planeGeometry,
  new THREE.MeshBasicMaterial({
    color: 0x0000ff,
    side: THREE.DoubleSide,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 2,
  })
);
planeA.position.set(0, 3, -40);
planeB.position.set(0, 3, -40.001);
planeB.renderOrder = 1;
scene.add(planeA, planeB);

const settings = {
  near: camera.near,
  far: camera.far,
  logarithmicDepthBuffer: false,
  separation: 0.001,
  polygonOffset: false,
};

function applyClipping() {
  camera.near = settings.near;
  camera.far = settings.far;
  camera.updateProjectionMatrix();
}

function setLogarithmicDepth(enabled) {
  const nextRenderer = new THREE.WebGLRenderer({
    antialias: true,
    logarithmicDepthBuffer: enabled,
  });
  nextRenderer.setSize(innerWidth, innerHeight);

  orbit.disconnect();
  renderer.domElement.replaceWith(nextRenderer.domElement);
  renderer.dispose();
  renderer.forceContextLoss();
  renderer = nextRenderer;
  orbit.connect(renderer.domElement);
}

const gui = new GUI();
const nearControl = gui.add(settings, 'near', 0.001, 5, 0.001)
  .name('Near plane').onChange(applyClipping);
const farControl = gui.add(settings, 'far', 20, 10000, 10)
  .name('Far plane').onChange(applyClipping);
gui.add(settings, 'logarithmicDepthBuffer').name('Logarithmic depth').onChange(setLogarithmicDepth);
gui.add(settings, 'separation', [0.001, 0.01, 0.1]).name('Plane separation').onChange(value => {
  planeB.position.z = planeA.position.z - value;
});
gui.add(settings, 'polygonOffset').name('Polygon offset').onChange(enabled => {
  planeB.material.polygonOffset = enabled;
});
gui.add({
  wide() {
    nearControl.setValue(0.01);
    farControl.setValue(10000);
  },
}, 'wide').name('Wide clipping');
gui.add({
  tight() {
    nearControl.setValue(0.5);
    farControl.setValue(100);
  },
}, 'tight').name('Tight clipping');

window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

function animate() {
  requestAnimationFrame(animate);
  orbit.update();
  renderer.render(scene, camera);
}

animate();
