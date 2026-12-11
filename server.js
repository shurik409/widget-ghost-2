const { createHmac } = require('node:crypto');
const path = require('node:path');
const express = require('express');

const apiBase = 'https://ttlivewebapi.fxopen.net:8443';
const symbol = '[A-Za-z0-9][A-Za-z0-9._-]{0,31}';
const marketDataPath = new RegExp(
    '^/api/v1/(?:symbol(?:/' + symbol + '(?:%2520' + symbol + '){0,30})?' +
    '|level2/' + symbol + '\\?depth=\\d{1,3}' +
    '|quotehistory/' + symbol + '/ticks\\?timestamp=\\d{13}&count=\\d{1,3})$'
);

function createApp({ id, key, secret }) {
    const app = express();

    app.use('/api/v1', async (req, res) => {
        if (req.method !== 'GET' || !marketDataPath.test(req.originalUrl)) {
            return res.sendStatus(404);
        }

        const url = apiBase + req.originalUrl;
        const timestamp = Date.now();
        const signature = createHmac('sha256', secret)
            .update(timestamp + id + key + 'GET' + url)
            .digest('base64');

        try {
            const response = await fetch(url, {
                headers: {
                    accept: 'application/json',
                    authorization: `HMAC ${id}:${key}:${timestamp}:${signature}`
                },
                redirect: 'error',
                signal: AbortSignal.timeout(10000)
            });

            if (!response.ok) return res.sendStatus(502);
            return res.json(await response.json());
        } catch {
            return res.sendStatus(502);
        }
    });

    app.use(express.static(path.join(__dirname, 'build')));
    return app;
}

if (require.main === module) {
    const { FXOPEN_API_ID: id, FXOPEN_API_KEY: key, FXOPEN_API_SECRET: secret } = process.env;
    if (!id || !key || !secret) {
        throw new Error('FXOPEN_API_ID, FXOPEN_API_KEY, and FXOPEN_API_SECRET are required');
    }
    createApp({ id, key, secret }).listen(process.env.PORT || 3001);
}

module.exports = createApp;
