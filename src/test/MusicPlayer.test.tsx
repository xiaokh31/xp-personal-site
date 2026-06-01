import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MusicPlayer, formatDuration } from '../components/MusicPlayer';

describe('MusicPlayer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('formats playback time', () => {
    expect(formatDuration(0)).toBe('00:00');
    expect(formatDuration(75.6)).toBe('01:15');
    expect(formatDuration(Number.NaN)).toBe('00:00');
  });

  it('plays, pauses and seeks the test track', async () => {
    render(<MusicPlayer />);

    fireEvent.click(screen.getByRole('button', { name: '播放' }));
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalled();
    expect(await screen.findByRole('button', { name: '暂停' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '暂停' }));
    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalled();

    const slider = screen.getByLabelText('播放进度');
    fireEvent.change(slider, { target: { value: '12.5' } });
    expect(slider).toHaveValue('12.5');
  });
});
