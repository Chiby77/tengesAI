/**
 * Message handler for processing different message types
 */

const path = require('path');
const fs = require('fs');
const whatsappService = require('../services/whatsapp');
const geminiService = require('../services/gemini');
const firebaseService = require('../services/firebase');
const { 
    GREETINGS, 
    WELCOME_MESSAGES, 
    HELP_MESSAGES, 
    ERROR_MESSAGES, 
    CONFIRMATION_MESSAGES,
    TIMING 
} = require('../constants/messages');
const {
    getTodaySummary,
    getWeekSummary,
    getLastTransaction,
    deleteLastTransaction
} = require('../utils/transactionHelper');

/**
 * Handle greeting messages
 */
async function handleGreeting(from, messageId, senderName) {
    await whatsappService.markAsRead(messageId);
    
    const greeting = WELCOME_MESSAGES.greeting(senderName);
    const message1 = WELCOME_MESSAGES.intro(greeting);
    const message2 = WELCOME_MESSAGES.howItWorks;
    const message3 = WELCOME_MESSAGES.commands;
    
    await whatsappService.sendTextMessage(from, message1);
    await new Promise(resolve => setTimeout(resolve, TIMING.WELCOME_DELAY_1));
    
    await whatsappService.sendTextMessage(from, message2);
    await new Promise(resolve => setTimeout(resolve, TIMING.WELCOME_DELAY_2));
    
    await whatsappService.sendTextMessage(from, message3);
}

/**
 * Handle /today command
 */
async function handleTodayCommand(from) {
    const summary = getTodaySummary(from);
    
    if (summary.count === 0) {
        await whatsappService.sendTextMessage(
            from, 
            "📊 *Today's Sales*\n\nNo sales recorded today. Send a voice note to log your first sale!"
        );
        return;
    }
    
    let message = `📊 *Today's Sales Summary*\n\n`;
    message += `Total Sales: ${summary.count}\n`;
    message += `Total Amount: ${summary.total} ${summary.currency}\n\n`;
    message += `*Recent Transactions:*\n`;
    
    summary.transactions.slice(0, 5).forEach((txn, idx) => {
        message += `${idx + 1}. ${txn.quantity} ${txn.item} - ${txn.amount} ${txn.currency}\n`;
    });
    
    await whatsappService.sendTextMessage(from, message);
}

/**
 * Handle /week command
 */
async function handleWeekCommand(from) {
    const summary = getWeekSummary(from);
    
    if (summary.count === 0) {
        await whatsappService.sendTextMessage(
            from, 
            "📈 *This Week's Sales*\n\nNo sales recorded this week. Send a voice note to log your first sale!"
        );
        return;
    }
    
    let message = `📈 *This Week's Sales Summary*\n\n`;
    message += `Total Sales: ${summary.count}\n`;
    message += `Total Amount: ${summary.total} ${summary.currency}\n\n`;
    message += `Keep up the great work! 💪`;
    
    await whatsappService.sendTextMessage(from, message);
}

/**
 * Handle /last command
 */
async function handleLastCommand(from) {
    const lastTxn = getLastTransaction(from);
    
    if (!lastTxn) {
        await whatsappService.sendTextMessage(
            from, 
            "🔍 *Last Transaction*\n\nNo transactions found. Send a voice note to log your first sale!"
        );
        return;
    }
    
    const date = new Date(lastTxn.timestamp).toLocaleString();
    const message = `🔍 *Last Transaction*\n\n` +
        `Item: ${lastTxn.quantity} ${lastTxn.item}\n` +
        `Amount: ${lastTxn.amount} ${lastTxn.currency}\n` +
        `Date: ${date}\n\n` +
        `Use /delete to remove this transaction.`;
    
    await whatsappService.sendTextMessage(from, message);
}

/**
 * Handle /delete command
 */
async function handleDeleteCommand(from) {
    const deletedTxn = deleteLastTransaction(from);
    
    if (!deletedTxn) {
        await whatsappService.sendTextMessage(from, ERROR_MESSAGES.noTransactions);
        return;
    }
    
    const message = `🗑️ *Transaction Deleted*\n\n` +
        `Removed: ${deletedTxn.quantity} ${deletedTxn.item} - ${deletedTxn.amount} ${deletedTxn.currency}`;
    
    await whatsappService.sendTextMessage(from, message);
}

