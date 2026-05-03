/**
 * WhatsApp Business API Service
 * Handles all WhatsApp API interactions
 */

const axios = require('axios');
const fs = require('fs');

const WHATSAPP_API_URL = 'https://graph.facebook.com/v19.0';
const TOKEN = process.env.WHATSAPP_TOKEN;
const PHONE_NUMBER_ID = process.env.PHONE_NUMBER_ID;
const DEFAULT_RETRIES = 3;
const DEFAULT_TIMEOUT = 10000; // 10 seconds
const DOWNLOAD_TIMEOUT = 30000; // 30 seconds
const READ_TIMEOUT = 5000; // 5 seconds

/**
 * Delay helper for retry logic
 * @param {number} ms - Milliseconds to delay
 * @returns {Promise}
 */
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Send a WhatsApp text message with retry logic
 * @param {string} to - Recipient WhatsApp ID
 * @param {string} text - Message text
 * @param {number} retries - Number of retry attempts
 * @returns {Promise<void>}
 */
async function sendTextMessage(to, text, retries = DEFAULT_RETRIES) {
    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            await axios.post(
                `${WHATSAPP_API_URL}/${PHONE_NUMBER_ID}/messages`,
                {
                    messaging_product: 'whatsapp',
                    to,
                    text: { body: text },
                },
                {
                    headers: {
                        Authorization: `Bearer ${TOKEN}`,
                        'Content-Type': 'application/json',
                    },
                    timeout: DEFAULT_TIMEOUT,
                }
            );
            return;
        } catch (error) {
            console.error(`Error sending message (attempt ${attempt}/${retries}):`, 
                error.response ? error.response.data : error.message);
            
            if (attempt === retries) {
                throw error;
            }
            
            await delay(Math.pow(2, attempt - 1) * 1000);
        }
    }
}

/**
 * Get media URL by media ID with retry logic
 * @param {string} mediaId - WhatsApp media ID
 * @param {number} retries - Number of retry attempts
 * @returns {Promise<string>} Media URL
 */
async function getMediaUrl(mediaId, retries = DEFAULT_RETRIES) {
    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            const response = await axios.get(
                `${WHATSAPP_API_URL}/${mediaId}`,
                {
                    headers: { Authorization: `Bearer ${TOKEN}` },
                    timeout: DEFAULT_TIMEOUT,
                }
            );
            return response.data.url;
        } catch (error) {
            console.error(`Error getting media URL (attempt ${attempt}/${retries}):`, 
                error.response ? error.response.data : error.message);
            
            if (attempt === retries) {
                throw error;
            }
            
            await delay(Math.pow(2, attempt - 1) * 1000);
        }
    }
}

/**
 * Download media from URL to a local file path with retry logic
 * @param {string} url - Media URL
 * @param {string} outputPath - Local file path to save media
 * @param {number} retries - Number of retry attempts
 * @returns {Promise<void>}
 */
async function downloadMedia(url, outputPath, retries = DEFAULT_RETRIES) {
    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            const response = await axios.get(url, {
                responseType: 'stream',
                headers: { Authorization: `Bearer ${TOKEN}` },
                timeout: DOWNLOAD_TIMEOUT,
            });

            const writer = fs.createWriteStream(outputPath);
            response.data.pipe(writer);

            return new Promise((resolve, reject) => {
                writer.on('finish', resolve);
                writer.on('error', reject);
            });
        } catch (error) {
            console.error(`Error downloading media (attempt ${attempt}/${retries}):`, 
                error.response ? error.response.data : error.message);
            
            // Clean up partial file if exists
            if (fs.existsSync(outputPath)) {
                fs.unlinkSync(outputPath);
            }
            
            if (attempt === retries) {
                throw error;
            }
            
            await delay(Math.pow(2, attempt - 1) * 1000);
        }
    }
}

/**
 * Mark a message as read
 * @param {string} messageId - WhatsApp message ID
 * @returns {Promise<void>}
 */
async function markAsRead(messageId) {
    try {
        await axios.post(
            `${WHATSAPP_API_URL}/${PHONE_NUMBER_ID}/messages`,
            {
                messaging_product: 'whatsapp',
                status: 'read',
                message_id: messageId,
            },
            {
                headers: {
                    Authorization: `Bearer ${TOKEN}`,
                    'Content-Type': 'application/json',
                },
                timeout: READ_TIMEOUT,
            }
        );
    } catch (error) {
        console.error('Error marking message as read:', 
            error.response ? error.response.data : error.message);
        // Don't throw - marking as read is not critical
    }
}

module.exports = {
    sendTextMessage,
    getMediaUrl,
    downloadMedia,
    markAsRead,
};
