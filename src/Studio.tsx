import { useEffect, useRef, useState } from "react";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { Minus, Plus, RotateCcw, Pause, Play } from "lucide-react";
import type { cars } from "./App";
const colors = [
  "#ffb800",
  "#ef1d21",
  "#ebedf1",
  "#1268ed",
  "#008750",
  "#222328",
];
const draco = new DRACOLoader().setDecoderPath("/draco/");
const loader = new GLTFLoader().setDRACOLoader(draco);
export default function Studio({ car }: { car: (typeof cars)[number] }) {
  const host = useRef<HTMLDivElement>(null),
    controls = useRef<OrbitControls | null>(null),
    paint = useRef(new T.Color(car.color));
  const [tone, setTone] = useState(car.color),
    [spin, setSpin] = useState(false),
    [status, setStatus] = useState("Loading model…");
  useEffect(() => {
    const root = host.current!;
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      setStatus("Enable WebGL in your browser to view this model.");
      return;
    }
    const scene = new T.Scene(),
      cam = new T.PerspectiveCamera(32, 1, 0.01, 100);
    root.appendChild(renderer.domElement);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.84;
    const orbit = new OrbitControls(cam, renderer.domElement);
    controls.current = orbit;
    orbit.minDistance = 2;
    orbit.maxDistance = 15;
    orbit.maxPolarAngle = Math.PI * 0.51;
    orbit.enablePan = false;
    orbit.enableDamping = true;
    orbit.autoRotateSpeed = 1.7;
    let dirty = true;
    orbit.addEventListener("change", () => {
      dirty = true;
    });
    const resize = new ResizeObserver(() => {
      const w = root.clientWidth,
        h = root.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h);
      cam.aspect = w / h;
      cam.fov = T.MathUtils.radToDeg(
        2 * Math.atan(0.31 / Math.min(1, cam.aspect / 1.7)),
      );
      cam.updateProjectionMatrix();
      dirty = true;
    });
    resize.observe(root);
    const generator = new T.PMREMGenerator(renderer),
      room = new RoomEnvironment(),
      env = generator.fromScene(room, 0.035);
    scene.environment = env.texture;
    room.dispose();
    generator.dispose();
    const sun = new T.DirectionalLight(0xffffff, 1.2);
    sun.position.set(-4, 7, 4);
    scene.add(sun, new T.HemisphereLight(0xffffff, 0x555577, 0.55));
    let stopped = false;
    function dispose(object: T.Object3D) {
      object.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          for (const mat of [o.material].flat()) {
            for (const item of Object.values(mat))
              if (item instanceof T.Texture) item.dispose();
            mat.dispose();
          }
        }
      });
    }
    loader
      .loadAsync("/" + car.id + ".glb")
      .then(({ scene: model }) => {
        if (stopped) {
          dispose(model);
          return;
        }
        model.traverse((o) => {
          if (!(o instanceof T.Mesh)) return;
          const mat = o.material as T.MeshStandardMaterial;
          if (/Shadow/i.test(mat.name)) {
            o.visible = false;
            return;
          }
          if (mat.name === "Body_Color" || mat.name === "PaletteMaterial001") {
            const match =
              car.id === "aventador"
                ? "diffuseColor.r > 0.28 && diffuseColor.g < 0.13 && diffuseColor.b < 0.13"
                : car.uv === -1
                  ? "true"
                  : `abs(vMapUv.x * 256.0 - ${car.uv}.0) < ${car.uv === 5 ? "1.2" : "5.0"}`;
            mat.onBeforeCompile = (s) => {
              s.uniforms.finish = { value: paint.current };
              s.fragmentShader =
                "uniform vec3 finish;\n" +
                s.fragmentShader
                  .replace(
                    "#include <map_fragment>",
                    `#include <map_fragment>\n bool painted = ${match}; if (painted) diffuseColor.rgb=finish;`,
                  )
                  .replace(
                    "#include <roughnessmap_fragment>",
                    "#include <roughnessmap_fragment>\n if(painted)roughnessFactor=0.23;",
                  )
                  .replace(
                    "#include <metalnessmap_fragment>",
                    "#include <metalnessmap_fragment>\n if(painted)metalnessFactor=0.48;",
                  );
            };
          }
        });
        const group = new T.Group();
        group.add(model);
        group.updateMatrixWorld(true);
        const bounds = new T.Box3();
        group.traverseVisible((o) => {
          if (o instanceof T.Mesh) bounds.expandByObject(o, true);
        });
        const size = bounds.getSize(new T.Vector3());
        const scale = 5 / Math.max(size.x, size.z);
        group.scale.setScalar(scale);
        group.position
          .copy(bounds.getCenter(new T.Vector3()))
          .multiplyScalar(-scale);
        scene.add(group);
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 128;
        const ctx = canvas.getContext("2d")!,
          gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
        gradient.addColorStop(0, "#000");
        gradient.addColorStop(0.6, "#000e");
        gradient.addColorStop(1, "#0000");
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 128, 128);
        const floor = new T.Mesh(
          new T.PlaneGeometry(size.x * scale * 1.45, size.z * scale * 1.6),
          new T.MeshBasicMaterial({
            map: new T.CanvasTexture(canvas),
            transparent: true,
            depthWrite: false,
          }),
        );
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = -size.y * scale * 0.5;
        scene.add(floor);
        cam.position.set(car.id === "458" ? 5.8 : -5.8, 1.65, 6.4);
        orbit.update();
        orbit.saveState();
        setStatus("");
        renderer.setAnimationLoop(() => {
          orbit.update();
          if (dirty) {
            dirty = false;
            renderer.render(scene, cam);
          }
        });
      })
      .catch(() => {
        if (!stopped)
          setStatus("Model unavailable. Close the viewer and try again.");
      });
    return () => {
      stopped = true;
      renderer.setAnimationLoop(null);
      resize.disconnect();
      orbit.dispose();
      dispose(scene);
      env.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [car]);
  function zoom(f: number) {
    const c = controls.current;
    if (c) c.object.position.multiplyScalar(f);
  }
  return (
    <>
      <div className="studioTitle">
        <div className="make">{car.make}</div>
        <h2>{car.name}</h2>
      </div>
      <div className="viewport" ref={host} />
      {status ? (
        <p>{status}</p>
      ) : (
        <>
          <div className="tools">
            <button aria-label="Zoom in" onClick={() => zoom(0.85)}>
              <Plus />
            </button>
            <button aria-label="Zoom out" onClick={() => zoom(1.18)}>
              <Minus />
            </button>
            <button
              aria-label="Reset view"
              onClick={() => {
                controls.current!.autoRotate = false;
                setSpin(false);
                controls.current?.reset();
              }}
            >
              <RotateCcw />
            </button>
            <button
              aria-label="Auto rotate"
              onClick={() => {
                controls.current!.autoRotate = !spin;
                setSpin(!spin);
              }}
            >
              {spin ? <Pause /> : <Play />}
            </button>
          </div>
          <div className="paints">
            {colors.map((c, i) => (
              <button
                aria-label={
                  ["Yellow", "Red", "White", "Blue", "Green", "Graphite"][i]
                }
                aria-pressed={c === tone}
                key={c}
                style={{ background: c }}
                onClick={() => {
                  paint.current.set(c);
                  controls.current?.dispatchEvent({ type: "change" });
                  setTone(c);
                }}
              />
            ))}{" "}
          </div>
          <div className="hint">Drag to rotate · Scroll or pinch to zoom</div>
        </>
      )}
      <div className="credit">
        <a href="https://github.com/senwong/cars-3d" target="_blank">
          Model source
        </a>
        {car.uv === 5 || car.id === "m4" ? (
          <>
            {" "}
            · {car.uv === 5 ? "Black Snow" : "SRT Performance"} ·{" "}
            <a
              href="https://creativecommons.org/licenses/by/4.0/"
              target="_blank"
            >
              CC BY 4.0
            </a>{" "}
            · Paint adapted
          </>
        ) : car.id === "458" ? (
          " · Three.js Examples"
        ) : (
          ""
        )}
      </div>
    </>
  );
}
