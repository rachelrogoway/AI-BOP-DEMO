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

module.exports = { callMonday, getBoards };
