import React, { useState } from "react";
import { UnionInfo } from "./union/unionInfo/UnionInfo";
import styled from "styled-components";
import { UnionArtifact } from "./union/unionArtifact/UnionArtifact";
import { getSafePresetNo } from "./union/unionRaiderUtils";

export const Union = ({ result }) => {
  const [activeTab, setActiveTab] = useState("artifact");

  const data = result?.getCombinedData;
  const unionRaiderData = data?.getUnionRaider;
  const initialPresetNo = unionRaiderData ? getSafePresetNo(unionRaiderData.use_preset_no) : 1;
  const [selectedPresetNo, setSelectedPresetNo] = useState(initialPresetNo);

  // 캐릭터 이동 중 조회 결과가 비워진 프레임에서는 이전 유니온을 렌더링하지 않음
  if (!data) return null;

  if (!data.getUnion || !data.getUnionArtiFact) {
    return <Container role="status">유니온 정보를 불러오지 못했습니다.</Container>;
  }

  return (
    <Container>
      <InfoWrap>
        <UnionArtifact
          Data={{
            unionArtiFact: data.getUnionArtiFact,
            unionRaider: data.getUnionRaider,
            unionChampion: data.getUnionChampion,
            unionChampionDetail: data.getChampionDetails,
          }}
          $activeTab={activeTab}
          setActiveTab={setActiveTab}
          selectedPresetNo={selectedPresetNo}
          setSelectedPresetNo={setSelectedPresetNo}
        />
        <UnionInfo
          Data={{
            unionArtiFact: data.getUnionArtiFact,
            union: data.getUnion,
            unionRaider: data.getUnionRaider,
            unionChampion: data.getUnionChampion,
          }}
          $activeTab={activeTab}
          selectedPresetNo={selectedPresetNo}
        />
      </InfoWrap>
    </Container>
  );
};

const Container = styled.div`
  width: 100%;
  position: relative;
`;

const InfoWrap = styled.div`
  display: flex;
  flex-direction: row;
  gap: 5px;
  height: 100%;

  @media screen and (max-width: 1024px) {
    flex-direction: column-reverse;
  }
`;
