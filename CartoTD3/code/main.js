import * as THREE from 'three';

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(3, 1, 0);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const light = new THREE.AmbientLight(0xffffff, 2);
scene.add(light);

const axes = new THREE.AxesHelper(3);
scene.add(axes);

const loader = new THREE.TextureLoader();
loader.setCrossOrigin('anonymous');
const texture = loader.load('https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg');

const geometry = new THREE.SphereGeometry(1, 64, 64);
const material = new THREE.MeshBasicMaterial({ map: texture });
const terre = new THREE.Mesh(geometry, material);
scene.add(terre);

// Fonction pour convertir les coordonnées lat/lon en coordonnées 3D
function latLonToXYZ(lat, lon, rayon) {
  const latRad = lat * Math.PI / 180;
  const lonRad = lon * Math.PI / 180;
  const x = rayon * Math.cos(latRad) * Math.cos(lonRad);
  const y = rayon * Math.sin(latRad);
  const z = -rayon * Math.cos(latRad) * Math.sin(lonRad);
  return new THREE.Vector3(x, y, z);
}

// Récupération de la position de l'utilisateur
navigator.geolocation.getCurrentPosition(
  // callback reussi
  // Fonction de rappel en cas de succès
  function (position) {
    const lat = position.coords.latitude;
    const lon = position.coords.longitude;
    console.log('Ma position :', lat, lon);

    const marqueur = new THREE.Mesh(
      new THREE.SphereGeometry(0.02, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xff0000 })
    );
    marqueur.position.copy(latLonToXYZ(lat, lon, 1));
    scene.add(marqueur);

    camera.position.copy(latLonToXYZ(lat, lon, 3));
    camera.lookAt(0, 0, 0);
  },
  function (erreur) {
    console.log('Erreur de géolocalisation :', erreur.message);
  }
);

// Fonction pour ajouter un drapeau sur la Terre
function ajouterDrapeau(pays) {
  const lat = pays.coordinates.lat;
  const lon = pays.coordinates.lng;
  // ligne remplace : const urlDrapeau = pays.flag.url_png;

  // J'ai remplacé l'ancienne ligne par ces 2 nouvelles car les drapeau ne voulait pas s'afficher, j'ai donc utilisé le code alpha-2 du pays pour récupérer le drapeau depuis flagcdn.com
  const code = pays.codes.alpha_2.toLowerCase();
  const urlDrapeau = 'https://flagcdn.com/w160/' + code + '.png';

  const textureDrapeau = loader.load(urlDrapeau);
  const drapeau = new THREE.Mesh(
    new THREE.PlaneGeometry(0.1, 0.066),
    new THREE.MeshBasicMaterial({ map: textureDrapeau, side: THREE.DoubleSide })
  );

  const position = latLonToXYZ(lat, lon, 1.03);
  drapeau.position.copy(position);
  drapeau.lookAt(position.clone().multiplyScalar(2));
  scene.add(drapeau);
}

const CLE = 'rc_live_3c016bda6b3d41239f68bcac382a955a';

// Récupération des données des pays depuis l'API restcountries
fetch('https://api.restcountries.com/countries/v5?limit=30&api_key=' + CLE)
  .then(function (reponse) {
    return reponse.json();
  })
  .then(function (donnees) {
    console.log('Réponse restcountries :', donnees);

    let liste = donnees.objects;
    if (!liste && donnees.data) {
      liste = donnees.data.objects;
    }

    liste.forEach(function (pays) {
      if (pays.coordinates && pays.codes) {
        ajouterDrapeau(pays);
      }
    });
  })
  .catch(function (erreur) {
    console.log('Erreur restcountries :', erreur);
  });

function animate() {
  renderer.render(scene, camera);
}
renderer.setAnimationLoop(animate);