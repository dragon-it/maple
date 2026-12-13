import React from "react";
import { useLatestQuery } from "../hooks/useLatestQuery";
import styled from "styled-components";
import { useTheme } from "../context/ThemeProvider";
import { Helmet } from "react-helmet-async";
import { Link, useParams } from "react-router-dom";
import loadingImg_light from "../assets/loading/loading_light.gif";
import loadingImg_dark from "../assets/loading/loading_dark.gif";
import npc from "../assets/npc/npc_oceanleli.png";
import error_npc from "../assets/npc/npc_oceanleli_error.png";
import { NpcChatBox } from "../components/common/npcChat/NpcChatBox";
import { SearchGuildRendering } from "../components/searchGuild/SearchGuildRendering";
import { SearchGuildInput } from "../components/searchGuild/SearchGuildInput";
import SearchGuildFetch from "../api/searchGuildFetch";
import MapleContainer, { MapleContainerBody } from "../components/common/mapleContainer/MapleContainer";

export const SearchGuild = () => {
  const { theme } = useTheme();
  const { guildName, worldName } = useParams();
  const { result, loading, error } = useLatestQuery(guildName, SearchGuildFetch);

  return (
    <>
      <Helmet>
        <title>{`길드 검색 - 메짱`}</title>
        <meta
          name="description"
          content="모든 서버의 길드를 불러오는 기능입니다."
        />
      </Helmet>
      {loading ? (
        <LoadingWrap>
          <img
            src={theme === "dark" ? loadingImg_dark : loadingImg_light}
            alt="로딩 중..."
          />
        </LoadingWrap>
      ) : error ? (
        <Container>
          <HeaderWrap title={<TitleLink to="/guild-search">GUILD SEARCH</TitleLink>}>
            <Body $divided>
              <SearchGuildInput />
              <NpcWarp>
                <NpcChatBox text={error} />
                <Npc src={error_npc} alt="바다렐이" />
              </NpcWarp>
            </Body>
          </HeaderWrap>
        </Container>
      ) : (
        <>
          <Container $hasResult={!!result} $landing={!guildName}>
            <HeaderWrap $hasResult={!!result} $isGuildDetail={!!worldName} $landing={!guildName}
              title={<TitleLink to="/guild-search">GUILD SEARCH</TitleLink>}>
              <Body $divided $landing={!guildName}>
                <SearchGuildInput />

                {!result && (
                  <NpcWarp>
                    <NpcChatBox text="모든 월드의 길드를 검색 해줄게." />
                    <Npc src={npc} alt="바다렐이" />
                  </NpcWarp>
                )}

                {result && <SearchGuildRendering result={result} />}
              </Body>
            </HeaderWrap>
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
  align-items: ${({ $hasResult }) => ($hasResult ? "flex-start" : "center")};
  padding-top: ${({ $hasResult }) => ($hasResult ? "60px" : "0px")};
  box-sizing: border-box;
  margin: 10px 0px;
  min-height: 100vh;

  img {
    image-rendering: pixelated;
  }

  @media screen and (max-width: 768px) {
    padding: ${({ $hasResult }) => ($hasResult ? "60px 5px 0" : "0 5px")};
  }
  ${({ $landing }) => $landing && "padding: 0 10px;"}
`;

const HeaderWrap = styled(MapleContainer)`
  width: ${({ $hasResult, $isGuildDetail, $landing }) =>
    $landing ? "min(360px, calc(100vw - 40px))" : $isGuildDetail ? "min(980px, 100%)" : $hasResult ? "min(920px, 90%)" : "min(400px, 90%)"};
  ${({ $landing }) => $landing && "min-height: 340px;"}
`;

const Body = styled(MapleContainerBody)`
  display: flex;
  flex-direction: column;
  gap: 10px;
  ${({ $landing }) => $landing && "gap: 30px; padding-bottom: 20px;"}
`;

const TitleLink = styled(Link)`
  color: inherit;
  text-decoration: none;
`;

const NpcWarp = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 7px;
`;

const LoadingWrap = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100vh;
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
`;
