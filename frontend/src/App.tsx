import { useCallback, useEffect, useMemo, useState } from 'react';
import dayjs from 'dayjs';
import { Header } from './components/Header';
import { CheckInButton } from './components/CheckInButton';
import { StatsRow } from './components/StatsRow';
import { CheckInCalendar } from './components/CheckInCalendar';
import { SettingsModal } from './components/SettingsModal';
import { createLog, fetchLogs } from './services/api';
import type { Log, StorageMode } from './types/log';
import './App.css';

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

function parseLogTime(timestamp: string) {
  return dayjs(timestamp.replace('T', ' '));
}

function dayKey(date: dayjs.ConfigType) {
  return dayjs(date).format('YYYY-MM-DD');
}

function App() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [mode, setMode] = useState<StorageMode>('remote');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [settingsOpen, setSettingsOpen] = useState(false);

  const loadLogs = useCallback(async () => {
    try {
      const result = await fetchLogs();
      setLogs(result.logs);
      setMode(result.mode);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch logs', err);
      setError('无法获取记录，请检查网络或服务器设置。');
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchLogs()
      .then((result) => {
        if (!active) return;
        setLogs(result.logs);
        setMode(result.mode);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        console.error('Failed to fetch logs', err);
        setError('无法获取记录，请检查网络或服务器设置。');
      });
    return () => {
      active = false;
    };
  }, []);

  // 每天第一次打卡的时间
  const firstLogByDay = useMemo(() => {
    const map = new Map<string, dayjs.Dayjs>();
    for (const log of logs) {
      const time = parseLogTime(log.timestamp);
      const key = dayKey(time);
      const existing = map.get(key);
      if (!existing || time.isBefore(existing)) map.set(key, time);
    }
    return map;
  }, [logs]);

  const today = dayjs();
  const todayTime = firstLogByDay.get(dayKey(today));
  const todayCompleted = Boolean(todayTime);

  // 连续打卡天数：今天没打卡时从昨天往前数
  const streak = useMemo(() => {
    let cursor = todayCompleted ? dayjs() : dayjs().subtract(1, 'day');
    let count = 0;
    while (firstLogByDay.has(dayKey(cursor))) {
      count += 1;
      cursor = cursor.subtract(1, 'day');
    }
    return count;
  }, [firstLogByDay, todayCompleted]);

  const totalDays = firstLogByDay.size;
  const monthPrefix = today.format('YYYY-MM');
  const monthDays = [...firstLogByDay.keys()].filter((key) =>
    key.startsWith(monthPrefix)
  ).length;

  const firstEverKey = useMemo(
    () => [...firstLogByDay.keys()].sort()[0],
    [firstLogByDay]
  );

  const handleRecord = async () => {
    if (todayCompleted || loading) return;

    setLoading(true);
    try {
      const result = await createLog();
      setLogs((currentLogs) => [result.log, ...currentLogs]);
      setMode(result.mode);
      setError(null);
    } catch (err) {
      console.error('Failed to record check-in', err);
      setError('打卡失败，请再点一次或检查设置。');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-shell">
      <div className="bg-orb bg-orb--top" aria-hidden="true" />
      <div className="bg-orb bg-orb--bottom" aria-hidden="true" />

      <main className="app">
        <Header
          dateLabel={`${today.format('M月D日')} 周${WEEKDAYS[today.day()]}`}
          mode={mode}
          onOpenSettings={() => setSettingsOpen(true)}
        />

        <CheckInButton
          todayCompleted={todayCompleted}
          todayTime={todayTime}
          loading={loading}
          error={error}
          onRecord={handleRecord}
        />

        <StatsRow streak={streak} totalDays={totalDays} monthDays={monthDays} />

        <CheckInCalendar
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          firstLogByDay={firstLogByDay}
          firstEverKey={firstEverKey}
          today={today}
          weekdays={WEEKDAYS}
        />
      </main>

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onSaved={() => void loadLogs()}
      />
    </div>
  );
}

export default App;
