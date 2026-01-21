const express = require('express');
const axios = require('axios');
const app = express();
const PORT = process.env.PORT || 3000;

const BOT_TOKEN = process.env.BOT_TOKEN;
const GUILD_ID = process.env.GUILD_ID;
const ROLE_ID = process.env.ROLE_ID;

app.use(express.json());

app.get('/', (req, res) => {
    res.send('Supreme Legens Auth API is Working!');
});

app.get('/check-auth', async (req, res) => {
    const userAccessToken = req.query.access_token;

    if (!userAccessToken) {
        return res.status(400).json({ authorized: false, error: "Access token missing." });
    }

    try {
        const userResponse = await axios.get('https://discord.com/api/users/@me', {
            headers: { Authorization: `Bearer ${userAccessToken}` }
        });
        const userId = userResponse.data.id;

        const memberResponse = await axios.get(
            `https://discord.com/api/guilds/${GUILD_ID}/members/${userId}`,
            {
                headers: {
                    Authorization: `Bot ${BOT_TOKEN}`,
                    'User-Agent': 'DiscordBot (https://github.com/discord/discord-api-docs, 1.0.0)'
                }
            }
        );

        const roles = memberResponse.data.roles;
        const isAuthorized = roles.includes(ROLE_ID);

        res.json({ authorized: isAuthorized });

    } catch (error) {
        console.error("Error detail:", error.response?.data || error.message);
        res.status(500).json({ authorized: false, error: "An error occurred during the authorization check." });
    }
});

app.listen(PORT, () => {
    console.log(`The server is ready on port ${PORT}!`);
});