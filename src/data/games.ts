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
  }
];

export const findGame = (gameId: string) => GAMES.find((game) => game.id === gameId);
