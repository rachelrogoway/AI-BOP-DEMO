require('dotenv').config();
const { getBoards } = require('./lib/monday');

async function main() {
  try {
    const boards = await getBoards(10);
    console.log('Boards:', boards);
  } catch (err) {
    console.error('Error:', err.message || err);
  }
}

main();
