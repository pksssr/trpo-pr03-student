// Собственный JavaScript панели.
// Bootstrap JS (подключён в index.html) отвечает за работу компонентов,
// а этот файл добавляет логику самой страницы.

document.addEventListener('DOMContentLoaded', () => {
  // ----- Элементы страницы -----
  const modalEl = document.getElementById('newRecordModal');
  const form = document.getElementById('recordForm');
  const nameInput = document.getElementById('recordName');
  const statusSelect = document.getElementById('recordStatus');
  const tableBody = document.getElementById('tableBody');
  const emptyRow = document.getElementById('emptyRow');
  const searchInput = document.getElementById('tableSearch');
  const compactSwitch = document.getElementById('compactSwitch');
  const compactLabel = document.getElementById('compactLabel');
  const actionsTable = document.getElementById('actionsTable');
  const requestsValue = document.getElementById('requestsValue');

  // Цвет бейджа для каждого статуса (классы Bootstrap)
  const STATUS_CLASSES = {
    'В работе': 'text-bg-primary',
    'Готово': 'text-bg-success',
    'Новая': 'text-bg-secondary',
  };

  // ----- Вспомогательные функции -----

  // Показывает toast. Компонент получаем программно через Bootstrap API.
  function showToast(id) {
    const toastEl = document.getElementById(id);
    bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 3500 }).show();
  }

  // Клиентская валидация поля: минимум 3 символа без пробелов по краям.
  // При ошибке добавляется is-invalid, при успехе is-valid.
  function validateName() {
    const isValid = nameInput.value.trim().length >= 3;
    nameInput.classList.toggle('is-valid', isValid);
    nameInput.classList.toggle('is-invalid', !isValid);
    return isValid;
  }

  // Добавляет новую строку в таблицу
  function addRow(name, status) {
    const number = tableBody.querySelectorAll('tr[data-row]').length + 1;

    const row = document.createElement('tr');
    row.setAttribute('data-row', '');

    const th = document.createElement('th');
    th.scope = 'row';
    th.textContent = number;

    const tdName = document.createElement('td');
    tdName.textContent = name;

    const tdStatus = document.createElement('td');
    const badge = document.createElement('span');
    badge.className = 'badge ' + (STATUS_CLASSES[status] || 'text-bg-secondary');
    badge.textContent = status;
    tdStatus.appendChild(badge);

    row.append(th, tdName, tdStatus);
    tableBody.insertBefore(row, emptyRow);
  }

  // Скрывает строки, которые не подходят под поисковый запрос
  function applyFilter() {
    const query = searchInput.value.trim().toLowerCase();
    let visible = 0;
    tableBody.querySelectorAll('tr[data-row]').forEach((row) => {
      const match = row.textContent.toLowerCase().includes(query);
      row.classList.toggle('d-none', !match);
      if (match) visible += 1;
    });
    emptyRow.classList.toggle('d-none', visible > 0);
  }

  // ----- Обработчик 1: отправка формы в modal -----
  form.addEventListener('submit', (event) => {
    event.preventDefault();

    if (!validateName()) {
      showToast('toastWarning');
      return;
    }

    addRow(nameInput.value.trim(), statusSelect.value);
    applyFilter();

    // Обновляем счётчик «Заявки»
    requestsValue.textContent = Number(requestsValue.textContent) + 1;

    // Закрываем modal программно
    bootstrap.Modal.getOrCreateInstance(modalEl).hide();
    showToast('toastSuccess');
  });

  // ----- Обработчик 2: проверка поля при вводе -----
  nameInput.addEventListener('input', validateName);

  // ----- Обработчик 3: переключатель компактного режима таблицы -----
  compactSwitch.addEventListener('change', () => {
    actionsTable.classList.toggle('table-sm', compactSwitch.checked);
    compactLabel.textContent = 'Компактный режим: ' + (compactSwitch.checked ? 'вкл' : 'выкл');
  });

  // ----- Обработчик 4: поиск по таблице -----
  searchInput.addEventListener('input', applyFilter);

  // ----- Обработчик 5: сброс формы после закрытия modal (событие Bootstrap) -----
  modalEl.addEventListener('hidden.bs.modal', () => {
    form.reset();
    nameInput.classList.remove('is-valid', 'is-invalid');
  });
});
