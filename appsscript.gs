/**
 * Google Apps Script для синхронізації даних менеджерів
 * Запускається щогодини та оновлює дашборд
 */

// ============================================================
// КОНФІГУРАЦІЯ
// ============================================================

const CONFIG = {
  // Нова таблиця менеджерів
  MANAGERS_SHEET_ID: "1xUe-SaUFlFA3mRkcRJBZS7pkZN_MPD5OyAoao7T4wDk",
  
  // Вкладки менеджерів (точні назви)
  MANAGERS: [
    "Арсен Рудавський",
    "Марія Гусєва",
    "Марія Лукій",
    "Єлизавета Андрієнко",
    "Богдана Меженська",
    "Діана Тивонюк",
    "Юлія Каптановська"
  ],
  
  // База шкіл
  BASE_SCHOOLS_ID: "1lH7RSlBrZRrsp114mebREcTKOmHqjdVNOpRVOc_qQoU",
  BASE_SCHOOLS_SHEET: "Мастер-аркуш",
  
  // Зведена таблиця результатів
  SUMMARY_SHEET: "DASHBOARD_DATA",
  
  // Колони менеджерських даних
  COLUMNS: {
    DATE: 0,
    OBLAST: 1,
    CITY: 2,
    SCHOOL: 3,
    STATUS: 4,
    DIRECTOR: 5,
    PHONE: 6,
    COMMENT: 7
  },
  
  // Статуси
  STATUSES: {
    PRESENTATION: "Проведено презентацію",
    REFUSAL: "Відмова",
    AGREEMENT: "Домовленість"
  }
};

// ============================================================
// ОСНОВНА ФУНКЦІЯ (Запуск щогодини)
// ============================================================

function syncManagerData() {
  try {
    console.log("🔄 Починається синхронізація даних менеджерів...");
    
    const managersSpreadsheet = SpreadsheetApp.openById(CONFIG.MANAGERS_SHEET_ID);
    const baseSchoolsSpreadsheet = SpreadsheetApp.openById(CONFIG.BASE_SCHOOLS_ID);
    
    // Читаємо дані з усіх менеджерів
    const allManagerData = readAllManagersData(managersSpreadsheet);
    
    // Агрегуємо по регіонам
    const aggregatedData = aggregateByRegion(allManagerData);
    
    // Генеруємо метрики по менеджерам
    const managerMetrics = calculateManagerMetrics(allManagerData);
    
    // Записуємо результати в зведену таблицю
    writeSummaryData(managersSpreadsheet, aggregatedData, managerMetrics);
    
    console.log("✅ Синхронізація завершена успішно!");
    
  } catch (error) {
    console.error("❌ Помилка при синхронізації:", error);
    sendErrorNotification(error);
  }
}

// ============================================================
// ЧИТАННЯ ДАНИХ ВІД МЕНЕДЖЕРІВ
// ============================================================

function readAllManagersData(spreadsheet) {
  const allData = [];
  
  CONFIG.MANAGERS.forEach(managerName => {
    try {
      const sheet = spreadsheet.getSheetByName(managerName);
      if (!sheet) {
        console.warn(`⚠️ Лист менеджера "${managerName}" не знайдено`);
        return;
      }
      
      const data = sheet.getDataRange().getValues();
      const headers = data[0];
      
      // Пропускаємо заголовок (перший рядок)
      for (let i = 1; i < data.length; i++) {
        const row = data[i];
        
        // Пропускаємо порожні рядки
        if (!row[CONFIG.COLUMNS.OBLAST] || !row[CONFIG.COLUMNS.SCHOOL]) {
          continue;
        }
        
        allData.push({
          manager: managerName,
          date: row[CONFIG.COLUMNS.DATE],
          oblast: normalizeOblast(row[CONFIG.COLUMNS.OBLAST]),
          city: row[CONFIG.COLUMNS.CITY],
          school: row[CONFIG.COLUMNS.SCHOOL],
          status: row[CONFIG.COLUMNS.STATUS],
          director: row[CONFIG.COLUMNS.DIRECTOR],
          phone: row[CONFIG.COLUMNS.PHONE],
          comment: row[CONFIG.COLUMNS.COMMENT]
        });
      }
    } catch (error) {
      console.warn(`⚠️ Помилка при читанні листа "${managerName}":`, error);
    }
  });
  
  return allData;
}

// ============================================================
// НОРМАЛІЗАЦІЯ НАЗВ ОБЛАСТЕЙ
// ============================================================

