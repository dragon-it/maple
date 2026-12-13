import React from "react";
import { useLatestQuery } from "../hooks/useLatestQuery";
import styled from "styled-components";
import { useTheme } from "../context/ThemeProvider";
import { Link, useLocation, useParams } from "react-router-dom";
import loadingImg_light from "../assets/loading/loading_light.gif";
import loadingImg_dark from "../assets/loading/loading_dark.gif";
import npc from "../assets/npc/npc_fish.png";
import { Helmet } from "react-helmet-async";
import error_npc from "../assets/npc/npc_fish_error.png";
import characterCaptureFetch from "../api/characterCaptureFetch";
import { CaptureInput } from "../components/characterCapture/CaptureInput";
import { CaptureRenderingBox } from "../components/characterCapture/CaptureRenderingBox";
import { NpcChatBox } from "../components/common/npcChat/NpcChatBox";
import MapleContainer, {
  MapleContainerBody,
} from "../components/common/mapleContainer/MapleContainer";

const fetchCapture = (key, options) =>
  characterCaptureFetch(JSON.parse(key)[0], options);

export const CharacterCapture = () => {
  const { theme } = useTheme();
  const { characterName } = useParams();
  const location = useLocation();
  // 같은 이름을 다시 제출한 경우에도 새 조회로 처리
  const queryKey = characterName
    ? JSON.stringify([characterName, location.key])
    : null;
  const { result, loading, error } = useLatestQuery(queryKey, fetchCapture);

  return (
    <>
      <Helmet>
        <title>{`캐릭터 캡처 - 메짱`}</title>
        <meta
          name="description"
          content="캐릭터를 이미지로 저장하는 기능입니다."
        />
      </Helmet>
      {!characterName ? (
        <InitialContainer>
          <InitialFrame
            title={
              <TitleLink to="/character-capture">CHARACTER CAPTURE</TitleLink>
            }
          >
            <InitialBody $divided>
              <CaptureInput showTitle={false} variant="maple" />
              <NpcWarp>
                <NpcChatBox text="캐릭터 이름을 검색해봐!" />
                <Npc src={npc} alt="날치" />
              </NpcWarp>
            </InitialBody>
          </InitialFrame>
        </InitialContainer>
      ) : loading ? (
        <LoadingWrap>
          <img
            src={theme === "dark" ? loadingImg_dark : loadingImg_light}
            alt="로딩 중..."
          />
        </LoadingWrap>
      ) : error ? (
        <Container>
          <HeaderWrap>
            <CaptureInput />
            <NpcWarp>
              <NpcChatBox
                text={error}
                error={error}
                errorMessage={error}
              ></NpcChatBox>
              <Npc src={error_npc} alt="날치" />
            </NpcWarp>
          </HeaderWrap>
        </Container>
      ) : (
        <>
          <Container>
            <ResultFrame
              title={
                <TitleLink to="/character-capture">CHARACTER CAPTURE</TitleLink>
              }
            >
              <ResultBody $divided>
                <CaptureInput showTitle={false} variant="maple" />

                {!result && (
                  <NpcWarp>
                    <NpcChatBox text="캐릭터 이름을 검색해봐!" />
                    <Npc src={npc} alt="날치" />
                  </NpcWarp>
                )}

                {result && <CaptureRenderingBox result={result} />}
              </ResultBody>
            </ResultFrame>
          </Container>
        </>
      )}
    </>
  );
};

const Container = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 10px 0px;
  min-height: 100vh;

  @media screen and (max-width: 768px) {
    padding: 0 5px;
  }
`;

const HeaderWrap = styled.div`
  display: flex;
  align-items: center;
  flex-direction: column;
  gap: 30px;
  padding: 10px 20px 20px 20px;
  background-color: rgba(181, 165, 149, 0.85);
  box-shadow: 0 4px 8px rgb(0, 0, 0);
  border: 1px solid rgb(220, 217, 202);
  outline: 1px solid rgb(146, 139, 102);
  border-radius: 10px;
  z-index: 9999;

  @media screen and (max-width: 576px) {
    padding: 10px 5px 20px 5px;
  }
`;

const InitialContainer = styled(Container)`
  box-sizing: border-box;
  padding: 0 10px;
`;

const InitialFrame = styled(MapleContainer)`
  width: min(360px, calc(100vw - 40px));
  min-height: 340px;
`;

const InitialBody = styled(MapleContainerBody)`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 30px;
  padding-bottom: 20px;
`;

const ResultFrame = styled(MapleContainer)`
  width: min(562px, calc(100% - 20px));
`;

const ResultBody = styled(InitialBody)`
  padding: 10px 20px 20px;

  @media screen and (max-width: 576px) {
    padding: 10px 10px 20px;
  }
`;

const TitleLink = styled(Link)`
  color: inherit;
  text-decoration: none;
`;

const NpcWarp = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
`;

const LoadingWrap = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
  z-index: 999;

  img {
    width: 100px;
  }

  @media screen and (max-width: 1024px) {
    img {
      width: 160px;
    }
  }

  @media screen and (max-width: 576px) {
    img {
      width: 130px;
    }
  }
`;

const Npc = styled.img`
  transform: scaleX(-1);
  max-width: 207px;
`;
