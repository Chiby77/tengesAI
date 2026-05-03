/**
 * Message templates for bot responses
 */

const GREETINGS = ['hi', 'hello', 'hey', 'hie', 'helo'];

const WELCOME_MESSAGES = {
    greeting: (name) => name ? `*Hey ${name}!* 👋✨` : '*Hey there!* 👋✨',
    
    intro: (greeting) => `${greeting}

━━━━━━━━━━━━━━━━━━━━
🌟 *Welcome to Tengesa AI* 🌟
━━━━━━━━━━━━━━━━━━━━

_Your personal sales companion that never forgets a thing!_ 💼

We know how hard you work every day. That's why we're here to make tracking your sales *effortless*, so you can focus on what you do best — *growing your business!* 🚀`,

    howItWorks: `┏━━━━━━━━━━━━━━━━━━━┓
┃  *HOW IT WORKS* 🎯  ┃
┗━━━━━━━━━━━━━━━━━━━┛

Just send me a *voice note* in English or Shona, and I'll handle the rest:

💬 _"I sold 5 bananas for 10 USD"_
💬 _"Ndakatengesa mabhananazi 5 ne10 USD"_

That's it! I'll instantly log your sale and confirm it back to you. No typing. No hassle. Just *speak and done!* ✅`,

    commands: `┏━━━━━━━━━━━━━━━━━━━┓
┃  *YOUR COMMANDS* 📱 ┃
┗━━━━━━━━━━━━━━━━━━━┛

📊 */today* — See today's wins
📈 */week* — Your 7-day performance  
🔍 */last* — Check your last sale
🗑️ */delete* — Remove last entry
❓ */help* — Get help anytime

━━━━━━━━━━━━━━━━━━━━

💡 *Pro Tip:* Speak clearly and mention the item, quantity, and price. I understand both English and Shona perfectly!

🎤 *Ready to log your first sale?*
Send me a voice note now! 

Let's build something great together! 💪🔥`
};

const HELP_MESSAGES = {
    header: `━━━━━━━━━━━━━━━━━━━━
❓ *TENGESA AI - HELP* 
━━━━━━━━━━━━━━━━━━━━

*Need a hand? We've got you!* 🤝`,

    usage: `┏━━━━━━━━━━━━━━━━━━━┓
┃  *HOW TO USE* 🎯   ┃
┗━━━━━━━━━━━━━━━━━━━┛

Simply send a *voice note* describing your sale:

💬 _"I sold 5 bananas for 10 USD"_
💬 _"Ndakatengesa mabhananazi 5 ne10 USD"_

I'll extract the details and log it instantly! ✅`,

    commands: `┏━━━━━━━━━━━━━━━━━━━┓
┃  *ALL COMMANDS* 📱  ┃
┗━━━━━━━━━━━━━━━━━━━┛

📊 */today* — Today's sales summary
📈 */week* — This week's sales
🔍 */last* — View last transaction
🗑️ */delete* — Delete last transaction
❓ */help* — Show this message

━━━━━━━━━━━━━━━━━━━━

💡 *Remember:* I speak both English and Shona fluently!

🎤 *Ready?* Send a voice note now! 
_Let's track those sales together!_ 💪`
};

const ERROR_MESSAGES = {
    unclearAudio: "Sorry, I didn't catch those details. Please say the item and price clearly.",
    processingError: "Sorry, something went wrong while processing your voice note.",
    unknownCommand: "❓ Unknown command. Type /help to see available commands.",
    defaultText: "Please send a voice note to log your sale, or type /help for available commands.",
    noTransactions: "❌ No transactions to delete."
};

const CONFIRMATION_MESSAGES = {
    english: (quantity, item, amount, currency) => 
        `✅ Logged! ${quantity} ${item} for ${amount} ${currency}.`,
    
    shona: (quantity, item, amount, currency) => 
        `✅ Zvakanyorwa! ${quantity} ${item} ne${amount} ${currency}.`,
    
    englishPending: (quantity, item, amount, currency) => 
        `✅ Extracted! ${quantity} ${item} for ${amount} ${currency}. (Database save pending)`,
    
    shonaPending: (quantity, item, amount, currency) => 
        `✅ Zvabatanidzwa! ${quantity} ${item} ne${amount} ${currency}. (Database save pending)`
};

const TIMING = {
    WELCOME_DELAY_1: 3000,  // 3 seconds
    WELCOME_DELAY_2: 4000,  // 4 seconds
    HELP_DELAY_1: 2000,     // 2 seconds
    HELP_DELAY_2: 3000      // 3 seconds
};

module.exports = {
    GREETINGS,
    WELCOME_MESSAGES,
    HELP_MESSAGES,
    ERROR_MESSAGES,
    CONFIRMATION_MESSAGES,
    TIMING
};
