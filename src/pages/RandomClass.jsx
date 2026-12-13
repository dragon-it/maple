import React, { useState, useRef, useEffect, useId } from "react";
import card_Backgrnd from "../assets/pages/randomClass/classillust/characterCard.slotBackgrnd.png";
import styled, { css, keyframes } from "styled-components";
import { Helmet } from "react-helmet-async";
import { ExternalLink } from "lucide-react";
import characters from "../components/randomClass/RandomClassImage";
import CardAurora from "../components/randomClass/CardAurora";
import AscentLabelSparkles from "../components/randomClass/AscentLabelSparkles";
import useCardImages from "../components/randomClass/useCardImages";
import {
  ASCENT_PROBABILITY,
  drawCharacter,
} from "../components/randomClass/AscentIllustrations";
import MapleContainer, {
  MapleContainerBody,
} from "../components/common/mapleContainer/MapleContainer";

// 뒷면 회전과 다음 뽑기 준비가 같은 시점에 끝나도록 시간을 공유함
const CARD_CLOSE_DURATION_MS = 450;
const CARD_SHUFFLE_DURATION_MS = 520;

function getCardLabel({ character, isRevealed, phase, imageStatus, loadingLabel }) {
  if (phase === "shuffling") return "카드 섞는 중";
  if (phase === "closing") return "카드 준비 중";
  if (isRevealed) return `${character.name} 당첨!`;
  if (!character) return "카드를 뽑아주세요";
  if (imageStatus === "error") return "이미지 재시도";
  if (imageStatus !== "ready") return loadingLabel;
  return "카드 열기";
}

