import { useEffect, useState } from 'react';

const MOBILE_UA = /Android|iPhone|iPad|iPod|IEMobile|Mobile|BlackBerry|Opera Mini/i;
const MOBILE_QUERY = '(max-width: 767px), (pointer: coarse)';

export function detectMobile(userAgent = navigator.userAgent, matcher = window.matchMedia) {
  return MOBILE_UA.test(userAgent) || matcher(MOBILE_QUERY).matches;
}

export function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => detectMobile());

  useEffect(() => {
    const query = window.matchMedia(MOBILE_QUERY);
    const update = () => setIsMobile(detectMobile());

    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  return isMobile;
}
