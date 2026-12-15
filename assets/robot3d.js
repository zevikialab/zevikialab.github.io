/* Real 3D robot for the home page (three.js + a glTF model).
   If anything fails (no WebGL, blocked CDN, missing model) the flat fallback robot stays. */
(async function () {
  'use strict';
  var stage = document.getElementById('stage');
  if (!stage) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  try {
    var t = document.createElement('canvas');
    if (!(t.getContext('webgl2') || t.getContext('webgl'))) return;
  } catch (e) { return; }

  var THREE, GLTFLoader;
  try {
    THREE = await import('three');
    GLTFLoader = (await import('three/addons/loaders/GLTFLoader.js')).GLTFLoader;
  } catch (e) { console.warn('3D robot libraries not available:', e); return; }

  var bot = stage.querySelector('.robot');
  /* Your own model first (put it at /assets/robot.glb), then the free CC0 sample robot. */
  var urls = [
    '/assets/robot.glb',
    'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r160/examples/models/gltf/RobotExpressive/RobotExpressive.glb'
  ];
  var gltf = null, loader = new GLTFLoader();
  for (var i = 0; i < urls.length && !gltf; i++) {
    try { gltf = await loader.loadAsync(urls[i]); } catch (e) { gltf = null; }
  }
  if (!gltf) { console.warn('3D robot model could not be loaded'); return; }

  var canvas = document.createElement('canvas');
  canvas.className = 'r3d';
  bot.appendChild(canvas);

  var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60);
  camera.position.set(0, 1.15, 7.2);
  camera.lookAt(0, 1.0, 0);

  scene.add(new THREE.HemisphereLight(0xcfe3ff, 0x20255a, 1.15));
  var key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(3, 5, 4); scene.add(key);
  var rim = new THREE.PointLight(0x22e5d0, 40, 14); rim.position.set(-3.5, 2.2, -2.5); scene.add(rim);
  var rim2 = new THREE.PointLight(0x8b5cf6, 30, 14); rim2.position.set(3.5, 1.5, -2.5); scene.add(rim2);

  var model = gltf.scene;
  var box = new THREE.Box3().setFromObject(model), size = new THREE.Vector3(), ctr = new THREE.Vector3();
  box.getSize(size); box.getCenter(ctr);
  var s = 2.1 / (size.y || 1);
  model.scale.setScalar(s);
  model.position.set(-ctr.x * s, -box.min.y * s, -ctr.z * s);
  var pivot = new THREE.Group(); pivot.add(model); scene.add(pivot);

  var mixer = new THREE.AnimationMixer(model), actions = {}, current = null;
  gltf.animations.forEach(function (c) { actions[c.name.toLowerCase()] = mixer.clipAction(c); });
  function find() {
    for (var a = 0; a < arguments.length; a++) {
      var k = Object.keys(actions);
      for (var j = 0; j < k.length; j++) if (k[j].indexOf(arguments[a]) !== -1) return actions[k[j]];
    }
    return null;
  }
  var map = {
    walk: find('walking', 'walk', 'run'),
    idle: find('idle', 'standing', 'stand'),
    wave: find('wave', 'thumbsup', 'yes', 'dance')
  };
  function play(name) {
    var next = map[name] || map.idle || map.walk;
    if (!next || next === current) return;
    next.reset().setEffectiveWeight(1).fadeIn(0.25).play();
    if (current) current.fadeOut(0.25);
    current = next;
  }

  var targetY = Math.PI / 2, facing = 'side';
  window.ZEE3D = {
    state: function (name) {
      play(name);
      facing = name === 'wave' ? 'front' : 'side';
    },
    dir: function (d) { targetY = d >= 0 ? Math.PI / 2 : -Math.PI / 2; }
  };

  function fit() {
    var w = bot.clientWidth, h = bot.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  bot.classList.add('is3d'); stage.classList.add('has3d');
  fit();
  if (window.ResizeObserver) new ResizeObserver(fit).observe(bot); else window.addEventListener('resize', fit);

  /* start in whatever state the page logic is in */
  play(bot.classList.contains('waving') ? 'wave' : (bot.classList.contains('walking') ? 'walk' : 'idle'));

  var clock = new THREE.Clock(), visible = true;
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }, { threshold: 0 }).observe(stage);
  (function loop() {
    requestAnimationFrame(loop);
    var dt = clock.getDelta();
    if (!visible || document.hidden) return;
    mixer.update(dt);
    var goal = facing === 'front' ? 0 : targetY;
    pivot.rotation.y += (goal - pivot.rotation.y) * Math.min(1, dt * 8);
    renderer.render(scene, camera);
  })();
})();
