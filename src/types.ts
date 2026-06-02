export type AppId =
  | 'my-computer'
  | 'recycle-bin'
  | 'profile'
  | 'bitcoin'
  | 'music'
  | 'video'
  | 'games'
  | 'game'
  | 'message';

export type DesktopIconId =
  | 'my-computer'
  | 'recycle-bin'
  | 'profile'
  | 'bitcoin'
  | 'music'
  | 'video'
  | 'games';

export type IconKind =
  | 'computer'
  | 'recycle'
  | 'profile'
  | 'bitcoin'
  | 'music'
  | 'video'
  | 'games'
  | 'drive'
  | 'folder'
  | 'exe'
  | 'file'
  | 'game';

export interface DesktopIconModel {
  id: DesktopIconId;
  title: string;
  appId: AppId;
  icon: IconKind;
  x: number;
  y: number;
}

export type FileNodeKind = 'root' | 'drive' | 'folder' | 'file' | 'shortcut' | 'game';

export interface FileNode {
  id: string;
  name: string;
  kind: FileNodeKind;
  path: string;
  icon: IconKind;
  protected?: boolean;
  appId?: AppId;
  gameId?: string;
  children?: FileNode[];
}

export interface GameDefinition {
  id: string;
  name: string;
  type: string;
  license: string;
  src: string;
  description: string;
}

export type WindowStatus = 'normal' | 'minimized' | 'maximized';

export interface WindowGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type WindowPayload =
  | { path?: string }
  | { message: string; tone?: 'info' | 'warning' }
  | { game: GameDefinition }
  | undefined;

export interface WindowRecord extends WindowGeometry {
  id: string;
  appId: AppId;
  title: string;
  status: WindowStatus;
  zIndex: number;
  minWidth: number;
  minHeight: number;
  payload?: WindowPayload;
  previousGeometry?: WindowGeometry;
}

export interface OpenWindowInput {
  appId: AppId;
  title: string;
  payload?: WindowPayload;
  singletonKey?: string;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type ThemeId = 'luna' | 'classic' | 'cyber';
