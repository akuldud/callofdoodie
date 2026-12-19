import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x15191b);
scene.fog = new THREE.Fog(0x15191b, 20, 75);

const camera = new THREE.PerspectiveCamera(
  70,
  window.innerWidth / window.innerHeight,
  0.1,
  120
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

const canvas = renderer.domElement;

const screen = document.getElementById("screen");
const startButton = document.getElementById("start");
const crosshair = document.getElementById("crosshair");
const message = document.getElementById("message");

const panelHeading = document.querySelector(".panel h1");
const panelText = document.querySelector(".panel p");

scene.add(new THREE.HemisphereLight(0xbac8d1, 0x34302b, 2));

const sunlight = new THREE.DirectionalLight(0xffffff, 2);
sunlight.position.set(-8, 18, 8);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(1024, 1024);
scene.add(sunlight);

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(150, 150),
  new THREE.MeshStandardMaterial({ color: 0x343a38, roughness: 1 })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

const grid = new THREE.GridHelper(150, 75, 0x555b59, 0x424745);
grid.position.y = 0.015;
scene.add(grid);

const player = new THREE.Group();
player.position.set(0, 0, 8);
scene.add(player);

const survivorMaterials = {
  jacket: new THREE.MeshStandardMaterial({ color: 0x394a50, roughness: 0.88 }),
  pants: new THREE.MeshStandardMaterial({ color: 0x24292d, roughness: 0.92 }),
  boots: new THREE.MeshStandardMaterial({ color: 0x151719, roughness: 0.95 }),
  skin: new THREE.MeshStandardMaterial({ color: 0xb89b80, roughness: 0.9 }),
  armor: new THREE.MeshStandardMaterial({ color: 0x59676a, roughness: 0.82 }),
  gear: new THREE.MeshStandardMaterial({ color: 0x242725, roughness: 0.75 }),
  metal: new THREE.MeshStandardMaterial({ color: 0x55595c, metalness: 0.75, roughness: 0.38 })
};

function survivorMesh(geometry, material, position) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.copy(position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  player.add(mesh);
  return mesh;
}

function addSegment(start, end, radius, material, parent = player) {
  const direction = end.clone().sub(start);
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius * 0.92, direction.length(), 8),
    material
  );
  mesh.position.copy(start).add(end).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    direction.clone().normalize()
  );
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

// Torso and pelvis
survivorMesh(
  new THREE.CylinderGeometry(0.34, 0.27, 0.72, 7),
  survivorMaterials.jacket,
  new THREE.Vector3(0, 1.08, 0)
);
survivorMesh(
  new THREE.BoxGeometry(0.52, 0.25, 0.34),
  survivorMaterials.pants,
  new THREE.Vector3(0, 0.68, 0)
);
survivorMesh(
  new THREE.BoxGeometry(0.54, 0.09, 0.38),
  survivorMaterials.gear,
  new THREE.Vector3(0, 0.79, 0)
);

// One compact piece of gear keeps the silhouette readable without over-detailing it.
survivorMesh(
  new THREE.BoxGeometry(0.38, 0.42, 0.18),
  survivorMaterials.gear,
  new THREE.Vector3(0, 1.12, 0.24)
);

// Legs are pivoted for a restrained walking animation.
const leftLeg = new THREE.Group();
leftLeg.position.set(-0.19, 0.65, 0);
player.add(leftLeg);
const rightLeg = new THREE.Group();
rightLeg.position.set(0.19, 0.65, 0);
player.add(rightLeg);

function buildLeg(parent) {
  const thigh = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.105, 0.28, 4, 8),
    survivorMaterials.pants
  );
  thigh.position.y = -0.22;
  thigh.castShadow = true;
  parent.add(thigh);

  const calf = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.09, 0.24, 4, 8),
    survivorMaterials.pants
  );
  calf.position.y = -0.39;
  calf.castShadow = true;
  parent.add(calf);

  const boot = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.16, 0.36),
    survivorMaterials.boots
  );
  boot.position.set(0, -0.57, -0.07);
  boot.castShadow = true;
  parent.add(boot);
}
buildLeg(leftLeg);
buildLeg(rightLeg);

