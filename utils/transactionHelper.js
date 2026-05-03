/**
 * Transaction helper utilities
 */

const fs = require('fs');
const path = require('path');

const BACKUP_FILE = path.join(__dirname, '..', 'transactions_backup.json');

/**
 * Read transactions from backup file
 * @returns {Array} Array of transactions
 */
function readTransactions() {
    try {
        if (!fs.existsSync(BACKUP_FILE)) {
            return [];
        }
        const data = fs.readFileSync(BACKUP_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading transactions:', error);
        return [];
    }
}

/**
 * Get today's transactions for a specific user
 * @param {string} senderId - User's WhatsApp ID
 * @returns {Object} Summary with count, total, currency, and transactions
 */
function getTodaySummary(senderId) {
    try {
        const data = readTransactions();
        const today = new Date().toISOString().split('T')[0];
        
        const todayTransactions = data.filter(txn => {
            const txnDate = new Date(txn.timestamp).toISOString().split('T')[0];
            return txnDate === today && txn.sender_id === senderId;
        });
        
        const total = todayTransactions.reduce((sum, txn) => sum + txn.amount, 0);
        const currency = todayTransactions[0]?.currency || 'USD';
        
        return { 
            count: todayTransactions.length, 
            total, 
            currency, 
            transactions: todayTransactions 
        };
    } catch (error) {
        console.error('Error getting today summary:', error);
        return { count: 0, total: 0, currency: 'USD', transactions: [] };
    }
}

/**
 * Get this week's transactions for a specific user
 * @param {string} senderId - User's WhatsApp ID
 * @returns {Object} Summary with count, total, currency, and transactions
 */
function getWeekSummary(senderId) {
    try {
        const data = readTransactions();
        const now = new Date();
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        
        const weekTransactions = data.filter(txn => {
            const txnDate = new Date(txn.timestamp);
            return txnDate >= weekAgo && txnDate <= now && txn.sender_id === senderId;
        });
        
        const total = weekTransactions.reduce((sum, txn) => sum + txn.amount, 0);
        const currency = weekTransactions[0]?.currency || 'USD';
        
        return { 
            count: weekTransactions.length, 
            total, 
            currency, 
            transactions: weekTransactions 
        };
    } catch (error) {
        console.error('Error getting week summary:', error);
        return { count: 0, total: 0, currency: 'USD', transactions: [] };
    }
}

/**
 * Get last transaction for a specific user
 * @param {string} senderId - User's WhatsApp ID
 * @returns {Object|null} Last transaction or null
 */
function getLastTransaction(senderId) {
    try {
        const data = readTransactions();
        const userTransactions = data.filter(txn => txn.sender_id === senderId);
        
        if (userTransactions.length === 0) {
            return null;
        }
        
        userTransactions.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        return userTransactions[0];
    } catch (error) {
        console.error('Error getting last transaction:', error);
        return null;
    }
}

/**
 * Delete last transaction for a specific user
 * @param {string} senderId - User's WhatsApp ID
 * @returns {Object|null} Deleted transaction or null
 */
function deleteLastTransaction(senderId) {
    try {
        const data = readTransactions();
        const lastTxn = getLastTransaction(senderId);
        
        if (!lastTxn) {
            return null;
        }
        
        const updatedData = data.filter(txn => txn.id !== lastTxn.id);
        fs.writeFileSync(BACKUP_FILE, JSON.stringify(updatedData, null, 2));
        
        return lastTxn;
    } catch (error) {
        console.error('Error deleting last transaction:', error);
        return null;
    }
}

module.exports = {
    getTodaySummary,
    getWeekSummary,
    getLastTransaction,
    deleteLastTransaction
};
