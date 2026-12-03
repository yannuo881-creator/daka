import Calendar from 'react-calendar';
import dayjs from 'dayjs';
import { ChevronLeft, ChevronRight, CheckCircle2, Clock } from 'lucide-react';
import 'react-calendar/dist/Calendar.css';

interface CheckInCalendarProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  firstLogByDay: Map<string, dayjs.Dayjs>;
  firstEverKey?: string;
  today: dayjs.Dayjs;
  weekdays: string[];
}

function dayKey(date: dayjs.ConfigType) {
  return dayjs(date).format('YYYY-MM-DD');
}

export function CheckInCalendar({
  selectedDate,
  onSelectDate,
  firstLogByDay,
  firstEverKey,
  today,
  weekdays,
}: CheckInCalendarProps) {
  const tileClassName = ({ date, view }: { date: Date; view: string }) => {
    if (view !== 'month') return null;
    const key = dayKey(date);
    if (firstLogByDay.has(key)) return 'tile--done';
    if (firstEverKey && key > firstEverKey && dayjs(date).isBefore(today, 'day')) {
      return 'tile--missed';
    }
    return null;
  };

  const selected = dayjs(selectedDate);
  const selectedTime = firstLogByDay.get(dayKey(selected));
  const selectedStatus = selectedTime
    ? `${selectedTime.format('HH:mm')} 已打卡`
    : selected.isAfter(today, 'day')
      ? '尚未到来'
      : '未打卡';

  return (
    <section className="calendar">
      <Calendar
        onChange={(val) => onSelectDate(val as Date)}
        value={selectedDate}
        tileClassName={tileClassName}
        locale="zh-CN"
        formatDay={(_, date) => String(date.getDate())}
        formatShortWeekday={(_, date) => weekdays[date.getDay()]}
        minDetail="month"
        prev2Label={null}
        next2Label={null}
        prevLabel={<ChevronLeft size={18} />}
        nextLabel={<ChevronRight size={18} />}
      />

      <div className="selected-day">
        <span className="selected-day__date">
          {selected.format('M月D日')} 周{weekdays[selected.day()]}
        </span>
        <span className={`selected-day__status ${selectedTime ? 'is-done' : ''}`}>
          {selectedTime ? <CheckCircle2 size={14} /> : <Clock size={14} />}
          {selectedStatus}
        </span>
      </div>
    </section>
  );
}