export const RandomClass = () => {
  const probabilityTooltipId = useId();
  const [results, setResults] = useState([]);
  const [rollMode, setRollMode] = useState(1);
  const [revealed, setRevealed] = useState([]);
  const [backAngles, setBackAngles] = useState([]);
  const [phase, setPhase] = useState("idle");
  const [loadingLabel, setLoadingLabel] = useState("카드 준비 중");
  const closeTimer = useRef(null);
  const revealedRef = useRef(new Set());
  const [history, setHistory] = useState([]);
  const [hoveredCard, setHoveredCard] = useState(null);
  const { imageStatuses, retryImages } = useCardImages(results);
  const hasHiddenCards = results.length > 0 && revealed.length < results.length;
  const isClosing = phase === "closing";
  const isShuffling = phase === "shuffling";
  const isBusy = phase !== "idle";
  const canRevealAll =
    hasHiddenCards &&
    imageStatuses.every((status) => status === "ready") &&
    !isBusy;

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  const prepareDraw = (count) => {
    setHoveredCard(null);
    setRollMode(count);
    revealedRef.current = new Set();
    setRevealed([]);
    setResults(Array.from({ length: count }, () => drawCharacter(characters)));
    setPhase("idle");
  };

  const schedule = (callback, duration) => {
    closeTimer.current = setTimeout(() => {
      closeTimer.current = null;
      callback();
    }, duration);
  };

  const handleStartRoulette = (count) => {
    if (isBusy || closeTimer.current !== null) return;
    const willShuffle = results.length > 0 && (count === rollMode || count === 5);
    // 섞기 연출이 먼저 끝나도 이미지 준비까지 같은 문구를 유지함
    setLoadingLabel(willShuffle ? "카드 섞는 중" : "카드 준비 중");
    const finishClosing = () => {
      if (willShuffle) {
        // 뒷면 상태에서 모았다 펼친 뒤 결과를 교체해 미공개 카드도 다시 섞을 수 있게 함
        setPhase("shuffling");
        setHoveredCard(null);
        setRollMode(count);
        schedule(() => prepareDraw(count), CARD_SHUFFLE_DURATION_MS);
      } else {
        prepareDraw(count);
      }
    };
    if (revealed.length > 0) {
      // 기존 앞면이 뒷면으로 돌아간 후 새 결과를 준비해 이미지가 도중에 바뀌지 않게 함
      setPhase("closing");
      setHoveredCard(null);
      schedule(() => {
        // 공개한 카드만 회전을 진행하고, 미공개 카드는 뒷면 각도를 유지함
        setBackAngles((previous) =>
          Array.from(
            { length: rollMode },
            (_, index) =>
              (previous[index] ?? 0) + (revealed.includes(index) ? 360 : 0),
          ),
        );
        setRevealed([]);
        finishClosing();
      }, CARD_CLOSE_DURATION_MS);
    } else {
      finishClosing();
    }
  };

  // 개별 확인과 전체 확인 모두 이미 공개한 카드를 제외해 기록 중복을 막음
  const revealCards = (indices) => {
    if (isBusy || closeTimer.current !== null) return;
    const fresh = indices.filter(
      (index) =>
        results[index] &&
        imageStatuses[index] === "ready" &&
        !revealedRef.current.has(index),
    );
    if (!fresh.length) return;
    fresh.forEach((index) => revealedRef.current.add(index));
    setRevealed([...revealedRef.current]);
    setHistory((prev) => {
      const next = prev.map((item) => ({ ...item }));
      fresh.forEach((index) => {
        const character = results[index];
        const existing = next.find((item) => item.name === character.name);
        // 전체 당첨 횟수에 어센트도 포함하고, 어센트 횟수는 별도로 집계함
        if (existing) {
          existing.count += 1;
          existing.ascentCount =
            (existing.ascentCount ?? 0) + (character.isAscent ? 1 : 0);
        } else {
          next.push({
            name: character.name,
            count: 1,
            ascentCount: character.isAscent ? 1 : 0,
          });
        }
      });
      // 전체 횟수가 같으면 어센트 당첨 횟수가 많은 직업을 우선함
      return next.sort(
        (a, b) =>
          b.count - a.count || (b.ascentCount ?? 0) - (a.ascentCount ?? 0),
      );
    });
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  const drawButtonLabel = (count) => {
    if (isShuffling && rollMode === count) return "섞는 중";
    return hasHiddenCards && rollMode === count ? "다시 섞기" : `${count}회 뽑기`;
  };

  return (
    <Container $hasHistory={history.length > 0}>
      <Helmet>
        <title>랜덤 직업 뽑기 - 메짱</title>
        <meta
          name="description"
          content="메이플스토리 직업 랜덤 뽑기 기능입니다."
        />
      </Helmet>
      <Wrapper $rollMode={rollMode}>
        <ContentsWrap
          title="RANDOM CLASS DRAW"
          actions={
            <ProbabilityInfo>
              <ProbabilityButton
                type="button"
                aria-describedby={probabilityTooltipId}
              >
                확률
              </ProbabilityButton>
              <ProbabilityTooltip id={probabilityTooltipId} role="tooltip">
                <span>
                  어센트 일러스트{" "}
                  <strong>{Math.round(ASCENT_PROBABILITY * 100)}%</strong>
                </span>
                <span>
                  일반 일러스트{" "}
                  <strong>{Math.round((1 - ASCENT_PROBABILITY) * 100)}%</strong>
                </span>
              </ProbabilityTooltip>
            </ProbabilityInfo>
          }
        >
          <DrawBody>
            <CardArea>
              <CardsGrid $rollMode={rollMode}>
                {Array.from({ length: rollMode }, (_, index) => {
                  const character = results[index];
                  const isRevealed = revealed.includes(index);
                  const imageStatus = imageStatuses[index];
                  const isAscent = Boolean(character?.isAscent);
                  const canInteract = !isRevealed && !isBusy;
                  const canReveal =
                    Boolean(character) && imageStatus === "ready" && canInteract;
                  const canRetry = imageStatus === "error" && canInteract;
                  const isAscentResult = isAscent && isRevealed && !isBusy;
                  const showHoverAurora = () => {
                    if (isAscent && canReveal) setHoveredCard(index);
                  };
                  const cardLabel = getCardLabel({
                    character,
                    isRevealed,
                    phase,
                    imageStatus,
                    loadingLabel,
                  });
                  return (
                    <CardItem
                      key={index}
                      onPointerEnter={(event) => {
                        if (event.pointerType !== "touch") showHoverAurora();
                      }}
                      onPointerLeave={() => setHoveredCard(null)}
                    >
                      <CardFlipButton
                        type="button"
                        $canHover={canReveal}
                        $isShuffling={isShuffling}
                        style={{
                          "--shuffle-x": `${((rollMode - 1) / 2 - index) * 85}%`,
                          "--shuffle-angle": `${(index - (rollMode - 1) / 2) * 4}deg`,
                        }}
                        disabled={!canReveal}
                        aria-busy={
                          Boolean(character) && imageStatus === "loading"
                        }
                        aria-label={
                          isRevealed
                            ? `${character.name} 당첨`
                            : canReveal
                              ? `${index + 1}번 카드 확인`
                              : cardLabel
                        }
                        onClick={() => revealCards([index])}
                        onFocus={showHoverAurora}
                        onBlur={() => setHoveredCard(null)}
                      >
                        <CardRotator
                          $isClosing={isClosing}
                          $angle={
                            (backAngles[index] ?? 0) +
                            (isRevealed ? (isClosing ? 360 : 180) : 0)
                          }
                        >
                          <CardBack
                            style={{ "--bg-image": `url(${card_Backgrnd})` }}
                            $hasImage={false}
                            $showHolo={isAscent && canInteract}
                          />
                          {character && (
                            <CardFront
                              style={{
                                "--bg-image": `url(${character.image})`,
                              }}
                              $hasImage={true}
                              $showHolo={isAscentResult}
                            />
                          )}
                          {isAscent &&
                            !isBusy &&
                            (isRevealed || (canReveal && hoveredCard === index)) && (
                              <AuroraFade>
                                <CardAurora />
                              </AuroraFade>
                            )}
                        </CardRotator>
                      </CardFlipButton>
                      <ClassName
                        as={isRevealed ? "p" : "button"}
                        type={isRevealed ? undefined : "button"}
                        $pending={!isRevealed}
                        $isAscent={isAscentResult}
                        disabled={
                          isRevealed ? undefined : !canReveal && !canRetry
                        }
                        onClick={
                          isRevealed
                            ? undefined
                            : canRetry
                              ? retryImages
                              : () => revealCards([index])
                        }
                        onFocus={showHoverAurora}
                        onBlur={() => setHoveredCard(null)}
                        aria-live="polite"
                        title={cardLabel}
                      >
                        {isAscentResult && <AscentLabelSparkles />}
                        {isRevealed && !isBusy ? (
                          <span>
                            {character.name} <strong>당첨!</strong>
                          </span>
                        ) : (
                          <span>{cardLabel}</span>
                        )}
                      </ClassName>
                    </CardItem>
                  );
                })}
              </CardsGrid>

              <BtnGroup>
                {[1, 5].map((count) => (
                  <StartBtn
                    key={count}
                    onClick={() => handleStartRoulette(count)}
                    disabled={isBusy}
                  >
                    {drawButtonLabel(count)}
                  </StartBtn>
                ))}
                <RevealAllBtn
                  type="button"
                  disabled={!canRevealAll}
                  onClick={() => revealCards(results.map((_, index) => index))}
                >
                  모두 열기
                </RevealAllBtn>
              </BtnGroup>
            </CardArea>
            <OfficialJobLink
              href="https://maplestory.nexon.com/Guide/N23Job"
              target="_blank"
              rel="noopener noreferrer"
              title="공식 메이플스토리 직업 소개 보러가기"
            >
              <span>더 많은 메이플스토리 공식 직업 소개 보러가기</span>
              <ExternalLink size={13} aria-hidden="true" />
            </OfficialJobLink>
          </DrawBody>
        </ContentsWrap>

        {history.length > 0 && (
          <HistoryWrap title="HISTORY">
            <HistoryBody>
              <HistoryList>
                {history.map((item, index) => (
                  <HistoryItem key={item.name} $rank={index + 1}>
                    <span className="identity">
                      {index < 3 && (
                        <RankBadge
                          $rank={index + 1}
                          aria-label={`${index + 1}위`}
                        >
                          {index + 1}
                        </RankBadge>
                      )}
                      <span className="name">{item.name}</span>
                    </span>
                    <span className="count" aria-label={`총 ${item.count}회`}>
                      총 {item.count}회
                    </span>
                    <span
                      className="ascent-count"
                      aria-label={`어센트 ${item.ascentCount ?? 0}회`}
                    >
                      어센트 {item.ascentCount ?? 0}회
                    </span>
                  </HistoryItem>
                ))}
              </HistoryList>
              <ResetBtn onClick={handleClearHistory}>초기화</ResetBtn>
            </HistoryBody>
          </HistoryWrap>
        )}
      </Wrapper>
    </Container>
  );
};

// --- 스타일 컴포넌트 ---

const Container = styled.div`
  --draw-title-size: clamp(12px, calc(10px + 0.4vw), 15px);
  --draw-small-size: clamp(11px, calc(10px + 0.2vw), 12px);
  --draw-history-size: clamp(12px, calc(11px + 0.25vw), 14px);
  width: 90%;
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 99;
  padding: 15px;
  box-sizing: border-box;

  @media (max-width: 1899px) {
    margin-bottom: ${({ $hasHistory }) => ($hasHistory ? "338px" : "0")};
  }

  @media (max-width: 768px) {
    width: 100%;
    padding: 16px 10px;
  }
`;

const Wrapper = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 18px;
  align-items: center;
  justify-content: center;
  width: ${({ $rollMode }) => ($rollMode === 5 ? "1122px" : "370px")};
  max-width: 100%;
  margin: 0 auto;
`;
const ContentsWrap = styled(MapleContainer)`
  overflow: hidden;
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 100%;
  gap: 5px;
  box-sizing: border-box;
  > header > h2 {
    font-size: var(--draw-title-size);
  }
  > header > div:last-child {
    margin-left: auto;
  }
`;

const ProbabilityInfo = styled.div`
  position: relative;
  &:hover > [role="tooltip"],
  &:focus-within > [role="tooltip"] {
    opacity: 1;
    visibility: visible;
  }
`;

const ProbabilityButton = styled.button`
  padding: 3px 8px;
  border: 1px solid rgba(255, 255, 255, 0.25);
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.06);
  color: #eee;
  font: inherit;
  font-size: var(--draw-small-size);
  cursor: help;
  &:focus-visible {
    outline: 2px solid #75dfd4;
    outline-offset: 2px;
  }
