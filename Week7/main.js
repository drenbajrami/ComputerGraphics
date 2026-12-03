import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import GUI from 'three/examples/jsm/libs/lil-gui.module.min.js'

const scene = new THREE.Scene()

const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 100)
camera.position.set(0, 5, 9)

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(innerWidth, innerHeight)
const canvas = renderer.domElement
document.body.appendChild(canvas)

const control = new OrbitControls(camera, canvas)

scene.add(new THREE.AmbientLight(0xffffff, 0.5))
const dir = new THREE.DirectionalLight(0xffffff, 2.5)
dir.position.set(4, 6, 5)
scene.add(dir)

const gridSize = 20
scene.add(new THREE.GridHelper(gridSize, gridSize))

const pickables = []
const colors = [0xFF5733, 0x2ECC71, 0x3498DB, 0x9B59B6]
const geometries = [
  new THREE.BoxGeometry(1, 1, 1),
  new THREE.ConeGeometry(0.6, 1.4, 32),
  new THREE.CylinderGeometry(0.5, 0.5, 1.1, 32),
  new THREE.TorusGeometry(0.5, 0.2, 16, 32),
]

for (let i = 0; i < geometries.length; i++) {
  const geometry = geometries[i]
  geometry.computeBoundingBox()
  const material = new THREE.MeshStandardMaterial({ color: colors[i] })
  const mesh = new THREE.Mesh(geometry, material)

  mesh.position.set(-4 + i * 3, -geometry.boundingBox.min.y, 0)
  scene.add(mesh)
  pickables.push(mesh)
}

const pointer = new THREE.Vector2()

function updatePointer(event) {
  const rect = canvas.getBoundingClientRect()
  const px = event.clientX - rect.left
  const py = event.clientY - rect.top

  pointer.x = (2 * px) / rect.width - 1
  pointer.y = 1 - (2 * py) / rect.height
}

const rayCaster = new THREE.Raycaster()
let selected = null
let dragPointer = null

canvas.addEventListener('pointerdown', event => {
  if (event.button !== 0 || !event.isPrimary || dragPointer !== null) return

  updatePointer(event)
  rayCaster.setFromCamera(pointer, camera)
  const hits = rayCaster.intersectObjects(pickables)

  if (selected) {
    selected.material.emissive.setHex(0x000000)
  }
  selected = hits.length > 0 ? hits[0].object : null
  if (selected) {
    selected.material.emissive.setHex(0x882200)
    dragPointer = event.pointerId
    control.enabled = false
    canvas.setPointerCapture(dragPointer)
  }
}, true)

const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
const intersect = new THREE.Vector3()
const bounds = new THREE.Box3()
const halfGrid = gridSize / 2

canvas.addEventListener('pointermove', event => {
  if (event.pointerId !== dragPointer) return

  updatePointer(event)
  rayCaster.setFromCamera(pointer, camera)
  if (rayCaster.ray.intersectPlane(plane, intersect)) {
    bounds.setFromObject(selected)
    const { x, z } = selected.position
    selected.position.x = THREE.MathUtils.clamp(
      intersect.x, x - halfGrid - bounds.min.x, x + halfGrid - bounds.max.x
    )
    selected.position.z = THREE.MathUtils.clamp(
      intersect.z, z - halfGrid - bounds.min.z, z + halfGrid - bounds.max.z
    )
  }
})

function finishDrag(event) {
  if (event.pointerId !== dragPointer) return

  dragPointer = null
  control.enabled = true
}

canvas.addEventListener('pointerup', finishDrag)
canvas.addEventListener('pointercancel', finishDrag)
canvas.addEventListener('lostpointercapture', finishDrag)

const initialPositions = pickables.map(obj => obj.position.clone())
const initialScales = pickables.map(obj => obj.scale.clone())

const gui = new GUI()

gui.add({
  reset() {
    for (let i = 0; i < pickables.length; i++) {
      pickables[i].position.copy(initialPositions[i])
      pickables[i].scale.copy(initialScales[i])
    }
  },
}, 'reset').name('Reset Positions and Scales')

function animate() {
  requestAnimationFrame(animate)
  control.update()
  renderer.render(scene, camera)
}

animate()