function normalizeOblast(oblast) {
  if (!oblast) return oblast;
  
  const map = {
    "Волинська": ["Волинська", "Волинська область", "Волинська обл."],
    "Дніпропетровська": ["Дніпропетровська", "Дніпропетровська область", "Дніпроп. область"],
    "Донецька": ["Донецька", "Донецька область"],
    "Житомирська": ["Житомирська", "Житомирська область"],
    "Закарпатська": ["Закарпатська", "Закарпатська область"],
    "Запорізька": ["Запорізька", "Запорізька область"],
    "Івано-Франківська": ["Івано-Франківська", "Івано-Франківська область"],
    "Київська": ["Київська", "Київська область", "Київська обл."],
    "м. Київ": ["м. Київ", "Київ", "К-на"],
    "Кіровоградська": ["Кіровоградська", "Кіровоградська область", "Кір. область"],
    "Лугацька": ["Луганська", "Луганська область"],
    "Львівська": ["Львівська", "Львівська область", "Львівська обл."],
    "Миколаївська": ["Миколаївська", "Миколаївська область"],
    "Одеська": ["Одеська", "Одеська область", "Одеська обл."],
    "Полтавська": ["Полтавська", "Полтавська область"],
    "Рівненська": ["Рівненська", "Рівненська область"],
    "Сумська": ["Сумська", "Сумська область"],
    "Тернопільська": ["Тернопільська", "Тернопільська область", "Терн. область", "Тернопільська обл."],
    "Харківська": ["Харківська", "Харківська область", "Харк. область"],
    "Херсонська": ["Херсонська", "Херсонська область"],
    "Хмельницька": ["Хмельницька", "Хмельницька область"],
    "Черкаська": ["Черкаська", "Черкаська область"],
    "Чернівецька": ["Чернівецька", "Чернівецька область", "Чернів. область"],
    "Чернігівська": ["Чернігівська", "Чернігівська область"]
  };
  
  for (const [canonical, variants] of Object.entries(map)) {
    if (variants.some(v => v.toLowerCase() === oblast.toLowerCase())) {
      return canonical;
    }
  }
  
  return oblast.trim();
}

// ============================================================
// АГРЕГУВАННЯ ПО РЕГІОНАМ
// ============================================================

function aggregateByRegion(data) {
  const regionMap = {};
  
  data.forEach(record => {
    const oblast = record.oblast;
    
    if (!regionMap[oblast]) {
      regionMap[oblast] = {
        oblast: oblast,
        [CONFIG.STATUSES.PRESENTATION]: 0,
        [CONFIG.STATUSES.REFUSAL]: 0,
        [CONFIG.STATUSES.AGREEMENT]: 0,
        total: 0,
        schools: [],
        lastUpdated: new Date()
      };
    }
    
    const region = regionMap[oblast];
    
    // Лічимо за статусом
    if (record.status === CONFIG.STATUSES.PRESENTATION) {
      region[CONFIG.STATUSES.PRESENTATION]++;
    } else if (record.status === CONFIG.STATUSES.REFUSAL) {
      region[CONFIG.STATUSES.REFUSAL]++;
    } else if (record.status === CONFIG.STATUSES.AGREEMENT) {
      region[CONFIG.STATUSES.AGREEMENT]++;
    }
    
    region.total++;
    region.schools.push({
      name: record.school,
      city: record.city,
      status: record.status,
      manager: record.manager,
      date: record.date
    });
  });
  
  return Object.values(regionMap);
}

// ============================================================
// МЕТРИКИ ПО МЕНЕДЖЕРАМ
// ============================================================

