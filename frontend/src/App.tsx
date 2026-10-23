import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import dayjs from 'dayjs';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import './App.css';

interface Log {
  id: number;
  timestamp: string;
}

const API_URL = '/api/logs';
const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

function parseLogTime(timestamp: string) {
  return dayjs(timestamp.replace('T', ' '));
}

function dayKey(date: dayjs.ConfigType) {
  return dayjs(date).format('YYYY-MM-DD');
}

function App() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  useEffect(() => {
    axios
      .get(API_URL)
      .then((response) => setLogs(response.data.logs))
      .catch((err) => {
        console.error('Failed to fetch logs', err);
        setError('无法获取记录，请检查网络。');
      });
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
  const monthDays = [...firstLogByDay.keys()].filter((key) => key.startsWith(monthPrefix)).length;

  const handleRecord = async () => {
    if (todayCompleted || loading) return;

    setLoading(true);
    try {
      const response = await axios.post(API_URL);
      setLogs((currentLogs) => [response.data.log, ...currentLogs]);
      setError(null);
    } catch (err) {
      console.error('Failed to record check-in', err);
      setError('打卡失败，请再点一次。');
    } finally {
      setLoading(false);
    }
  };

  // 第一次打卡之前的日子不算漏打
  const firstEverKey = useMemo(() => [...firstLogByDay.keys()].sort()[0], [firstLogByDay]);

  const tileClassName = ({ date, view }: { date: Date; view: string }) => {
    if (view !== 'month') return null;
    const key = dayKey(date);
    if (firstLogByDay.has(key)) return 'tile--done';
    if (firstEverKey && key > firstEverKey && dayjs(date).isBefore(today, 'day')) return 'tile--missed';
    return null;
  };

  const selected = dayjs(selectedDate);
  const selectedTime = firstLogByDay.get(dayKey(selected));
  const selectedStatus = selectedTime
    ? `${selectedTime.format('HH:mm')} 已打卡`
    : selected.isAfter(today, 'day')
      ? '还没到'
      : '未打卡';

  return (
    <main className="app">
      <header className="header">
        <strong>达卡健康</strong>
        <span>
          {today.format('M月D日')} 周{WEEKDAYS[today.day()]}
        </span>
      </header>

      <section className="checkin">
        <button
          className={`checkin-button ${todayCompleted ? 'checkin-button--done' : ''}`}
          onClick={handleRecord}
          disabled={loading || todayCompleted}
        >
          {todayCompleted ? (
            <>
              <span className="checkin-button__icon">✓</span>
              <span className="checkin-button__label">已打卡</span>
            </>
          ) : (
            <span className="checkin-button__label">{loading ? '…' : '打卡'}</span>
          )}
        </button>

        {error ? (
          <p className="checkin__status checkin__status--error">{error}</p>
        ) : (
          <p className="checkin__status">
            {todayTime ? `今天 ${todayTime.format('HH:mm')} 已完成` : '今天还没打卡，点一下就好'}
          </p>
        )}
      </section>

      <section className="stats" aria-label="打卡统计">
        <div className="stat">
          <strong>{streak}</strong>
          <span>连续天数</span>
        </div>
        <div className="stat">
          <strong>{totalDays}</strong>
          <span>累计天数</span>
        </div>
        <div className="stat">
          <strong>{monthDays}</strong>
          <span>本月天数</span>
        </div>
      </section>

      <section className="calendar">
        <Calendar
          onChange={(val) => setSelectedDate(val as Date)}
          value={selectedDate}
          tileClassName={tileClassName}
          locale="zh-CN"
          formatDay={(_, date) => String(date.getDate())}
          formatShortWeekday={(_, date) => WEEKDAYS[date.getDay()]}
          minDetail="month"
          prev2Label={null}
          next2Label={null}
        />
        <p className="selected-day">
          {selected.format('M月D日')}
          <span className={selectedTime ? 'is-done' : ''}>{selectedStatus}</span>
        </p>
      </section>
    </main>
  );
}

export default App;