// Head, neck and helmet
survivorMesh(
  new THREE.CylinderGeometry(0.07, 0.09, 0.12, 8),
  survivorMaterials.skin,
  new THREE.Vector3(0, 1.55, 0)
);
survivorMesh(
  new THREE.DodecahedronGeometry(0.235, 1),
  survivorMaterials.skin,
  new THREE.Vector3(0, 1.78, -0.005)
);
survivorMesh(
  new THREE.SphereGeometry(0.255, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58),
  survivorMaterials.armor,
  new THREE.Vector3(0, 1.82, 0)
);

// Arms held in a natural rifle-ready pose.
const leftShoulder = new THREE.Vector3(-0.38, 1.34, 0);
const leftElbow = new THREE.Vector3(-0.32, 1.18, -0.27);
const leftWrist = new THREE.Vector3(-0.13, 1.13, -0.48);
addSegment(leftShoulder, leftElbow, 0.095, survivorMaterials.jacket);
addSegment(leftElbow, leftWrist, 0.085, survivorMaterials.jacket);

const rightShoulder = new THREE.Vector3(0.38, 1.34, 0);
const rightElbow = new THREE.Vector3(0.43, 1.19, -0.18);
const rightWrist = new THREE.Vector3(0.38, 1.12, -0.43);
addSegment(rightShoulder, rightElbow, 0.095, survivorMaterials.jacket);
addSegment(rightElbow, rightWrist, 0.085, survivorMaterials.jacket);

for (const wrist of [leftWrist, rightWrist]) {
  survivorMesh(
    new THREE.DodecahedronGeometry(0.09, 0),
    survivorMaterials.skin,
    wrist
  );
}

const weapon = new THREE.Group();
weapon.position.set(0.38, 1.12, -0.35);
player.add(weapon);

const gunBody = new THREE.Mesh(
  new THREE.BoxGeometry(0.18, 0.18, 0.85),
  new THREE.MeshStandardMaterial({
    color: 0x17191b,
    metalness: 0.65,
    roughness: 0.4
  })
);
weapon.add(gunBody);

const barrel = new THREE.Mesh(
  new THREE.CylinderGeometry(0.045, 0.045, 0.38, 12),
  new THREE.MeshStandardMaterial({ color: 0x55595c, metalness: 0.8 })
);
barrel.rotation.x = Math.PI / 2;
barrel.position.z = -0.57;
weapon.add(barrel);

const muzzle = new THREE.Object3D();
muzzle.position.set(0, 0, -0.78);
weapon.add(muzzle);

let playing = false;
let mouseLocked = false;
let gameStarted = false;
let paused = false;

let ammo = 12;
let reserve = 60;
let health = 100;
let kills = 0;
let cash = 0;
let wave = 1;
let reloading = false;
let reloadTime = 0;
let weaponDamage = 1;
let movementSpeed = 5;
let shopOpen = false;
const isTouchMode = window.matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0;

let yaw = 0;
let pitch = 0;
let walkCycle = 0;
let footstepTimer = 0;
let zombieGroanTimer = 3;
let waveSpawnTimer = 0;
let waveClearTimer = 0;

const keys = {};
const zombies = [];
const effects = [];
const raycaster = new THREE.Raycaster();
raycaster.far = 70;

const ui = {
  ammo: document.getElementById("ammo"),
  reserve: document.getElementById("reserve"),
  health: document.getElementById("health"),
  kills: document.getElementById("kills"),
  cash: document.getElementById("cash"),
  wave: document.getElementById("wave")
};

const shop = document.getElementById("shop");
const shopCash = document.getElementById("shop-cash");
const shopClose = document.getElementById("shop-close");

let audioContext;
let audioMaster;
let pauseAmbience;
let pauseAmbienceGain;

