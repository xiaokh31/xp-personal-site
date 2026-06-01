import { useWindowStore } from '../stores/windowStore';

interface SystemMessageProps {
  windowId: string;
  message: string;
}

export function SystemMessage({ windowId, message }: SystemMessageProps) {
  const closeWindow = useWindowStore((state) => state.closeWindow);

  return (
    <section className="systemMessage" role="alert">
      <div className="systemMessageIcon" aria-hidden="true">
        !
      </div>
      <p>{message}</p>
      <button type="button" onClick={() => closeWindow(windowId)}>
        确定
      </button>
    </section>
  );
}
