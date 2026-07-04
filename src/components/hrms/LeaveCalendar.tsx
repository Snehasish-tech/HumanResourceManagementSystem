import { useState } from 'react';
import {
  toISODate,
  isDateInLeave,
  type AttendanceRecord,
  type LeaveRequest,
} from '../../lib/demoStore';

interface Props {
  attendance: AttendanceRecord[]; // records for one employee
  leaves: LeaveRequest[]; // leaves for one employee
}

type DayMark = 'present' | 'absent' | 'half' | 'leave' | 'pending' | null;

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function LeaveCalendar({ attendance, leaves }: Props) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth()); // 0-based

  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startOffset = firstDay.getDay();

  const markFor = (isoDate: string): DayMark => {
    const approved = leaves.find((l) => l.status === 'Approved' && isDateInLeave(l, isoDate));
    if (approved) return 'leave';
    const pending = leaves.find((l) => l.status === 'Pending' && isDateInLeave(l, isoDate));
    const rec = attendance.find((a) => a.date === isoDate);
    if (rec) {
      if (rec.status === 'Present') return 'present';
      if (rec.status === 'Half-day') return 'half';
      if (rec.status === 'Leave') return 'leave';
      return 'absent';
    }
    if (pending) return 'pending';
    return null;
  };

  const goPrev = () => {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const goNext = () => {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  const monthLabel = firstDay.toLocaleDateString([], { month: 'long', year: 'numeric' });
  const todayIso = toISODate(new Date());

  return (
    <div className="cal-wrap">
      <div className="cal-head">
        <button type="button" className="icon-button" onClick={goPrev} aria-label="Previous month">
          ‹
        </button>
        <strong>{monthLabel}</strong>
        <button type="button" className="icon-button" onClick={goNext} aria-label="Next month">
          ›
        </button>
      </div>

      <div className="cal-grid" role="grid" aria-label={`Attendance calendar for ${monthLabel}`}>
        {WEEKDAYS.map((d) => (
          <div key={d} className="cal-weekday">
            {d}
          </div>
        ))}
        {Array.from({ length: startOffset }).map((_, i) => (
          <div key={`pad-${i}`} className="cal-cell empty" />
        ))}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const iso = toISODate(new Date(year, month, day));
          const mark = markFor(iso);
          const isToday = iso === todayIso;
          return (
            <div key={iso} className={`cal-cell ${isToday ? 'today' : ''}`}>
              <span className="cal-daynum">{day}</span>
              {mark && <span className={`cal-mark ${mark}`} aria-hidden="true" />}
              {mark && (
                <span className="sr-only">
                  {mark === 'present'
                    ? 'Present'
                    : mark === 'absent'
                      ? 'Absent'
                      : mark === 'half'
                        ? 'Half-day'
                        : mark === 'pending'
                          ? 'Leave pending'
                          : 'On leave'}
                </span>
              )}
            </div>
          );
        })}
      </div>

      <div className="cal-legend">
        <span>
          <i className="cal-mark present" /> Present
        </span>
        <span>
          <i className="cal-mark absent" /> Absent
        </span>
        <span>
          <i className="cal-mark half" /> Half-day
        </span>
        <span>
          <i className="cal-mark leave" /> Leave
        </span>
        <span>
          <i className="cal-mark pending" /> Pending
        </span>
      </div>
    </div>
  );
}
