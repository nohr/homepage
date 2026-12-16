export const dynamic = "force-dynamic";

import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { memo, useRef, useMemo, useCallback, useEffect } from "react";
import { Group, Vector2, Vector3, Points } from "three";
import { PCDLoader } from "three/addons/loaders/PCDLoader.js";
import * as THREE from "three";
import { usePathname } from "next/navigation";
import { useUIStore } from "@/hooks/useUIStore";
import { openProjectKey } from "@/lib/projects";
import { useDeviceTilt } from "@/hooks/useDeviceTilt";

const MODELS = ["/models/head.pcd", "/models/body.pcd"];

/**
 * Download progress per model, keyed by file size: three.js reports progress
 * events without saying which file they belong to, and the models differ in
 * size. The loading screen shows the average across models.
 */
const downloaded = new Map<number, number>();
function reportProgress(e: ProgressEvent) {
  if (!e.lengthComputable || !e.total) return;
  downloaded.set(e.total, Math.min(1, e.loaded / e.total));
  let sum = 0;
  downloaded.forEach((share) => (sum += share));
  useUIStore.getState().setProgress(sum / MODELS.length);
}

const X_AXIS = new Vector3(1, 0, 0);
const Y_AXIS = new Vector3(0, 1, 0);

export const Scan = memo(function Scan() {
  const { size, camera } = useThree();
  const [head, body] = useLoader(PCDLoader, MODELS, undefined, reportProgress);
  const headRef = useRef<Points>(null);
  const bodyRef = useRef<Points>(null);
  const groupRef = useRef<Group>(null);
  const projectOpen = openProjectKey(usePathname()) !== "";
  const mod = 3.2;
  const frameCount = useRef(0);
  const lastPointer = useRef(new Vector2());
  const setLoaded = useUIStore((state) => state.setLoaded);

  // Touch-only devices have no cursor to follow, so the head follows the
  // viewer instead, judged from how the phone is tilted.
  const touchOnly = useMemo(
    () => window.matchMedia("(hover: none) and (pointer: coarse)").matches,
    [],
  );
  const tilt = useDeviceTilt(touchOnly);
  const gaze = useRef(new Vector2());

  // Memoize the material to prevent recreation on each render
  const mat = useMemo(() => {
    return new THREE.PointsMaterial({
      size: size.width >= 768 ? 0.65 : size.width < 450 ? 0.2 : 0.75,
      fog: false,
      color: window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "#888888"
        : "#d9d9d9",
      toneMapped: false,
      opacity: 1,
      sizeAttenuation: false,
    });
  }, [size.width]);

  // Optimize mouse movement handler with throttling
  const handleMouseMove = useCallback(
    (mouse: Vector2) => {
      if (size.width < 768 || !groupRef.current) return;
      // Skip small movements to reduce calculations
      if (
        lastPointer.current &&
        Math.abs(mouse.x - lastPointer.current.x) < 0.001 &&
        Math.abs(mouse.y - lastPointer.current.y) < 0.001
      ) {
        return;
      }

      // Update last pointer position
      lastPointer.current.copy(mouse);

      const tar = new Vector3((mouse.x * mod * 2) / 1, mouse.y * mod, 3);
      headRef.current?.lookAt(tar.x, tar.y - 1.5, tar.z);
      bodyRef.current?.lookAt(tar.x * 0.25, tar.y * 0.5 - 2, 4);
    },
    [size.width],
  );

  // Eases the gaze toward where the tilt says the viewer is. At rest the head
  // looks straight at the camera (the viewer's eyes); tilting the phone by
  // some angle turns the head by that same angle, so it keeps facing them.
  const handleTilt = useCallback(() => {
    const head = headRef.current;
    if (!head) return;
    // Until readings arrive (e.g. before iOS motion permission), look ahead.
    const target = tilt.current.active
      ? new Vector2(tilt.current.x, tilt.current.y)
      : new Vector2();
    gaze.current.lerp(target, 0.1);
    const yaw = THREE.MathUtils.degToRad(gaze.current.x);
    const pitch = THREE.MathUtils.degToRad(gaze.current.y);

    const aim = (points: Points, follow: number) => {
      const from = points.getWorldPosition(new Vector3());
      const toViewer = camera.position
        .clone()
        .sub(from)
        .applyAxisAngle(Y_AXIS, yaw * follow)
        .applyAxisAngle(X_AXIS, -pitch * follow);
      points.lookAt(from.add(toViewer));
    };
    aim(head, 1);
    if (bodyRef.current) aim(bodyRef.current, 0.3);
  }, [tilt, camera]);

  // Optimize breathing animation
  const handleBreath = useCallback(() => {
    if (projectOpen || !groupRef.current) return;
    groupRef.current.position.y += Math.sin(Date.now() / 1500) / 250;
  }, [projectOpen]);

  const handleReturnAttention = useCallback(() => {
    if (!groupRef.current) return;
    headRef.current?.lookAt(
      groupRef.current?.position.x + 2,
      groupRef.current?.position.y - 2,
      groupRef.current?.position.z + 4,
    );
    bodyRef.current?.lookAt(
      groupRef.current?.position.x + 2,
      groupRef.current?.position.y - 2,
      groupRef.current?.position.z + 4,
    );
  }, []);

  // Memoize position calculation
  const groupPosition = useMemo(() => {
    return [size.width >= 768 ? -4 : 0, 0, -3.5] as [number, number, number];
  }, [size.width]);

  useEffect(() => {
    if (groupRef.current) {
      setLoaded(true);
      groupRef.current.position.lerp(
        new Vector3(
          groupRef.current.position.x,
          groupRef.current.position.y,
          6,
        ),
        0.05,
      );
      handleReturnAttention();
    }
  }, [handleReturnAttention, setLoaded]);

  // While a project is open the scan slides back and is then hidden, and the
  // canvas stops redrawing to save power. On close it is shown again and the
  // canvas is woken up. The scan always stays in the scene: removing it used
  // to leave the canvas asleep with nothing to wake it, so it never came back.
  const setFrameloop = useThree((state) => state.setFrameloop);
  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;
    if (!projectOpen) {
      group.visible = true;
      setFrameloop("always");
      return;
    }
    const hide = setTimeout(() => {
      group.visible = false;
      setFrameloop("demand");
    }, 750);
    return () => clearTimeout(hide);
  }, [projectOpen, setFrameloop]);

  useFrame(({ pointer }) => {
    if (!groupRef.current) return;

    // A project is open: turn ahead and slide back until hidden (see above).
    if (projectOpen) {
      handleReturnAttention();
      groupRef.current.position.lerp(
        new Vector3(
          groupRef.current.position.x,
          groupRef.current.position.y,
          6,
        ),
        0.05,
      );
      return;
    } else {
      if (groupRef.current.position.z > -3.5) {
        groupRef.current.position.lerp(
          new Vector3(
            groupRef.current.position.x,
            groupRef.current.position.y,
            -3.5,
          ),
          0.05,
        );
      }

      groupRef.current.visible = true;

      // Increment frame counter
      frameCount.current += 1;

      if (touchOnly) {
        handleTilt();
      } else {
        // Wait before only processing mouse movements every other frame
        setTimeout(() => {
          if (frameCount.current % 2 === 0) {
            handleMouseMove(pointer);
          }
        }, 1750);
      }

      // Only update breathing every 3 frames
      if (frameCount.current % 3 === 0) {
        handleBreath();
      }
    }
  });

  return (
    <group
      ref={groupRef}
      position={groupPosition}
      rotation={[0, 0, 0]}
      scale={size.width < 768 ? 0.24 : 0.25}
      name="scan"
    >
      <points ref={headRef} geometry={head.geometry} material={mat} />
      <points ref={bodyRef} geometry={body.geometry} material={mat} />
    </group>
  );
});
