import React from "react";
import styled from "styled-components";
import { Helmet } from "react-helmet-async";
import { ExpInput } from "../components/expSimulator/ExpInput";
import MapleContainer, {
  MapleContainerBody,
} from "../components/common/mapleContainer/MapleContainer";

export const ExpSimulator = () => {
  return (
    <Container>
      <Helmet>
        <title>EXP 시뮬레이터 - 메짱</title>
        <meta
          name="description"
          content="EXP 쿠폰, 비약 시뮬레이터 기능입니다."
        />
      </Helmet>
      <RenderingBox title="EXP SIMULATOR">
        <SimulatorBody>
          <ExpInput />
        </SimulatorBody>
      </RenderingBox>
    </Container>
  );
};

const Container = styled.div`
  width: 90%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 20px 0px;
`;

const RenderingBox = styled(MapleContainer)`
  display: flex;
  flex-direction: column;
  width: fit-content;
  max-width: 100%;
  height: auto;
`;

const SimulatorBody = styled(MapleContainerBody)`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;
