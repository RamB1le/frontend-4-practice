import { formatFullDate } from '../data/date.js';

export default function TimeSlots({
  selectedDate,
  slots,
  isLoading,
  error,
  selectedTime,
  onTimeClick,
  onRetry
}) {
  const hasAvailable = slots.some(slot => slot.available);

  return (
    <>
      <div className="card-heading">
        <div>
          <h2 id="time-title">Доступное время</h2>

          <p id="selected-date-label">
            {selectedDate
              ? formatFullDate(selectedDate)
              : 'Выберите дату в календаре'}
          </p>
        </div>

        <span className="timezone">МСК</span>
      </div>

      <div className="time-grid" aria-live="polite">
        {!selectedDate ? (
          <p className="slots-placeholder">
            Сначала выберите доступный день.
          </p>
        ) : isLoading ? (
          <p className="slots-placeholder">Загрузка слотов…</p>
        ) : error ? (
          <div className="slots-error" role="alert">
            <strong>Не удалось загрузить время</strong>
            <p>{error}</p>
            <button
              className="retry-button"
              type="button"
              onClick={onRetry}
            >
              Повторить
            </button>
          </div>
        ) : slots.length === 0 || !hasAvailable ? (
          <div className="no-slots">
            <strong>На эту дату свободного времени нет</strong>
            Попробуйте выбрать другой день.
          </div>
        ) : (
          slots.map(slot => (
            <button
              className={`time-slot ${
                selectedTime === slot.time ? 'is-selected' : ''
              }`}
              type="button"
              key={slot.time}
              disabled={!slot.available}
              aria-pressed={selectedTime === slot.time}
              onClick={() => onTimeClick(slot.time)}
            >
              {slot.time}
            </button>
          ))
        )}
      </div>
    </>
  );
}