`;

const ProbabilityTooltip = styled.div`
  position: absolute;
  right: 0;
  top: calc(100% + 6px);
  z-index: 10;
  padding: 8px 12px;
  border: 1px solid #526570;
  border-radius: 5px;
  background: #1d2733;
  box-shadow: 0 3px 10px #0005;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 150ms ease;
  text-align: right;
  font-size: var(--draw-small-size);
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.8);
  white-space: nowrap;
  strong {
    color: #fff;
    font-weight: 700;
  }
  span {
    display: block;
  }
`;

const DrawBody = styled(MapleContainerBody)`
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 13px 24px 5px;

  @media (max-width: 768px) {
    padding: 13px 20px 5px;
  }
`;

const HistoryBody = styled(MapleContainerBody)`
  display: flex;
  flex-direction: column;
  min-height: 0;
  flex: 1;
`;

const CardArea = styled.div`
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
  min-width: 0;
  padding-top: 16px;
  box-sizing: border-box;

  /* 배경만 바깥으로 확장해 기존 카드 크기와 간격을 유지함 */
  &::before {
    content: "";
    position: absolute;
    inset: -12px;
    z-index: -1;
    border-radius: 7px;
    border: 1px solid #526570;
    background: linear-gradient(
      rgba(59, 74, 84, 0.93) 0,
      rgba(47, 54, 61, 0.93) 18px,
      rgba(47, 54, 61, 0.93) 100%
    );
    box-shadow:
      inset 0 0 0 1px #39454d,
      0 0 0 1px #222a30;
    pointer-events: none;
  }
