import { Check, Sparkles, Loader2 } from 'lucide-react';
import type dayjs from 'dayjs';

interface CheckInButtonProps {
  todayCompleted: boolean;
  todayTime?: dayjs.Dayjs;
  loading: boolean;
  error: string | null;
  onRecord: () => void;
}

export function CheckInButton({
  todayCompleted,
  todayTime,
  loading,
  error,
  onRecord,
}: CheckInButtonProps) {
  return (
    <section className="checkin">
      <div className={`checkin-ring ${todayCompleted ? 'checkin-ring--done' : ''}`}>
        <button
          type="button"
          className={`checkin-button ${todayCompleted ? 'checkin-button--done' : ''}`}
          onClick={onRecord}
          disabled={loading || todayCompleted}
        >
          {todayCompleted ? (
            <>
              <span className="checkin-button__icon-wrap">
                <Check className="checkin-button__icon" size={38} strokeWidth={3} />
              </span>
              <span className="checkin-button__label">已打卡</span>
            </>
          ) : loading ? (
            <>
              <Loader2 className="checkin-button__spinner" size={32} strokeWidth={2.5} />
              <span className="checkin-button__sublabel">记录中</span>
            </>
          ) : (
            <>
              <Sparkles className="checkin-button__sparkle" size={20} strokeWidth={2.2} />
              <span className="checkin-button__label">打卡</span>
              <span className="checkin-button__sublabel">点击记录今日</span>
            </>
          )}
        </button>
      </div>

      {error ? (
        <p className="checkin__status checkin__status--error">{error}</p>
      ) : (
        <p className={`checkin__status ${todayCompleted ? 'checkin__status--done' : ''}`}>
          {todayTime
            ? `今日 ${todayTime.format('HH:mm')} 已完成打卡`
            : '每天一次，准时达卡'}
        </p>
      )}
    </section>
  );
}