function calculateManagerMetrics(data) {
  const managerMap = {};
  
  CONFIG.MANAGERS.forEach(manager => {
    managerMap[manager] = {
      manager: manager,
      [CONFIG.STATUSES.PRESENTATION]: 0,
      [CONFIG.STATUSES.REFUSAL]: 0,
      [CONFIG.STATUSES.AGREEMENT]: 0,
      total: 0,
      oblentas: new Set()
    };
  });
  
  data.forEach(record => {
    if (managerMap[record.manager]) {
      const metrics = managerMap[record.manager];
      
      if (record.status === CONFIG.STATUSES.PRESENTATION) {
        metrics[CONFIG.STATUSES.PRESENTATION]++;
      } else if (record.status === CONFIG.STATUSES.REFUSAL) {
        metrics[CONFIG.STATUSES.REFUSAL]++;
      } else if (record.status === CONFIG.STATUSES.AGREEMENT) {
        metrics[CONFIG.STATUSES.AGREEMENT]++;
      }
      
      metrics.total++;
      metrics.oblentas.add(record.oblast);
    }
  });
  
  // Конвертуємо Set в array та додаємо рейтинг
  return Object.values(managerMap)
    .map(m => ({
      ...m,
      oblentas: Array.from(m.oblentas),
      conversionRate: m.total > 0 ? 
        ((m[CONFIG.STATUSES.PRESENTATION] / m.total) * 100).toFixed(1) : 0,
      agreementRate: m.total > 0 ? 
        ((m[CONFIG.STATUSES.AGREEMENT] / m.total) * 100).toFixed(1) : 0
    }))
    .sort((a, b) => b[CONFIG.STATUSES.PRESENTATION] - a[CONFIG.STATUSES.PRESENTATION]);
}

// ============================================================
// ЗАПИС РЕЗУЛЬТАТІВ
// ============================================================

function writeSummaryData(spreadsheet, regionData, managerMetrics) {
  // Отримуємо або створюємо лист для результатів
  let summarySheet = spreadsheet.getSheetByName(CONFIG.SUMMARY_SHEET);
  if (!summarySheet) {
    summarySheet = spreadsheet.insertSheet(CONFIG.SUMMARY_SHEET);
  } else {
    // Очищуємо старі дані
    summarySheet.clear();
  }
  
  // ========== РЕГІОНИ ==========
  summarySheet.appendRow(["РЕГІОНАЛЬНІ РЕЗУЛЬТАТИ"]);
  summarySheet.appendRow([]);
  summarySheet.appendRow([
    "Область",
    "Проведено презентацій",
    "Домовленості",
    "Відмови",
    "Всього шкіл"
  ]);
  
  regionData.forEach(region => {
    summarySheet.appendRow([
      region.oblast,
      region[CONFIG.STATUSES.PRESENTATION],
      region[CONFIG.STATUSES.AGREEMENT],
      region[CONFIG.STATUSES.REFUSAL],
      region.total
    ]);
  });
  
  // ========== МЕНЕДЖЕРИ ==========
  summarySheet.appendRow([]);
  summarySheet.appendRow(["МЕТРИКИ МЕНЕДЖЕРІВ"]);
  summarySheet.appendRow([]);
  summarySheet.appendRow([
    "Менеджер",
    "Презентацій",
    "Домовленостей",
    "Відмов",
    "Всього",
    "% Конверсії",
    "% Домовленостей",
    "Регіонів"
  ]);
  
  managerMetrics.forEach(metric => {
    summarySheet.appendRow([
      metric.manager,
      metric[CONFIG.STATUSES.PRESENTATION],
      metric[CONFIG.STATUSES.AGREEMENT],
      metric[CONFIG.STATUSES.REFUSAL],
      metric.total,
      metric.conversionRate + "%",
      metric.agreementRate + "%",
      metric.oblentas.length
    ]);
  });
  
  // ========== JSON для React ==========
  summarySheet.appendRow([]);
  summarySheet.appendRow(["JSON_EXPORT"]);
  summarySheet.appendRow([JSON.stringify({
    timestamp: new Date().toISOString(),
    regions: regionData,
    managers: managerMetrics
  }, null, 2)]);
  
  console.log("✅ Дані записані в лист DASHBOARD_DATA");
}

// ============================================================
// СПОВІЩЕННЯ ПРО ПОМИЛКИ
// ============================================================

function sendErrorNotification(error) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const subject = "❌ Помилка синхронізації школ";
  const body = `Помилка: ${error.message}\n\nСтек: ${error.stack}`;
  
  GmailApp.sendEmail(
    Session.getEffectiveUser().getEmail(),
    subject,
    body
  );
}

// ============================================================
// УСТАНОВКА РОЗПИСУ (Запускати щогодини)
// ============================================================

function installTrigger() {
  // Видаляємо старі тригери
  const triggers = ScriptApp.getProjectTriggers();
  triggers.forEach(trigger => {
    ScriptApp.deleteTrigger(trigger);
  });
  
  // Встановлюємо новий тригер (щогодини)
  ScriptApp.newTrigger("syncManagerData")
    .timeBased()
    .everyHours(1)
    .create();
  
  console.log("✅ Тригер встановлено: синхронізація щогодини");
}

// Запустити один раз для тестування
function testSync() {
  syncManagerData();
}