function ensureAudio() {
  if (!audioContext) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;

    audioContext = new AudioContextClass();
    audioMaster = audioContext.createGain();
    audioMaster.gain.value = 1;
    const compressor = audioContext.createDynamicsCompressor();
    compressor.threshold.value = -18;
    compressor.knee.value = 12;
    compressor.ratio.value = 6;
    compressor.attack.value = 0.003;
    compressor.release.value = 0.25;
    audioMaster.connect(compressor);
    compressor.connect(audioContext.destination);

    pauseAmbienceGain = audioContext.createGain();
    pauseAmbienceGain.gain.value = 0.0001;
    const filter = audioContext.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 900;
    filter.Q.value = 0.7;
    pauseAmbienceGain.connect(filter);
    filter.connect(audioMaster);

    pauseAmbience = [];
    [55, 82.41, 110].forEach((frequency, index) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = index === 1 ? "triangle" : "sine";
      oscillator.frequency.value = frequency;
      oscillator.detune.value = index * 7 - 7;
      gain.gain.value = index === 0 ? 0.76 : 0.32;
      oscillator.connect(gain);
      gain.connect(pauseAmbienceGain);
      oscillator.start();
      pauseAmbience.push(oscillator);
    });

    const lfo = audioContext.createOscillator();
    const lfoGain = audioContext.createGain();
    lfo.frequency.value = 0.09;
    lfoGain.gain.value = 55;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();
  }

  if (audioContext.state === "suspended") {
    audioContext.resume().catch(() => {});
  }
  return audioContext;
}

function playStartupChime() {
  const context = ensureAudio();
  if (!context) return;

  const now = context.currentTime;
  [440, 660].forEach((frequency, index) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const start = now + index * 0.09;
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.84, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.28);
    oscillator.connect(gain);
    gain.connect(audioMaster);
    oscillator.start(start);
    oscillator.stop(start + 0.3);
  });
}

function playMenuSound(opening) {
  const context = ensureAudio();
  if (!context) return;
  const now = context.currentTime;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(opening ? 220 : 330, now);
  oscillator.frequency.exponentialRampToValueAtTime(opening ? 330 : 220, now + 0.18);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.38, now + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
  oscillator.connect(gain);
  gain.connect(audioMaster);
  oscillator.start(now);
  oscillator.stop(now + 0.25);
}

function startPauseAmbience() {
  ensureAudio();
  if (!audioContext || !pauseAmbienceGain) return;
  const now = audioContext.currentTime;
  pauseAmbienceGain.gain.cancelScheduledValues(now);
  pauseAmbienceGain.gain.setValueAtTime(Math.max(0.0001, pauseAmbienceGain.gain.value), now);
  pauseAmbienceGain.gain.exponentialRampToValueAtTime(0.84, now + 2.8);
}

function stopPauseAmbience() {
  if (!audioContext || !pauseAmbienceGain) return;
  const now = audioContext.currentTime;
  pauseAmbienceGain.gain.cancelScheduledValues(now);
  pauseAmbienceGain.gain.setValueAtTime(Math.max(0.0001, pauseAmbienceGain.gain.value), now);
  pauseAmbienceGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);
}

function playFootstep() {
  const context = ensureAudio();
  if (!context) return;
  const now = context.currentTime;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = "triangle";
  oscillator.frequency.setValueAtTime(85, now);
  oscillator.frequency.exponentialRampToValueAtTime(48, now + 0.075);
  gain.gain.setValueAtTime(0.64, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
  oscillator.connect(gain);
  gain.connect(audioMaster);
  oscillator.start(now);
  oscillator.stop(now + 0.1);
}

function playKillSound() {
  const context = ensureAudio();
  if (!context) return;
  const now = context.currentTime;
  [0, 0.055].forEach((offset, index) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = index ? "triangle" : "sine";
    oscillator.frequency.setValueAtTime(index ? 180 : 110, now + offset);
    oscillator.frequency.exponentialRampToValueAtTime(index ? 70 : 55, now + offset + 0.22);
    gain.gain.setValueAtTime(index ? 0.64 : 0.84, now + offset);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.25);
    oscillator.connect(gain);
    gain.connect(audioMaster);
    oscillator.start(now + offset);
    oscillator.stop(now + offset + 0.26);
  });
}

