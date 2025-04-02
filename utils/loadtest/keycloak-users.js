const axios = require('axios');

const KEYCLOAK_SERVER_URL = 'https://idp.staging.mumie.net/auth';
const REALM = 'kantropos-staging';
const ADMIN_USERNAME = '';
const ADMIN_PASSWORD = '';
const CLIENT_ID = 'admin-cli';
const TOTAL_USERS = 100;

async function getAdminAccessToken() {
  const response = await axios.post(
    `${KEYCLOAK_SERVER_URL}/realms/master/protocol/openid-connect/token`,
    new URLSearchParams({
      grant_type: 'password',
      client_id: CLIENT_ID,
      username: ADMIN_USERNAME,
      password: ADMIN_PASSWORD,
    }),
    {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    }
  );

  return response.data.access_token;
}

async function createUser(adminToken, username) {
  const userPayload = {
    username: username,
    enabled: true,
    credentials: [
      {
        type: 'password',
        value: 'password',
        temporary: false,
      },
    ],
  };

  const response = await axios.post(
    `${KEYCLOAK_SERVER_URL}/admin/realms/${REALM}/users`,
    userPayload,
    {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
    }
  );

  if (response.status === 201) {
    console.log(`User ${username} created successfully`);
  } else {
    console.error(`Failed to create user ${username}`, response.status, response.data);
  }
}

async function deleteUser(adminToken, userId, username) {
  const response = await axios.delete(
    `${KEYCLOAK_SERVER_URL}/admin/realms/${REALM}/users/${userId}`,
    {
      headers: {
        Authorization: `Bearer ${adminToken}`,
      },
    }
  );

  if (response.status === 204) {
    console.log(`User ${username} deleted successfully`);
  } else {
    console.error(`Failed to delete user ${username}`, response.status, response.data);
  }
}

async function findUsers(adminToken, username){
  const response = await axios.get(
    `${KEYCLOAK_SERVER_URL}/admin/realms/${REALM}/users?username=${username}`,
    {
      headers: {
        Authorization: `Bearer ${adminToken}`,
      },
    }
  );

  return response.data;
}

async function createUsers() {
  try {
    const adminToken = await getAdminAccessToken();

    for (let i = 1; i <= TOTAL_USERS; i++) {
      const username = `loadtest_${i}`;
      await createUser(adminToken, username);
    }
  } catch (error) {
    console.error('Error:', error.response ? error.response.data : error.message);
  }
}

async function deleteUsers() {
  try {
    const adminToken = await getAdminAccessToken();

    for (let i = 1; i <= TOTAL_USERS; i++) {
      const username = `loadtest_${i}`;
      const users = await findUsers(adminToken, username);

      if (users.length > 0) {
        for (const user of users) {
          await deleteUser(adminToken, user.id, user.username);
        }
      } else {
        console.log(`User ${username} not found`);
      }
    }
  } catch (error) {
    console.error('Error:', error.response ? error.response.data : error.message);
  }
}

createUsers();
