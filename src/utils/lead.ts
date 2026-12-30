interface Lead {
  name: string;
  phone: string;
  /** З якої форми заявка і все, що ввела людина */
  service: string;
  /** Дата й час дзвінка для окремого стовпчика таблиці. Є лише в запису на демо */
  call?: string;
  /** Де на сторінці натиснули кнопку */
  source: string;
  /** Поле-пастка: у людей воно порожнє */
  website: string;
}

/** Надсилає заявку в Google Apps Script. text/plain, бо з application/json браузер блокує запит через CORS */
export const sendLead = async (endpoint: string, lead: Lead) => {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(lead),
    signal: AbortSignal.timeout(30000),
  });
  // Скрипт завжди відповідає статусом 200, тож успіх видно лише в полі ok
  const { ok, error } = await response.json();
  if (!ok) throw new Error(error);
};