/**
 * Handle /help command
 */
async function handleHelpCommand(from, messageId) {
    await whatsappService.markAsRead(messageId);
    
    await whatsappService.sendTextMessage(from, HELP_MESSAGES.header);
    await new Promise(resolve => setTimeout(resolve, TIMING.HELP_DELAY_1));
    
    await whatsappService.sendTextMessage(from, HELP_MESSAGES.usage);
    await new Promise(resolve => setTimeout(resolve, TIMING.HELP_DELAY_2));
    
    await whatsappService.sendTextMessage(from, HELP_MESSAGES.commands);
}

/**
 * Handle text messages
 */
async function handleTextMessage(message, from, messageId, senderName) {
    const textBody = message.text.body.trim().toLowerCase();
    
    // Check for greetings
    if (GREETINGS.includes(textBody)) {
        await handleGreeting(from, messageId, senderName);
        return;
    }
    
    // Check for commands
    if (textBody.startsWith('/')) {
        const command = textBody.split(' ')[0];
        await whatsappService.markAsRead(messageId);
        
        switch (command) {
            case '/today':
                await handleTodayCommand(from);
                break;
            case '/week':
                await handleWeekCommand(from);
                break;
            case '/last':
                await handleLastCommand(from);
                break;
            case '/delete':
                await handleDeleteCommand(from);
                break;
            case '/help':
                await handleHelpCommand(from, messageId);
                break;
            default:
                await whatsappService.sendTextMessage(from, ERROR_MESSAGES.unknownCommand);
        }
        return;
    }
    
    // Default response
    await whatsappService.markAsRead(messageId);
    await whatsappService.sendTextMessage(from, ERROR_MESSAGES.defaultText);
}

/**
 * Generate confirmation message based on language
 */
function generateConfirmation(extractedData, isPending = false) {
    const { quantity, item, amount, currency, language } = extractedData;
    
    if (language === 'shona' || language === 'mixed') {
        return isPending 
            ? CONFIRMATION_MESSAGES.shonaPending(quantity, item, amount, currency)
            : CONFIRMATION_MESSAGES.shona(quantity, item, amount, currency);
    }
    
    return isPending 
        ? CONFIRMATION_MESSAGES.englishPending(quantity, item, amount, currency)
        : CONFIRMATION_MESSAGES.english(quantity, item, amount, currency);
}

/**
 * Handle audio messages
 */
async function handleAudioMessage(message, from, messageId) {
    await whatsappService.markAsRead(messageId);
    
    const audioId = message.audio.id;
    const mimeType = message.audio.mime_type;
    const tempFilePath = path.join(__dirname, '..', 'tmp', `${audioId}_${Date.now()}.ogg`);
    
    try {
        // Download and process audio
        const mediaUrl = await whatsappService.getMediaUrl(audioId);
        await whatsappService.downloadMedia(mediaUrl, tempFilePath);
        const extractedData = await geminiService.processAudio(tempFilePath, mimeType);
        
        // Cleanup temp file
        if (fs.existsSync(tempFilePath)) {
            fs.unlinkSync(tempFilePath);
        }
        
        // Handle extraction errors
        if (extractedData.error) {
            await whatsappService.sendTextMessage(from, ERROR_MESSAGES.unclearAudio);
            return;
        }
        
        console.log('✅ Gemini extracted:', JSON.stringify(extractedData, null, 2));
        
        // Save transaction
        try {
            await firebaseService.saveTransaction({
                sender_id: from,
                item: extractedData.item,
                quantity: extractedData.quantity,
                amount: extractedData.amount,
                currency: extractedData.currency,
                language: extractedData.language || 'english'
            });
            
            const confirmation = generateConfirmation(extractedData);
            await whatsappService.sendTextMessage(from, confirmation);
        } catch (firebaseError) {
            console.error('Firebase save failed:', firebaseError.message);
            
            const confirmation = generateConfirmation(extractedData, true);
            await whatsappService.sendTextMessage(from, confirmation);
        }
    } catch (error) {
        console.error('❌ Error processing audio:', error);
        await whatsappService.sendTextMessage(from, ERROR_MESSAGES.processingError);
        
        // Cleanup on error
        if (fs.existsSync(tempFilePath)) {
            fs.unlinkSync(tempFilePath);
        }
    }
}

module.exports = {
    handleTextMessage,
    handleAudioMessage
};
