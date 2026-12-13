import React, { useEffect, useRef } from "react";
import styled from "styled-components";
import { makeAuroraSprite as makeSprite } from "./auroraSprites";

export const DEFAULT_AURORA_OPTIONS = Object.freeze({
  intensity: 1,
  spread: 0.12,
  speed: 1,
  particleCount: 300,
  stardust: true,
  sparkles: true,
  maxDpr: 1.5,
  maxFps: 30,
  resolutionScale: 1,
});

const COLORS = [
  "70,255,223",
  "89,193,255",
  "171,139,255",
  "255,159,220",
  "255,238,164",
];
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

// 둥근 사각형을 일정 간격으로 샘플링해 모서리까지 이어지는 외곽 좌표와 법선을 캐싱
function makeOutline(width, height, radius) {
  const points = [];
  const addLine = (x, y, dx, dy, length, nx, ny) => {
    const steps = Math.max(1, Math.ceil(length / 3));
    for (let i = 0; i < steps; i += 1) {
      points.push({
        x: x + (dx * length * i) / steps,
        y: y + (dy * length * i) / steps,
        nx,
        ny,
      });
    }
  };
  const addCorner = (x, y, start) => {
    const steps = Math.max(3, Math.ceil((Math.PI * radius) / 6));
    for (let i = 0; i < steps; i += 1) {
      const angle = start + ((Math.PI / 2) * i) / steps;
      const nx = Math.cos(angle);
      const ny = Math.sin(angle);
      points.push({ x: x + nx * radius, y: y + ny * radius, nx, ny });
    }
  };
  addLine(radius, 0, 1, 0, width - radius * 2, 0, -1);
  addCorner(width - radius, radius, -Math.PI / 2);
  addLine(width, radius, 0, 1, height - radius * 2, 1, 0);
  addCorner(width - radius, height - radius, 0);
  addLine(width - radius, height, -1, 0, width - radius * 2, 0, 1);
  addCorner(radius, height - radius, Math.PI / 2);
  addLine(0, height - radius, 0, -1, height - radius * 2, -1, 0);
  addCorner(radius, radius, Math.PI);
  return points;
}

