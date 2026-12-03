import React, { useId } from "react";
import styled from "styled-components";

// 제목과 본문을 묶는 기본 프레임. 크기는 사용하는 화면에서 지정함
export default function MapleContainer({
  title,
  actions,
  children,
  containerRef,
  ...props
}) {
  const titleId = useId();

  return (
    <Frame
      ref={containerRef}
      aria-labelledby={title ? titleId : undefined}
      {...props}
    >
      {title && (
        <Header>
          <Title id={titleId}>{title}</Title>
          {actions && <Actions>{actions}</Actions>}
        </Header>
      )}
      {children}
    </Frame>
  );
}

const Frame = styled.section`
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  border: 1px solid #526570;
  border-radius: 10px;
  background: linear-gradient(
    rgba(59, 74, 84, 0.93) 0,
    rgba(47, 54, 61, 0.93) 18px,
    rgba(47, 54, 61, 0.93) 100%
  );
  box-shadow:
    inset 0 0 0 1px #39454d,
    0 0 0 1px #222a30;
  color: #fff;
`;

const Header = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  padding: 6px 10px;
  min-width: 0;
`;

const Title = styled.h2`
  margin: 0;
  min-width: 0;
  color: #eaff00;
  font-size: 15px;
  font-weight: 700;
  line-height: 1.4;
  overflow-wrap: anywhere;
`;

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  min-width: 0;
`;

// 이미지 1의 구분선이 있는 본문은 $divided로 선택함
export const MapleContainerBody = styled.div`
  box-sizing: border-box;
  min-width: 0;
  padding: 0 10px 10px;
  ${({ $divided }) =>
    $divided && "border-top: 1px solid #49555e; padding-top: 10px;"}
`;

export const MaplePanel = styled.div`
  box-sizing: border-box;
  min-width: 0;
  padding: 10px;
  border: 1px solid ${({ $tone }) => ($tone === "dark" ? "#9b8057" : "#fff")};
  border-radius: 5px;
  background: ${({ $tone }) => ($tone === "dark" ? "#272e34" : "#eee")};
  color: ${({ $tone }) => ($tone === "dark" ? "#fff" : "#222")};
  box-shadow: 0 1px 1px #1e252b;
`;

export const MapleToolbar = styled.div`
  box-sizing: border-box;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  min-width: 0;
  margin-bottom: 6px;
  padding: 6px 8px;
  border: 1px solid #57717f;
  border-radius: 5px;
  background: linear-gradient(#34434d, #2f363d);
`;
