import { Flame, CalendarCheck2, Award } from 'lucide-react';

interface StatsRowProps {
  streak: number;
  totalDays: number;
  monthDays: number;
}

export function StatsRow({ streak, totalDays, monthDays }: StatsRowProps) {
  return (
    <section className="stats" aria-label="打卡统计">
      <div className="stat">
        <div className="stat__head">
          <Flame size={14} className="stat__icon stat__icon--flame" />
          <span>连续天数</span>
        </div>
        <strong>{streak}</strong>
      </div>

      <div className="stat">
        <div className="stat__head">
          <CalendarCheck2 size={14} className="stat__icon stat__icon--total" />
          <span>累计天数</span>
        </div>
        <strong>{totalDays}</strong>
      </div>

      <div className="stat">
        <div className="stat__head">
          <Award size={14} className="stat__icon stat__icon--month" />
          <span>本月天数</span>
        </div>
        <strong>{monthDays}</strong>
      </div>
    </section>
  );
}
