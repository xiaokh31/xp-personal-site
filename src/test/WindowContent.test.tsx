import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ProfileApp } from '../components/ProfileApp';
import { RecycleBin } from '../components/RecycleBin';
import { SystemMessage } from '../components/SystemMessage';
import { useWindowStore } from '../stores/windowStore';

describe('miscellaneous XP app content', () => {
  it('renders an empty recycle bin state', () => {
    render(<RecycleBin />);
    expect(screen.getByText('回收站是空的')).toBeInTheDocument();
  });

  it('renders the personal profile app content', () => {
    render(<ProfileApp />);
    expect(screen.getByRole('region', { name: '个人档案' })).toBeInTheDocument();
    expect(screen.getByText('StoneGame')).toBeInTheDocument();
    expect(screen.getByText('React')).toBeInTheDocument();
    expect(screen.getByAltText('StoneGame 头像')).toHaveAttribute('src', '/assets/avatar.jpg');
  });

  it('renders system messages with an acknowledgement button', () => {
    useWindowStore.getState().reset();
    const id = useWindowStore
      .getState()
      .openWindow({ appId: 'message', title: '系统消息', payload: { message: '系统文件，拒绝访问。' } });

    render(<SystemMessage windowId={id} message="系统文件，拒绝访问。" />);
    expect(screen.getByRole('alert')).toHaveTextContent('系统文件，拒绝访问。');
    expect(screen.getByRole('button', { name: '确定' })).toBeInTheDocument();
  });
});
