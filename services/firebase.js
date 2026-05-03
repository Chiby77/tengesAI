/**
 * Firebase Service
 * Handles Firebase Firestore operations with backup to local JSON file
 */

const admin = require('firebase-admin');
const path = require('path');
const fs = require('fs');

const CREDENTIALS_PATH = process.env.FIREBASE_CREDENTIALS_PATH || './serviceAccountKey.json';
const BACKUP_FILE = path.join(__dirname, '..', 'transactions_backup.json');
const MAX_RETRIES = 3;
const RETRY_DELAY_BASE = 1000; // 1 second

const resolvedPath = path.resolve(process.cwd(), CREDENTIALS_PATH);

/**
 * Delay helper for retry logic
 * @param {number} ms - Milliseconds to delay
 * @returns {Promise}
 */
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Initialize Firebase App
let db = null;
if (fs.existsSync(resolvedPath)) {
    const serviceAccount = require(resolvedPath);
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    });
    db = admin.firestore();
    console.log('Firebase initialized successfully.');
} else {
    console.warn(`[WARNING] Firebase credentials not found at ${resolvedPath}. Using backup file only.`);
}

/**
 * Save transaction to backup JSON file
 * @param {Object} data - Transaction data
 * @returns {boolean} Success status
 */
function saveToBackupFile(data) {
    try {
        let transactions = [];
        
        // Read existing transactions
        if (fs.existsSync(BACKUP_FILE)) {
            const fileContent = fs.readFileSync(BACKUP_FILE, 'utf8');
            transactions = JSON.parse(fileContent);
        }
        
        // Add new transaction
        transactions.push({
            ...data,
            id: `txn_${Date.now()}`,
            timestamp: new Date().toISOString()
        });
        
        // Write back to file
        fs.writeFileSync(BACKUP_FILE, JSON.stringify(transactions, null, 2));
        console.log(`✅ Transaction saved to backup file`);
        return true;
    } catch (error) {
        console.error('Error saving to backup file:', error);
        return false;
    }
}

/**
 * Save transaction to Firebase with retry logic and backup
 * @param {Object} data - Transaction data
 * @param {string} data.sender_id - User's WhatsApp ID
 * @param {string} data.item - Item name
 * @param {number} data.quantity - Quantity sold
 * @param {number} data.amount - Transaction amount
 * @param {string} data.currency - Currency (USD/ZiG)
 * @param {string} data.language - Language used (english/shona/mixed)
 * @returns {Promise<string>} Storage location ('firebase' or 'backup')
 * @throws {Error} If both Firebase and backup fail
 */
async function saveTransaction(data) {
    // Validate required fields
    const requiredFields = ['sender_id', 'item', 'amount', 'currency'];
    const missingFields = requiredFields.filter(field => !data[field]);
    
    if (missingFields.length > 0) {
        const error = `Invalid transaction data: missing ${missingFields.join(', ')}`;
        console.error(error);
        throw new Error(error);
    }
    
    let firebaseSaved = false;
    let backupSaved = false;
    
    // Try Firebase with retry logic
    if (db) {
        for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
            try {
                const docRef = await db.collection('transactions').add({
                    ...data,
                    timestamp: admin.firestore.FieldValue.serverTimestamp(),
                    created_at: new Date().toISOString()
                });
                console.log(`✅ Transaction saved to Firebase with ID: ${docRef.id}`);
                firebaseSaved = true;
                break;
            } catch (error) {
                console.error(`Error saving to Firestore (attempt ${attempt}/${MAX_RETRIES}):`, error.message);
                
                if (attempt === MAX_RETRIES) {
                    console.log('Firebase save failed after all retries, using backup file...');
                } else {
                    // Exponential backoff
                    await delay(Math.pow(2, attempt - 1) * RETRY_DELAY_BASE);
                }
            }
        }
    }
    
    // Always save to backup file
    backupSaved = saveToBackupFile(data);
    
    if (!firebaseSaved && !backupSaved) {
        throw new Error('Failed to save transaction to both Firebase and backup file');
    }
    
    return firebaseSaved ? 'firebase' : 'backup';
}

module.exports = {
    saveTransaction
};
