import React, { useEffect, useRef } from "react";
import styled from "styled-components";
import { makeAuroraSprite } from "./auroraSprites";

export default function AscentLabelSparkles() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const target = canvas.parentElement;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const sprite = makeAuroraSprite("255,240,170", true);
    // 카드 오로라와 같은 별 개수·초기 대기·재등장 간격을 사용함
    const stars = Array.from({ length: 8 }, () => ({
      delay: Math.random() * 3,
      age: 0,
      life: 0.6,
      size: 14,
      x: 0,
      y: 0,
    }));
    let width = 0;
    let height = 0;
    let dpr = 1;
    let frame = 0;
    let previous = 0;
    let lastPaint = 0;
    let visible = false;
    const interval = 1000 / 30;

    const resize = () => {
      width = target.clientWidth;
      height = target.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
    };

    const tick = (now) => {
      frame = requestAnimationFrame(tick);
      const elapsed = now - previous;
      if (previous && elapsed < interval - 0.1) return;
      const delta = lastPaint
        ? Math.min((now - lastPaint) / 1000, 0.1)
        : 1 / 30;
      previous = previous
        ? previous +
          Math.max(1, Math.floor((elapsed + 0.1) / interval)) * interval
        : now;
      lastPaint = now;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";

      stars.forEach((star) => {
        if (star.delay > 0) {
          star.delay -= delta;
          if (star.delay > 0) return;
        }
        if (star.age === 0) {
          // 글자 가독성을 위해 별빛은 주로 좌우 가장자리에서 반짝이게 함
          star.x =
            width *
            (Math.random() < 0.5
              ? 0.04 + Math.random() * 0.14
              : 0.82 + Math.random() * 0.14);
          star.y = height * (0.2 + Math.random() * 0.6);
          star.life = 0.35 + Math.random() * 0.6;
          star.size = 10 + Math.random() * 8;
        }
        star.age += delta;
        if (star.age >= star.life) {
          star.delay = 0.5 + Math.random() * 3;
          star.age = 0;
          return;
        }
        const pulse = Math.pow(Math.sin((star.age / star.life) * Math.PI), 2);
        const size = star.size * (0.6 + pulse * 0.4);
        ctx.globalAlpha = pulse;
        ctx.drawImage(sprite, star.x - size / 2, star.y - size / 2, size, size);
      });
    };

    const sync = () => {
      cancelAnimationFrame(frame);
      previous = 0;
      lastPaint = 0;
      if (visible && !document.hidden) frame = requestAnimationFrame(tick);
    };
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const resizeObserver = new ResizeObserver(resize);
    resize();
    resizeObserver.observe(target);
    intersectionObserver.observe(target);
    document.addEventListener("visibilitychange", sync);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return <Canvas ref={canvasRef} aria-hidden="true" />;
}

const Canvas = styled.canvas`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
`;
