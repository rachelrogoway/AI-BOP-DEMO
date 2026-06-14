require('dotenv').config();
const { getBoards, getBoardTasks } = require('./lib/monday');
const { summarizeTasks, formatSummary } = require('./lib/taskAgent');

async function main() {
  try {
    const boards = await getBoards(10);
    if (!boards || boards.length === 0) {
      console.log('No boards were found in Monday.');
      return;
    }

    const board = boards[0];
    console.log(`Using board: ${board.name} (id=${board.id})`);

    const { boardName, items } = await getBoardTasks(board.id, 100);
    const summary = summarizeTasks(items);
    console.log(formatSummary(summary, boardName));
  } catch (err) {
    console.error('Error:', err.message || err);
  }
}

main();