function playZombieGroan(zombie) {
  const context = ensureAudio();
  if (!context) return;
  const now = context.currentTime;
  const oscillator = context.createOscillator();
  const overtone = context.createOscillator();
  const filter = context.createBiquadFilter();
  const gain = context.createGain();

  oscillator.type = "sawtooth";
  overtone.type = "sine";
  oscillator.frequency.setValueAtTime(58 + Math.random() * 12, now);
  oscillator.frequency.linearRampToValueAtTime(43 + Math.random() * 8, now + 1.05);
  overtone.frequency.setValueAtTime(116 + Math.random() * 18, now);
  filter.type = "lowpass";
  filter.frequency.value = 280;
  filter.Q.value = 5;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.64, now + 0.18);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.12);
  oscillator.connect(filter);
  overtone.connect(filter);
  filter.connect(gain);
  gain.connect(audioMaster);
  oscillator.start(now);
  overtone.start(now);
  oscillator.stop(now + 1.15);
  overtone.stop(now + 1.15);
}

function updateHUD() {
  ui.ammo.textContent = ammo;
  ui.reserve.textContent = reserve;
  ui.health.textContent = Math.round(THREE.MathUtils.clamp(health, 0, 100));
  ui.kills.textContent = kills;
  ui.cash.textContent = `$${cash}`;
  ui.wave.textContent = wave;
}

function showMessage(text, duration = 1.5) {
  message.textContent = text;
  window.clearTimeout(showMessage.timeout);
  showMessage.timeout = window.setTimeout(() => {
    message.textContent = "";
  }, duration * 1000);
}

function resetGame() {
  for (const zombie of zombies) scene.remove(zombie);
  zombies.length = 0;

  ammo = 12;
  reserve = 60;
  health = 100;
  kills = 0;
  cash = 0;
  wave = 1;
  reloading = false;
  reloadTime = 0;
  waveSpawnTimer = 0;
  waveClearTimer = 0;
  zombieGroanTimer = 3;
  weaponDamage = 1;
  movementSpeed = 5;
  player.position.set(0, 0, 8);
  yaw = 0;
  pitch = 0;
  updateHUD();
}

function requestPointerLock() {
  if (isTouchMode) {
    mouseLocked = true;
    return;
  }
  if (canvas.requestPointerLock) canvas.requestPointerLock();
}

function startGame() {
  if (!gameStarted) {
    resetGame();
    gameStarted = true;
  }

  ensureAudio();
  window.setTimeout(playStartupChime, 50);
  stopPauseAmbience();
  playing = true;
  paused = false;
  screen.style.display = "none";
  panelHeading.textContent = "Call of Doodie";
  panelText.textContent = "Survive the incoming waves.";
  startButton.textContent = "DEPLOY";
  message.textContent = "";
  requestPointerLock();
}

function resumeGame() {
  ensureAudio();
  stopPauseAmbience();
  playMenuSound(false);
  playing = true;
  paused = false;
  screen.style.display = "none";
  message.textContent = "";
  requestPointerLock();
}

function showPauseScreen() {
  screen.style.display = "grid";
  panelHeading.textContent = "PAUSED";
  panelText.textContent = "Your mission is waiting.";
  startButton.textContent = "RESUME";
  message.textContent = "";
}

function pauseGame() {
  if (!playing) return;
  playing = false;
  paused = true;
  for (const key in keys) keys[key] = false;
  playMenuSound(true);
  startPauseAmbience();
  showPauseScreen();
}

function gameOver() {
  playing = false;
  paused = false;
  gameStarted = false;
  for (const key in keys) keys[key] = false;
  if (mouseLocked) document.exitPointerLock();

  screen.style.display = "grid";
  panelHeading.textContent = "MISSION FAILED";
  panelText.textContent =
    `You survived ${wave} waves and eliminated ${kills} zombies.`;
  startButton.textContent = "PLAY AGAIN";
}

function updateShopCash() {
  shopCash.textContent = `Cash: $${cash}`;
}

function openShop() {
  if (!gameStarted || !playing) return;
  playing = false;
  shopOpen = true;
  updateShopCash();
  shop.style.display = "grid";
  shop.setAttribute("aria-hidden", "false");
  if (mouseLocked) document.exitPointerLock();
}

