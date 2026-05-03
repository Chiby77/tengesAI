/**
 * Tengesa AI - WhatsApp Sales Logger Bot
 * Main server file
 */

require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs');
const { handleTextMessage, handleAudioMessage } = require('./handlers/messageHandler');

const app = express();
const PORT = process.env.PORT || 3000;
const VERIFY_TOKEN = process.env.VERIFY_TOKEN;
const REQUIRED_ENV_VARS = ['VERIFY_TOKEN', 'WHATSAPP_TOKEN', 'PHONE_NUMBER_ID', 'GEMINI_API_KEY'];
const TMP_DIR = path.join(__dirname, 'tmp');
const CLEANUP_INTERVAL = 60 * 60 * 1000; // 1 hour
const FILE_MAX_AGE = 60 * 60 * 1000; // 1 hour
const MESSAGE_CLEANUP_DELAY = 5 * 60 * 1000; // 5 minutes

// Track processing messages to prevent duplicates
const processingMessages = new Set();

/**
 * Validate required environment variables
 */
function validateEnvironment() {
    const missingVars = REQUIRED_ENV_VARS.filter(varName => !process.env[varName]);
    
    if (missingVars.length > 0) {
        console.error('❌ MISSING REQUIRED ENVIRONMENT VARIABLES:');
        missingVars.forEach(varName => console.error(`   - ${varName}`));
        console.error('\nPlease update your .env file with the required credentials.');
        process.exit(1);
    }
}

/**
 * Ensure tmp directory exists
 */
function ensureTmpDirectory() {
    if (!fs.existsSync(TMP_DIR)) {
        fs.mkdirSync(TMP_DIR, { recursive: true });
        console.log('✅ Created tmp directory');
    }
}

/**
 * Cleanup old temp files
 */
function cleanupTempFiles() {
    try {
        const files = fs.readdirSync(TMP_DIR);
        const now = Date.now();
        let cleaned = 0;
        
        files.forEach(file => {
            const filePath = path.join(TMP_DIR, file);
            const stats = fs.statSync(filePath);
            
            if (now - stats.mtimeMs > FILE_MAX_AGE) {
                fs.unlinkSync(filePath);
                cleaned++;
            }
        });
        
        if (cleaned > 0) {
            console.log(`🧹 Cleaned up ${cleaned} old temp files`);
        }
    } catch (error) {
        console.error('Error cleaning temp files:', error);
    }
}

/**
 * Initialize server
 */
function initializeServer() {
    validateEnvironment();
    ensureTmpDirectory();
    cleanupTempFiles();
    setInterval(cleanupTempFiles, CLEANUP_INTERVAL);
}

// Middleware
app.use(bodyParser.json());

// Initialize
initializeServer();

/**
 * Process incoming message asynchronously
 * @param {Object} message - WhatsApp message object
 * @param {string} from - Sender's WhatsApp ID
 * @param {string|null} senderName - Sender's name from profile
 */
async function processMessage(message, from, senderName = null) {
    const messageId = message.id;
    
    // Prevent duplicate processing
    if (processingMessages.has(messageId)) {
        console.log(`⏭️  Message ${messageId} already being processed, skipping`);
        return;
    }
    
    processingMessages.add(messageId);
    console.log(`📨 Processing message ${messageId} from ${from}`);
    
    try {
        const messageType = message.type;
        
        if (messageType === 'text') {
            await handleTextMessage(message, from, messageId, senderName);
        } else if (messageType === 'audio') {
            await handleAudioMessage(message, from, messageId);
        }
    } catch (error) {
        console.error(`❌ Error processing message ${messageId}:`, error);
    } finally {
        // Remove from processing set after delay to prevent memory leak
        setTimeout(() => {
            processingMessages.delete(messageId);
        }, MESSAGE_CLEANUP_DELAY);
    }
}

/**
 * Webhook verification endpoint
 * GET /webhook
 */
app.get('/webhook', (req, res) => {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    if (mode && token) {
        if (mode === 'subscribe' && token === VERIFY_TOKEN) {
            console.log('✅ WEBHOOK_VERIFIED');
            res.status(200).send(challenge);
        } else {
            console.log('❌ Webhook verification failed: Invalid token');
            res.sendStatus(403);
        }
    } else {
        res.status(400).send('Missing parameters');
    }
});

/**
 * Webhook endpoint for incoming messages
 * POST /webhook
 */
app.post('/webhook', async (req, res) => {
    // Send 200 OK immediately to prevent Meta from retrying
    res.sendStatus(200);

    try {
        const body = req.body;
        
        // Validate webhook payload structure
        if (!body?.object || !body?.entry?.[0]?.changes?.[0]?.value?.messages?.[0]) {
            console.log('⚠️  Invalid webhook payload structure, ignoring');
            return;
        }

        const message = body.entry[0].changes[0].value.messages[0];
        const from = message.from;
        
        // Extract sender's name from contacts field
        const contacts = body.entry[0].changes[0].value.contacts;
        const senderName = contacts?.[0]?.profile?.name || null;

        // Process message asynchronously
        processMessage(message, from, senderName).catch(err => {
            console.error('❌ Unhandled error in processMessage:', err);
        });

    } catch (error) {
        console.error('❌ Error in webhook handler:', error);
    }
});

/**
 * Health check endpoint
 * GET /health
 */
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'healthy',
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
        activeProcessing: processingMessages.size
    });
});

/**
 * Start server
 */
app.listen(PORT, () => {
    console.log(`🚀 Server is listening on port ${PORT}`);
    console.log(`📊 Health check available at http://localhost:${PORT}/health`);
});
