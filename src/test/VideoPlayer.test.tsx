import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Hls from 'hls.js/dist/hls.light.mjs';
import { VideoPlayer, isHlsUrl, isSupportedVideoUrl } from '../components/VideoPlayer';

const hlsMock = vi.hoisted(() => ({
  loadSource: vi.fn(),
  attachMedia: vi.fn(),
  destroy: vi.fn()
}));

vi.mock('hls.js/dist/hls.light.mjs', () => {
  const HlsMock = vi.fn(function HlsConstructor() {
    return hlsMock;
  });
  Object.assign(HlsMock, { isSupported: vi.fn(() => true) });
  return { default: HlsMock };
});

describe('VideoPlayer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('validates supported video URLs', () => {
    expect(isSupportedVideoUrl('https://tianmagame.net/video.mp4')).toBe(true);
    expect(isSupportedVideoUrl('https://tianmagame.net/live.m3u8?token=1')).toBe(true);
    expect(isSupportedVideoUrl('ftp://tianmagame.net/video.mp4')).toBe(false);
    expect(isSupportedVideoUrl('https://tianmagame.net/video.mov')).toBe(false);
    expect(isHlsUrl('https://tianmagame.net/live.m3u8')).toBe(true);
  });

  it('loads direct mp4 links into the native video element', async () => {
    render(<VideoPlayer />);

    fireEvent.click(screen.getByRole('button', { name: '播放链接' }));
    await waitFor(() =>
      expect(screen.getByTestId('qvod-video')).toHaveAttribute(
        'src',
        'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4'
      )
    );
    expect(Hls).not.toHaveBeenCalled();
  });

  it('shows validation errors for unsupported links', () => {
    render(<VideoPlayer />);

    fireEvent.change(screen.getByLabelText('在线视频链接'), {
      target: { value: 'https://tianmagame.net/movie.avi' }
    });
    fireEvent.click(screen.getByRole('button', { name: '播放链接' }));

    expect(screen.getByText(/请输入 http\(s\)/)).toBeInTheDocument();
  });

  it('uses hls.js for m3u8 streams', async () => {
    render(<VideoPlayer />);

    fireEvent.change(screen.getByLabelText('在线视频链接'), {
      target: { value: 'https://tianmagame.net/live.m3u8' }
    });
    fireEvent.click(screen.getByRole('button', { name: '播放链接' }));

    await waitFor(() => expect(Hls).toHaveBeenCalledTimes(1));
    expect(hlsMock.loadSource).toHaveBeenCalledWith('https://tianmagame.net/live.m3u8');
    expect(hlsMock.attachMedia).toHaveBeenCalledWith(screen.getByTestId('qvod-video'));
  });
});
