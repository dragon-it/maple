import React from "react";
import styled from "styled-components";
import { useParams } from "react-router-dom";
import { User } from "./User";

export const UserPage = () => {
  const { characterName } = useParams();
  return (
    <UserWrap>
      {/* 다른 캐릭터로 이동하면 이전 탭과 하위 화면 상태도 함께 초기화함 */}
      <User key={characterName} />
    </UserWrap>
  );
};

const UserWrap = styled.div`
  min-height: 100vh;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
`;
