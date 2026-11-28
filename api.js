export async function fetchToday() {
  const response = await fetch('/api/booking/today');

  if (!response.ok) {
    throw new Error(`Ошибка загрузки текущей даты (${response.status})`);
  }

  return response.json();
}

export async function fetchSlots(date) {
  const day = date instanceof Date ? date.getDate() : date.day;
  const month = date instanceof Date ? date.getMonth() : date.month;
  const year = date instanceof Date ? date.getFullYear() : date.year;

  const params = new URLSearchParams({
    day: String(day),
    month: String(month),
    year: String(year)
  });

  const response = await fetch(`/api/slots?${params.toString()}`);

  if (!response.ok) {
    throw new Error(`Ошибка загрузки слотов (${response.status})`);
  }

  return response.json();
}