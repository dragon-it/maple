# 공통 메이플 컨테이너 가이드

첨부된 게임 UI 4종을 기준으로 만든 기본 구성임. 기존 화면을 일괄 교체하지 않고, 새 화면이나 수정하는 화면부터 적용함.

## 구성 기준

- 이미지 1: 기본 외곽 프레임, 노란 제목, 선택적인 본문 구분선
- 이미지 2: 기본 프레임 안에 밝은 패널을 배치함
- 이미지 3: 같은 밝은 패널을 사용하되 내용에 맞춰 높이가 늘어남
- 이미지 4: 툴바와 어두운 패널을 조합함

## 공통 스타일

| 요소 | 기준 |
| --- | --- |
| 외곽 | 어두운 회색 반투명 배경(상단 90%, 본문 88%), 청회색 1px 테두리, 안쪽 음영 |
| 모서리 | 외곽 10px, 내부 패널 5px |
| 제목 | CHARACTER INFO 기준 15px, 굵게, #eaff00, 기본 h2 |
| 간격 | 제목 좌우 12px, 본문 좌우·하단 10px |
| 밝은 패널 | #eee 배경, 흰 테두리, 어두운 글자 |
| 어두운 패널 | #272e34 배경, 금갈색 테두리, 흰 글자 |

영문 대문자는 콘텐츠에서 입력함. 한글 제목을 영문으로 강제 변환하지 않음. 제목 단계가 다르면 별도 제목 컴포넌트 API를 확장한 뒤 적용함.

반투명 효과는 외곽 배경색의 알파값으로 적용함. 컨테이너 전체에 opacity를 지정하면 글자·버튼·내부 패널까지 흐려지므로 사용하지 않음.

## 사용 예시

```jsx
import MapleContainer, {
  MapleContainerBody,
  MaplePanel,
  MapleToolbar,
} from "./MapleContainer";

<MapleContainer title="EQUIPMENT INVENTORY">
  <MapleContainerBody $divided>
    {/* 내부 패널 없이 콘텐츠를 바로 배치할 수 있음 */}
  </MapleContainerBody>
</MapleContainer>

<MapleContainer title="ARTIFACT MISSION">
  <MapleContainerBody $divided>
    <MaplePanel>콘텐츠</MaplePanel>
  </MapleContainerBody>
</MapleContainer>

<MapleContainer title="ILLUSTRATION FRAME">
  <MapleContainerBody>
    <MapleToolbar>필터·정렬 컨트롤</MapleToolbar>
    <MaplePanel $tone="dark">콘텐츠</MaplePanel>
  </MapleContainerBody>
</MapleContainer>
```

## 크기와 반응형

- 기본 너비는 부모의 100%, 높이는 콘텐츠에 따라 자동으로 결정됨
- 화면별 너비·최소 높이는 styled(MapleContainer) 또는 부모 레이아웃에서 지정함
- 스크린샷의 고정 너비·높이를 공통 컴포넌트에 넣지 않음
- 제목과 툴바는 좁은 화면에서 줄바꿈됨
- 넓은 표·목록은 해당 콘텐츠 영역에서 스크롤을 처리함
- 외곽에 overflow: hidden을 강제하지 않음. 툴팁·메뉴의 잘림 여부는 화면별로 확인함

## 적용 범위

기본 프레임과 패널만 제공함. 버튼, 입력창, 선택 항목, 하단 상태 바는 별도 콘텐츠임. 이미지 4의 패턴 배경도 기본 프레임의 필수 스타일로 넣지 않음.

이 문서는 코드 옆에 두는 공유 가이드임. 로컬 전용 /docs/와 달리 Git에 함께 포함됨. 시각적으로 확인한 뒤 색상과 간격을 조정할 수 있는 첫 기준안임.
