const fs = require('fs');
const path = require('path');
const { summarizeTasks, formatSummary } = require('./lib/taskAgent');

const csvPath = path.join(__dirname, 'tasks.csv');
if (!fs.existsSync(csvPath)) {
  console.error('tasks.csv not found in project root.');
  process.exit(1);
}

const raw = fs.readFileSync(csvPath, 'utf8').trim().split(/\r?\n/);
if (raw.length <= 1) {
  console.log('No tasks found in CSV.');
  process.exit(0);
}

const rows = raw.slice(1);
const items = rows.map((row, idx) => {
  const line = row.replace(/^"|"$/g, '');
  const parts = line.split(',');
  // Expecting: Department,Task Name,Owner,Status,Priority,Due Date
  const name = parts[1] || `Row ${idx + 1}`;
  const owner = parts[2] || '';
  const status = parts[3] || '';
  const priority = parts[4] || '';
  const due = parts[5] || '';

  return {
    id: String(idx + 1),
    name,
    column_values: [
      { id: 'status', title: 'Status', text: status },
      { id: 'owner', title: 'Owner', text: owner },
      { id: 'priority', title: 'Priority', text: priority },
      { id: 'due', title: 'Due Date', text: due }
    ]
  };
});

const summary = summarizeTasks(items);
console.log(formatSummary(summary, 'Demo WS (CSV)'));
