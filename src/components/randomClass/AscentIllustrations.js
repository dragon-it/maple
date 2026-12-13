import ascent1 from "../../assets/pages/randomClass/classillust/ascent/hero.webp";
import ascent2 from "../../assets/pages/randomClass/classillust/ascent/paladin.webp";
import ascent3 from "../../assets/pages/randomClass/classillust/ascent/dark-knight.webp";
import ascent4 from "../../assets/pages/randomClass/classillust/ascent/soul-master.webp";
import ascent5 from "../../assets/pages/randomClass/classillust/ascent/mihile.webp";
import ascent6 from "../../assets/pages/randomClass/classillust/ascent/blaster.webp";
import ascent7 from "../../assets/pages/randomClass/classillust/ascent/demon-slayer.webp";
import ascent8 from "../../assets/pages/randomClass/classillust/ascent/demon-avenger.webp";
import ascent9 from "../../assets/pages/randomClass/classillust/ascent/aran.webp";
import ascent10 from "../../assets/pages/randomClass/classillust/ascent/kaiser.webp";
import ascent11 from "../../assets/pages/randomClass/classillust/ascent/adele.webp";
import ascent12 from "../../assets/pages/randomClass/classillust/ascent/zero.webp";
import ascent13 from "../../assets/pages/randomClass/classillust/ascent/arch-mage-fire-poison.webp";
import ascent14 from "../../assets/pages/randomClass/classillust/ascent/arch-mage-ice-lightning.webp";
import ascent15 from "../../assets/pages/randomClass/classillust/ascent/bishop.webp";
import ascent16 from "../../assets/pages/randomClass/classillust/ascent/flame-wizard.webp";
import ascent17 from "../../assets/pages/randomClass/classillust/ascent/battle-mage.webp";
import ascent18 from "../../assets/pages/randomClass/classillust/ascent/evan.webp";
import ascent19 from "../../assets/pages/randomClass/classillust/ascent/luminous.webp";
import ascent20 from "../../assets/pages/randomClass/classillust/ascent/illium.webp";
import ascent21 from "../../assets/pages/randomClass/classillust/ascent/lara.webp";
import ascent22 from "../../assets/pages/randomClass/classillust/ascent/kinesis.webp";
import ascent23 from "../../assets/pages/randomClass/classillust/ascent/bowmaster.webp";
import ascent24 from "../../assets/pages/randomClass/classillust/ascent/marksman.webp";
import ascent25 from "../../assets/pages/randomClass/classillust/ascent/pathfinder.webp";
import ascent26 from "../../assets/pages/randomClass/classillust/ascent/wind-breaker.webp";
import ascent27 from "../../assets/pages/randomClass/classillust/ascent/wild-hunter.webp";
import ascent28 from "../../assets/pages/randomClass/classillust/ascent/mercedes.webp";
import ascent29 from "../../assets/pages/randomClass/classillust/ascent/kain.webp";
import ascent30 from "../../assets/pages/randomClass/classillust/ascent/night-lord.webp";
import ascent31 from "../../assets/pages/randomClass/classillust/ascent/shadower.webp";
import ascent32 from "../../assets/pages/randomClass/classillust/ascent/dual-blade.webp";
import ascent33 from "../../assets/pages/randomClass/classillust/ascent/night-walker.webp";
import ascent34 from "../../assets/pages/randomClass/classillust/ascent/xenon.webp";
import ascent35 from "../../assets/pages/randomClass/classillust/ascent/phantom.webp";
import ascent36 from "../../assets/pages/randomClass/classillust/ascent/cadena.webp";
import ascent37 from "../../assets/pages/randomClass/classillust/ascent/khali.webp";
import ascent38 from "../../assets/pages/randomClass/classillust/ascent/hoyoung.webp";
import ascent39 from "../../assets/pages/randomClass/classillust/ascent/viper.webp";
import ascent40 from "../../assets/pages/randomClass/classillust/ascent/captain.webp";
import ascent41 from "../../assets/pages/randomClass/classillust/ascent/cannon-shooter.webp";
import ascent42 from "../../assets/pages/randomClass/classillust/ascent/striker.webp";
import ascent43 from "../../assets/pages/randomClass/classillust/ascent/mechanic.webp";
import ascent44 from "../../assets/pages/randomClass/classillust/ascent/shade.webp";
import ascent45 from "../../assets/pages/randomClass/classillust/ascent/angelic-buster.webp";
import ascent46 from "../../assets/pages/randomClass/classillust/ascent/ark.webp";
import ascent47 from "../../assets/pages/randomClass/classillust/ascent/ren.webp";
import ascent48 from "../../assets/pages/randomClass/classillust/ascent/lete.webp";

// 기존 직업 ID와 어센트 일러스트를 연결함
export const ascentImages = {
  1: ascent1,
  2: ascent2,
  3: ascent3,
  4: ascent4,
  5: ascent5,
  6: ascent6,
  7: ascent7,
  8: ascent8,
  9: ascent9,
  10: ascent10,
  11: ascent11,
  12: ascent12,
  13: ascent13,
  14: ascent14,
  15: ascent15,
  16: ascent16,
  17: ascent17,
  18: ascent18,
  19: ascent19,
  20: ascent20,
  21: ascent21,
  22: ascent22,
  23: ascent23,
  24: ascent24,
  25: ascent25,
  26: ascent26,
  27: ascent27,
  28: ascent28,
  29: ascent29,
  30: ascent30,
  31: ascent31,
  32: ascent32,
  33: ascent33,
  34: ascent34,
  35: ascent35,
  36: ascent36,
  37: ascent37,
  38: ascent38,
  39: ascent39,
  40: ascent40,
  41: ascent41,
  42: ascent42,
  43: ascent43,
  44: ascent44,
  45: ascent45,
  46: ascent46,
  47: ascent47,
  48: ascent48,
};

export const ASCENT_PROBABILITY = 0.2;

// 직업 확률은 유지하고 일러스트 종류만 독립적으로 추첨함
export function drawCharacter(characters, random = Math.random) {
  const character = characters[Math.floor(random() * characters.length)];
  const isAscent = random() < ASCENT_PROBABILITY;
  return {
    ...character,
    isAscent,
    image: isAscent ? ascentImages[character.id] : character.image,
  };
}
