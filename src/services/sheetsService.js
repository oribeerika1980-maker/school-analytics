const SPREADSHEET_ID = '1xUe-SaUFlFA3mRkcRJBZS7pkZN_MPD5OyAoao7T4wDk';
const API_KEY = import.meta.env.VITE_GOOGLE_SHEETS_API_KEY;

const MANAGERS = [
  'Арсен Рудавський',
  'Марія Гусєва',
  'Марія Лукій',
  'Єлизавета Андрієнко',
  'Богдана Меженська',
  'Діана Тивонюк',
  'Юлія Каптановська',
];

async function fetchSheet(sheetName, range = 'A:H') {
  const encodedName = encodeURIComponent(sheetName);
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}/values/${encodedName}!${range}?key=${API_KEY}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Sheets API error: ${res.status}`);
  const data = await res.json();
  return data.values || [];
}

export async function fetchRegionalData() {
  const rows = await fetchSheet('Зведена', 'E:H');
  const result = [];
  for (const row of rows) {
    const region = row[0];
    if (!region || region === 'Відмова' || !isNaN(Number(region))) continue;
    result.push({
      region,
      vidmova: Number(row[1]) || 0,
      domovilenist: Number(row[2]) || 0,
      prezentatsii: Number(row[3]) || 0,
      total: (Number(row[1]) || 0) + (Number(row[2]) || 0) + (Number(row[3]) || 0),
    });
  }
  return result;
}

export async function fetchManagerData(managerName) {
  const rows = await fetchSheet(managerName);
  const schools = [];
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row[0] || !row[3]) continue;
    const status = row[4] || '';
    if (!['Проведено презентацію', 'Відмова', 'Домовленість'].includes(status)) continue;
    schools.push({
      date: row[0],
      region: row[1],
      city: row[2],
      school: row[3],
      status,
      director: row[5] || '',
      phone: row[6] || '',
      comment: row[7] || '',
    });
  }
  return schools;
}

export async function fetchAllManagersData() {
  const results = await Promise.all(
    MANAGERS.map(async (name) => {
      try {
        const schools = await fetchManagerData(name);
        return { name, schools };
      } catch {
        return { name, schools: [] };
      }
    })
  );
  return results;
}

export async function fetchDashboardStats() {
  const [regional, managers] = await Promise.all([
    fetchRegionalData(),
    fetchAllManagersData(),
  ]);

  const totalSchools = regional.reduce((s, r) => s + r.total, 0);
  const totalPresentations = regional.reduce((s, r) => s + r.prezentatsii, 0);
  const totalAgreements = regional.reduce((s, r) => s + r.domovilenist, 0);
  const totalRefusals = regional.reduce((s, r) => s + r.vidmova, 0);
  const conversion = totalPresentations > 0
    ? ((totalAgreements / totalPresentations) * 100).toFixed(1)
    : 0;

  const managerStats = managers.map(({ name, schools }) => ({
    name,
    total: schools.length,
    presentations: schools.filter(s => s.status === 'Проведено презентацію').length,
    agreements: schools.filter(s => s.status === 'Домовленість').length,
    refusals: schools.filter(s => s.status === 'Відмова').length,
  }));

  return {
    totalSchools,
    totalPresentations,
    totalAgreements,
    totalRefusals,
    conversion,
    regional,
    managerStats,
  };
}

export { MANAGERS };
