import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/Addons.js'

const scene = new THREE.Scene()

const width = innerWidth / 2

const camera = new THREE.PerspectiveCamera(55, width / innerHeight, 0.1, 100)
camera.position.set(7, 6, 10)


THREE.ColorManagement.enabled = true

document.body.style.margin = '0'
document.body.style.display = 'flex'

const renderersRGB = new THREE.WebGLRenderer({ antialias: true })
renderersRGB.setSize(width, innerHeight)
renderersRGB.shadowMap.enabled = true
renderersRGB.outputColorSpace = THREE.SRGBColorSpace
document.body.appendChild(renderersRGB.domElement)

const linearRenderer = new THREE.WebGLRenderer({ antialias: true })
linearRenderer.setSize(width, innerHeight)
linearRenderer.shadowMap.enabled = true
linearRenderer.outputColorSpace = THREE.LinearSRGBColorSpace
document.body.appendChild(linearRenderer.domElement)


renderersRGB.toneMapping = THREE.ReinhardToneMapping
renderersRGB.toneMappingExposure = 5

linearRenderer.toneMapping = THREE.ACESFilmicToneMapping
linearRenderer.toneMappingExposure = 5

const control = new OrbitControls(camera, renderersRGB.domElement)

const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.MeshStandardMaterial({ color: 0x453e3e, side: THREE.DoubleSide })
)
ground.rotation.x = -Math.PI / 2
ground.receiveShadow = true
scene.add(ground)

const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.3, 48, 32),
    new THREE.MeshStandardMaterial({ color: 0xbb4d4d, roughness: 0.35 })
)
sphere.castShadow = true
sphere.position.set(-3, 1.3, 0)

const cube = new THREE.Mesh(
    new THREE.BoxGeometry(2, 2, 2),
    new THREE.MeshStandardMaterial({ color: 0x60382f, roughness: 0.5 })
)
cube.castShadow = true
cube.position.set(0, 1.3, 1)

const torus = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.8, 0.3, 120, 16),
    new THREE.MeshStandardMaterial({ color: 0xe9e14b, roughness: 0.4 })
)
torus.castShadow = true
torus.position.set(3, 1.5, 0)
scene.add(sphere, cube, torus)

const light1 = new THREE.PointLight(0xffffff, 10)
light1.position.set(-2, 4, 2)
const light2 = new THREE.PointLight(0xffffff, 10)
light2.position.set(2, 4, 2)
scene.add(light1, light2)

function hsvToRGB(h, s, v) {
    const c = v * s
    const hp = h / 60
    const x = c * (1 - Math.abs((hp % 2) - 1))
    let r = 0, g = 0, b = 0
    if (hp < 1) { r = c; g = x }
    else if (hp < 2) { r = x; g = c }
    else if (hp < 3) { g = c; b = x }
    else if (hp < 4) { g = x; b = c }
    else if (hp < 5) { r = x; b = c }
    else { r = c; b = x }
    const m = v - c
    return { r: r + m, g: g + m, b: b + m }
}

function animate() {
    requestAnimationFrame(animate)
    control.update()
    renderersRGB.render(scene, camera)
    linearRenderer.render(scene, camera)

}
animate()