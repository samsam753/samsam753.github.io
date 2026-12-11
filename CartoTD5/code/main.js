import * as THREE from 'three';

const destinations = [
  { nom: 'Polytech Sophia', lat: 43.6156, lon: 7.0714 },
  { nom: 'Basic-Fit', lat: 43.6153, lon: 7.0725 },
  { nom: 'Resto U Hélios', lat: 43.6160, lon: 7.0720 }
];

const video = document.getElementById('video');
const infoDiv = document.getElementById('info');
const selectDestination = document.getElementById('destination');

destinations.forEach(function (dest, index) {
  const option = document.createElement('option');
  option.value = index;
  option.textContent = dest.nom;
  selectDestination.appendChild(option);
});

let destinationChoisie = destinations[0];
selectDestination.addEventListener('change', function () {
  destinationChoisie = destinations[selectDestination.value];
  majInfo();
});

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
scene.add(camera);

const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

scene.add(new THREE.AmbientLight(0xffffff, 2));
const lumiere = new THREE.DirectionalLight(0xffffff, 2);
lumiere.position.set(1, 2, 1);
scene.add(lumiere);

const matiereFleche = new THREE.MeshStandardMaterial({ color: 0x00ff66 });

const fleche = new THREE.Group();

const corps = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1, 24), matiereFleche);
corps.rotation.x = Math.PI / 2;
corps.position.z = 0.25;
fleche.add(corps);

const tete = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.6, 24), matiereFleche);
tete.rotation.x = -Math.PI / 2;
tete.position.z = -0.55;
fleche.add(tete);

const pivot = new THREE.Group();
pivot.position.set(0, -0.6, -3);
pivot.add(fleche);
camera.add(pivot);

navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
  .then(function (stream) {
    video.srcObject = stream;
    video.play();
  })
  .catch(function () {
    infoDiv.textContent = 'Erreur : caméra inaccessible (HTTPS obligatoire)';
  });

let cap = 0;
let angleCible = 0;
let angleLisse = 0;
let maPosition = null;
let precision = null;

function appliquerAlpha(alpha) {
  angleCible = alpha;
  cap = (360 - alpha) % 360;
  if (cap < 0) cap += 360;
}

window.addEventListener('deviceorientationabsolute', function (event) {
  if (event.alpha !== null) {
    const angleEcran = (screen.orientation && screen.orientation.angle) || 0;
    appliquerAlpha(event.alpha - angleEcran);
  }
}, true);

window.addEventListener('deviceorientation', function (event) {
  if (event.webkitCompassHeading !== undefined && event.webkitCompassHeading !== null) {
    appliquerAlpha(360 - event.webkitCompassHeading);
  }
}, true);

document.body.addEventListener('click', function () {
  if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
    DeviceOrientationEvent.requestPermission();
  }
});

navigator.geolocation.watchPosition(function (position) {
  maPosition = { lat: position.coords.latitude, lon: position.coords.longitude };
  precision = position.coords.accuracy;
}, function (erreur) {
  console.log('Erreur de géolocalisation :', erreur.message);
}, { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 });

function distanceMetres(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const p1 = lat1 * Math.PI / 180;
  const p2 = lat2 * Math.PI / 180;
  const dp = (lat2 - lat1) * Math.PI / 180;
  const dl = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dp / 2) * Math.sin(dp / 2) +
            Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) * Math.sin(dl / 2);
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function cheminDegres(lat1, lon1, lat2, lon2) {
  const p1 = lat1 * Math.PI / 180;
  const p2 = lat2 * Math.PI / 180;
  const dl = (lon2 - lon1) * Math.PI / 180;
  const y = Math.sin(dl) * Math.cos(p2);
  const x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
  const angle = Math.atan2(y, x) * 180 / Math.PI;
  return (angle + 360) % 360;
}

function majInfo() {
  if (!maPosition) {
    infoDiv.textContent = 'En attente du GPS...';
    return;
  }
  const dist = distanceMetres(maPosition.lat, maPosition.lon, destinationChoisie.lat, destinationChoisie.lon);
  let texteDistance;
  if (dist >= 1000) {
    texteDistance = (dist / 1000).toFixed(2) + ' km';
  } else {
    texteDistance = Math.round(dist) + ' m';
  }

  let message = '<div id="distance">' + texteDistance + '</div>';
  if (dist < 15) {
    message += '<div>Vous êtes arrivé !</div>';
    matiereFleche.color.set(0xffcc00);
  } else {
    message += '<div>vers ' + destinationChoisie.nom + '</div>';
    matiereFleche.color.set(0x00ff66);
  }
  message += '<div style="font-size:13px;opacity:0.8;">Cap : ' + cap.toFixed(0) + '° | GPS : ±' + precision.toFixed(0) + ' m</div>';
  infoDiv.innerHTML = message;
}

setInterval(majInfo, 500);

function animate(temps) {
  let delta = angleCible - angleLisse;
  if (Math.abs(delta) > 180) {
    delta -= Math.sign(delta) * 360;
  }
  angleLisse += delta * 0.1;

  if (maPosition) {
    fleche.visible = true;
    const cheminVoulu = cheminDegres(maPosition.lat, maPosition.lon, destinationChoisie.lat, destinationChoisie.lon);
    const capLisse = (360 - angleLisse) % 360;
    const angleRelatif = cheminVoulu - capLisse;
    fleche.rotation.y = -THREE.MathUtils.degToRad(angleRelatif);
  } else {
    fleche.visible = false;
  }

  const pulsation = 1.3 + 0.05 * Math.sin(temps / 300);
  pivot.scale.setScalar(pulsation);

  renderer.render(scene, camera);
}
renderer.setAnimationLoop(animate);

window.addEventListener('resize', function () {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});