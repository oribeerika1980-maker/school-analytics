# 📊 Аналітика Шкіл України

## 🚀 ІНСТРУКЦІЯ ПО РОЗГОРТАННЮ

Це повне рішення для відстеження роботи менеджерів по школам України.

---

## 📋 ЧАСТИНА 1: ВСТАНОВЛЕННЯ GOOGLE APPS SCRIPT

### Крок 1️⃣ - Відкрити Google Sheets
1. Перейти на: https://docs.google.com/spreadsheets/d/1xUe-SaUFlFA3mRkcRJBZS7pkZN_MPD5OyAoao7T4wDk/edit
2. Нажати: **Розширення** → **Apps Script**

### Крок 2️⃣ - Вставити код
1. Видалити весь код по замовчуванню
2. Скопіювати весь контент з файлу `appsscript.gs`
3. Вставити в редактор Apps Script
4. Натиснути **Ctrl+S** для збереження
5. Назвати проект: `School Analytics Sync`

### Крок 3️⃣ - Встановити тригер
1. Натиснути на **Тригери** (лівий сайдбар)
2. Натиснути **Додати тригер** (внизу праворуч)
3. Налаштування:
   - **Функція для запуску**: `syncManagerData`
   - **Тип подій**: **Таймер на основі часу**
   - **Інтервал часу**: **Щогодини**
   - Натиснути **Зберегти**

