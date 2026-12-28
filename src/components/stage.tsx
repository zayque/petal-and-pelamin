"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, RotateCcw } from "lucide-react";
import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const palettes = {
  Ivory: ["#ffe9cd", "#11504b", "#153c38", "#da5b53"],
  Rose: ["#e69191", "#681936", "#45172a", "#ffe3b8"],
  Sage: ["#a4b699", "#213963", "#10223b", "#c094ff"],
};
type Palette = keyof typeof palettes;

function release(root: T.Object3D) {
  root.traverse((node) => {
    if (node instanceof T.Mesh || node instanceof T.Points) {
      node.geometry.dispose();
      node.material.dispose();
    }
  });
}

export default function Stage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [palette, setPalette] = useState<Palette>("Ivory");
  const [status, setStatus] = useState("Loading the stage…");
  const actions = useRef<{ style: (name: Palette) => void; zoom: (ratio: number) => void } | null>(null);
  useEffect(() => {
    const el = canvas.current!;
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({ canvas: el, antialias: true });
    } catch {
      setStatus("3D unavailable on this device. Showing the Blender render.");
      return;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.82;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;
    const scene = new T.Scene();
    scene.background = new T.Color("#041512");
    const camera = new T.PerspectiveCamera(34, 1, 0.1, 65);
    const controls = new OrbitControls(camera, el);
    controls.target.set(0, 2.05, 0);
    controls.enablePan = false;

    controls.minPolarAngle = 1.16;
    controls.maxPolarAngle = 1.59;
    controls.rotateSpeed = 0.6;
    const key = new T.DirectionalLight(0xffe3c3, 2.05);
    key.position.set(-4, 6, 4);
    key.castShadow = true;
    key.shadow.mapSize.set(1536, 1536);
    key.shadow.normalBias = 0.012;
    key.shadow.bias = -0.00015;
    scene.add(key, new T.HemisphereLight(0xfff4ec, 0xffc995, 0.45));
    for (const side of [-1, 1]) {
      const light = new T.PointLight(0xffab5d, 2.5, 5);
      light.position.set(side * 2, 1.5, 1.18);
      scene.add(light);
    }
    const wash = new T.PointLight(0xfff0db, 4, 6);
    wash.position.set(0, 2, -1.7);
    scene.add(wash);
    const mirror = new Reflector(new T.PlaneGeometry(46, 46), {
      color: 0x535553,
      textureWidth: 768,
      textureHeight: 384,
      multisample: 0,
      clipBias: 0,
    });
    mirror.rotation.x = -Math.PI / 2;
    // Dull the polished floor and diffuse reflected highlights vertically.
    (mirror.material as T.ShaderMaterial).onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        "vec4 base = texture2DProj( tDiffuse, vUv );",
        `vec2 uv = vUv.xy / vUv.w;
         vec4 base = vec4(0.);
         for (int i = -4; i <= 4; i++) {
           vec3 reflected = texture2D(tDiffuse, uv + vec2(0.,float(i)*.002)).rgb;
           base.rgb += min(reflected, vec3(2.)) / 9.;
         }
         base.rgb = base.rgb * .23 + vec3(.01,.03,.025);`,
      );
    };
    mirror.position.y = 0.001;
    scene.add(mirror);
    const underside = new T.Mesh(
      new T.CircleGeometry(4.38, 128),
      new T.MeshBasicMaterial({ color: 0x091916, side: T.DoubleSide }),
    );
    underside.rotation.x = -Math.PI / 2;
    underside.scale.y = 0.61;
    underside.position.y = 0.011;
    scene.add(underside);
    let active = true,
      ready = false,
      frame = 0,
      distance = 11;
    let environment: T.WebGLRenderTarget | undefined;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    // Independent tracks let the user recolour the set while moving the camera.
    type Track = { start: number; duration: number; apply: (t: number) => void };
    let travel: Track | undefined;
    let tint: Track | undefined;
    let destination: T.Vector3 | undefined;
    const advance = (track: Track | undefined, now: number) => {
      if (!track) return;
      const t = reduced.matches ? 1 : T.MathUtils.clamp((now - track.start) / track.duration, 0, 1);
      track.apply(1 - (1 - t) ** 3);
      return t < 1 ? track : undefined;
    };
    const draw = () => {
      if (!active || !ready || frame) return;
      frame = requestAnimationFrame((now) => {
        travel = advance(travel, now);
        tint = advance(tint, now);
        if (!travel) destination = undefined;
        renderer.render(scene, camera);
        frame = 0;
        if (travel || tint) draw();
      });
    };
    const interrupt = () => {
      travel = undefined;
      destination = undefined;
    };
    const fly = (end: T.Vector3, duration: number) => {
      const from = camera.position.clone();
      destination = end;
      travel = {
        start: performance.now(),
        duration,
        apply(t) {
          camera.position.lerpVectors(from, end, t);
          controls.update();
        },
      };
      draw();
    };
    const home = () => new T.Vector3(0, 1.95, distance);
    const zoom = (ratio: number) => {
      const end = ratio
        ? (destination ?? camera.position)
            .clone()
            .sub(controls.target)
            .multiplyScalar(ratio)
            .clampLength(controls.minDistance, controls.maxDistance)
            .add(controls.target)
        : home();
      fly(end, ratio ? 320 : 540);
    };
    const resizeScene = () => {
      const w = el.clientWidth,
        h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = 34;
      // Keep the edge of the theatre outside the camera frustum.
      const orbit = Math.max(0.2, Math.min(0.68, 1.04 - Math.atan(camera.aspect * 0.31)));
      controls.minAzimuthAngle = -orbit;
      controls.maxAzimuthAngle = orbit;
      camera.updateProjectionMatrix();
      distance = Math.max(10.8, 10.6 / camera.aspect);
      controls.minDistance = 5.6;
      controls.maxDistance = distance * 1.12;
      interrupt();
      camera.position.copy(home());
      controls.update();
      draw();
    };
    const resize = new ResizeObserver(resizeScene);
    resize.observe(el);
    controls.addEventListener("start", interrupt);
    controls.addEventListener("change", draw);
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    loader
      .loadAsync("/models/bulan.glb")
      .then(({ scene: model }) => {
        if (!active) {
          release(model);
          return;
        }
        scene.add(model);
        const room = new RoomEnvironment();
        const pmrem = new T.PMREMGenerator(renderer);
        environment = pmrem.fromScene(room, 0.04);
        scene.environment = environment.texture;
        scene.environmentIntensity = 0.32;
        room.dispose();
        pmrem.dispose();
        const mats = new Map<string, T.MeshStandardMaterial>();
        model.traverse((node) => {
          if (!(node instanceof T.Mesh)) return;
          const mat = node.material as T.MeshStandardMaterial;
          mats.set(mat.name, mat);
          node.visible = mat.name !== "Mirror";
          node.receiveShadow = true;
          node.castShadow = !["Glow", "Fire", "Canopy", "Night", "Mirror"].includes(mat.name);
        });
        // Blender exports the actual locations of each candle and lantern.
        const centers = model.getObjectByName("Fire")?.userData.halos;
        if (centers) {
          const dots = new T.BufferGeometry();
          dots.setAttribute("position", new T.Float32BufferAttribute(centers, 3));
          const glow = new T.ShaderMaterial({
            blending: T.AdditiveBlending,
            transparent: true,
            depthWrite: false,
            vertexShader: `void main(){
            vec4 v=modelViewMatrix*vec4(position,1.);
            v.z+=.12;
            gl_Position=projectionMatrix*v;
            gl_PointSize=880./-v.z;
          }`,
            fragmentShader: `void main(){
            float d=length(gl_PointCoord-.5);
            gl_FragColor=vec4(1.,.55,.18,.48*exp(-10.*d));
          }`,
          });
          scene.add(new T.Points(dots, glow));
        }
        renderer.shadowMap.needsUpdate = true;
        actions.current = {
          zoom,
          style(name) {
            const colors = ["Velvet", "Canopy", "Jade", "Peony"].map((key, i) => {
              const color = mats.get(key)?.color;
              return { color, from: color?.clone(), to: new T.Color(palettes[name][i]) };
            });
            tint = {
              start: performance.now(),
              duration: 520,
              apply(t) {
                for (const { color, from, to } of colors) if (color && from) color.lerpColors(from, to, t);
              },
            };
            draw();
          },
        };
        resizeScene();
        if (!reduced.matches) {
          const angle = Math.min(0.16, controls.maxAzimuthAngle);
          camera.position.set(Math.sin(angle) * distance, 2.45, Math.cos(angle) * distance * 1.065);
          controls.update();
        }
        renderer.render(scene, camera);
        ready = true;
        if (!reduced.matches) fly(home(), 1150);
        setStatus("");
      })
      .catch((error) => {
        if (active) {
          console.error(error);
          ready = false;
          setStatus("3D unavailable. Showing the Blender render.");
        }
      });
    return () => {
      active = false;
      actions.current = null;
      cancelAnimationFrame(frame);
      resize.disconnect();
      controls.removeEventListener("start", interrupt);
      controls.removeEventListener("change", draw);
      controls.dispose();
      scene.remove(mirror);
      mirror.geometry.dispose();
      mirror.dispose();
      release(scene);
      key.shadow.dispose();
      environment?.dispose();
      renderer.dispose();
    };
  }, []);
  return (
    <>
      <canvas
        ref={canvas}
        aria-label="Bulan Purnama wedding stage. Drag to orbit and pinch to zoom."
        className={status ? "invisible" : ""}
      />
      <div className="studio-heading">
        <p className="atelier-label">Pelamin studio &nbsp; / &nbsp; 01</p>
        <h2 className="text-4xl text-cream sm:text-5xl">
          Bulan <em>Purnama</em>
        </h2>
      </div>
      {status && (
        <p
          role="status"
          className="absolute inset-x-0 bottom-28 mx-auto w-fit rounded-xl bg-black/75 px-5 py-3 text-sm"
        >
          {status}
        </p>
      )}
      {!status && (
        <div className="studio-camera">
          {(
            [
              [Plus, 0.81, "Zoom in"],
              [Minus, 1.23, "Zoom out"],
              [RotateCcw, 0, "Reset camera"],
            ] as const
          ).map(([Icon, ratio, label]) => (
            <button key={label} aria-label={label} onClick={() => actions.current?.zoom(ratio)}>
              <Icon size={18} />
            </button>
          ))}
        </div>
      )}
      <div className="studio-panel">
        {!status && (
          <div className="flex gap-1" role="group" aria-label="Choose a colour scheme">
            {(Object.keys(palettes) as Palette[]).map((name) => (
              <button
                key={name}
                aria-pressed={name === palette}
                onClick={() => {
                  setPalette(name);
                  actions.current?.style(name);
                }}
              >
                <span style={{ background: palettes[name][0] }} />
                {name}
              </button>
            ))}
          </div>
        )}
        {!status && <span className="hidden text-xs text-white/85 lg:block">Drag to orbit · Scroll to zoom</span>}
        <Link href="/services?c=dais" className="btn bg-[#f5d79e] text-[#102520] hover:bg-cream">
          Browse pelamin <ArrowRight size={16} />
        </Link>
      </div>
    </>
  );
}
