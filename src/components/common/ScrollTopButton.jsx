import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { ChevronUp } from "lucide-react";
import styled from "styled-components";

export const ScrollTopButton = () => {
  const [visible, setVisible] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    let frameId = null;
    const update = () => {
      frameId = null;
      setVisible(window.scrollY > 200);
    };
    const onScroll = () => {
      if (frameId === null) frameId = window.requestAnimationFrame(update);
    };

    // 처음 진입하거나 경로가 바뀐 경우 현재 스크롤 위치도 확인함
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frameId !== null) window.cancelAnimationFrame(frameId);
    };
  }, [pathname]);

  const scrollToTop = () => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reducedMotion ? "instant" : "smooth" });
  };

  return (
    <Button type="button" onClick={scrollToTop} $visible={visible}
      aria-label="맨 위로 이동" aria-hidden={!visible} tabIndex={visible ? 0 : -1}>
      <ChevronUp size={22} aria-hidden="true" />
    </Button>
  );
};

const Button = styled.button`
  position: fixed;
  bottom: calc(24px + env(safe-area-inset-bottom, 0px));
  right: calc(24px + env(safe-area-inset-right, 0px));
  z-index: 9999;
  display: flex;
  width: 48px;
  height: 48px;
  align-items: center;
  justify-content: center;
  border-radius: 9999px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  color: var(--foreground, #ffffff);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.35);
  cursor: pointer;
  transition: opacity 0.25s, transform 0.25s, background 0.25s, border-color 0.25s;
  opacity: ${({ $visible }) => ($visible ? 1 : 0)};
  visibility: ${({ $visible }) => ($visible ? "visible" : "hidden")};
  transform: ${({ $visible }) => ($visible ? "translateY(0)" : "translateY(20px)")};
  pointer-events: ${({ $visible }) => ($visible ? "auto" : "none")};

  &:hover {
    transform: translateY(0) scale(1.08);
    background: rgba(255, 255, 255, 0.2);
    border-color: rgba(255, 255, 255, 0.25);
  }

  &:active { transform: scale(0.95); }

  @media screen and (max-width: 768px) {
    bottom: calc(20px + env(safe-area-inset-bottom, 0px));
    right: calc(20px + env(safe-area-inset-right, 0px));
    width: 42px;
    height: 42px;
  }

  @media (prefers-reduced-motion: reduce) { transition: none; }
`;
