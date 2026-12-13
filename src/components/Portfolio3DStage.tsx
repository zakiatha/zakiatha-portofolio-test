import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {
  Activity,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Gamepad2,
  Hand,
  Monitor,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { PageId, PROJECTS, ProjectItem } from '../data/portfolioData';
import { ThemeMode } from '../utils/portfolioLogic';
import {
  CAMERA_PRESETS,
  CameraPresetId,
  RGB_MOOD_ORDER,
  RGB_MOOD_PALETTES,
  ResponsiveCameraSettings,
  RgbMoodId,
  ScreenMode,
  computeResponsiveCameraSettings,
  computeTotemOrbitPosition,
  computeZoomTargetPosition,
  cycleRgbMood,
  expDamp,
  getScaledCameraPreset,
  getSceneAtmosphere,
  isDoubleTap,
  isTapGesture,
  shouldStartDockCollapsed,
} from '../three/sceneMath';
import {
  CHARACTER_ACTIVITIES,
  CHARACTER_ACTIVITY_ORDER,
  CharacterActivityId,
  RoomWaypoint,
  buildRoomWalkWaypoints,
  computeFullCharacterPose,
  computeWalkDurationSec,
  dampAngle,
  isInsideBedFootprint,
  pickNextActivity,
  sampleWalkPath,
} from '../three/characterLife';
import { createProceduralTextures } from '../three/textures';
import { RoomInteractableKind, buildStudioAssemblies } from '../three/models';

// Pre-allocated scratch helpers outside the render loop (zero per-frame GC)
const _pointerNdc = new THREE.Vector2();
const _targetCamPos = new THREE.Vector3();
const _targetControlsLook = new THREE.Vector3();
const _zoomTargetPos = new THREE.Vector3();

interface Portfolio3DStageProps {
  theme: ThemeMode;
  onNavigate: (page: PageId) => void;
  onSelectProject: (project: ProjectItem) => void;
}

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function Portfolio3DStage({
  theme,
  onNavigate,
  onSelectProject,
}: Portfolio3DStageProps) {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);

  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('overview');
  const [rgbMood, setRgbMood] = useState<RgbMoodId>('cobalt');
  const [screenMode, setScreenMode] = useState<ScreenMode>('coding');
  const [pcOverclock, setPcOverclock] = useState<boolean>(false);
  const [deskLampOn, setDeskLampOn] = useState<boolean>(true);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [activityId, setActivityId] = useState<CharacterActivityId>('coding');
  const [autoRoutine, setAutoRoutine] = useState<boolean>(true);
  const [activityMenuOpen, setActivityMenuOpen] = useState<boolean>(false);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? shouldStartDockCollapsed(window.innerWidth, window.innerHeight)
      : false
  );
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState<boolean>(false);
  const [hasInteractedCanvas, setHasInteractedCanvas] = useState<boolean>(false);
  const [tapRipple, setTapRipple] = useState<{ id: number; x: number; y: number } | null>(
    null
  );

  const bedCycleRef = useRef(0);
  const statusTimerRef = useRef<number | null>(null);
  const rippleTimerRef = useRef<number | null>(null);
  const rippleIdRef = useRef(0);

  // Mutable refs so React UI updates never tear down WebGLRenderer or reset camera/actor
  const stateRef = useRef({
    theme,
    rgbMood,
    screenMode,
    pcOverclock,
    deskLampOn,
    isPlaying: true,
    cameraFlightActive: false,
    cameraPreset: 'overview' as CameraPresetId,
    pendingZoomFactor: null as number | null,
    zoomGlideActive: false,
    waveRemainingSec: 0,
    activityId: 'coding' as CharacterActivityId,
    autoRoutine: true,
    activityElapsedSec: 0,
    autoStepIndex: 1,
    walkWaypoints: [
      { ...CHARACTER_ACTIVITIES.coding.station, kind: 'floor' },
    ] as RoomWaypoint[],
    walkProgress: 1,
    walkDurationSec: 2.6,
    currentPosX: CHARACTER_ACTIVITIES.coding.station.x,
    currentPosZ: CHARACTER_ACTIVITIES.coding.station.z,
    currentYaw: CHARACTER_ACTIVITIES.coding.facingYaw,
  });

  const markCanvasInteracted = () => {
    setHasInteractedCanvas((prev) => (prev ? prev : true));
  };

  const triggerTapRipple = (x: number, y: number) => {
    rippleIdRef.current += 1;
    setTapRipple({ id: rippleIdRef.current, x, y });
    if (rippleTimerRef.current !== null) {
      window.clearTimeout(rippleTimerRef.current);
    }
    rippleTimerRef.current = window.setTimeout(() => {
      setTapRipple(null);
      rippleTimerRef.current = null;
    }, 360);
  };

  const showTempStatus = (msg: string, durationMs = 4200) => {
    setStatusMessage(msg);
    if (statusTimerRef.current !== null) {
      window.clearTimeout(statusTimerRef.current);
    }
    statusTimerRef.current = window.setTimeout(() => {
      setStatusMessage(null);
      statusTimerRef.current = null;
    }, durationMs);
  };

  const switchCharacterActivity = (
    nextId: CharacterActivityId,
    opts?: { showStatus?: boolean; closeMenu?: boolean }
  ) => {
    const prevId = stateRef.current.activityId;
    const curX = stateRef.current.currentPosX;
    const curZ = stateRef.current.currentPosZ;
    const currentlyOnBed = isInsideBedFootprint(curX, curZ);

    // If re-routing mid-walk after already stepping onto the open floor, route from floor cleanly
    const effectiveFromId: CharacterActivityId =
      stateRef.current.walkProgress < 0.99 &&
      CHARACTER_ACTIVITIES[prevId].isBedActivity &&
      !currentlyOnBed
        ? 'jam_music'
        : prevId;

    const waypoints = buildRoomWalkWaypoints(effectiveFromId, nextId);

    // Start smoothly from the character's live position so mid-walk switches never jump or clip the bed
    if (waypoints.length > 1) {
      waypoints[0] = {
        x: curX,
        z: curZ,
        kind: currentlyOnBed ? 'bed-mount' : 'floor',
      };
      let totalDist = 0;
      let hasBedMount = false;
      for (let i = 0; i < waypoints.length - 1; i++) {
        totalDist += Math.hypot(
          waypoints[i + 1].x - waypoints[i].x,
          waypoints[i + 1].z - waypoints[i].z
        );
        if (waypoints[i].kind === 'bed-mount' || waypoints[i + 1].kind === 'bed-mount') {
          hasBedMount = true;
        }
      }
      stateRef.current.walkWaypoints = waypoints;
      stateRef.current.walkDurationSec = computeWalkDurationSec(waypoints);
      stateRef.current.walkProgress = totalDist > 0.08 || hasBedMount ? 0 : 1;
    } else {
      const dest = CHARACTER_ACTIVITIES[nextId].station;
      stateRef.current.walkWaypoints = [
        { ...dest, kind: CHARACTER_ACTIVITIES[nextId].isBedActivity ? 'bed-mount' : 'floor' },
      ];
      stateRef.current.walkProgress = 1;
      stateRef.current.currentPosX = dest.x;
      stateRef.current.currentPosZ = dest.z;
    }

    stateRef.current.activityId = nextId;
    stateRef.current.activityElapsedSec = 0;
    setActivityId(nextId);

    if (opts?.closeMenu) {
      setActivityMenuOpen(false);
    }
    if (opts?.showStatus !== false) {
      const def = CHARACTER_ACTIVITIES[nextId];
      showTempStatus(`${def.label}: ${def.statusText}`, 3800);
    }
  };

  const handleCycleActivity = () => {
    markCanvasInteracted();
    const currentIdx = CHARACTER_ACTIVITY_ORDER.indexOf(stateRef.current.activityId);
    const nextId =
      CHARACTER_ACTIVITY_ORDER[(currentIdx + 1) % CHARACTER_ACTIVITY_ORDER.length];
    switchCharacterActivity(nextId, { showStatus: true });
  };

  const handleBedInteract = () => {
    const bedModes: CharacterActivityId[] = ['bed_phone', 'bed_relax', 'bed_sleep'];
    const nextBed = bedModes[bedCycleRef.current % bedModes.length];
    bedCycleRef.current += 1;
    switchCharacterActivity(nextBed, { showStatus: true });
  };

  const triggerWaveGreeting = () => {
    markCanvasInteracted();
    stateRef.current.waveRemainingSec = 3.2;
    const def = CHARACTER_ACTIVITIES[stateRef.current.activityId];
    showTempStatus(`Zakiatha: "${def.greeting}"`, 4200);
  };

  const toggleScreenMode = () => {
    setScreenMode((prev) => {
      const next: ScreenMode = prev === 'coding' ? 'gaming' : 'coding';
      showTempStatus(
        next === 'gaming'
          ? 'Monitor Utama beralih ke Mode Gaming (Cyber Arena 240 FPS).'
          : 'Monitor Utama kembali ke Mode Ngoding (IDE & Telemetry).'
      );
      return next;
    });
  };

  const toggleOverclock = () => {
    setPcOverclock((prev) => {
      const next = !prev;
      showTempStatus(
        next
          ? 'PC Gaming Overclock AKTIF — Kipas RGB Turbo & pencahayaan meningkat!'
          : 'PC Gaming kembali ke Mode Hening Standar.'
      );
      return next;
    });
  };

  const toggleDeskLamp = () => {
    setDeskLampOn((prev) => {
      const next = !prev;
      showTempStatus(next ? 'Lampu Meja Studio dinyalakan.' : 'Lampu Meja Studio dimatikan.');
      return next;
    });
  };

  const handleCycleRgb = () => {
    setRgbMood((prev) => {
      const next = cycleRgbMood(prev);
      showTempStatus(`Suasana RGB kamar diubah ke ${RGB_MOOD_PALETTES[next].label}.`);
      return next;
    });
  };

  const callbacksRef = useRef({
    onSelectProject,
    setHoverLabel,
    triggerWaveGreeting,
    toggleScreenMode,
    toggleOverclock,
    toggleDeskLamp,
    handleCycleRgb,
    showTempStatus,
    markCanvasInteracted,
    triggerTapRipple,
    switchCharacterActivity,
    handleBedInteract,
  });
  callbacksRef.current.onSelectProject = onSelectProject;
  callbacksRef.current.setHoverLabel = setHoverLabel;
  callbacksRef.current.triggerWaveGreeting = triggerWaveGreeting;
  callbacksRef.current.toggleScreenMode = toggleScreenMode;
  callbacksRef.current.toggleOverclock = toggleOverclock;
  callbacksRef.current.toggleDeskLamp = toggleDeskLamp;
  callbacksRef.current.handleCycleRgb = handleCycleRgb;
  callbacksRef.current.showTempStatus = showTempStatus;
  callbacksRef.current.markCanvasInteracted = markCanvasInteracted;
  callbacksRef.current.triggerTapRipple = triggerTapRipple;
  callbacksRef.current.switchCharacterActivity = switchCharacterActivity;
  callbacksRef.current.handleBedInteract = handleBedInteract;

  useEffect(() => {
    stateRef.current.theme = theme;
  }, [theme]);

  useEffect(() => {
    stateRef.current.rgbMood = rgbMood;
  }, [rgbMood]);

  useEffect(() => {
    stateRef.current.screenMode = screenMode;
  }, [screenMode]);

  useEffect(() => {
    stateRef.current.pcOverclock = pcOverclock;
  }, [pcOverclock]);

  useEffect(() => {
    stateRef.current.deskLampOn = deskLampOn;
  }, [deskLampOn]);

  useEffect(() => {
    stateRef.current.isPlaying = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    stateRef.current.autoRoutine = autoRoutine;
  }, [autoRoutine]);

  useEffect(() => {
    return () => {
      if (statusTimerRef.current !== null) {
        window.clearTimeout(statusTimerRef.current);
      }
      if (rippleTimerRef.current !== null) {
        window.clearTimeout(rippleTimerRef.current);
      }
    };
  }, []);

  const handleSelectCameraPreset = (presetId: CameraPresetId) => {
    markCanvasInteracted();
    setCameraPreset(presetId);
    stateRef.current.cameraPreset = presetId;
    stateRef.current.zoomGlideActive = false;
    stateRef.current.pendingZoomFactor = null;
    stateRef.current.cameraFlightActive = true;
  };

  const handleZoomStep = (factor: number) => {
    markCanvasInteracted();
    stateRef.current.cameraFlightActive = false;
    stateRef.current.pendingZoomFactor = factor;
  };

  const handleResetView = () => {
    markCanvasInteracted();
    setRgbMood('cobalt');
    setScreenMode('coding');
    setPcOverclock(false);
    setDeskLampOn(true);
    setIsPlaying(true);
    setAutoRoutine(true);
    setActivityMenuOpen(false);
    setStatusMessage(null);
    switchCharacterActivity('coding', { showStatus: false });
    handleSelectCameraPreset('overview');
  };

  // Keyboard shortcut 'H' for Zen / Cinema mode (collapse/expand bottom dock)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      if (event.key === 'h' || event.key === 'H') {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Mount WebGLRenderer and 3D scene ONCE
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const width = Math.max(mount.clientWidth, 280);
    const height = Math.max(mount.clientHeight, 220);

    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.setAttribute('aria-label', 'Kamar 3D programmer dan gaming interaktif Zakiatha');
    mount.appendChild(canvas);

    const scene = new THREE.Scene();
    const initialAtmosphere = getSceneAtmosphere(stateRef.current.theme);
    scene.background = new THREE.Color(initialAtmosphere.backgroundHex);
    const fog = new THREE.FogExp2(
      initialAtmosphere.fogHex,
      initialAtmosphere.fogDensity
    );
    scene.fog = fog;

    // Mandatory studio environment map via RoomEnvironment on EVERY device
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    let responsiveCam: ResponsiveCameraSettings = computeResponsiveCameraSettings(
      width,
      height
    );
    const camera = new THREE.PerspectiveCamera(
      responsiveCam.fov,
      width / height,
      0.1,
      80
    );
    const initialPreset = getScaledCameraPreset('overview', responsiveCam);
    camera.position.set(
      initialPreset.position.x,
      initialPreset.position.y,
      initialPreset.position.z
    );

    const controls = new OrbitControls(camera, canvas);
    controls.target.set(
      initialPreset.target.x,
      initialPreset.target.y,
      initialPreset.target.z
    );
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.075;
    controls.rotateSpeed =
      responsiveCam.isPortrait || responsiveCam.isShortLandscape ? 0.78 : 0.9;
    controls.zoomSpeed = 0.85;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_ROTATE,
    };
    controls.minDistance = 2.4;
    controls.maxDistance = 15.5;
    controls.minAzimuthAngle = -0.18;
    controls.maxAzimuthAngle = Math.PI * 0.56;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.minPolarAngle = 0.18;
    controls.enablePan = false;
    controls.update();

    const onControlStart = () => {
      stateRef.current.cameraFlightActive = false;
      stateRef.current.zoomGlideActive = false;
      stateRef.current.pendingZoomFactor = null;
      callbacksRef.current.markCanvasInteracted();
    };
    controls.addEventListener('start', onControlStart);

    // Three-point warm/cool studio PBR lighting rig
    const hemiLight = new THREE.HemisphereLight(
      initialAtmosphere.hemiSkyHex,
      initialAtmosphere.hemiGroundHex,
      initialAtmosphere.hemiIntensity
    );
    hemiLight.position.set(0, 12, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff0dd, initialAtmosphere.keyIntensity);
    keyLight.position.set(6.5, 9.5, 6.0);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 26;
    keyLight.shadow.camera.left = -6.5;
    keyLight.shadow.camera.right = 6.5;
    keyLight.shadow.camera.top = 6.5;
    keyLight.shadow.camera.bottom = -6.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    // Subtle softbox fill on hardware GPUs
    let softboxLight: THREE.RectAreaLight | null = null;
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      softboxLight = new THREE.RectAreaLight(0xdbeafe, 1.8, 5.2, 2.6);
      softboxLight.position.set(2.5, 5.2, 3.8);
      softboxLight.lookAt(0, 1.2, -0.5);
      scene.add(softboxLight);
    }

    // Build procedural textures & composite gamer bedroom + character assemblies
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const textures = createProceduralTextures(maxAniso);
    const assemblies = buildStudioAssemblies(
      PROJECTS,
      textures,
      RGB_MOOD_PALETTES[stateRef.current.rgbMood],
      isSoftwareGl
    );
    scene.add(assemblies.rootGroup);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycaster strictly targeting Layer 1 invisible proxy meshes
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);

    let lastHoverCheck = 0;
    let hoveredProxyUuid: string | null = null;
    let hoveredProjectId: string | null = null;
    const activePointers = new Set<number>();
    let hadMultiTouch = false;
    let pointerDownX = 0;
    let pointerDownY = 0;
    let pointerDownTime = 0;
    let lastEmptyTapTime = 0;
    let lastEmptyTapX = 0;
    let lastEmptyTapY = 0;

    const updatePointerNdc = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return null;
      _pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      return rect;
    };

    const onPointerMove = (event: PointerEvent) => {
      // Skip expensive hover raycasting during touch drags for buttery-smooth 60fps orbiting
      if (event.pointerType === 'touch') return;

      const now = performance.now();
      if (now - lastHoverCheck < 50) return;
      lastHoverCheck = now;

      if (!updatePointerNdc(event.clientX, event.clientY)) return;
      raycaster.setFromCamera(_pointerNdc, camera);
      const hits = raycaster.intersectObjects(assemblies.interactiveProxies, false);
      const hitObj = hits.length > 0 ? hits[0].object : null;
      const nextUuid = hitObj ? hitObj.uuid : null;

      if (nextUuid !== hoveredProxyUuid) {
        hoveredProxyUuid = nextUuid;
        hoveredProjectId =
          hitObj && hitObj.userData.kind === 'project'
            ? String(hitObj.userData.projectId)
            : null;
        canvas.style.cursor = hitObj ? 'pointer' : 'grab';
        callbacksRef.current.setHoverLabel(
          hitObj ? String(hitObj.userData.label ?? '') : null
        );
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      activePointers.add(event.pointerId);
      if (activePointers.size > 1) {
        hadMultiTouch = true;
      } else {
        hadMultiTouch = false;
        pointerDownX = event.clientX;
        pointerDownY = event.clientY;
        pointerDownTime = performance.now();
      }
    };

    const onPointerCancel = (event: PointerEvent) => {
      activePointers.delete(event.pointerId);
      if (activePointers.size === 0) {
        hadMultiTouch = false;
      }
    };

    const onPointerUp = (event: PointerEvent) => {
      const wasMultiTouch = hadMultiTouch;
      activePointers.delete(event.pointerId);
      if (activePointers.size > 0) return;
      hadMultiTouch = false;

      const now = performance.now();
      const isValidTap = isTapGesture({
        dx: event.clientX - pointerDownX,
        dy: event.clientY - pointerDownY,
        durationMs: now - pointerDownTime,
        pointerType: event.pointerType,
        hadMultiTouch: wasMultiTouch,
      });
      if (!isValidTap) return;

      const rect = updatePointerNdc(event.clientX, event.clientY);
      if (!rect) return;

      const localX = event.clientX - rect.left;
      const localY = event.clientY - rect.top;

      raycaster.setFromCamera(_pointerNdc, camera);
      const hits = raycaster.intersectObjects(assemblies.interactiveProxies, false);

      if (hits.length === 0) {
        if (
          isDoubleTap(
            lastEmptyTapTime,
            now,
            event.clientX - lastEmptyTapX,
            event.clientY - lastEmptyTapY
          )
        ) {
          lastEmptyTapTime = 0;
          stateRef.current.zoomGlideActive = false;
          stateRef.current.pendingZoomFactor = null;
          stateRef.current.cameraFlightActive = true;
          callbacksRef.current.markCanvasInteracted();
          callbacksRef.current.triggerTapRipple(localX, localY);
          callbacksRef.current.showTempStatus(
            'Kamera dirapikan kembali ke sudut terbaik.',
            2400
          );
        } else {
          lastEmptyTapTime = now;
          lastEmptyTapX = event.clientX;
          lastEmptyTapY = event.clientY;
        }
        return;
      }

      lastEmptyTapTime = 0;
      callbacksRef.current.markCanvasInteracted();
      callbacksRef.current.triggerTapRipple(localX, localY);

      const hit = hits[0].object;
      const kind = hit.userData.kind as RoomInteractableKind | undefined;

      if (kind === 'programmer') {
        callbacksRef.current.triggerWaveGreeting();
      } else if (kind === 'monitors') {
        callbacksRef.current.toggleScreenMode();
      } else if (kind === 'pc-tower') {
        callbacksRef.current.toggleOverclock();
      } else if (kind === 'nanoleaf') {
        callbacksRef.current.handleCycleRgb();
      } else if (kind === 'desk-lamp') {
        callbacksRef.current.toggleDeskLamp();
      } else if (kind === 'bed') {
        callbacksRef.current.handleBedInteract();
      } else if (kind === 'fridge') {
        callbacksRef.current.switchCharacterActivity('coffee_fridge', { showStatus: true });
      } else if (kind === 'plant') {
        callbacksRef.current.switchCharacterActivity('care_plant', { showStatus: true });
      } else if (kind === 'chair') {
        callbacksRef.current.switchCharacterActivity('coding', { showStatus: true });
      } else if (kind === 'project') {
        const hitId = String(hit.userData.projectId);
        const found = assemblies.totems.find((t) => t.project.id === hitId);
        if (found) {
          callbacksRef.current.onSelectProject(found.project);
        }
      }
    };

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerCancel);

    // WebGL context loss/restore safety
    let contextLost = false;
    const onContextLost = (event: Event) => {
      event.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(Math.floor(entry.contentRect.width), 280);
        const h = Math.max(Math.floor(entry.contentRect.height), 220);
        const nextCam = computeResponsiveCameraSettings(w, h);
        const orientationChanged =
          nextCam.isPortrait !== responsiveCam.isPortrait ||
          nextCam.isShortLandscape !== responsiveCam.isShortLandscape ||
          nextCam.fov !== responsiveCam.fov;

        responsiveCam = nextCam;
        camera.aspect = w / h;
        camera.fov = nextCam.fov;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        controls.rotateSpeed =
          nextCam.isPortrait || nextCam.isShortLandscape ? 0.78 : 0.9;

        if (orientationChanged) {
          const reframed = getScaledCameraPreset(
            stateRef.current.cameraPreset,
            nextCam
          );
          camera.position.set(
            reframed.position.x,
            reframed.position.y,
            reframed.position.z
          );
          controls.target.set(
            reframed.target.x,
            reframed.target.y,
            reframed.target.z
          );
          controls.update();
          stateRef.current.cameraFlightActive = false;
          stateRef.current.zoomGlideActive = false;
          stateRef.current.pendingZoomFactor = null;

          if (shouldStartDockCollapsed(window.innerWidth, window.innerHeight)) {
            setDockCollapsed(true);
          }
        }

        if (!contextLost) {
          renderer.render(scene, camera);
        }
      }
    });
    resizeObserver.observe(mount);

    let disposed = false;
    let frameId = 0;
    let elapsedMotion = 0;
    let waveBlend = 0;
    let lastTimestamp = performance.now();
    let appliedTheme: ThemeMode = stateRef.current.theme;
    let appliedMood: RgbMoodId = stateRef.current.rgbMood;
    let appliedScreen: ScreenMode = stateRef.current.screenMode;
    let appliedLamp: boolean = stateRef.current.deskLampOn;

    const applyThemeAtmosphere = (mode: ThemeMode) => {
      const atm = getSceneAtmosphere(mode);
      (scene.background as THREE.Color).setHex(atm.backgroundHex);
      fog.color.setHex(atm.fogHex);
      fog.density = atm.fogDensity;
      assemblies.wallMaterial.color.setHex(atm.wallHex);
      hemiLight.color.setHex(atm.hemiSkyHex);
      hemiLight.groundColor.setHex(atm.hemiGroundHex);
      hemiLight.intensity = atm.hemiIntensity;
      keyLight.intensity = atm.keyIntensity;
    };

    const applyRgbMood = (moodId: RgbMoodId) => {
      const pal = RGB_MOOD_PALETTES[moodId];
      assemblies.rgbPrimaryMat.color.setHex(pal.primaryHex);
      assemblies.rgbPrimaryMat.emissive.setHex(pal.primaryHex);
      assemblies.rgbSecondaryMat.color.setHex(pal.secondaryHex);
      assemblies.rgbSecondaryMat.emissive.setHex(pal.secondaryHex);
      assemblies.rgbWallLight.color.setHex(pal.primaryHex);
      assemblies.pcGlowLight.color.setHex(pal.secondaryHex);
      assemblies.totems.forEach((totem) => {
        totem.capMaterial.color.setHex(pal.primaryHex);
        totem.capMaterial.emissive.setHex(pal.primaryHex);
      });
    };

    const applyScreenTexture = (mode: ScreenMode) => {
      const tex = mode === 'gaming' ? textures.monitorGaming : textures.monitorCoding;
      assemblies.primaryScreenMat.map = tex;
      assemblies.primaryScreenMat.emissiveMap = tex;
      assemblies.primaryScreenMat.needsUpdate = true;
    };

    const applyDeskLamp = (isOn: boolean) => {
      assemblies.deskLampLight.intensity = isOn ? 2.2 : 0;
      assemblies.deskLampShadeMat.emissiveIntensity = isOn ? 1.5 : 0.05;
    };

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const prefersReducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    const tick = () => {
      if (disposed) return;

      const now = performance.now();
      const dt = Math.min((now - lastTimestamp) / 1000, 0.08);
      lastTimestamp = now;

      if (stateRef.current.theme !== appliedTheme) {
        appliedTheme = stateRef.current.theme;
        applyThemeAtmosphere(appliedTheme);
      }
      if (stateRef.current.rgbMood !== appliedMood) {
        appliedMood = stateRef.current.rgbMood;
        applyRgbMood(appliedMood);
      }
      if (stateRef.current.screenMode !== appliedScreen) {
        appliedScreen = stateRef.current.screenMode;
        applyScreenTexture(appliedScreen);
      }
      if (stateRef.current.deskLampOn !== appliedLamp) {
        appliedLamp = stateRef.current.deskLampOn;
        applyDeskLamp(appliedLamp);
      }

      if (stateRef.current.isPlaying && !prefersReducedMotion) {
        elapsedMotion += dt;

        // Advance smooth room-walking transition when switching stations
        if (stateRef.current.walkProgress < 1) {
          const step = dt / Math.max(0.4, stateRef.current.walkDurationSec);
          stateRef.current.walkProgress = Math.min(1, stateRef.current.walkProgress + step);
        } else {
          stateRef.current.activityElapsedSec += dt;

          // Autonomous life scheduler: seamlessly roam between desk, bed, workout, PC repair, fridge & plant!
          if (stateRef.current.autoRoutine) {
            const currentDef = CHARACTER_ACTIVITIES[stateRef.current.activityId];
            if (stateRef.current.activityElapsedSec >= currentDef.durationSec) {
              const nextId = pickNextActivity(
                stateRef.current.activityId,
                stateRef.current.autoStepIndex
              );
              stateRef.current.autoStepIndex += 1;
              callbacksRef.current.switchCharacterActivity(nextId, { showStatus: false });
            }
          }
        }
      }

      // Countdown & smooth blend for programmer waving greeting
      if (stateRef.current.waveRemainingSec > 0) {
        stateRef.current.waveRemainingSec = Math.max(
          0,
          stateRef.current.waveRemainingSec - dt
        );
      }
      const targetWave = stateRef.current.waveRemainingSec > 0 ? 1 : 0;
      waveBlend = expDamp(waveBlend, targetWave, 5.5, dt);

      // Compute current world location & facing along collision-free room path
      const activeDef = CHARACTER_ACTIVITIES[stateRef.current.activityId];
      const loco = sampleWalkPath(
        stateRef.current.walkWaypoints,
        stateRef.current.walkProgress,
        activeDef.facingYaw
      );
      stateRef.current.currentPosX = loco.x;
      stateRef.current.currentPosZ = loco.z;

      // When waving while seated or standing (not lying down), swivel slightly toward front-right camera
      let targetRootYaw = loco.isMoving ? loco.yaw : activeDef.facingYaw;
      if (waveBlend > 0.05 && !loco.isMoving && !activeDef.isBedActivity) {
        targetRootYaw = -2.35;
      }

      const jointLambda = isSoftwareGl ? 10 : 5.5;
      stateRef.current.currentYaw = dampAngle(
        stateRef.current.currentYaw,
        targetRootYaw,
        jointLambda,
        dt
      );

      const ch = assemblies.character;
      ch.rootGroup.position.set(loco.x, loco.y, loco.z);
      ch.rootGroup.rotation.y = stateRef.current.currentYaw;
      ch.shadowDisc.visible =
        (!activeDef.isBedActivity || loco.isMoving) && loco.bedMountBlend < 0.15;

      // Full-body articulated pose solver across all 10 room activities + walking + bed-mount + waving
      const pose = computeFullCharacterPose(
        stateRef.current.activityId,
        elapsedMotion,
        stateRef.current.activityElapsedSec,
        loco.walkBlend,
        waveBlend,
        stateRef.current.screenMode,
        loco.bedMountBlend
      );

      ch.chairSwivelGroup.rotation.y = expDamp(
        ch.chairSwivelGroup.rotation.y,
        pose.chairSwivelYaw,
        jointLambda,
        dt
      );
      ch.hipsGroup.position.y = expDamp(ch.hipsGroup.position.y, pose.hipsY, jointLambda, dt);
      ch.hipsGroup.rotation.x = expDamp(
        ch.hipsGroup.rotation.x,
        pose.hipsPitch,
        jointLambda,
        dt
      );
      ch.hipsGroup.rotation.z = expDamp(
        ch.hipsGroup.rotation.z,
        pose.hipsRoll,
        jointLambda,
        dt
      );

      ch.torsoGroup.position.y = 0.06 + pose.torsoBreathY;
      ch.torsoGroup.rotation.x = expDamp(
        ch.torsoGroup.rotation.x,
        pose.torsoPitch,
        jointLambda,
        dt
      );
      ch.torsoGroup.rotation.y = expDamp(
        ch.torsoGroup.rotation.y,
        pose.torsoYaw,
        jointLambda,
        dt
      );

      ch.headGroup.rotation.y = expDamp(ch.headGroup.rotation.y, pose.headYaw, jointLambda, dt);
      ch.headGroup.rotation.x = expDamp(
        ch.headGroup.rotation.x,
        pose.headPitch,
        jointLambda,
        dt
      );
      ch.headGroup.rotation.z = expDamp(
        ch.headGroup.rotation.z,
        pose.headRoll,
        jointLambda,
        dt
      );

      ch.leftShoulderGroup.rotation.x = expDamp(
        ch.leftShoulderGroup.rotation.x,
        pose.leftShoulderPitch,
        jointLambda,
        dt
      );
      ch.leftShoulderGroup.rotation.z = expDamp(
        ch.leftShoulderGroup.rotation.z,
        pose.leftShoulderRoll,
        jointLambda,
        dt
      );
      ch.leftElbowGroup.rotation.x = expDamp(
        ch.leftElbowGroup.rotation.x,
        pose.leftElbowPitch,
        jointLambda,
        dt
      );

      ch.rightShoulderGroup.rotation.x = expDamp(
        ch.rightShoulderGroup.rotation.x,
        pose.rightShoulderPitch,
        jointLambda,
        dt
      );
      ch.rightShoulderGroup.rotation.z = expDamp(
        ch.rightShoulderGroup.rotation.z,
        pose.rightShoulderRoll,
        jointLambda,
        dt
      );
      ch.rightElbowGroup.rotation.x = expDamp(
        ch.rightElbowGroup.rotation.x,
        pose.rightElbowPitch,
        jointLambda,
        dt
      );
      ch.rightElbowGroup.rotation.z = expDamp(
        ch.rightElbowGroup.rotation.z,
        pose.rightForearmWaveZ,
        jointLambda,
        dt
      );

      ch.leftHipGroup.rotation.x = expDamp(
        ch.leftHipGroup.rotation.x,
        pose.leftHipPitch,
        jointLambda,
        dt
      );
      ch.leftHipGroup.rotation.z = expDamp(
        ch.leftHipGroup.rotation.z,
        pose.leftHipRoll,
        jointLambda,
        dt
      );
      ch.leftKneeGroup.rotation.x = expDamp(
        ch.leftKneeGroup.rotation.x,
        pose.leftKneePitch,
        jointLambda,
        dt
      );

      ch.rightHipGroup.rotation.x = expDamp(
        ch.rightHipGroup.rotation.x,
        pose.rightHipPitch,
        jointLambda,
        dt
      );
      ch.rightHipGroup.rotation.z = expDamp(
        ch.rightHipGroup.rotation.z,
        pose.rightHipRoll,
        jointLambda,
        dt
      );
      ch.rightKneeGroup.rotation.x = expDamp(
        ch.rightKneeGroup.rotation.x,
        pose.rightKneePitch,
        jointLambda,
        dt
      );

      // Toggle & animate activity-specific 3D hand props & room furniture
      const arrivedAtStation = !loco.isMoving;
      ch.phoneProp.visible = arrivedAtStation && pose.showPhone;
      ch.screwdriverProp.visible = arrivedAtStation && pose.showScrewdriver;
      ch.leftDumbbellProp.visible = arrivedAtStation && pose.showDumbbells;
      ch.rightDumbbellProp.visible = arrivedAtStation && pose.showDumbbells;
      ch.drinkCanProp.visible = arrivedAtStation && pose.showDrinkCan;
      ch.wateringCanProp.visible = arrivedAtStation && pose.showWateringCan;
      ch.sleepZzzGroup.visible = arrivedAtStation && pose.showSleepZzz;

      // Floating animated "Zzz" sleep glyphs above pillow (calm breathing drift)
      if (ch.sleepZzzGroup.visible) {
        ch.sleepZzzMeshes.forEach((zMesh, idx) => {
          const cycle = (elapsedMotion * 0.24 + idx * 0.33) % 1;
          zMesh.position.set(
            Math.sin(elapsedMotion * 0.85 + idx) * 0.07,
            cycle * 0.56,
            cycle * 0.14
          );
          zMesh.rotation.y = Math.PI / 2;
          const s = (0.45 + idx * 0.18) * Math.sin(cycle * Math.PI);
          zMesh.scale.setScalar(Math.max(0.01, s));
        });
      }

      // Falling water droplets + gentle plant sway when watering corner monstera
      if (ch.wateringCanProp.visible) {
        ch.waterDroplets.forEach((drop, idx) => {
          const cycle = (elapsedMotion * 1.05 + idx * 0.33) % 1;
          drop.position.y = 0.02 - cycle * 0.32;
          drop.position.z = -0.21 - cycle * 0.08;
        });
        assemblies.plantGroup.rotation.z = Math.sin(elapsedMotion * 2.1) * 0.025;
      } else {
        assemblies.plantGroup.rotation.z = expDamp(
          assemblies.plantGroup.rotation.z,
          0,
          4.5,
          dt
        );
      }

      // Smoothly roll out / stow yoga workout mat on open floor
      const matTargetScale = pose.showWorkoutMat ? 1 : 0.001;
      const nextMatScale = expDamp(
        assemblies.workoutMatGroup.scale.x,
        matTargetScale,
        5.5,
        dt
      );
      assemblies.workoutMatGroup.scale.set(nextMatScale, 1, nextMatScale);
      assemblies.workoutMatGroup.visible = nextMatScale > 0.03;

      // Slide Gaming PC tempered glass panel open & pulse diagnostic LED during repair_pc
      const pcOpenTarget = arrivedAtStation ? pose.pcPanelOpen : 0;
      assemblies.pcGlassSideGroup.position.x = expDamp(
        assemblies.pcGlassSideGroup.position.x,
        -0.155 - pcOpenTarget * 0.24,
        5,
        dt
      );
      assemblies.pcGlassSideGroup.position.z = expDamp(
        assemblies.pcGlassSideGroup.position.z,
        pcOpenTarget * 0.22,
        5,
        dt
      );
      assemblies.pcGlassSideGroup.rotation.y = expDamp(
        assemblies.pcGlassSideGroup.rotation.y,
        pcOpenTarget * 0.55,
        5,
        dt
      );
      assemblies.pcRepairSpark.visible = pcOpenTarget > 0.5 && Math.sin(elapsedMotion * 6.5) > 0;
      if (assemblies.pcRepairSpark.visible) {
        assemblies.pcRepairSpark.rotation.y = elapsedMotion * 2.5;
      }

      // Swing Mini Fridge glass door cleanly open when grabbing a cold drink
      const fridgeTarget = arrivedAtStation ? pose.fridgeDoorOpen * -1.08 : 0;
      assemblies.fridgeDoorPivot.rotation.y = expDamp(
        assemblies.fridgeDoorPivot.rotation.y,
        fridgeTarget,
        5,
        dt
      );

      // Gently slide coffee mug & energy can neatly into alignment during tidy_desk
      const cupTargetX = 0.74 + (arrivedAtStation ? pose.deskTidyPhase * 0.05 : 0);
      const canTargetZ = -1.58 + (arrivedAtStation ? pose.deskTidyPhase * 0.045 : 0);
      assemblies.deskCupMesh.position.x = expDamp(
        assemblies.deskCupMesh.position.x,
        cupTargetX,
        4.5,
        dt
      );
      assemblies.deskCanMesh.position.z = expDamp(
        assemblies.deskCanMesh.position.z,
        canTargetZ,
        4.5,
        dt
      );

      // Spin 3 Gaming PC RGB fans (calm default, faster in Turbo Overclock mode)
      const fanSpeed = stateRef.current.pcOverclock ? 11.0 : 3.0;
      assemblies.pcFanRotors.forEach((rotor, idx) => {
        rotor.rotation.z = elapsedMotion * fanSpeed * (idx % 2 === 0 ? 1 : -1);
      });
      assemblies.pcGlowLight.intensity = stateRef.current.pcOverclock
        ? 2.8 + Math.sin(elapsedMotion * 6) * 0.45
        : 1.85;

      // Gentle lo-fi speaker woofer beat pulse
      const beat = 1 + Math.max(0, Math.sin(elapsedMotion * 3.4)) * 0.06;
      assemblies.speakerCones.forEach((cone) => {
        cone.scale.set(beat, 1, beat);
      });

      // Rising coffee steam puffs
      assemblies.steamPuffs.forEach((puff, idx) => {
        const cycle = (elapsedMotion * 0.28 + idx * 0.33) % 1;
        puff.position.y = 0.93 + cycle * 0.24;
        puff.position.x = 0.74 + Math.sin(elapsedMotion * 1.2 + idx) * 0.018;
        const s = 0.6 + cycle * 0.85;
        puff.scale.setScalar(s);
      });

      // Orbiting 4 interactive floating project holograms above the room
      assemblies.totems.forEach((totem, index) => {
        const pos = computeTotemOrbitPosition(
          index,
          assemblies.totems.length,
          elapsedMotion
        );
        totem.group.position.set(pos.x, pos.y, pos.z);
        totem.group.rotation.y = -elapsedMotion * 0.45 + index * 1.1;
        totem.coreMesh.rotation.y = elapsedMotion * 0.95;

        const isHovered = totem.project.id === hoveredProjectId;
        const nextScale = expDamp(totem.group.scale.x, isHovered ? 1.2 : 1.0, 10, dt);
        totem.group.scale.setScalar(nextScale);
        totem.capMaterial.emissiveIntensity = expDamp(
          totem.capMaterial.emissiveIntensity,
          isHovered ? 2.0 : 1.0,
          10,
          dt
        );
      });

      // Trigger smooth zoom glide requested by touch-friendly Zoom +/- buttons
      if (stateRef.current.pendingZoomFactor !== null) {
        const factor = stateRef.current.pendingZoomFactor;
        stateRef.current.pendingZoomFactor = null;
        const nextPos = computeZoomTargetPosition(
          { x: camera.position.x, y: camera.position.y, z: camera.position.z },
          { x: controls.target.x, y: controls.target.y, z: controls.target.z },
          factor,
          controls.minDistance,
          controls.maxDistance
        );
        _zoomTargetPos.set(nextPos.x, nextPos.y, nextPos.z);
        stateRef.current.zoomGlideActive = true;
      }

      // Smoothly damped camera preset flight (responsive to portrait & rotated landscape phones)
      if (stateRef.current.cameraFlightActive) {
        const preset = getScaledCameraPreset(
          stateRef.current.cameraPreset,
          responsiveCam
        );
        _targetCamPos.set(preset.position.x, preset.position.y, preset.position.z);
        _targetControlsLook.set(preset.target.x, preset.target.y, preset.target.z);

        const alpha = isSoftwareGl ? 0.45 : 1 - Math.exp(-5.5 * dt);
        camera.position.lerp(_targetCamPos, alpha);
        controls.target.lerp(_targetControlsLook, alpha);

        if (
          camera.position.distanceTo(_targetCamPos) < 0.025 &&
          controls.target.distanceTo(_targetControlsLook) < 0.025
        ) {
          camera.position.copy(_targetCamPos);
          controls.target.copy(_targetControlsLook);
          stateRef.current.cameraFlightActive = false;
        }
      } else if (stateRef.current.zoomGlideActive) {
        const alpha = isSoftwareGl ? 0.55 : 1 - Math.exp(-8.5 * dt);
        camera.position.lerp(_zoomTargetPos, alpha);
        if (camera.position.distanceTo(_zoomTargetPos) < 0.02) {
          camera.position.copy(_zoomTargetPos);
          stateRef.current.zoomGlideActive = false;
        }
      }

      controls.update();

      if (!contextLost) {
        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerCancel);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      assemblies.dispose();
      textures.dispose();
      envTarget.dispose();
      if (softboxLight) scene.remove(softboxLight);
      renderer.dispose();
      if (canvas.parentElement === mount) {
        mount.removeChild(canvas);
      }
    };
  }, []);

  const currentActivity = CHARACTER_ACTIVITIES[activityId];

  return (
    <section
      aria-label="Kamar 3D Programmer & Gaming Interaktif Zakiatha"
      data-testid="studio-3d-stage"
      data-camera-preset={cameraPreset}
      data-rgb-mood={rgbMood}
      data-screen-mode={screenMode}
      data-pc-overclock={String(pcOverclock)}
      data-playing={String(isPlaying)}
      data-dock-collapsed={String(dockCollapsed)}
      data-activity={activityId}
      data-auto-routine={String(autoRoutine)}
      className="relative h-[calc(100dvh-var(--top-chrome-h))] min-h-[260px] w-full overflow-hidden bg-[#EEF1F6] dark:bg-[#09090D]"
    >
      {/* Isolated WebGL Mount Container */}
      {!webglUnavailable ? (
        <div
          ref={canvasMountRef}
          data-testid="studio-3d-canvas"
          className="absolute inset-0 h-full w-full touch-none"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center p-5 text-center sm:p-8">
          <div className="max-w-md space-y-3 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-[#121215] sm:p-8">
            <h1 className="font-display text-xl font-semibold text-zinc-950 dark:text-zinc-50 sm:text-2xl">
              Zakiatha — Ruang 3D Programmer
            </h1>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 sm:text-sm">
              Peramban Anda belum mendukung WebGL2 saat ini. Silakan telusuri studi kasus proyek dan halaman kontak.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="mt-2 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500 cursor-pointer sm:px-5 sm:text-sm"
            >
              <span>Buka Halaman Proyek</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Tactile Tap Ripple Ring Feedback over WebGL Canvas */}
      {tapRipple && (
        <span
          key={tapRipple.id}
          aria-hidden="true"
          style={{ left: `${tapRipple.x}px`, top: `${tapRipple.y}px` }}
          className="pointer-events-none absolute z-10 h-10 w-10 rounded-full border-2 border-blue-500/80 animate-touch-ripple"
        />
      )}

      {/* Compact Top-Left Editorial Overlay (ZERO backdrop-filter over WebGL; safe-area aware for portrait & rotated landscape phones) */}
      <div className="pointer-events-none absolute left-3.5 top-3 z-10 max-w-[238px] select-none sm:left-7 sm:top-5 sm:max-w-[310px] short-landscape:left-[max(1rem,env(safe-area-inset-left))] short-landscape:top-2.5 short-landscape:max-w-[205px]">
        <p className="text-[10px] font-medium text-zinc-600 dark:text-zinc-400 sm:text-xs short-landscape:text-[10px]">
          Kamar 3D · {currentActivity.label}
          {autoRoutine ? ' · Auto' : ''}
        </p>
        <h1 className="mt-0.5 font-display text-[17px] font-semibold leading-[1.2] tracking-tight text-zinc-950 dark:text-zinc-50 sm:mt-1.5 sm:text-2xl short-landscape:mt-0.5 short-landscape:text-[14px] short-landscape:leading-tight">
          Halo! Ini ruang ngoding & main saya di Jogja.
        </h1>
        <p className="mt-1.5 hidden text-[11px] leading-relaxed text-zinc-600 dark:text-zinc-400 sm:block short-landscape:hidden">
          {hoverLabel ?? currentActivity.statusText}
        </p>

        <div className="pointer-events-auto mt-2.5 flex flex-nowrap items-center gap-1.5 sm:mt-3.5 sm:flex-wrap sm:gap-2.5 short-landscape:mt-2 short-landscape:flex-nowrap short-landscape:gap-1.5">
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-[11px] font-medium text-white transition-colors hover:bg-blue-500 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 whitespace-nowrap cursor-pointer sm:min-h-[38px] sm:gap-2 sm:px-3.5 sm:py-2 sm:text-xs short-landscape:min-h-[30px] short-landscape:px-2.5 short-landscape:py-1 short-landscape:text-[11px]"
          >
            <span className="sm:hidden short-landscape:inline">Lihat Proyek</span>
            <span className="hidden sm:inline short-landscape:hidden">Lihat Proyek & GitHub</span>
            <ArrowRight className="h-3 w-3 sm:h-3.5 sm:w-3.5 short-landscape:h-3 short-landscape:w-3" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="inline-flex min-h-[36px] items-center rounded-lg border border-zinc-300 bg-white/95 px-3 py-1.5 text-[11px] font-medium text-zinc-800 transition-colors hover:bg-zinc-100 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-zinc-700 dark:bg-[#121218]/95 dark:text-zinc-200 dark:hover:bg-zinc-800 whitespace-nowrap cursor-pointer sm:min-h-[38px] sm:px-3 sm:py-2 sm:text-xs short-landscape:min-h-[30px] short-landscape:px-2.5 short-landscape:py-1 short-landscape:text-[11px]"
          >
            <span className="sm:hidden short-landscape:inline">Kontak</span>
            <span className="hidden sm:inline short-landscape:hidden">Ngobrol & Kontak</span>
          </button>
        </div>

        {/* Live Interactive Feedback Bubble (appears briefly on 3D taps/clicks) */}
        {statusMessage && (
          <div
            role="status"
            data-testid="room-status-message"
            className="mt-2 max-w-[232px] rounded-lg border border-blue-500/40 bg-white/95 px-2.5 py-1.5 text-[11px] font-medium leading-snug text-zinc-900 shadow-md dark:bg-[#11131d]/95 dark:text-zinc-100 sm:mt-3 sm:max-w-xs sm:px-3 sm:py-2 sm:text-xs short-landscape:max-w-[205px] short-landscape:px-2 short-landscape:py-1 short-landscape:text-[10px]"
          >
            {statusMessage}
          </div>
        )}
      </div>

      {/* Unified Collapsible Bottom Control Dock (Thumb-Zone Optimized, ZERO backdrop-filter over WebGL) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-[max(0.625rem,env(safe-area-inset-bottom))] z-20 flex flex-col items-center px-2.5 sm:bottom-4 sm:px-3 short-landscape:bottom-[max(0.5rem,env(safe-area-inset-bottom))]">
        {/* Attached Compact Activity Picker Drawer (opens neatly above the bottom dock) */}
        {activityMenuOpen && !dockCollapsed && (
          <div
            id="studio-activity-drawer"
            data-testid="activity-picker-drawer"
            className="pointer-events-auto mb-1.5 w-full max-w-[min(640px,95vw)] rounded-xl border border-zinc-300/90 bg-white/98 p-2.5 shadow-xl dark:border-zinc-800 dark:bg-[#111218]/98 sm:p-3 short-landscape:max-w-[min(680px,94vw)] short-landscape:p-2"
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-zinc-800 dark:text-zinc-100 sm:text-xs">
                Aktivitas Zakiatha di Kamar
              </span>
              <button
                type="button"
                onClick={() => setAutoRoutine((prev) => !prev)}
                aria-pressed={autoRoutine}
                className={`inline-flex min-h-[28px] items-center rounded-lg border px-2 text-[11px] font-medium transition-colors cursor-pointer ${
                  autoRoutine
                    ? 'border-blue-500/60 bg-blue-600/15 text-blue-700 dark:text-blue-300'
                    : 'border-zinc-200 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800'
                }`}
              >
                {autoRoutine ? 'Auto: Aktif' : 'Auto: Manual'}
              </button>
            </div>
            <div
              className="grid grid-cols-2 gap-1.5 sm:grid-cols-5 short-landscape:grid-cols-5"
              role="group"
              aria-label="Pilih aktivitas karakter Zakiatha"
            >
              {CHARACTER_ACTIVITY_ORDER.map((id) => {
                const def = CHARACTER_ACTIVITIES[id];
                const isActive = activityId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      markCanvasInteracted();
                      switchCharacterActivity(id, { showStatus: true, closeMenu: true });
                    }}
                    aria-pressed={isActive}
                    className={`inline-flex min-h-[32px] items-center justify-center rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer short-landscape:min-h-[28px] short-landscape:text-[10px] ${
                      isActive
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-zinc-200 bg-zinc-50/80 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-300 dark:hover:bg-zinc-800'
                    }`}
                  >
                    {def.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Quiet 1-line touch hint — auto-dismisses on first 3D interaction */}
        {!hasInteractedCanvas && dockCollapsed && (
          <p
            data-testid="touch-gesture-hint"
            className="pointer-events-none mb-1.5 select-none text-center text-[10px] font-medium tracking-tight text-zinc-600/90 dark:text-zinc-400/90 sm:hidden short-landscape:mb-1 short-landscape:block"
          >
            Geser putar · Cubit zoom · Ketuk kasur, kulkas & tanaman
          </p>
        )}

        {/* Collapsed Thumb-Zone Quick Bar OR Expanded Collapse Handle */}
        <div className="pointer-events-auto mb-1 flex items-center gap-1.5 sm:mb-1.5">
          <button
            type="button"
            onClick={() => {
              setDockCollapsed((prev) => {
                if (!prev) setActivityMenuOpen(false);
                return !prev;
              });
            }}
            aria-expanded={!dockCollapsed}
            aria-controls="studio-3d-control-dock"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-zinc-300/90 bg-white/95 px-3 py-1.5 text-[11px] font-medium text-zinc-800 shadow-sm transition-colors hover:text-zinc-950 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-zinc-800 dark:bg-[#121218]/95 dark:text-zinc-200 dark:hover:text-white cursor-pointer sm:min-h-[34px] sm:px-3 sm:py-1.5 sm:text-xs short-landscape:min-h-[32px] short-landscape:px-2.5 short-landscape:py-1 short-landscape:text-[11px]"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="sm:hidden short-landscape:inline">Kontrol 3D</span>
                <span className="hidden sm:inline short-landscape:hidden">
                  Tampilkan Kontrol (H)
                </span>
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="sm:hidden short-landscape:inline">Tutup Kontrol</span>
                <span className="hidden sm:inline short-landscape:hidden">
                  Sembunyikan Kontrol (H)
                </span>
              </>
            )}
          </button>

          {dockCollapsed && (
            <>
              <button
                type="button"
                onClick={handleCycleActivity}
                aria-label="Ganti aktivitas Zakiatha"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-zinc-300/90 bg-white/95 px-2.5 py-1.5 text-[11px] font-medium text-zinc-800 shadow-sm transition-colors hover:bg-zinc-100 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-zinc-800 dark:bg-[#121218]/95 dark:text-zinc-200 dark:hover:bg-zinc-800 cursor-pointer sm:hidden short-landscape:inline-flex short-landscape:min-h-[32px] short-landscape:px-2.5 short-landscape:py-1"
              >
                <Shuffle className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                <span>{currentActivity.shortLabel}</span>
              </button>

              <button
                type="button"
                onClick={triggerWaveGreeting}
                aria-label="Sapa Zakiatha"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-zinc-300/90 bg-white/95 px-2.5 py-1.5 text-[11px] font-medium text-zinc-800 shadow-sm transition-colors hover:bg-zinc-100 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-zinc-800 dark:bg-[#121218]/95 dark:text-zinc-200 dark:hover:bg-zinc-800 cursor-pointer sm:hidden short-landscape:inline-flex short-landscape:min-h-[32px] short-landscape:px-2.5 short-landscape:py-1"
              >
                <Hand className="h-3.5 w-3.5 text-blue-500" aria-hidden="true" />
                <span>Sapa</span>
              </button>

              <button
                type="button"
                onClick={handleResetView}
                aria-label="Atur ulang kamera 3D"
                title="Atur ulang kamera"
                className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-zinc-300/90 bg-white/95 text-zinc-700 shadow-sm transition-colors hover:bg-zinc-100 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-zinc-800 dark:bg-[#121218]/95 dark:text-zinc-200 dark:hover:bg-zinc-800 cursor-pointer sm:hidden short-landscape:inline-flex short-landscape:min-h-[32px] short-landscape:min-w-[32px]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </>
          )}
        </div>

        {!dockCollapsed && (
          <div
            id="studio-3d-control-dock"
            data-testid="studio-3d-dock"
            className="pointer-events-auto w-full max-w-[min(1160px,96vw)] rounded-xl border border-zinc-300/90 bg-white/95 px-2.5 py-2 shadow-lg transition-all duration-200 ease-out dark:border-zinc-800 dark:bg-[#111218]/95 sm:px-3.5 sm:py-2 short-landscape:px-2.5 short-landscape:py-1.5"
          >
            <div className="no-scrollbar flex flex-nowrap items-center justify-start gap-2 overflow-x-auto snap-x lg:justify-between lg:gap-2.5 short-landscape:justify-start">
              {/* Camera Presets */}
              <div
                className="flex shrink-0 snap-start items-center gap-1"
                role="group"
                aria-label="Preset kamera kamar 3D"
              >
                {(Object.keys(CAMERA_PRESETS) as CameraPresetId[]).map((presetKey) => {
                  const preset = CAMERA_PRESETS[presetKey];
                  const isActive = cameraPreset === presetKey;
                  return (
                    <button
                      key={presetKey}
                      type="button"
                      onClick={() => handleSelectCameraPreset(presetKey)}
                      aria-pressed={isActive}
                      className={`inline-flex min-h-[34px] items-center rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 whitespace-nowrap shrink-0 cursor-pointer sm:min-h-[32px] sm:px-2.5 sm:py-1.5 sm:text-xs short-landscape:min-h-[30px] short-landscape:px-2 short-landscape:text-[11px] ${
                        isActive
                          ? 'bg-blue-600 text-white'
                          : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              <span
                aria-hidden="true"
                className="h-4 w-px shrink-0 bg-zinc-200 dark:bg-zinc-800 lg:hidden short-landscape:block"
              />

              {/* Interactive Room Actions: Activity Picker + Sapa Zakiatha + Toggle Screen Mode */}
              <div className="flex shrink-0 snap-start items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setActivityMenuOpen((prev) => !prev)}
                  aria-expanded={activityMenuOpen}
                  aria-controls="studio-activity-drawer"
                  className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-medium transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 whitespace-nowrap shrink-0 cursor-pointer sm:min-h-[32px] sm:px-2.5 sm:text-xs short-landscape:min-h-[30px] short-landscape:px-2 short-landscape:text-[11px] ${
                    activityMenuOpen
                      ? 'border-emerald-500/70 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : 'border-zinc-200 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800'
                  }`}
                >
                  <Activity className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                  <span>Aktivitas: {currentActivity.shortLabel}</span>
                </button>

                <button
                  type="button"
                  onClick={triggerWaveGreeting}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-zinc-200 px-2.5 text-[11px] font-medium text-zinc-700 transition-colors hover:bg-zinc-100 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800 whitespace-nowrap shrink-0 cursor-pointer sm:min-h-[32px] sm:px-2.5 sm:text-xs short-landscape:min-h-[30px] short-landscape:px-2 short-landscape:text-[11px]"
                >
                  <Hand className="h-3.5 w-3.5 text-blue-500" aria-hidden="true" />
                  <span>Sapa</span>
                </button>

                <button
                  type="button"
                  onClick={toggleScreenMode}
                  aria-pressed={screenMode === 'gaming'}
                  className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-medium transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 whitespace-nowrap shrink-0 cursor-pointer sm:min-h-[32px] sm:px-2.5 sm:text-xs short-landscape:min-h-[30px] short-landscape:px-2 short-landscape:text-[11px] ${
                    screenMode === 'gaming'
                      ? 'border-pink-500/60 bg-pink-500/15 text-pink-700 dark:text-pink-300'
                      : 'border-zinc-200 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800'
                  }`}
                >
                  {screenMode === 'gaming' ? (
                    <>
                      <Gamepad2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Gaming</span>
                    </>
                  ) : (
                    <>
                      <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Ngoding</span>
                    </>
                  )}
                </button>
              </div>

              <span
                aria-hidden="true"
                className="h-4 w-px shrink-0 bg-zinc-200 dark:bg-zinc-800 lg:hidden short-landscape:block"
              />

              {/* 4 RGB Mood Swatches */}
              <div
                className="flex shrink-0 snap-start items-center gap-1"
                role="group"
                aria-label="Suasana lampu RGB kamar"
              >
                {RGB_MOOD_ORDER.map((moodKey) => {
                  const mood = RGB_MOOD_PALETTES[moodKey];
                  const active = rgbMood === moodKey;
                  return (
                    <button
                      key={moodKey}
                      type="button"
                      onClick={() => {
                        markCanvasInteracted();
                        setRgbMood(moodKey);
                        showTempStatus(`Suasana RGB kamar: ${mood.label}.`);
                      }}
                      aria-pressed={active}
                      aria-label={`RGB ${mood.label}`}
                      title={mood.label}
                      className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 whitespace-nowrap shrink-0 cursor-pointer sm:min-h-[32px] sm:px-2 short-landscape:min-h-[30px] short-landscape:px-2 ${
                        active
                          ? 'border-blue-500 bg-blue-600/10 text-zinc-950 dark:text-zinc-50'
                          : 'border-zinc-200 text-zinc-600 hover:border-zinc-300 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-zinc-700'
                      }`}
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-white/30"
                        style={{ backgroundColor: mood.swatchHex }}
                        aria-hidden="true"
                      />
                      <span className="hidden 2xl:inline short-landscape:hidden">
                        {mood.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <span
                aria-hidden="true"
                className="h-4 w-px shrink-0 bg-zinc-200 dark:bg-zinc-800 lg:hidden short-landscape:block"
              />

              {/* Touch-Friendly Zoom +/-, Play/Pause & Reset */}
              <div className="flex shrink-0 snap-start items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleZoomStep(0.82)}
                  aria-label="Perbesar kamera 3D"
                  title="Perbesar (Zoom In)"
                  className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 transition-colors hover:bg-zinc-100 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800 shrink-0 cursor-pointer sm:min-h-[32px] sm:min-w-[32px] short-landscape:min-h-[30px] short-landscape:min-w-[30px]"
                >
                  <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => handleZoomStep(1.22)}
                  aria-label="Perkecil kamera 3D"
                  title="Perkecil (Zoom Out)"
                  className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 transition-colors hover:bg-zinc-100 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800 shrink-0 cursor-pointer sm:min-h-[32px] sm:min-w-[32px] short-landscape:min-h-[30px] short-landscape:min-w-[30px]"
                >
                  <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => setIsPlaying((prev) => !prev)}
                  aria-label={isPlaying ? 'Jeda animasi 3D' : 'Putar animasi 3D'}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-zinc-200 px-2.5 text-[11px] font-medium text-zinc-700 transition-colors hover:bg-zinc-100 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800 whitespace-nowrap shrink-0 cursor-pointer sm:min-h-[32px] sm:gap-1.5 sm:px-2.5 sm:text-xs short-landscape:min-h-[30px] short-landscape:px-2"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="hidden sm:inline short-landscape:hidden">Jeda</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="hidden sm:inline short-landscape:hidden">Putar</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleResetView}
                  aria-label="Atur ulang tampilan 3D"
                  title="Atur ulang tampilan"
                  className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 transition-colors hover:bg-zinc-100 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800 shrink-0 cursor-pointer sm:min-h-[32px] sm:min-w-[32px] short-landscape:min-h-[30px] short-landscape:min-w-[30px]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