### Крок 4️⃣ - Тестування
1. Натиснути на **Функція** → виберіть `testSync`
2. Натиснути ▶️ **Запустити**
3. Дозволити доступ (нажмете на "Просмотреть права доступа")
4. Перейти на Google Sheets та проверити лист **DASHBOARD_DATA** (повинен з'явитися зі статистикою)

✅ **Готово! Google Apps Script встановлено.**

---

## 💻 ЧАСТИНА 2: РОЗРОБКА REACT ДОДАТКА

### Системні вимоги
- **Node.js 16+** (завантажити з https://nodejs.org/)
- **Git** (для GitHub)
- **Vercel аккаунт** (безплатно на vercel.com)

### Крок 1️⃣ - Клонування проекту
```bash
cd /home/claude/school-analytics
npm install
```

### Крок 2️⃣ - Тестування локально
```bash
npm run dev
```
Відкрити: http://localhost:3000

Повинна з'явитися:
- 📊 Дашборд з метриками
- 🗺️ Карта України
- 👥 Рейтинг менеджерів (7 осіб)
- 🏛️ Статистика по регіонам

### Крок 3️⃣ - Підключення до справжніх даних
В файлі `src/App.jsx`, функція `fetchData()`:

**Змінити з mock на справжні дані:**

```javascript
// Замінити це:
const mockData = generateMockData();
setData(mockData);

// На це (коли Google Sheets дані готові):
const SHEET_ID = 'DASHBOARD_DATA';
const response = await axios.get(
  `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}/values/${SHEET_ID}?key=YOUR_API_KEY`
);
```

Або використовувати Google Sheets як CSV:
```javascript
const EXPORT_URL = 'https://docs.google.com/spreadsheets/d/1xUe-SaUFlFA3mRkcRJBZS7pkZN_MPD5OyAoao7T4wDk/export?format=csv&gid=0';
const response = await axios.get(EXPORT_URL);
```

---

## ☁️ ЧАСТИНА 3: РОЗГОРТАННЯ НА VERCEL

### Крок 1️⃣ - Запустити GitHub репозиторій
```bash
git init
git add .
git commit -m "Initial commit: School Analytics Platform"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/school-analytics.git
git push -u origin main
```

### Крок 2️⃣ - Підключити Vercel
1. Перейти на https://vercel.com
2. Нажати **New Project**
3. Нажати **Import Git Repository**
4. Вставити: `https://github.com/YOUR_USERNAME/school-analytics.git`
5. Натиснути **Import**

### Крок 3️⃣ - Налаштування Vercel
**Build Settings:**
- **Framework Preset**: React
- **Build Command**: `npm run build`
- **Output Directory**: `dist`

**Environment Variables** (якщо потрібно):
- `VITE_SHEET_ID` = `1xUe-SaUFlFA3mRkcRJBZS7pkZN_MPD5OyAoao7T4wDk`

Натиснути **Deploy**

### ✅ Готово!
**Ваш сайт буде доступний за адресою:**
```
https://school-analytics-[random].vercel.app
```

---

## 🔄 АВТОМАТИЧНА СИНХРОНІЗАЦІЯ

### Як це працює:
1. **Менеджери заповнюють дані** в Google Sheets (листи з їхніми іменами)
2. **Google Apps Script щогодини синхронізує** дані у лист **DASHBOARD_DATA**
3. **React додаток** читає дані з **DASHBOARD_DATA** та показує на карті

### Частота оновлення:
- **Google Apps Script**: Щогодини (можна змінити в тригері)
- **React додаток**: Щогодини (встановлено в коді)

---

## 📊 СТРУКТУРА ДАНИХ

### Входящі дані (від менеджерів):
```
Дата | Область | Місто | Школа | Статус | ПІП Директора | Номер | Коментар
```

**Статуси:**
- `Проведено презентацію` ✅
- `Домовленість` 🤝
- `Відмова` ❌

### Експортні дані (DASHBOARD_DATA):
```json
{
  "timestamp": "2026-04-28T10:30:00Z",
  "regions": [
    {
      "oblast": "Дніпропетровська",
      "Проведено презентацію": 74,
      "Домовленість": 12,
      "Відмова": 8,
      "total": 94
    }
  ],
  "managers": [
    {
      "manager": "Арсен Рудавський",
      "Проведено презентацію": 45,
      "conversionRate": "72.6%",
      "agreementRate": "19.4%"
    }
  ]
}
```

---

## 🎨 КАСТОМІЗАЦІЯ

### Змінити кольори:
В файлах `.css` (App.css, ManagerRatings.css та ін.):
```css
--primary: #667eea;
--success: #10b981;
--info: #3b82f6;
--danger: #ef4444;
```

### Змінити назву сайту:
1. В `index.html`: `<title>Аналітика Шкіл України</title>`
2. В `src/App.jsx`: `<h1>📊 Аналітика Шкіл України</h1>`

### Додати/видалити менеджерів:
В `src/App.jsx`, функція `generateMockData()`, змініть масив managers.

---

## 🐛 РОЗВ'ЯЗАННЯ ПРОБЛЕМ

### Проблема: "Лист DASHBOARD_DATA не знайдено"
**Рішення:** Запустіть `testSync()` в Apps Script. Лист буде автоматично створено.

### Проблема: "Дані не оновлюються"
**Рішення:** 
1. Перевірте, що тригер встановлено
2. Перейдіть на **Виконання** в Apps Script, щоб бачити логи
3. Переконайтеся, що на листах менеджерів є дані

### Проблема: "Vercel показує помилку білої сторінки"
**Рішення:**
1. Перевірте `npm run build` локально
2. Перевірте логи в Vercel → Deployments → View Build Logs
3. Переконайтеся, що всі залежності встановлені

### Проблема: "Карта показує неправильні кольори"
**Рішення:** 
1. Перевірте, що функція `getRegionColor()` правильно читає дані
2. Відкрийте DevTools (F12) → Console, щоб бачити помилки

---

## 📈 НАСТУПНІ КРОКИ

### Рівень 2:
- [ ] Додати авторизацію менеджерів
- [ ] Добавити редагування даних з веб-додатка
- [ ] Експорт звітів (PDF, Excel)
- [ ] Сповіщення про важливі дерухи
- [ ] Темна тема (Dark Mode)

### Рівень 3:
- [ ] Базу даних (PostgreSQL або Firebase)
- [ ] API бекенд (Node.js / Python)
- [ ] Мобільний додаток
- [ ] Прогнозування тренців (ML)

---

## 📞 КОНТАКТИ / ПІДТРИМКА

Якщо виникли проблеми:
1. Перевірте логи в **Apps Script** → **Виконання**
2. Перевірте логи в **Vercel** → **Function Logs**
3. Відкрийте DevTools у браузері (F12) → Console

---

## 📄 ЛІЦЕНЗІЯ

Цей проект створено для внутрішнього використання. Вільно змінювати та розширювати.

---

**Успіху! 🚀**
