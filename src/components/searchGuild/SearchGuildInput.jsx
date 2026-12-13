import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";
import searchIcon from "../../assets/icons/searchIcons/light_mode_icon_search.svg";

export const SearchGuildInput = () => {
  const [searchValue, setSearchValue] = useState("");
  const navigate = useNavigate();

  const handleSearch = () => {
    if (!searchValue.trim()) {
      return;
    }

    const processedSearchValue = searchValue.replace(/\s+/g, "");
    navigate(`/guild-search/${processedSearchValue}`);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleSearch();
  };

  const handleInputChange = (e) => {
    setSearchValue(e.target.value);
  };

  return (
    <Container onSubmit={handleSubmit}>
      <InputWrap>
        <GuildNameInput
          type="text"
          placeholder="길드 이름을 입력해주세요."
          value={searchValue}
          onChange={handleInputChange}
          maxLength={15}
        />
        <SearchBtn type="submit" aria-label="길드 검색">
          <img src={searchIcon} alt="" width={20} height={20} />
        </SearchBtn>
      </InputWrap>
    </Container>
  );
};

const Container = styled.form`
  position: relative;
  width: 100%;
  min-width: 0;
  display: flex;
  gap: 10px;
  flex-direction: column;
  align-items: center;
`;

const InputWrap = styled.div`
  position: relative;
  width: 100%;
  max-width: 280px;
  min-width: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
`;

const GuildNameInput = styled.input`
  position: relative;
  box-sizing: border-box;
  min-width: 0;
  width: 100%;
  height: 38px;
  padding: 0 38px 0 10px;
  border: 1px solid #617580;
  border-radius: 6px;
  background: #26343e;
  color: #f3f7fa;
  font-size: 13px;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.2);

  &:focus {
    outline: 2px solid #79cbd4;
    outline-offset: 1px;
    box-shadow: none;
    background: #2c3e49;
  }

  &::placeholder {
    color: #a5b8c5;
    font-size: 12px;
  }
`;

const SearchBtn = styled.button`
  position: absolute;
  top: 0;
  right: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 35px;
  height: 100%;
  padding: 0;
  background: none;
  border: 0;
  border-radius: 0 6px 6px 0;
  cursor: pointer;
  img { filter: brightness(0) invert(1); opacity: 0.85; }
  &:hover { background: rgba(121, 203, 212, 0.12); }
  &:focus-visible { outline: 2px solid #79cbd4; outline-offset: 1px; }
`;