`;

const CardsGrid = styled.div`
  position: relative;
  isolation: isolate;
  display: grid;
  grid-template-columns: repeat(
    ${({ $rollMode }) => $rollMode},
    minmax(0, 200px)
  );
  justify-content: center;
  /* outline은 카드 바깥으로 그려지므로 작은 화면에서도 테두리 사이 간격을 확보함 */
  gap: clamp(8px, 1.2vw, 18px);
  width: 100%;
  max-width: 100%;
  margin: 0 auto;

  @media (max-width: 768px) {
    --mobile-card-gap: 16px;
    grid-template-columns: repeat(
      ${({ $rollMode }) => ($rollMode === 5 ? 2 : 1)},
      minmax(0, 1fr)
    );
    max-width: ${({ $rollMode }) => ($rollMode === 5 ? "560px" : "280px")};
    gap: 20px var(--mobile-card-gap);

    /* 마지막 다섯 번째 카드도 같은 크기로 가운데에 배치함 */
    > :last-child:nth-child(odd):not(:first-child) {
      grid-column: 1 / -1;
      justify-self: center;
      width: calc((100% - var(--mobile-card-gap)) / 2);
    }
  }
`;

const CardItem = styled.div`
  /* 1장과 5장 모두 실제 카드 너비를 기준으로 문구 크기를 조절함 */
  container-type: inline-size;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: clamp(8px, 1vw, 3px);
  width: 100%;