function closeShop() {
  shopOpen = false;
  shop.style.display = "none";
  shop.setAttribute("aria-hidden", "true");
  playing = true;
  requestPointerLock();
}

shopClose.addEventListener("click", closeShop);

document.querySelectorAll(".shop-item").forEach((button) => {
  button.addEventListener("click", () => {
    const action = button.dataset.action;
    const purchases = {
      damage: [250, () => { weaponDamage++; }],
      speed: [200, () => { movementSpeed += 1; }],
      ammo: [100, () => { reserve += 30; }],
      health: [150, () => { health = 100; }]
    };
    const purchase = purchases[action];
    if (!purchase) return;

    const [cost, apply] = purchase;
    if (cash < cost) {
      showMessage("NOT ENOUGH CASH");
      updateShopCash();
      return;
    }

    cash -= cost;
    apply();
    updateHUD();
    updateShopCash();
  });
});

startButton.addEventListener("click", () => {
  if (paused || startButton.textContent === "RESUME") {
    resumeGame();
  } else if (startButton.textContent === "PLAY AGAIN") {
    resetGame();
    gameStarted = true;
    startGame();
  } else {
    startGame();
  }
});

function createZombie() {
  const zombie = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: 0x668b54, roughness: 0.95 });

  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.32, 0.72, 4, 8),
    skin
  );
  torso.position.y = 0.88;
  torso.castShadow = true;

  const zombieHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.25, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0x789d63, roughness: 1 })
  );
  zombieHead.position.y = 1.62;
  zombieHead.castShadow = true;

  zombie.add(torso, zombieHead);

  const angle = Math.random() * Math.PI * 2;
  const distance = 24 + Math.random() * 14;
  zombie.position.set(
    player.position.x + Math.cos(angle) * distance,
    0,
    player.position.z + Math.sin(angle) * distance
  );

  zombie.userData.health = 3 + Math.floor(wave / 3);
  zombie.userData.hitMeshes = [torso, zombieHead];
  for (const mesh of zombie.userData.hitMeshes) mesh.userData.zombie = zombie;

  scene.add(zombie);
  zombies.push(zombie);
}

function removeZombie(zombie) {
  scene.remove(zombie);
  const index = zombies.indexOf(zombie);
  if (index !== -1) zombies.splice(index, 1);
}

function createTracer(start, end) {
  const geometry = new THREE.BufferGeometry().setFromPoints([start, end]);
  const line = new THREE.Line(
    geometry,
    new THREE.LineBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.8 })
  );
  scene.add(line);
  effects.push({ object: line, life: 0.08, duration: 0.08 });
}

function createMuzzleFlash(position) {
  const flash = new THREE.PointLight(0xffb347, 12, 5);
  flash.position.copy(position);
  scene.add(flash);
  effects.push({ light: flash, life: 0.07, duration: 0.07 });
}

function createHitMarker() {
  const marker = document.createElement("div");
  marker.className = "hit-marker";
  marker.textContent = "×";
  document.body.appendChild(marker);
  window.setTimeout(() => marker.remove(), 120);
}

function reload() {
  if (reloading || ammo === 12 || reserve <= 0) return;
  reloading = true;
  reloadTime = 1.2;
  showMessage("RELOADING");
}

function finishReload() {
  const needed = 12 - ammo;
  const loaded = Math.min(needed, reserve);
  ammo += loaded;
  reserve -= loaded;
  reloading = false;
  updateHUD();
  message.textContent = "";
}

function shoot() {
  if (!playing || !mouseLocked || ammo <= 0 || reloading) {
    if (ammo <= 0) showMessage("OUT OF AMMO! PRESS R");
    return;
  }

  ammo--;
  updateHUD();

  raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
  const targets = [];
  for (const zombie of zombies) targets.push(...zombie.userData.hitMeshes);
  const hits = raycaster.intersectObjects(targets);

  const direction = camera.getWorldDirection(new THREE.Vector3());
  let end = camera.position.clone().add(direction.multiplyScalar(70));

  if (hits.length > 0) {
    end = hits[0].point.clone();
    const zombie = hits[0].object.userData.zombie;
    if (zombie) {
      zombie.userData.health -= weaponDamage;
      createHitMarker();
      if (zombie.userData.health <= 0) {
        removeZombie(zombie);
        playKillSound();
        kills++;
        cash += 100;
        updateHUD();
      }
    }
  }

  weapon.updateWorldMatrix(true, true);
  const muzzlePosition = new THREE.Vector3();
  muzzle.getWorldPosition(muzzlePosition);
  createTracer(muzzlePosition, end);
  createMuzzleFlash(muzzlePosition);
}

