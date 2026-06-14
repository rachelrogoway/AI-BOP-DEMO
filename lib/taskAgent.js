const DAY_MS = 24 * 60 * 60 * 1000;

function normalizeTask(rawItem) {
  const task = {
    id: rawItem.id,
    name: rawItem.name || 'Untitled task',
    status: 'Unknown',
    owner: 'Unassigned',
    priority: 'Unknown',
    dueDate: null,
    rawColumns: {}
  };

  (rawItem.column_values || []).forEach(column => {
    const title = (column.title || '').toLowerCase();
    const id = (column.id || '').toLowerCase();
    const text = column.text || '';

    if (/status/.test(title) || id === 'status') {
      task.status = text || task.status;
    } else if (/people|person|owner|assignee/.test(title) || /person/.test(id)) {
      task.owner = text || task.owner;
    } else if (/priority/.test(title) || id === 'priority') {
      task.priority = text || task.priority;
    } else if (/due|date|deadline/.test(title) || /date/.test(id)) {
      task.dueDate = text || task.dueDate;
    }

    task.rawColumns[title || id] = text;
  });

  return task;
}

function parseDueDate(dateText) {
  if (!dateText) return null;
  const parsed = new Date(dateText);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function summarizeTasks(rawItems) {
  const tasks = (rawItems || []).map(normalizeTask);
  const summary = {
    tasks,
    countByStatus: {},
    countByOwner: {},
    overdue: [],
    dueSoon: [],
    highPriority: [],
    statusGroups: {},
    ownerGroups: {}
  };
  const today = new Date();
  const cutoff = today.getTime() + 3 * DAY_MS;

  tasks.forEach(task => {
    const statusKey = task.status || 'Unknown';
    const ownerKey = task.owner || 'Unassigned';

    summary.countByStatus[statusKey] = (summary.countByStatus[statusKey] || 0) + 1;
    summary.countByOwner[ownerKey] = (summary.countByOwner[ownerKey] || 0) + 1;

    summary.statusGroups[statusKey] = summary.statusGroups[statusKey] || [];
    summary.statusGroups[statusKey].push(task);

    summary.ownerGroups[ownerKey] = summary.ownerGroups[ownerKey] || [];
    summary.ownerGroups[ownerKey].push(task);

    const due = parseDueDate(task.dueDate);
    if (due) {
      const dueTime = due.getTime();
      if (dueTime < today.getTime()) {
        summary.overdue.push(task);
      } else if (dueTime <= cutoff) {
        summary.dueSoon.push(task);
      }
    }

    if (task.priority.toLowerCase() === 'high') {
      summary.highPriority.push(task);
    }
  });

  summary.overdue.sort((a, b) => parseDueDate(a.dueDate) - parseDueDate(b.dueDate));
  summary.dueSoon.sort((a, b) => parseDueDate(a.dueDate) - parseDueDate(b.dueDate));
  summary.highPriority.sort((a, b) => parseDueDate(a.dueDate || '') - parseDueDate(b.dueDate || ''));

  return summary;
}

function shortTaskLine(task) {
  const dueText = task.dueDate ? ` due ${task.dueDate}` : '';
  return `- ${task.name} [${task.status}] owner=${task.owner} priority=${task.priority}${dueText}`;
}

function formatCounts(counts) {
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([key, count]) => `${key}: ${count}`)
    .join(', ');
}

function formatSummary(summary, boardName = 'Board') {
  const lines = [];
  lines.push(`Task summary for "${boardName}"`);
  lines.push(`Total tasks: ${summary.tasks.length}`);
  lines.push('');

  if (Object.keys(summary.countByStatus).length) {
    lines.push('Status counts:');
    lines.push(`  ${formatCounts(summary.countByStatus)}`);
    lines.push('');
  }

  if (Object.keys(summary.countByOwner).length) {
    lines.push('Owner counts:');
    lines.push(`  ${formatCounts(summary.countByOwner)}`);
    lines.push('');
  }

  if (summary.overdue.length) {
    lines.push(`Overdue tasks (${summary.overdue.length}):`);
    summary.overdue.slice(0, 5).forEach(task => lines.push(`  ${shortTaskLine(task)}`));
    lines.push('');
  }

  if (summary.dueSoon.length) {
    lines.push(`Due soon tasks (${summary.dueSoon.length}):`);
    summary.dueSoon.slice(0, 5).forEach(task => lines.push(`  ${shortTaskLine(task)}`));
    lines.push('');
  }

  if (summary.highPriority.length) {
    lines.push(`High-priority tasks (${summary.highPriority.length}):`);
    summary.highPriority.slice(0, 5).forEach(task => lines.push(`  ${shortTaskLine(task)}`));
    lines.push('');
  }

  if (!summary.overdue.length && !summary.dueSoon.length && !summary.highPriority.length) {
    lines.push('No overdue, due-soon, or high priority tasks were detected from the fetched list.');
    lines.push('');
  }

  lines.push('Summary complete.');
  return lines.join('\n');
}

module.exports = {
  summarizeTasks,
  formatSummary
};
