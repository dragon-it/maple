import React, { useState, useEffect, useId, useRef } from "react";
import styled from "styled-components";
import HenesysBGM from "../../assets/pages/slidingPuzzle/backgroundMusic/Henesys.mp3";
import LithHarborBGM from "../../assets/pages/slidingPuzzle/backgroundMusic/LithHarbor.mp3";
import OldTitleBGM from "../../assets/pages/slidingPuzzle/backgroundMusic/OldTitle.mp3";
import NewTitleBGM from "../../assets/pages/slidingPuzzle/backgroundMusic/NewTitle.mp3";
import ChewChewBgm from "../../assets/pages/slidingPuzzle/backgroundMusic/ChewChew MainTheme.mp3";
import RemembranceBgm from "../../assets/pages/slidingPuzzle/backgroundMusic/Remembrance.mp3";
import HolyLandBgm from "../../assets/pages/slidingPuzzle/backgroundMusic/TheHolyLand.mp3";
import WhereStarsRestBgm from "../../assets/pages/slidingPuzzle/backgroundMusic/WhereStarsRest.mp3";
import RuinationOfFourSeasonsBgm from "../../assets/pages/slidingPuzzle/backgroundMusic/RuinationOfFourSeasons.mp3";
import VolumeIcon from "../../assets/pages/slidingPuzzle/icons/Speaker.svg";
import MuteIcon from "../../assets/pages/slidingPuzzle/icons/Mute.svg";
import StartIcon from "../../assets/pages/slidingPuzzle/icons/Start.svg";
import StopIcon from "../../assets/pages/slidingPuzzle/icons/Stop.svg";
import WinSound from "../../assets/pages/slidingPuzzle/backgroundMusic/Win.mp3";
import { MapleToolbar } from "../common/mapleContainer/MapleContainer";
import colors from "../common/color/colors";

export const SlidingPuzzleMusicPlayer = ({ won }) => {
  const bgmSelectId = useId();
  const [bgm, setBgm] = useState(OldTitleBGM);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [prevVolume, setPrevVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef(null);
  const prevWonRef = useRef(false);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  useEffect(() => {
    // won이 false에서 true로 바뀌고, isPlaying이 true일 때만 WinSound 재생
    if (won === "true" && prevWonRef.current === false && isPlaying) {
      const winAudio = new Audio(WinSound);
      winAudio.play();
    }
    // 현재 won 상태를 prevWonRef에 저장
    prevWonRef.current = won === "true";
  }, [won, isPlaying]);

  const handleBgmChange = (event) => {
    const newBgm = event.target.value;

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = newBgm;
      audioRef.current.load();
      if (isPlaying) {
        audioRef.current.play();
      }
    }

    setBgm(newBgm);
  };

  const togglePlayPause = () => {
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch((error) => {
        console.error("Failed to play audio:", error);
      });
    }
    setIsPlaying(!isPlaying);
  };

  const handleVolumeChange = (event) => {
    const newVolume = parseFloat(event.target.value);
    setVolume(newVolume);
    setPrevVolume(newVolume);
    setIsMuted(newVolume === 0);
  };

  const toggleMute = () => {
    if (isMuted) {
      setVolume(prevVolume);
    } else {
      setPrevVolume(volume);
      setVolume(0);
    }
    setIsMuted(!isMuted);
  };

  return (
    <Container>
      <ControlContainer>
        <MusicSelection>
          <label htmlFor={bgmSelectId}>배경 음악</label>
          <ControlContainer>
            <CustomSelect id={bgmSelectId} value={bgm} onChange={handleBgmChange}>
              <option value={OldTitleBGM}>(구)로그인</option>
              <option value={NewTitleBGM}>로그인</option>
              <option value={HenesysBGM}>헤네시스</option>
              <option value={LithHarborBGM}>리스항구</option>
              <option value={RemembranceBgm}>추억의 길</option>
              <option value={ChewChewBgm}>츄츄 아일랜드</option>
              <option value={HolyLandBgm}>세르니움</option>
              <option value={WhereStarsRestBgm}>빛이 마지막으로 닿는 곳</option>
              <option value={RuinationOfFourSeasonsBgm}>죽음을 두른 사계</option>
            </CustomSelect>
            <PlayBtn
              type="button"
              onClick={togglePlayPause}
              aria-label={isPlaying ? "배경 음악 정지" : "배경 음악 재생"}
            >
              <img src={isPlaying ? StopIcon : StartIcon} alt="" />
            </PlayBtn>
          </ControlContainer>
        </MusicSelection>
      </ControlContainer>

      <CustomAudioPlayer>
        <audio ref={audioRef} loop>
          <source src={bgm} type="audio/mpeg" />
        </audio>

        <label>
          <VolumeIconStyled
            src={isMuted ? MuteIcon : VolumeIcon}
            alt="volume icon"
            onClick={toggleMute}
          />
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={handleVolumeChange}
          />
        </label>
      </CustomAudioPlayer>
    </Container>
  );
};

const Container = styled(MapleToolbar)`
  width: 100%;
  flex-direction: column;
  align-items: stretch;
  font-size: 14px;
  font-weight: 600;
`;

const ControlContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-width: 0;
  gap: 6px;
  color: #dce8ef;
  label {
    display: flex;
    flex-direction: column;
    min-width: 0;
    gap: 4px;
  }
`;

const MusicSelection = styled.div`
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 4px;
`;

const CustomAudioPlayer = styled.div`
  margin: auto;
  width: 50%;

  @media screen and (max-width: 768px) {
    width: 80%;
  }

  button {
    background-color: #26343e;
    border: none;
    padding: 10px 10px;

    cursor: pointer;
    border-radius: 5px;
    transition: background-color 0.3s;
  }

  label {
    display: flex;
  }

  input[type="range"] {
    min-width: 0;
    accent-color: #5bc7d6;
    width: 100%;
    margin-top: 5px;
    cursor: pointer;
  }
`;

const PlayBtn = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;

  img { width: 40px; height: 40px; }
  &:focus-visible { outline: 2px solid #79cbd4; outline-offset: 2px; }

  &:hover {
    filter: brightness(0.8);
  }
`;

const VolumeIconStyled = styled.img`
  width: 30px;
  height: 30px;
  cursor: pointer;
`;

const CustomSelect = styled.select`
  padding: 6px 10px;
  border-radius: 5px;
  height: 30px;
  background-color: ${colors.main.white2};
  cursor: pointer;
  transition: all 0.3s;

  &:hover {
    background-color: ${colors.commonInfo.normalBtn.btnHover};
  }
`;