`;

const HistoryWrap = styled(MapleContainer)`
  > header > h2 {
    font-size: var(--draw-title-size);
  }
  /* 내용 길이와 관계없이 같은 너비를 사용하고, 좁은 화면에서는 부모 안으로 줄어듦 */
  position: absolute;
  top: calc(100% + 18px);
  left: 50%;
  transform: translateX(-50%);
  width: 200px;
  max-width: 100%;
  min-width: 0;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  height: 300px;
  max-height: 300px;
  z-index: 1;
  box-sizing: border-box;
  animation: none;

  @keyframes slideIn {
    from {
      opacity: 0;
      transform: translateX(-10px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }

  @media (max-width: 1600px) {
    position: absolute;
    margin-left: 0;
    height: auto;
    max-height: 320px;
    animation: none;
  }

  /* 충분히 넓은 화면에서는 기록을 옆에 띄워 뽑기 패널의 중앙 위치를 유지함 */
  @media (min-width: 1900px) {
    position: absolute;
    left: calc(100% + 3px);
    top: auto;
    bottom: 0;
    transform: none;
  }

  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;

const HistoryList = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-content: start;
  gap: 5px;
  overflow-y: auto;
  min-height: 0;
  max-height: 240px;
  flex: 1;
  margin-bottom: 6px;

  &::-webkit-scrollbar {
    width: 6px;
  }
  &::-webkit-scrollbar-thumb {
    background-color: rgb(86, 117, 136);
    border-radius: 3px;
  }
  &::-webkit-scrollbar-track {
    background: rgb(30, 38, 47);
    border-radius: 3px;
  }
`;

const HistoryItem = styled.div`
  font-weight: ${({ $rank }) => ($rank === 1 ? 700 : 400)};
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  min-width: 0;
  background: ${({ $rank }) =>
    $rank === 1
      ? "linear-gradient(100deg, #fff0ba, #fff9e7)"
      : $rank === 2
        ? "linear-gradient(100deg, #dce6f0, #f4f7fa)"
        : $rank === 3
          ? "linear-gradient(100deg, #efd6c1, #fff5ec)"
          : "rgb(238, 238, 238)"};
  box-shadow: ${({ $rank }) =>
    $rank === 1 ? "inset 0 0 0 1px #e6c36c, 0 0 5px #f2cc6240" : "none"};
  color: rgb(0, 0, 0);
  font-size: var(--draw-history-size);
  padding: 4px 6px;
  border-radius: 3px;

  .identity {
    display: flex;
    align-items: center;
    gap: 4px;
    min-width: 0;
  }

  .ascent-count {
    color: #675286;
    font-size: var(--draw-small-size);
    font-weight: 500;
    grid-column: 1 / -1;
    justify-self: end;
    text-align: right;
    padding: 2px 5px;
    background: #e9def4;
    border-radius: 4px;
  }

  .name {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .count {
    flex-shrink: 0;
    font-weight: bold;
    color: ${({ $rank }) => ($rank === 1 ? "#d32f2f" : "#555")};
    min-width: 25px;
    text-align: right;
  }
`;

const RankBadge = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 18px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  font-size: clamp(10px, calc(9px + 0.2vw), 11px);
  font-weight: 700;
  line-height: 1;
  color: ${({ $rank }) =>
    $rank === 1 ? "#6a4500" : $rank === 2 ? "#3b4e62" : "#75452b"};
  background: ${({ $rank }) =>
    $rank === 1
      ? "linear-gradient(#fff3a3, #efbc38)"
      : $rank === 2
        ? "linear-gradient(#f7fbff, #b2c2d3)"
        : "linear-gradient(#f9d8b1, #c68b5f)"};
  box-shadow:
    inset 0 0 0 1px #ffffffaa,
    0 1px 2px #0003;
`;

const ResetBtn = styled.button`
  width: 100%;
  height: 30px;
  border: none;
  border-radius: 4px;
  background-color: #d32f2f;
  color: white;
  font-size: var(--draw-history-size);
  font-family: inherit;
  cursor: pointer;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  transition:
    background 0.2s,
    transform 0.1s;

  &:hover {
    background-color: #b71c1c;
  }
  &:active {
    transform: scale(0.98);
  }
`;

const labelPrismFlow = keyframes`
  from { background-position: 0% 50%, 0% 50%; }
  to { background-position: 0% 50%, 200% 50%; }
`;

const ascentLabelStyle = css`
  border-color: transparent;
  background:
    linear-gradient(#514164, #302d45) padding-box,
    linear-gradient(100deg, #7ce9df, #9cbfff, #f0a9e3, #ffe3a0, #7ce9df)
      border-box;
  background-size:
    100% 100%,
    200% 100%;
  animation: ${labelPrismFlow} 4s linear infinite;
  box-shadow: 0 0 7px #b39ce84d;
  strong {
    color: #dfc1ff;
  }
`;

const ClassName = styled.p`
  position: relative;
  z-index: 2;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  border: 1px solid rgba(156, 190, 205, 0.45);
  background: linear-gradient(#435663, #344550);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08);
  color: #e0edf2;
  font-family: inherit;
  font-size: clamp(8px, 8cqw, 16px);
  line-height: 1.4;
  border-radius: 10px;
  text-align: center;
  padding: clamp(3px, 3cqw, 6px) clamp(2px, 4cqw, 8px);
  box-sizing: border-box;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;

  span {
    position: relative;
    z-index: 1;
    min-width: 0;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    color: inherit;
    font-weight: 500;
  }
  strong {
    color: #9eddd7;
    font-weight: 700;
  }
  cursor: ${({ $pending }) => ($pending ? "pointer" : "default")};
  transition:
    background 150ms ease,
    border-color 150ms ease;
  &:disabled {
    opacity: 0.65;
    cursor: default;
  }
  &:focus-visible {
    outline: 2px solid #9eddd7;
    outline-offset: 2px;
  }

  ${({ $pending }) =>
    $pending &&
    css`
      &:not(:disabled):hover {
        background: #45606b;
        border-color: #9eddd7;
      }
    `}

  ${({ $isAscent }) =>
    $isAscent &&
    css`
      color: #f1e7ff;
      ${ascentLabelStyle}
    `}

  @media (max-width: 800px) {
    white-space: normal;
    overflow-wrap: anywhere;

    span {
      overflow: visible;
      text-overflow: clip;
    }
  }
`;

const shuffleDeck = keyframes`
  0%, 100% { transform: translateX(0) translateY(0) rotate(0); }
  38% { transform: translateX(var(--shuffle-x)) translateY(-7px) rotate(var(--shuffle-angle)) scale(0.94); }
  62% { transform: translateX(var(--shuffle-x)) translateY(-3px) rotate(0) scale(0.94); }
`;

const CardFlipButton = styled.button`
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 2 / 3;
  padding: 0;
  border: 0;
  background: transparent;
  perspective: 1000px;
  cursor: pointer;
  overflow: visible;
  transition: transform 180ms ease-out;
  ${({ $isShuffling }) =>
    $isShuffling &&
    css`
      animation: ${shuffleDeck} ${CARD_SHUFFLE_DURATION_MS}ms ease-in-out both;
    `}
  @media (hover: hover) and (pointer: fine) {
    &:hover {
      transform: ${({ $canHover }) =>
        $canHover ? "translateY(-4px) scale(1.015)" : "none"};
    }
  }
  &:disabled {
    cursor: default;
  }
  &:focus-visible {
    outline: 2px solid #fff3a4;
    outline-offset: 5px;
  }
`;

const CardRotator = styled.span`
  position: absolute;
  inset: 0;
  display: block;
  /* 이미지와 오로라가 동일한 둥근 모서리를 기준으로 그려지게 함 */
  border-radius: clamp(4px, 5cqw, 10px);
  transform-style: preserve-3d;
  transform: ${({ $angle }) => `rotateY(${$angle}deg)`};
  transition: transform
    ${({ $isClosing }) => ($isClosing ? CARD_CLOSE_DURATION_MS : 700)}ms
    cubic-bezier(0.22, 0.7, 0.25, 1);
`;

const ClassImage = styled.span`
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  border-radius: inherit;
  overflow: visible;
  border: 0;
  outline: clamp(0.75px, 1cqw, 2px) solid #46545e;
  outline-offset: clamp(0.5px, 1cqw, 2px);
  box-sizing: border-box;

  background-image: var(--bg-image);
  background-origin: border-box;
  /* 대기 이미지에 포함된 은색 프레임만 잘라내고 카드 외부 크기는 유지함 */
  background-size: ${({ $hasImage }) => ($hasImage ? "cover" : "116% 112%")};
  background-position: center;
  /* 앞면과 뒷면이 같은 광원 스타일을 공유하고, 표시 여부는 각 면에서 결정함 */
  ${({ $showHolo }) =>
    $showHolo &&
    css`
      overflow: hidden;

      &::after {
        content: "";
        position: absolute;
        top: 0;
        left: 0;
        width: 230%;
        height: 100%;
        background: linear-gradient(
          232deg,
          rgb(255 255 255 / 0%) 52%,
          rgb(255 255 255 / 30%) 59%,
          rgb(255 255 255 / 0%) 66%
        );
        animation: holo-move 1.5s infinite linear;
        pointer-events: none;
      }

      @keyframes holo-move {
        from {
          transform: translateX(-60%);
        }
        to {
          transform: translateX(50%);
        }
      }
    `}
`;

const CardBack = styled(ClassImage)``;
const CardFront = styled(ClassImage)`
  transform: rotateY(180deg);
`;

const AuroraFade = styled.span`
  position: absolute;
  inset: 0;
  z-index: 1;
  border-radius: inherit;
  pointer-events: none;
  animation: aurora-fade-in 250ms ease-out both;

  @keyframes aurora-fade-in {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }
`;

const BtnGroup = styled.div`
  position: relative;
  z-index: 2;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  width: 100%;
  justify-content: center;
  margin-top: 3px;
`;

const StartBtn = styled.button`
  appearance: none;
  border: 0;
  flex: 1;
  min-width: 96px;
  white-space: nowrap;
  line-height: 1.2;
  font-family: inherit;
  padding: 0 10px;
  height: 35px;
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 5px;
  font-size: clamp(12px, calc(10px + 0.6vw), 18px);
  cursor: ${(props) => (props.disabled ? "not-allowed" : "pointer")};
  color: rgb(252, 252, 252);
  text-shadow: 1px 1px 0px rgb(189, 109, 5);
  background: linear-gradient(
    180deg,
    rgba(255, 196, 22, 1) 44%,
    rgba(246, 164, 1, 1) 100%
  );
  border-top: 1px solid rgb(255, 229, 36);
  outline: 1px solid rgb(190, 102, 16);
  box-shadow: 0px 2px 0px rgb(190, 102, 16);

  filter: ${(props) => (props.disabled ? "brightness(0.6)" : "brightness(1)")};

  &:hover {
    filter: ${(props) =>
      props.disabled ? "brightness(0.6)" : "brightness(1.1)"};
  }
`;

const RevealAllBtn = styled(StartBtn)`
  background: linear-gradient(180deg, #36b6ce 44%, #2396b0 100%);
  border-top-color: #86edf3;
  outline-color: #167589;
  box-shadow: 0 2px 0 #167589;
  text-shadow: 1px 1px 0 #167589;
`;

const OfficialJobLink = styled.a`
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: calc(100% + 24px);
  padding: 8px 12px;
  margin: 4px -12px 6px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.15);
  color: rgb(220, 252, 2);
  font-size: clamp(11px, calc(10px + 0.25vw), 13.12px);
  font-weight: 500;
  text-decoration: none;
  white-space: nowrap;
  transition:
    background-color 0.2s ease,
    border-color 0.2s ease,
    color 0.2s ease,
    transform 0.2s ease;
  box-sizing: border-box;
  svg {
    flex-shrink: 0;
    opacity: 0.8;
  }
  &:hover {
    background: rgba(255, 255, 255, 0.16);
    border-color: rgba(220, 252, 2, 0.4);
    color: #fff;
    transform: translateY(-1px);
  }
  @media (max-width: 570px) {
    white-space: normal;
  }
`;
