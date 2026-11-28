import { useEffect, useState } from 'react';

import Header from './components/Header.jsx';
import BookingProgress from './components/BookingProgress.jsx';
import Calendar from './components/Calendar.jsx';
import TimeSlots from './components/TimeSlots.jsx';
import BottomBar from './components/BottomBar.jsx';
import Footer from './components/Footer.jsx';

import { fetchToday, fetchSlots } from './api.js';
import { compareDates } from './data/date.js';

import './styles.css';

export default function App() {
  // Состояние "сегодня" с сервера
  const [today, setToday] = useState(null);
  const [todayLoading, setTodayLoading] = useState(true);
  const [todayError, setTodayError] = useState('');
  const [todayRetryCount, setTodayRetryCount] = useState(0);

  // Состояние календаря и выбранной даты
  const [currentMonth, setCurrentMonth] = useState(null);
  const [currentYear, setCurrentYear] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);

  // Состояние слотов с сервера
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState('');
  const [slotsRetryCount, setSlotsRetryCount] = useState(0);

  const [formMessage, setFormMessage] = useState('');

  // Шаг 1: загрузка "сегодня" при монтировании
  useEffect(() => {
    let isCancelled = false;

    async function loadToday() {
      setTodayLoading(true);
      setTodayError('');

      try {
        const data = await fetchToday();

        if (isCancelled) {
          return;
        }

        const serverToday = new Date(data.year, data.month, data.day);
        serverToday.setHours(0, 0, 0, 0);

        setToday(serverToday);
        setCurrentMonth(data.month);
        setCurrentYear(data.year);
        setSelectedDate(serverToday);
      } catch (err) {
        if (!isCancelled) {
          setTodayError(
            err instanceof Error && err.message
              ? err.message
              : 'Не удалось загрузить календарь. Попробуйте позже.'
          );
        }
      } finally {
        if (!isCancelled) {
          setTodayLoading(false);
        }
      }
    }

    loadToday();

    return () => {
      isCancelled = true;
    };
  }, [todayRetryCount]);

  // Шаг 2: загрузка слотов при первом определении selectedDate и каждом выборе дня
  useEffect(() => {
    if (!selectedDate) {
      return;
    }

    let isCancelled = false;

    async function loadSlots() {
      setSlotsLoading(true);
      setSlotsError('');
      setSlots([]);

      try {
        const data = await fetchSlots(selectedDate);

        if (isCancelled) {
          return;
        }

        // Защита от гонки: сверяем date из ответа сервера, если она пришла объектом
        if (
          data.date &&
          typeof data.date === 'object' &&
          (data.date.day !== selectedDate.getDate() ||
            data.date.month !== selectedDate.getMonth() ||
            data.date.year !== selectedDate.getFullYear())
        ) {
          return;
        }

        setSlots(Array.isArray(data.slots) ? data.slots : []);
      } catch (err) {
        if (!isCancelled) {
          setSlotsError(
            err instanceof Error && err.message
              ? err.message
              : 'Не удалось загрузить доступное время.'
          );
        }
      } finally {
        if (!isCancelled) {
          setSlotsLoading(false);
        }
      }
    }

    loadSlots();

    return () => {
      isCancelled = true;
    };
  }, [selectedDate, slotsRetryCount]);

  function handleDayClick(day) {
    if (!today) {
      return;
    }

    const newDate = new Date(currentYear, currentMonth, day);

    if (compareDates(newDate, today) < 0) {
      return;
    }

    // Не дёргаем повторный запрос, если кликнули по уже выбранному дню
    if (selectedDate && compareDates(newDate, selectedDate) === 0) {
      return;
    }

    setSelectedDate(newDate);
    setSelectedTime(null);
    setFormMessage('');
  }

  function handleTimeClick(time) {
    setSelectedTime(time);
    setFormMessage('');
  }

  function handleMonthChange(direction) {
    if (!today || currentMonth === null || currentYear === null) {
      return;
    }

    const newDate = new Date(currentYear, currentMonth + direction, 1);

    const firstMonth = today.getFullYear() * 12 + today.getMonth();
    const targetMonth = newDate.getFullYear() * 12 + newDate.getMonth();

    if (targetMonth < firstMonth) {
      return;
    }

    setCurrentMonth(newDate.getMonth());
    setCurrentYear(newDate.getFullYear());
  }

  function handleContinue() {
    if (!selectedDate || !selectedTime) {
      return;
    }

    setFormMessage(
      'Дата и время выбраны. Можно переходить к контактным данным.'
    );
  }

  return (
    <>
      <Header />

      <main className="booking-main">
        <section className="booking-shell" aria-labelledby="page-title">
          <BookingProgress />

          <div className="page-heading">
            <p className="eyebrow">ЗАПИСЬ ОНЛАЙН</p>

            <h1 id="page-title">Выберите дату и время</h1>

            <p className="page-description">
              Остался всего один шаг до встречи с вашим мастером.
            </p>
          </div>

          {todayLoading ? (
            <div className="booking-state-card" role="status">
              <p>Загрузка…</p>
            </div>
          ) : todayError ? (
            <div className="booking-state-card is-error" role="alert">
              <strong>Не удалось загрузить данные для записи</strong>
              <p>{todayError}</p>
              <button
                className="retry-button"
                type="button"
                onClick={() => setTodayRetryCount(count => count + 1)}
              >
                Попробовать снова
              </button>
            </div>
          ) : (
            <>
              <div className="booking-layout">
                <Calendar
                  currentMonth={currentMonth}
                  currentYear={currentYear}
                  selectedDate={selectedDate}
                  today={today}
                  onDayClick={handleDayClick}
                  onMonthChange={handleMonthChange}
                />

                <section className="time-card" aria-labelledby="time-title">
                  <TimeSlots
                    selectedDate={selectedDate}
                    slots={slots}
                    isLoading={slotsLoading}
                    error={slotsError}
                    selectedTime={selectedTime}
                    onTimeClick={handleTimeClick}
                    onRetry={() => setSlotsRetryCount(count => count + 1)}
                  />

                  <BottomBar
                    selectedDate={selectedDate}
                    selectedTime={selectedTime}
                  />
                </section>
              </div>

              <div className="booking-actions">
                <a className="back-link" href="#">
                  ← Назад к выбору услуги
                </a>

                <button
                  className="primary-button"
                  type="button"
                  disabled={!selectedDate || !selectedTime || slotsLoading}
                  onClick={handleContinue}
                >
                  Продолжить <span>→</span>
                </button>
              </div>

              <p className="form-message" role="status">
                {formMessage}
              </p>
            </>
          )}
        </section>
      </main>

      <Footer />
    </>
  );
}