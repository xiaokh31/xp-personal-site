import { useWindowStore } from '../stores/windowStore';
import { WindowFrame } from './WindowFrame';

export function WindowLayer() {
  const windows = useWindowStore((state) => state.windows);

  return (
    <div className="windowLayer" aria-live="polite">
      {windows.map((window) => (
        <WindowFrame key={window.id} window={window} />
      ))}
    </div>
  );
}
