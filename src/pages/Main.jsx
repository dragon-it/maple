import React, { useEffect } from "react";
import { Search } from "../components/main/Search";
import styled from "styled-components";
import { Favorite } from "../components/user/favorite/Favorite";
import { SundayMaple } from "../components/main/SundayMaple";
import { Helmet } from "react-helmet-async";
import { InfoPanel } from "../components/main/InfoPanel";
import { Footer } from "../components/common/footer/Footer";
import { useNoticeEvent } from "../context/NoticeEventContext";
import logoMain from "../assets/logos/Logo.svg";

export const Main = () => {
  const { eventData, noticeData, loading, error } = useNoticeEvent();

  useEffect(() => {
    // 메인 로고 사전 로딩 (Preload)
    const img = new Image();
    img.src = logoMain;
  }, []);

  return (
    <Container>
      <Helmet>
        <title>{`메짱`}</title>
        <meta
          name="description"
          content="메이플스토리 캐릭터 검색사이트 메짱입니다."
        />
        <link rel="preload" href={logoMain} as="image" type="image/svg+xml" />
      </Helmet>
      <FunctionalWrap>
        <HeroBranding>
          <SubHeading>MapleStory Search & Utility</SubHeading>
          <HeroLogo src={logoMain} alt="메짱" fetchpriority="high" />
          <DescriptionText>
            인게임 감성 그대로, 가장 쉽고 빠른 메이플 검색
          </DescriptionText>
        </HeroBranding>
        <SearchWrap>
          <Search />
        </SearchWrap>
        <FavoriteWrap>
          <Favorite />
        </FavoriteWrap>
        <InfoPanel
          noticeData={noticeData}
          eventData={eventData}
          error={error}
          loading={loading}
        />
      </FunctionalWrap>

      <SundayMaple eventData={eventData} loading={loading} error={error} />

      <Footer />
    </Container>
  );
};

const Container = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  flex-direction: column;
  width: 100%;
  min-height: 101vh;
  justify-content: space-between;
`;

const SearchWrap = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  min-height: 100px;
`;

const FavoriteWrap = styled.div`
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  height: auto;
  z-index: 50;
`;

const FunctionalWrap = styled.div`
  width: 100%;
  max-width: 90vw;
  margin: 0 auto;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
  padding-top: 40px;
  padding-bottom: 80px;
  box-sizing: border-box;
`;

const HeroBranding = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  margin-bottom: 32px;
`;

const SubHeading = styled.p`
  margin: 0 0 12px 0;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.3em;
  color: rgba(255, 255, 255, 0.85);
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.6);
  `;

const HeroLogo = styled.img`
  height: 112px;
  width: auto;
  filter: drop-shadow(0 6px 24px rgba(0, 0, 0, 0.4));

  @media screen and (max-width: 768px) {
    height: 80px;
  }
`;

const DescriptionText = styled.p`
  margin: 16px 0 0 0;
  font-size: 1rem;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.85);
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.6);

  @media screen and (max-width: 768px) {
    font-size: 0.875rem;
  }
`;
