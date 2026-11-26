import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 5;

const renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const light = new THREE.AmbientLight(0xffffff, 2);
scene.add(light);

const axes = new THREE.AxesHelper(5);
scene.add(axes);

const geometry = new THREE.BoxGeometry(1, 1, 1);
const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
const cube = new THREE.Mesh(geometry, material);
cube.position.x = -1.5;
scene.add(cube);

const loader = new THREE.TextureLoader();
const texture = loader.load('https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg');

const sphereGeometry = new THREE.SphereGeometry(1, 32, 32);
const sphereMaterial = new THREE.MeshBasicMaterial({ map: texture });
const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
sphere.position.x = 1.5;
scene.add(sphere);

let modele;
const gltfLoader = new GLTFLoader();
gltfLoader.load('https://threejs.org/examples/models/gltf/DamagedHelmet/glTF/DamagedHelmet.gltf', function (gltf) {
  modele = gltf.scene;
  modele.position.y = 2.2;
  modele.scale.set(0.8, 0.8, 0.8);
  scene.add(modele);
});

function animate() {
  cube.rotation.x += 0.01;
  cube.rotation.y += 0.01;
  sphere.rotation.y += 0.01;
  if (modele) {
    modele.rotation.y += 0.01;
  }
  renderer.render(scene, camera);
}
renderer.setAnimationLoop(animate);