document.addEventListener("keydown", (event) => {
  keys[event.code] = true;
  if (event.code === "KeyR") reload();
  if (event.code === "KeyB" && !shopOpen) openShop();

  if (
    playing &&
    ["KeyW", "KeyA", "KeyS", "KeyD", "Space"].includes(event.code)
  ) {
    event.preventDefault();
  }
});

document.addEventListener("keyup", (event) => {
  keys[event.code] = false;
});

document.addEventListener("mousemove", (event) => {
  if (!playing || !mouseLocked) return;
  yaw -= event.movementX * 0.002;
  pitch -= event.movementY * 0.002;
  pitch = THREE.MathUtils.clamp(pitch, -1.45, 1.45);
});

document.addEventListener("mousedown", (event) => {
  if (event.button === 0 && playing && mouseLocked) shoot();
});

if (isTouchMode) {
  document.querySelectorAll(".move-button").forEach((button) => {
    const setMovement = (active) => {
      if (active && playing) keys[button.dataset.key] = true;
      if (!active) keys[button.dataset.key] = false;
    };
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      setMovement(true);
    });
    button.addEventListener("pointerup", () => setMovement(false));
    button.addEventListener("pointercancel", () => setMovement(false));
  });

  const aimPad = document.getElementById("aim-pad");
  let aimPointerId = null;
  let previousAimX = 0;
  let previousAimY = 0;
  aimPad.addEventListener("pointerdown", (event) => {
    if (!playing) return;
    aimPointerId = event.pointerId;
    previousAimX = event.clientX;
    previousAimY = event.clientY;
    aimPad.setPointerCapture(event.pointerId);
  });
  aimPad.addEventListener("pointermove", (event) => {
    if (!playing || event.pointerId !== aimPointerId) return;
    const deltaX = event.clientX - previousAimX;
    const deltaY = event.clientY - previousAimY;
    yaw -= deltaX * 0.005;
    pitch -= deltaY * 0.004;
    pitch = THREE.MathUtils.clamp(pitch, -1.45, 1.45);
    previousAimX = event.clientX;
    previousAimY = event.clientY;
  });
  aimPad.addEventListener("pointerup", (event) => {
    if (event.pointerId === aimPointerId) aimPointerId = null;
  });
  aimPad.addEventListener("pointercancel", () => {
    aimPointerId = null;
  });

  document.getElementById("mobile-fire").addEventListener("pointerdown", (event) => {
    event.preventDefault();
    if (playing) shoot();
  });
  document.getElementById("mobile-reload").addEventListener("pointerdown", (event) => {
    event.preventDefault();
    if (playing) reload();
  });
  document.getElementById("mobile-pause").addEventListener("pointerdown", (event) => {
    event.preventDefault();
    if (playing) pauseGame();
  });
}

document.addEventListener("pointerlockchange", () => {
  if (!isTouchMode) {
    mouseLocked = document.pointerLockElement === canvas;
    if (playing && !mouseLocked && !shopOpen) pauseGame();
    if (playing && mouseLocked) message.textContent = "";
  }
});

canvas.addEventListener("click", () => {
  if (!isTouchMode && playing && !mouseLocked) requestPointerLock();
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden && playing) {
    if (mouseLocked) document.exitPointerLock();
    else pauseGame();
  }
});

