require('dotenv').config();
const axios = require('axios');

const MONDAY_API = 'https://api.monday.com/v2';

function getToken() {
  const t = process.env.MONDAY_API_TOKEN;
  if (!t) throw new Error('MONDAY_API_TOKEN is not set. Copy .env.example to .env and add your token.');
  return t;
}

async function callMonday(query, variables) {
  const token = getToken();
  const resp = await axios.post(
    MONDAY_API,
    { query, variables },
    {
      headers: {
        Authorization: token,
        'Content-Type': 'application/json'
      }
    }
  );
  if (resp.data && resp.data.errors) throw new Error(JSON.stringify(resp.data.errors));
  return resp.data.data;
}

async function getBoards(limit = 10) {
  const query = `query ($limit:Int){ boards(limit:$limit) { id name } }`;
  const data = await callMonday(query, { limit });
  return data.boards;
}

async function getBoardTasks(boardId, limit = 50) {
  const query = `query ($boardId:[ID!]!, $limit:Int!) {
    boards(ids:$boardId) {
      id
      name
      groups {
        id
        title
        items(limit:$limit) {
          id
          name
          column_values {
            id
            title
            text
            value
          }
        }
      }
    }
  }`;

  const data = await callMonday(query, { boardId: [boardId], limit });
  const board = data.boards && data.boards[0];
  if (!board) throw new Error(`Board not found: ${boardId}`);

  // Aggregate items across groups; keep up to `limit` items total
  const groups = board.groups || [];
  const items = [];
  for (const g of groups) {
    if (g.items && g.items.length) {
      for (const it of g.items) {
        items.push(it);
        if (items.length >= limit) break;
      }
    }
    if (items.length >= limit) break;
  }

  return { boardId: board.id, boardName: board.name, items };
}

module.exports = { callMonday, getBoards, getBoardTasks };
