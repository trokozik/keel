/** Від 7 до 15 цифр; дозволені +, пробіли, дужки, крапки й дефіси */
export const isPhone = (value: string) => /^\+?[\d\s().-]+$/.test(value) && /^\d{7,15}$/.test(value.replace(/\D/g, ''));