function updatePlayer(delta) {
  const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
  const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
  const movement = new THREE.Vector3();

  if (keys.KeyW) movement.add(forward);
  if (keys.KeyS) movement.sub(forward);
  if (keys.KeyD) movement.add(right);
  if (keys.KeyA) movement.sub(right);

  const isMoving = movement.lengthSq() > 0;
  if (isMoving) {
    movement.normalize();
    player.position.addScaledVector(movement, movementSpeed * delta);
    walkCycle += delta * 9;
    if (playing) {
      footstepTimer -= delta;
      if (footstepTimer <= 0) {
        playFootstep();
        footstepTimer = 0.46;
      }
    }
  } else {
    walkCycle += (0 - walkCycle) * Math.min(1, delta * 10);
    footstepTimer = 0;
  }
  const stride = isMoving ? Math.sin(walkCycle) * 0.48 : 0;
  leftLeg.rotation.x = THREE.MathUtils.lerp(leftLeg.rotation.x, stride, Math.min(1, delta * 12));
  rightLeg.rotation.x = THREE.MathUtils.lerp(rightLeg.rotation.x, -stride, Math.min(1, delta * 12));
  player.position.x = THREE.MathUtils.clamp(player.position.x, -70, 70);
  player.position.z = THREE.MathUtils.clamp(player.position.z, -70, 70);
  player.rotation.y = yaw;

  const cameraTarget = player.position
    .clone()
    .add(new THREE.Vector3(0, 1.35, 0))
    .add(forward.clone().multiplyScalar(1));
  const cameraOffset = forward.clone().multiplyScalar(-4);
  cameraOffset.y = 2.2;
  camera.position.copy(player.position).add(cameraOffset).add(new THREE.Vector3(0, 1.4, 0));

  const direction = forward.clone();
  direction.y = pitch;
  direction.normalize();
  cameraTarget.copy(camera.position).add(direction.multiplyScalar(10));
  camera.lookAt(cameraTarget);
}

function updateReload(delta) {
  if (!reloading) return;
  reloadTime -= delta;
  if (reloadTime <= 0) finishReload();
}

function updateZombies(delta) {
  if (zombies.length > 0) {
    zombieGroanTimer -= delta;
    if (zombieGroanTimer <= 0) {
      playZombieGroan(zombies[Math.floor(Math.random() * zombies.length)]);
      zombieGroanTimer = 4 + Math.random() * 5;
    }
  }

  for (const zombie of [...zombies]) {
    const toPlayer = player.position.clone().sub(zombie.position);
    const distance = toPlayer.length();
    if (distance > 1.15) {
      toPlayer.normalize();
      zombie.position.addScaledVector(toPlayer, (1.2 + wave * 0.12) * delta);
      zombie.lookAt(player.position.x, zombie.position.y, player.position.z);
    } else {
      health = THREE.MathUtils.clamp(health - 12 * delta, 0, 100);
      if (health <= 0) {
        health = 0;
        updateHUD();
        gameOver();
        return;
      }
      updateHUD();
    }
  }
}

function updateWaves(delta) {
  if (zombies.length === 0 && waveClearTimer > 0) {
    waveClearTimer -= delta;
    if (waveClearTimer <= 0) {
      wave++;
      waveSpawnTimer = 0;
      updateHUD();
      showMessage(`WAVE ${wave}`);
    }
    return;
  }

  if (zombies.length === 0 && waveClearTimer <= 0) {
    waveClearTimer = 3;
  }

  if (zombies.length < Math.min(3 + wave * 2, 20)) {
    waveSpawnTimer -= delta;
    if (waveSpawnTimer <= 0) {
      createZombie();
      waveSpawnTimer = Math.max(0.35, 1.2 - wave * 0.04);
    }
  }
}

function updateEffects(delta) {
  for (let i = effects.length - 1; i >= 0; i--) {
    const effect = effects[i];
    effect.life -= delta;
    if (effect.life <= 0) {
      if (effect.light) scene.remove(effect.light);
      if (effect.object) {
        scene.remove(effect.object);
        effect.object.geometry.dispose();
        effect.object.material.dispose();
      }
      effects.splice(i, 1);
    }
  }
}

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.05);

  updatePlayer(delta);
  if (playing) {
    updateReload(delta);
    updateZombies(delta);
    updateWaves(delta);
  }
  updateEffects(delta);
  renderer.render(scene, camera);
}

updateHUD();
animate();