export default function CardAurora({ active = true, options = {} }) {
  const canvasRef = useRef(null);
  const {
    intensity,
    spread,
    speed,
    particleCount,
    stardust,
    sparkles,
    maxDpr,
    maxFps,
    resolutionScale,
  } = {
    ...DEFAULT_AURORA_OPTIONS,
    ...options,
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const card = canvas.parentElement;
    const ctx = canvas.getContext("2d");
    if (!ctx || !active) return;
    const strength = clamp(intensity, 0, 1);
    const pace = clamp(speed, 0, 5);
    const interval = maxFps > 0 ? 1000 / clamp(maxFps, 1, 144) : 0;
    const random = Math.random;
    const glows = COLORS.map((color) => makeSprite(color));
    const crossSprite = makeSprite("255,240,170", true);
    const particles = Array.from(
      { length: clamp(Math.round(particleCount), 0, 1000) },
      () => ({
        age: 0,
        life: 1,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        size: 1,
        color: 0,
      }),
    );
    const stars = Array.from({ length: 8 }, () => ({
      delay: random() * 3,
      age: 0,
      life: 1,
      x: 0,
      y: 0,
      size: 10,
    }));
    let outline = [];
    let waveOffsets = new Float32Array(0);
    let width = 0;
    let height = 0;
    let radius = 0;
    let padding = 0;
    let reach = 0;
    let frame = 0;
    let previous = 0;
    let lastScheduled = 0;
    let visible = false;
    let time = random() * 20;
    let palette;

    const resetParticle = (particle, initial = false) => {
      const point = outline[Math.floor(random() * outline.length)];
      const velocity = 4 + random() * 12;
      particle.vx = point.nx * velocity + (random() - 0.5) * 5;
      particle.vy = point.ny * velocity - 2 + (random() - 0.5) * 5;
      particle.life = 0.7 + random() * 2;
      particle.age = initial ? random() * particle.life : 0;
      particle.x = point.x + particle.vx * particle.age;
      particle.y = point.y + particle.vy * particle.age;
      particle.size = 1.5 + random() * 2.5;
      particle.color = Math.floor(random() * glows.length);
    };

    // Layer 1: 코어는 카드 외곽을 끊김 없이 감싸는 백색·청록색 발광
    const drawCore = () => {
      ctx.globalAlpha = strength;
      ctx.strokeStyle = "#cafff0";
      ctx.lineWidth = 1;
      ctx.shadowColor = "#44ffe2";
      ctx.shadowBlur = 9;
      ctx.beginPath();
      ctx.roundRect(0, 0, width, height, radius);
      ctx.stroke();
      ctx.shadowBlur = 0;
    };

    // Layer 2: 연결된 등고선을 여러 겹 쌓아 빛의 막을 만듦. 개별 뾰족한 광선은 사용하지 않음
    const drawAurora = () => {
      // 파동의 골에서도 빛이 비지 않도록 연속된 바탕 광막을 먼저 채움
      ctx.strokeStyle = palette;
      for (let layer = 12; layer >= 1; layer -= 1) {
        const ratio = layer / 12;
        const offset = reach * 0.6 * ratio;
        ctx.globalAlpha = strength * Math.pow(1 - ratio, 1.2) * 0.11;
        ctx.lineWidth = Math.max(2, reach * 0.14);
        ctx.beginPath();
        ctx.roundRect(
          -offset,
          -offset,
          width + offset * 2,
          height + offset * 2,
          radius + offset,
        );
        ctx.stroke();
      }
      for (let i = 0; i < outline.length; i += 1) {
        const u = (i / outline.length) * Math.PI * 2;
        waveOffsets[i] =
          reach *
          (0.72 +
            Math.sin(u * 7 - time * 1.6) * 0.12 +
            Math.sin(u * 13 + time * 1.13) * 0.07 +
            Math.sin(u * 3 - time * 0.71) * 0.1);
      }
      ctx.strokeStyle = palette;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      // 바깥쪽은 희미하고 안쪽은 밝게 겹쳐 자연스러운 감쇠를 표현
      for (let band = 18; band >= 1; band -= 1) {
        const ratio = band / 18;
        ctx.globalAlpha = strength * Math.pow(1 - ratio, 1.6) * 0.13;
        ctx.lineWidth = Math.max(2, reach * 0.18);
        ctx.beginPath();
        for (let i = 0; i < outline.length; i += 1) {
          const p = outline[i];
          const offset = waveOffsets[i] * ratio;
          const x = p.x + p.nx * offset;
          const y = p.y + p.ny * offset;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
      }
      // 넓은 광막의 색과 밝기도 천천히 흐르게 함
      for (let i = 0; i < outline.length; i += 4) {
        const p = outline[i];
        const u = (i / outline.length) * Math.PI * 2;
        const distance =
          waveOffsets[i] * (0.35 + Math.sin(u * 5 - time) * 0.12);
        const size = reach * (0.7 + Math.sin(u * 4 + time * 0.7) * 0.15);
        const color = (Math.sin(u * 2 + time * 0.3) + 1) * 1.99;
        const index = Math.floor(color);
        const blend = color - index;
        const x = p.x + p.nx * distance - size / 2;
        const y = p.y + p.ny * distance - size / 2;
        ctx.globalAlpha = strength * 0.055 * (1 - blend);
        ctx.drawImage(glows[index], x, y, size, size);
        ctx.globalAlpha = strength * 0.055 * blend;
        ctx.drawImage(glows[index + 1], x, y, size, size);
      }
    };

    // Layer 3: 300개 입자는 별빛과 분리해 독립적인 수명으로 움직임
    const drawParticles = (delta) => {
      if (!stardust) return;
      particles.forEach((p) => {
        p.age += delta;
        if (p.age >= p.life) resetParticle(p);
        p.x += p.vx * delta;
        p.y += p.vy * delta;
        ctx.globalAlpha = strength * Math.sin((p.age / p.life) * Math.PI) * 0.8;
        ctx.drawImage(
          glows[p.color],
          p.x - p.size / 2,
          p.y - p.size / 2,
          p.size,
          p.size,
        );
      });
    };

    // Layer 4: 십자 별빛은 대기 시간이 끝날 때만 생성하고 짧게 반짝임
    const drawStars = (delta) => {
      if (!sparkles) return;
      stars.forEach((s) => {
        if (s.delay > 0) {
          s.delay -= delta;
          if (s.delay > 0) return;
          const p = outline[Math.floor(random() * outline.length)];
          const offset = random() * reach;
          s.x = p.x + p.nx * offset;
          s.y = p.y + p.ny * offset;
          s.age = 0;
          s.life = 0.35 + random() * 0.6;
          s.size = 10 + random() * 12;
        }
        s.age += delta;
        if (s.age >= s.life) {
          s.delay = 0.5 + random() * 3;
          return;
        }
        const pulse = Math.pow(Math.sin((s.age / s.life) * Math.PI), 2);
        const size = s.size * (0.6 + pulse * 0.4);
        ctx.globalAlpha = strength * pulse;
        ctx.drawImage(crossSprite, s.x - size / 2, s.y - size / 2, size, size);
      });
    };

    const tick = (now) => {
      // 그리는 횟수만 제한하고 파동과 입자는 실제 경과 시간으로 움직임
      const sinceLast = now - lastScheduled;
      if (interval && lastScheduled && sinceLast < interval - 0.1) {
        frame = requestAnimationFrame(tick);
        return;
      }
      // 경계 오차로 조금 일찍 그렸을 때 같은 구간을 다시 그리지 않도록 예정 시각을 전진시킴
      if (interval && lastScheduled) {
        lastScheduled +=
          Math.max(1, Math.floor((sinceLast + 0.1) / interval)) * interval;
      } else {
        lastScheduled = now;
      }
      const delta =
        (previous ? Math.min((now - previous) / 1000, 0.25) : 0) * pace;
      previous = now;
      time += delta;
      ctx.clearRect(0, 0, width + padding * 2, height + padding * 2);
      ctx.save();
      ctx.translate(padding, padding);
      ctx.beginPath();
      ctx.rect(-padding, -padding, width + padding * 2, height + padding * 2);
      ctx.roundRect(1, 1, width - 2, height - 2, radius);
      ctx.clip("evenodd");
      ctx.globalCompositeOperation = "lighter";
      drawCore();
      drawAurora();
      drawParticles(delta);
      drawStars(delta);
      ctx.restore();
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      previous = 0;
      lastScheduled = 0;
      if (visible && !document.hidden && outline.length)
        frame = requestAnimationFrame(tick);
    };
    const resize = new ResizeObserver(() => {
      width = card.clientWidth;
      height = card.clientHeight;
      if (width < 4 || height < 4) return;
      radius = clamp(
        parseFloat(getComputedStyle(card).borderTopLeftRadius) || 8,
        1,
        Math.min(width, height) / 2,
      );
      reach = Math.max(8, Math.min(width, height) * clamp(spread, 0, 0.5) * 2);
      padding = Math.ceil(reach * 1.5 + 24);
      canvas.style.left = `${-padding}px`;
      canvas.style.top = `${-padding}px`;
      canvas.style.width = `${width + padding * 2}px`;
      canvas.style.height = `${height + padding * 2}px`;
      const dpr =
        Math.min(window.devicePixelRatio || 1, clamp(maxDpr, 1, 2)) *
        clamp(resolutionScale, 0.5, 1);
      canvas.width = Math.round((width + padding * 2) * dpr);
      canvas.height = Math.round((height + padding * 2) * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      outline = makeOutline(width, height, radius);
      waveOffsets = new Float32Array(outline.length);
      palette = ctx.createLinearGradient(
        -reach,
        -reach,
        width + reach,
        height + reach,
      );
      COLORS.forEach((color, i) =>
        palette.addColorStop(i / (COLORS.length - 1), `rgb(${color})`),
      );
      particles.forEach((p) => resetParticle(p, true));
      sync();
    });
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    resize.observe(card);
    intersection.observe(card);
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      intersection.disconnect();
      document.removeEventListener("visibilitychange", sync);
      ctx.clearRect(0, 0, width + padding * 2, height + padding * 2);
    };
  }, [
    active,
    intensity,
    spread,
    speed,
    particleCount,
    stardust,
    sparkles,
    maxDpr,
    maxFps,
    resolutionScale,
  ]);

  return <Canvas ref={canvasRef} aria-hidden="true" />;
}

const Canvas = styled.canvas`
  position: absolute;
  border-radius: 5%;
  pointer-events: none;
  z-index: 1;
`;
