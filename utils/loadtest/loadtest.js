import http from 'k6/http';
import { check, sleep } from 'k6';


const BASE_URL = 'http://localhost:8080';
const KEYCLOAK_URL = 'https://idp.staging.mumie.net/auth/realms/kantropos-staging/protocol/openid-connect/token';
const CLIENT_ID = 'kantropos-webapp';
const TESTUSER_PASSWORD = 'password';
const QUESTION_1 = 'What are the main issues of the Anthropocene on the basis of the articles which we provided? include the references';

export let options = {
  stages: [
    { duration: "1s", target: 50 },
    { duration: "2m", target: 50 },
    { duration: "5s", target: 0 },
  ],
  thresholds: {
    'http_req_duration{endpoint:keycloak}': ['p(99)<1000'], // 99% of keycloak requests must complete below 1.5s
    'http_req_duration{method:POST, endpoint:new}': ['p(99)<30000'], // rag/llm requests must complete below 15s
    'http_req_duration{method:POST, endpoint:continue}': ['p(99)<30000'], // rag/llm requests must complete below 15s
    'http_req_duration{endpoint:postgres}': ['p(99)<10000']
  }
};

function getAccessToken(username) {
  const payload = {
    grant_type: 'password',
    client_id: CLIENT_ID,
    username: username,
    password: TESTUSER_PASSWORD
  }

  const headers = {
    'Content-Type': 'application/x-www-form-urlencoded',
  }

  const keycloakRes = http.post(KEYCLOAK_URL, payload, { headers: headers , tags: { endpoint: 'keycloak' } });
  check(keycloakRes, { 'access token retrieved': (r) => {
      console.log('access token retrieved successfully: ', username)
      return r.status === 200;
    }});

  if (keycloakRes.status !== 200) {
    console.error('Failed to get access token for user: ', username);
    return null;
  }

  return JSON.parse(keycloakRes.body).access_token;
}

export default function () {
  const userIndex = __VU;
  const username = `loadtest_${userIndex}`;


  // get access token
  const accessToken = getAccessToken(username);
  if (!accessToken) {
    console.error('Skipping request due to missing access token')
    return;
  }
  const headers = {
    Authorization: `Bearer ${accessToken}`
  };
  sleep(1);


  // start new dialogue
  const chatPayload = JSON.stringify({
    question: QUESTION_1
  });
  const exchangeRes = http.post(`${BASE_URL}/dialogues`, chatPayload, { headers, tags: { endpoint: 'new' } });
  check(exchangeRes, { 'dialogue started successfully': (response) => {
      console.log(`dialogue started successfully: `, username)
      return response.status === 200;
    }});

  if (exchangeRes.status !== 200) {
    console.error(`Failed to start dialogue for user ${username} with status code ${exchangeRes.status}: `, exchangeRes.body);
    return;
  }
  sleep(1)


  // continue dialogue
  const dialogueId = JSON.parse(exchangeRes.body).dialogueId;
  if (!dialogueId) {
    console.error('Dialogue creation failed, skipping next steps');
    return;
  }
  const nextExchangeRes = http.post(`${BASE_URL}/dialogues/${dialogueId}/exchanges`, chatPayload, { headers, tags: { endpoint: 'continue' } });
  check(nextExchangeRes, { 'dialogue continued successfully': (response) => {
      console.log('dialogue continued successfully: ', username)
      return response.status === 200;
    }}) || console.error(`Failed to continue dialogue for user ${username}: `, nextExchangeRes.body);
  sleep(1)


  // get dialogue
  const dialogueRes = http.get(`${BASE_URL}/dialogues/${dialogueId}`, { headers, tags: { endpoint: 'postgres' } });
  check(dialogueRes, { 'dialogue retrieved successfully': (response) => {
      console.log('dialogue retrieved successfully: ', username)
      return response.status === 200;
    }}) || console.error(`Failed to get dialogue for user ${username}: `, dialogueRes.body);
}
