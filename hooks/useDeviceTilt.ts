"use client";

import { useEffect, useRef } from "react";
import { Euler, Quaternion, Vector3 } from "three";

export type Tilt = {
  /** Degrees the viewer sits to the right (+) or left (-) of straight ahead. */
  x: number;
  /** Degrees the viewer sits above (+) or below (-) straight ahead. */
  y: number;
  /** True once orientation readings are coming in. */
  active: boolean;
};

/** Largest left/right angle reported, in degrees. */
const MAX_X = 35;
/**
 * Up/down is scaled down and capped harder: a head nodding as far as the
 * phone tips reads as far more drastic than the same turn side to side.
 */
const Y_GAIN = 0.35;
const MAX_Y = 12;
/**
 * How fast the resting pose follows the phone (per reading, ~60/s). The
 * phone's average pose is taken to point at the viewer, so a tilt held for a
 * few seconds slowly becomes the new "straight ahead".
 */
const REST_FOLLOW = 0.006;

const DEG = Math.PI / 180;
const clamp = (v: number, max: number) => Math.max(-max, Math.min(max, v));
const OUT_OF_SCREEN = new Vector3(0, 0, 1);

/** The phone's orientation (device frame -> earth frame) as a quaternion. */
function deviceQuaternion(e: DeviceOrientationEvent, out: Quaternion) {
  // Spec order is Z (alpha), then X' (beta), then Y'' (gamma).
  return out.setFromEuler(
    new Euler(
      (e.beta ?? 0) * DEG,
      (e.gamma ?? 0) * DEG,
      (e.alpha ?? 0) * DEG,
      "ZXY",
    ),
  );
}

type PermissionedEvent = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<"granted" | "denied">;
};

/**
 * Where the viewer sits relative to the screen, judged from how the phone is
 * tilted away from its resting pose. Readings land in a ref so the render
 * loop can use them without re-rendering React.
 *
 * iOS only hands out orientation data after a permission prompt that has to
 * start from a tap, so the prompt is asked on the first tap anywhere. Both
 * iOS and Android only offer it on secure (HTTPS) pages.
 */
export function useDeviceTilt(enabled: boolean) {
  const tilt = useRef<Tilt>({ x: 0, y: 0, active: false });

  useEffect(() => {
    if (!enabled || typeof window === "undefined") return;
    if (!("DeviceOrientationEvent" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const state = tilt.current;
    let rest: Quaternion | null = null;
    const now = new Quaternion();
    const viewer = new Vector3();

    // Works on the phone's full 3D rotation rather than raw beta/gamma: those
    // are Euler angles that flip around when the phone is held near upright,
    // which made the head jump.
    const onOrientation = (e: DeviceOrientationEvent) => {
      if (e.beta === null || e.gamma === null) return;
      deviceQuaternion(e, now);

      if (!rest) rest = now.clone();
      rest.slerp(now, REST_FOLLOW);

      // The viewer sits straight out of the screen in the resting pose. Find
      // where that direction lands in the phone's current frame.
      viewer
        .copy(OUT_OF_SCREEN)
        .applyQuaternion(rest)
        .applyQuaternion(now.clone().invert());

      // Express it in screen axes so landscape works too.
      const a = (screen.orientation?.angle ?? 0) * DEG;
      const sx = viewer.x * Math.cos(a) + viewer.y * Math.sin(a);
      const sy = -viewer.x * Math.sin(a) + viewer.y * Math.cos(a);

      // Tipping the right edge away turns the head to the right; tipping the
      // top towards you lifts it.
      state.x = clamp(Math.atan2(-sx, viewer.z) / DEG, MAX_X);
      state.y = clamp(
        (Math.atan2(sy, Math.hypot(sx, viewer.z)) / DEG) * Y_GAIN,
        MAX_Y,
      );
      state.active = true;
    };

    const listen = () =>
      window.addEventListener("deviceorientation", onOrientation);

    const Orientation = window.DeviceOrientationEvent as PermissionedEvent;
    let askOnTap: (() => void) | undefined;

    if (typeof Orientation.requestPermission === "function") {
      askOnTap = () => {
        window.removeEventListener("touchend", askOnTap!);
        window.removeEventListener("click", askOnTap!);
        Orientation.requestPermission!()
          .then((state) => state === "granted" && listen())
          .catch(() => {});
      };
      window.addEventListener("touchend", askOnTap);
      window.addEventListener("click", askOnTap);
    } else {
      listen();
    }

    return () => {
      window.removeEventListener("deviceorientation", onOrientation);
      if (askOnTap) {
        window.removeEventListener("touchend", askOnTap);
        window.removeEventListener("click", askOnTap);
      }
      state.active = false;
    };
  }, [enabled]);

  return tilt;
}
