import type { GameDefinition } from '../types';

export const GAMES: GameDefinition[] = [
  {
    id: '2048',
    name: '2048',
    type: '益智数字',
    license: 'MIT License',
    src: '/games/2048/index.html',
    description: '经典数字合成玩法，适合嵌入 XP 小窗口。'
  },
  {
    id: 'hextris',
    name: 'Hextris',
    type: '快节奏消除',
    license: 'MIT License',
    src: '/games/hextris/index.html',
    description: '六边形消除的轻量复刻体验。'
  },
  {
    id: 'clumsy-bird',
    name: 'Clumsy Bird',
    type: '休闲反应',
    license: 'MIT License',
    src: '/games/clumsy-bird/index.html',
    description: '点击或空格控制角色穿过障碍。'
  },
  {
    id: 'snake',
    name: 'HTML5 Snake',
    type: '经典贪吃蛇',
    license: 'MIT License',
    src: '/games/snake/index.html',
    description: '纯 Canvas 复古贪吃蛇。'
  },
  {
    id: 'astray',
    name: 'Astray Maze',
    type: '迷宫探索',
    license: 'MIT License',
    src: '/games/astray/index.html',
    description: '键盘控制角色逃出俯视角迷宫。'
  },
  {
    id: 'link-link',
    name: '连连看',
    type: '经典消除',
    license: 'Original Mini Game',
    src: '/games/link-link/index.html',
    description: '复古图标配对消除，连线转折不超过两次。'
  },
  {
    id: 'legend-176',
    name: '1.76复古单机学习版',
    type: '复古ARPG',
    license: 'Original Learning Demo',
    src: '/games/legend-176/index.html',
    description: '原创 Canvas 单机 ARPG：移动、攻击、火球、刷怪、升级和掉落药水。'
  },
  {
    id: 'plane-war',
    name: '飞机大战',
    type: '闯关射击',
    license: 'Original Mini Game',
    src: '/games/plane-war/index.html',
    description: '原创 Canvas 飞行射击：关卡目标、敌机编队、Boss 航线、补给和积分挑战。'
  }
];

export const findGame = (gameId: string) => GAMES.find((game) => game.id === gameId);
