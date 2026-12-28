// Блок, який гортається вбік, має отримувати фокус з клавіатури, але лише поки в ньому є що гортати
const observer = new ResizeObserver((entries) =>
  entries.forEach(({ target }) => {
    if (target.scrollWidth > target.clientWidth) target.setAttribute('tabindex', '0');
    else target.removeAttribute('tabindex');
  }),
);

document.querySelectorAll('[data-scrollable]').forEach((el) => observer.observe(el));
