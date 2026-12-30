interface Lead {
  name: string;
  phone: string;
  /** З якої форми заявка і все, що ввела людина */
  service: string;
  /** Дата й час дзвінка для окремого стовпчика таблиці. Є лише в запису на демо */
  call?: string;
  /** Попередній час (call), якщо людина його змінює: він знову стає вільним */
  replaces?: string;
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
  const { ok, error, taken } = await response.json();
  if (!ok && taken) throw new TakenError(taken);
  if (!ok) throw new Error(error);
};

/** Вибраний час уже зайнятий. taken — усі зайняті початки дзвінків */
export class TakenError extends Error {
  constructor(public taken: number[]) {
    super('taken');
  }
}

/** Зайняті початки дзвінків. Якщо скрипт не відповів, форма працює без них: зайнятий час він відхилить сам */
export const getTaken = async (endpoint: string): Promise<number[]> => {
  try {
    const response = await fetch(endpoint, { signal: AbortSignal.timeout(15000) });
    return (await response.json()).taken ?? [];
  } catch {
    return [];
  }
};
