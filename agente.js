const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const axios = require('axios');

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        headless: false, 
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-extensions',
            '--disable-dev-shm-usage',
            '--disable-accelerated-2d-canvas',
            '--no-first-run',
            '--no-zygote',
            '--disable-gpu'
        ],
    },
    // Forzamos una versión de WhatsApp Web estable
    webVersionCache: {
        type: 'remote',
        remotePath: 'https://raw.githubusercontent.com/wppconnect-team/wa-version/main/html/2.2412.54.html',
    }
});

client.on('qr', qr => {
    qrcode.generate(qr, {small: true});
    console.log('Escanea el QR con tu WhatsApp:');
});

client.on('ready', () => {
    console.log('¡Agente Gemma 3:1b conectado!');
});

client.on('message', async msg => {
    if (msg.from.includes('@g.us')) return; // Ignorar grupos

    try {
        // Usamos /api/chat que es más robusto
        const response = await axios.post('http://localhost:11434/api/chat', {
            model: 'gemma3:1b', // <--- NOMBRE EXACTO DE TU LISTA
            messages: [
                { 
                    role: 'system', 
                    content: 'Eres un asistente de WhatsApp breve, amable y usas emojis.' 
                },
                { 
                    role: 'user', 
                    content: msg.body 
                }
            ],
            stream: false
        });

        // En /api/chat la respuesta está en: data.message.content
        const reply = response.data.message.content;
        
        await msg.reply(reply);
        console.log(`Respondido a ${msg.from}: ${reply}`);

    } catch (error) {
        console.error('Error:', error.response ? error.response.status : error.message);
    }
});

client.initialize();