const STORAGE_KEY = "eyewear_records_v1";

const form = document.getElementById("recordForm");
const table = document.getElementById("recordTable");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const olderThanInput = document.getElementById("olderThan");

const readRecords = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
};

const writeRecords = (records) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
};

const yearsSince = (isoDate) => {
  const now = new Date();
  const exam = new Date(isoDate);
  if (Number.isNaN(exam.getTime())) return 0;
  return (now - exam) / (1000 * 60 * 60 * 24 * 365.25);
};

const formatPower = (sph, cyl, axis, va) => {
  return `${sph ?? "-"}/${cyl ?? "-"}/${axis ?? "-"}${va ? ` (${va})` : ""}`;
};

const render = () => {
  const query = searchInput.value.trim().toLowerCase();
  const olderThan = Number(olderThanInput.value || 0);
  const records = readRecords();

  const filtered = records
    .filter((record) => {
      const matchesText =
        record.name.toLowerCase().includes(query) ||
        record.phone.toLowerCase().includes(query);
      const matchesAge = olderThan ? yearsSince(record.examDate) >= olderThan : true;
      return matchesText && matchesAge;
    })
    .sort((a, b) => new Date(b.examDate) - new Date(a.examDate));

  table.innerHTML = "";

  filtered.forEach((record) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${record.name} <br><small>Age: ${record.age || "-"}</small></td>
      <td>${record.phone}</td>
      <td>${record.examDate}</td>
      <td>${formatPower(record.odSph, record.odCyl, record.odAxis, record.odVa)}</td>
      <td>${formatPower(record.osSph, record.osCyl, record.osAxis, record.osVa)}</td>
      <td>${record.notes || "-"}</td>
      <td><button class="delete" data-id="${record.id}">Delete</button></td>
    `;
    table.appendChild(row);
  });

  emptyState.style.display = filtered.length ? "none" : "block";
};

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);

  const record = {
    id: crypto.randomUUID(),
    name: data.get("name") || document.getElementById("name").value.trim(),
    phone: data.get("phone") || document.getElementById("phone").value.trim(),
    age: document.getElementById("age").value,
    examDate: document.getElementById("examDate").value,
    odSph: document.getElementById("odSph").value,
    odCyl: document.getElementById("odCyl").value,
    odAxis: document.getElementById("odAxis").value,
    odVa: document.getElementById("odVa").value,
    osSph: document.getElementById("osSph").value,
    osCyl: document.getElementById("osCyl").value,
    osAxis: document.getElementById("osAxis").value,
    osVa: document.getElementById("osVa").value,
    notes: document.getElementById("notes").value.trim(),
  };

  if (!record.name || !record.phone || !record.examDate || !record.odSph || !record.osSph) {
    alert("Please fill required fields.");
    return;
  }

  const records = readRecords();
  records.push(record);
  writeRecords(records);
  form.reset();
  render();
});

table.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLButtonElement)) return;
  const id = target.dataset.id;
  if (!id) return;

  const remaining = readRecords().filter((record) => record.id !== id);
  writeRecords(remaining);
  render();
});

searchInput.addEventListener("input", render);
olderThanInput.addEventListener("input", render);

render();
