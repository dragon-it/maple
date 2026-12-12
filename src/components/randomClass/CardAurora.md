# 카드 오로라

Layer 0은 기존 카드이며, Canvas 2D에서는 Layer 1 코어 발광 → Layer 2 오로라 → Layer 3 미세 입자 → Layer 4 십자 별빛 순서로 합성함. 각 레이어를 별도 렌더 함수로 분리하고 카드 내부는 클리핑으로 비워 둠.

```jsx
<CardAurora
  options={{
    intensity: 1,
    spread: 0.12,
    speed: 1,
    particleCount: 300,
    stardust: true,
    sparkles: true,
    maxDpr: 1.5,
    maxFps: 30,
    resolutionScale: 1,
  }}
/>
```

intensity는 0~1, spread는 카드 짧은 변에 대한 비율, speed는 기본 속도의 배수임. spread는 실제 번짐 계산 시 2배 보정함. Canvas 외곽 여유는 번짐 범위에 따라 자동으로 늘어남.

둥근 외곽선을 약 3px 간격으로 캐싱하고 세 가지 파동으로 연속된 광막을 만듦. 오로라는 18겹의 닫힌 등고선과 넓은 빛 번짐으로 표현함. 300개 입자와 간헐적으로 나타나는 십자 별빛 8개는 별도로 관리함. 입자 객체·색상 그라데이션·빛 스프라이트·파동 버퍼를 재사용함. React 상태는 매 프레임 변경하지 않음.

requestAnimationFrame으로 실행하되 기본 그리기는 30FPS로 제한함. 입자·파동은 실제 경과 시간으로 움직여 그리는 횟수가 줄어도 속도는 유지됨. 카드 뒤집기는 별도의 CSS transition이므로 이 제한의 영향을 받지 않음.

DPR 기본 상한은 1.5임. 실제 해상도는 min(devicePixelRatio, maxDpr) × resolutionScale로 계산함. Canvas만 낮은 해상도로 그리며 카드 이미지·글자·레이아웃의 해상도는 바뀌지 않음. 화면 밖과 비활성 탭에서는 정지하고 복귀 시 시간 차이를 초기화함. 관찰자와 이벤트는 언마운트 시 정리함.

## 기본 품질

CardAurora.jsx의 DEFAULT_AURORA_OPTIONS를 기본 설정으로 사용함. 카드 수에 관계없이 30FPS, 입자 300개, DPR 상한 1.5, 해상도 100%로 렌더링함. 별도의 프리셋 선택과 비교 페이지는 제거함.
