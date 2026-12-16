// First-person alley walker: WASD / arrows, drag or pointer-lock look, touch joystick,
// head-bob, and a hands-free "auto stroll" mode that composes shots along the lane.
import * as THREE from 'three';
import {
  pathAngle, pathPoint, PLAYER_START_Z, PLAYER_MIN_Z, PLAYER_MAX_Z,
  WALK_HALF, EYE_HEIGHT, clamp, lerp,
} from './layout.js';

const TAU = Math.PI * 2;

function lerpAngle(a, b, t) {
  let d = (b - a) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return a + d * t;
}

export class Walker {
  constructor(camera, dom, opts = {}) {
    this.camera = camera;
    this.dom = dom;
    this.reducedMotion = !!opts.reducedMotion;
    this.onAutoChange = opts.onAutoChange || (() => {});
    this.onFirstMove = opts.onFirstMove || (() => {});

    this.z = PLAYER_START_Z;
    this.lateral = 0.16;
    this.yaw = 0;
    this.pitch = -0.025;
    this.roll = 0;

    this.vx = 0;
    this.vz = 0;
    this.speed = 0;
    this.runFactor = 0;
    this.bobPhase = 0;
    this.bobY = 0;
    this.bobX = 0;
    this.bobPitch = 0;
    this.stepPhase = 0;

    this.keys = new Set();
    this.touchMove = { x: 0, y: 0 };
    this.touchRun = false;
    this.auto = false;
    this.autoDir = 1;
    this.autoT = 0;
    this.enabled = true;

    this.dragId = null;
    this.lastX = 0;
    this.lastY = 0;
    this.pointerLocked = false;

    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);
    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._onMouseMove = this._onMouseMove.bind(this);
    this._onPointerLockChange = this._onPointerLockChange.bind(this);
    this._onBlur = this._onBlur.bind(this);

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onBlur);
    dom.addEventListener('pointerdown', this._onPointerDown);
    dom.addEventListener('pointermove', this._onPointerMove);
    dom.addEventListener('pointerup', this._onPointerUp);
    dom.addEventListener('pointercancel', this._onPointerUp);
    dom.addEventListener('dblclick', () => {
      if (this.pointerLocked) return;
      try { dom.requestPointerLock?.(); } catch { /* drag look still works */ }
    });
    document.addEventListener('mousemove', this._onMouseMove);
    document.addEventListener('pointerlockchange', this._onPointerLockChange);

    this._applyCamera(0, 0);
  }

  // ── Input ────────────────────────────────────────────────────────────────
  _isTyping(e) {
    const t = e.target;
    return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
  }

  _onKeyDown(e) {
    if (this._isTyping(e)) return;
    const c = e.code;
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(c)) {
      e.preventDefault();
    }
    if (this.keys.has(c)) return;
    this.keys.add(c);
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(c)) {
      this.cancelAuto();
      this.onFirstMove();
    }
  }

  _onKeyUp(e) {
    this.keys.delete(e.code);
  }

  _onBlur() {
    this.keys.clear();
    this.dragId = null;
    this.touchMove.x = 0;
    this.touchMove.y = 0;
  }

  _onPointerDown(e) {
    if (!this.enabled) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (this.dragId !== null) return;
    this.dragId = e.pointerId;
    this.lastX = e.clientX;
    this.lastY = e.clientY;
    try { this.dom.setPointerCapture(e.pointerId); } catch { /* noop */ }
    this.dom.classList.add('is-dragging');
    if (this.auto) this.cancelAuto();
  }

  _onPointerMove(e) {
    if (e.pointerId !== this.dragId) return;
    const dx = e.clientX - this.lastX;
    const dy = e.clientY - this.lastY;
    this.lastX = e.clientX;
    this.lastY = e.clientY;
    const sens = e.pointerType === 'touch' ? 0.0032 : 0.00235;
    this.yaw += dx * sens;
    this.pitch = clamp(this.pitch - dy * sens * 0.92, -1.12, 1.18);
    if (Math.abs(dx) + Math.abs(dy) > 2) this.onFirstMove();
  }

  _onPointerUp(e) {
    if (e.pointerId !== this.dragId) return;
    this.dragId = null;
    this.dom.classList.remove('is-dragging');
    try { this.dom.releasePointerCapture(e.pointerId); } catch { /* noop */ }
  }

  _onMouseMove(e) {
    if (!this.pointerLocked || !this.enabled) return;
    this.yaw += (e.movementX || 0) * 0.0021;
    this.pitch = clamp(this.pitch - (e.movementY || 0) * 0.0019, -1.12, 1.18);
  }

  _onPointerLockChange() {
    this.pointerLocked = document.pointerLockElement === this.dom;
    document.body.classList.toggle('is-locked', this.pointerLocked);
  }

  // ── Modes ────────────────────────────────────────────────────────────────
  cancelAuto() {
    if (!this.auto) return;
    this.auto = false;
    this.onAutoChange(false);
  }

  setAuto(on) {
    if (on === this.auto) return;
    this.auto = on;
    if (on) {
      this.autoDir = this.z > 25.5 ? -1 : 1;
      this.autoT = 0;
      this.vx = 0;
      this.vz = 0;
      this.touchMove.x = 0;
      this.touchMove.y = 0;
    }
    this.onAutoChange(on);
  }

  reset(pose) {
    this.auto = false;
    this.onAutoChange(false);
    this.z = pose?.z ?? PLAYER_START_Z;
    this.lateral = pose?.lateral ?? 0.16;
    this.yaw = pose?.yaw ?? 0;
    this.pitch = pose?.pitch ?? -0.025;
    this.vx = 0; this.vz = 0; this.speed = 0;
    this.bobPhase = 0; this.bobY = 0; this.bobX = 0; this.roll = 0;
    this._applyCamera(0, 0);
  }

  setPose(pose = {}) {
    if (pose.z !== undefined) this.z = clamp(pose.z, PLAYER_MIN_Z, PLAYER_MAX_Z);
    if (pose.lateral !== undefined) this.lateral = clamp(pose.lateral, -WALK_HALF, WALK_HALF);
    if (pose.yaw !== undefined) this.yaw = pose.yaw;
    if (pose.pitch !== undefined) this.pitch = clamp(pose.pitch, -1.12, 1.18);
    this.auto = false;
    this.vx = 0; this.vz = 0; this.speed = 0;
    this._applyCamera(0, 0);
  }

  getState() {
    return { z: this.z, lateral: this.lateral, yaw: this.yaw, pitch: this.pitch, speed: this.speed, auto: this.auto };
  }

  // ── Per-frame update ─────────────────────────────────────────────────────
  update(dt, time) {
    if (!this.enabled) { this._applyCamera(dt, time); return; }
    dt = Math.min(dt, 0.05);
    let moving = false;
    let speedTarget = 0;
    let runTarget = 0;

    if (this.auto) {
      this.autoT += dt;
      const dir = this.autoDir;
      const sp = 0.86;
      this.z = clamp(this.z + dir * sp * dt, PLAYER_MIN_Z, PLAYER_MAX_Z);
      if (dir > 0 && this.z >= 26.15) this.autoDir = -1;
      if (dir < 0 && this.z <= -21.5) this.autoDir = 1;

      const t = this.autoT;
      const targetLat = clamp(0.12 + Math.sin(this.z * 0.17 + 0.6) * 0.26, -WALK_HALF * 0.8, WALK_HALF * 0.8);
      this.lateral = lerp(this.lateral, targetLat, 1 - Math.exp(-dt * 1.1));

      const fwdYaw = 0.23 * Math.sin(t * 0.17) + 0.1 * Math.sin(t * 0.11 + 1.2) - 0.04;
      const backYaw = Math.PI + 0.22 * Math.sin(t * 0.15 + 0.4);
      const targetYaw = dir > 0 ? fwdYaw : backYaw;
      this.yaw = lerpAngle(this.yaw, targetYaw, 1 - Math.exp(-dt * 1.15));
      const targetPitch = dir > 0
        ? 0.035 + 0.07 * Math.sin(t * 0.19 + 0.4) + 0.035 * Math.sin(t * 0.53)
        : 0.015 + 0.055 * Math.sin(t * 0.21 + 1.0);
      this.pitch = lerp(this.pitch, targetPitch, 1 - Math.exp(-dt * 1.3));

      this.speed = sp;
      this.vx = 0; this.vz = 0;
      moving = true;
      speedTarget = sp;
    } else {
      const k = this.keys;
      let f = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0) + this.touchMove.y;
      let s = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0) + this.touchMove.x;
      f = clamp(f, -1, 1);
      s = clamp(s, -1, 1);
      const mag = Math.hypot(f, s);
      if (mag > 1) { f /= mag; s /= mag; }
      const tm = Math.hypot(this.touchMove.x, this.touchMove.y);
      const running = k.has('ShiftLeft') || k.has('ShiftRight') || (this.touchRun && tm > 0.86);
      const maxSpeed = running ? 2.35 : 1.28;

      // world-space desired velocity from view yaw (yaw 0 looks toward +z)
      const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
      const rx = Math.cos(this.yaw), rz = -Math.sin(this.yaw);
      const tx = (fx * f + rx * s) * maxSpeed;
      const tz = (fz * f + rz * s) * maxSpeed;
      const accel = 1 - Math.exp(-dt * (mag > 0.01 ? 9.5 : 12));
      this.vx = lerp(this.vx, tx, accel);
      this.vz = lerp(this.vz, tz, accel);

      const a = pathAngle(this.z);
      const sinA = Math.sin(a), cosA = Math.cos(a);
      const dz = (this.vx * sinA + this.vz * cosA) * dt;
      const dl = (this.vx * cosA - this.vz * sinA) * dt;

      const oldZ = this.z, oldL = this.lateral;
      this.z = clamp(this.z + dz, PLAYER_MIN_Z, PLAYER_MAX_Z);
      this.lateral = clamp(this.lateral + dl, -WALK_HALF, WALK_HALF);
      // remove velocity when pushed against a wall so head-bob settles
      if (this.z === oldZ) this.vz *= 0.4;
      if (this.lateral === oldL) { this.vx *= 0.4; this.vz *= 0.4; }
      const adz = this.z - oldZ, adl = this.lateral - oldL;
      const actual = Math.hypot(adz, adl) / Math.max(dt, 1e-4);
      this.speed = lerp(this.speed, actual, 1 - Math.exp(-dt * 10));
      moving = actual > 0.08;
      speedTarget = actual;
      runTarget = running && mag > 0.01 ? 1 : 0;
    }

    this.runFactor = lerp(this.runFactor, runTarget, 1 - Math.exp(-dt * 5));

    // Head bob (action-cam handheld feel) — attenuated for reduced motion
    const rm = this.reducedMotion ? 0.12 : 1;
    const norm = clamp(this.speed / 1.28, 0, 1.8);
    const stepRate = 6.9 + 3.2 * this.runFactor;
    if (moving && norm > 0.04) {
      this.bobPhase += dt * stepRate * clamp(norm, 0.55, 1.7);
      const amt = clamp(norm, 0, 1.25);
      this.stepPhase += dt * stepRate * 0.5 * norm;
    }
    const targetBobY = moving ? Math.sin(this.bobPhase * 2) * 0.019 * norm * rm : 0;
    const targetBobX = moving ? Math.sin(this.bobPhase) * 0.011 * norm * rm : 0;
    const targetBobPitch = moving ? Math.cos(this.bobPhase * 2) * 0.0018 * norm * rm : 0;
    const kb = 1 - Math.exp(-dt * 16);
    this.bobY = lerp(this.bobY, targetBobY, kb);
    this.bobX = lerp(this.bobX, targetBobX, kb);
    this.bobPitch = lerp(this.bobPitch, targetBobPitch, kb);

    // idle breathing + tiny handheld sway
    const breath = Math.sin(time * 1.15) * 0.0035 * rm;
    const sway = Math.sin(time * 0.47) * 0.0022 * rm;
    this._breath = breath;
    this._sway = sway;

    this._applyCamera(dt, time);
  }

  _applyCamera(dt, time) {
    const a = pathAngle(this.z);
    const cosA = Math.cos(a), sinA = Math.sin(a);
    const p = pathPoint(this.z, this.lateral + (this.bobX || 0), 0);
    const y = EYE_HEIGHT + (this.bobY || 0) + (this._breath || 0);

    // subtle lean when strafing / turning
    const k = this.keys;
    const strafe = this.auto ? Math.cos(this.autoT * 0.33) * 0.004 * (this.reducedMotion ? 0.2 : 1)
      : ((k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0) + this.touchMove.x) * 0.008;
    const targetRoll = Math.sin(this.bobPhase) * 0.0038 * clamp(this.speed / 1.28, 0, 1.5) * (this.reducedMotion ? 0.15 : 1) + strafe + (this._sway || 0) * 0.5;

    this.camera.position.set(p.x, y, p.z);
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.set(this.pitch + (this.bobPitch || 0), Math.PI + this.yaw, targetRoll);
  }

  dispose() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('blur', this._onBlur);
    this.dom.removeEventListener('pointerdown', this._onPointerDown);
    this.dom.removeEventListener('pointermove', this._onPointerMove);
    this.dom.removeEventListener('pointerup', this._onPointerUp);
    this.dom.removeEventListener('pointercancel', this._onPointerUp);
    document.removeEventListener('mousemove', this._onMouseMove);
    document.removeEventListener('pointerlockchange', this._onPointerLockChange);
  }
}
