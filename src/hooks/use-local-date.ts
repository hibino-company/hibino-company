import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

function getLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// 端末の現地時間の0時に更新し、バックグラウンドから戻った場合も日付を再確認する。
export function useLocalDateKey(): string {
  const [dateKey, setDateKey] = useState(() => getLocalDateKey(new Date()));
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let mounted = true;

    const refreshAndSchedule = () => {
      if (!mounted) return;
      setDateKey(getLocalDateKey(new Date()));

      if (timerRef.current) clearTimeout(timerRef.current);
      const now = new Date();
      const nextMidnight = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + 1,
      );
      timerRef.current = setTimeout(
        refreshAndSchedule,
        Math.max(1, nextMidnight.getTime() - now.getTime() + 50),
      );
    };

    refreshAndSchedule();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refreshAndSchedule();
    });

    return () => {
      mounted = false;
      if (timerRef.current) clearTimeout(timerRef.current);
      subscription.remove();
    };
  }, []);

  return dateKey;
}
