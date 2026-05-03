# Tengesa AI - Features Documentation

## 🎯 Overview
Tengesa AI is a WhatsApp-based sales logging bot that helps vendors track their sales through voice notes. The bot supports both English and Shona languages.

---

## ✨ Core Features

### 1. **Voice Note Processing**
- Send a voice note describing your sale
- Example: "I sold 5 bananas for 10 USD"
- Supports English, Shona, and mixed language
- Automatic extraction of:
  - Item name
  - Quantity
  - Amount
  - Currency (USD or ZiG)
  - Language used

### 2. **Language Detection & Response**
- Automatically detects the language you speak (English/Shona/Mixed)
- Responds in the same language:
  - **English**: "✅ Logged! 5 bananas for 10 USD."
  - **Shona**: "✅ Zvakanyorwa! 5 bananas ne10 USD."
- Language is saved with each transaction

### 3. **Welcome Message**
When you first message the bot with "hi", "hello", "hey", or "hie", you'll receive:
- Personalized greeting with your WhatsApp name
- Overview of what the bot does
- List of available commands
- Usage examples

---

## 📱 Available Commands

### `/today` - Today's Sales Summary
View all sales you've logged today:
- Total number of sales
- Total amount earned
- List of recent transactions (up to 5)

**Example Response:**
```
📊 Today's Sales Summary

Total Sales: 3
Total Amount: 45 USD

Recent Transactions:
1. 5 bananas - 10 USD
2. 3 apples - 15 USD
3. 2 oranges - 20 USD
```

### `/week` - This Week's Sales
View your sales performance for the past 7 days:
- Total number of sales
- Total amount earned
- Motivational message

**Example Response:**
```
📈 This Week's Sales Summary

Total Sales: 15
Total Amount: 250 USD

Keep up the great work! 💪
```

### `/last` - View Last Transaction
See details of your most recent transaction:
- Item and quantity
- Amount and currency
- Date and time
- Option to delete

**Example Response:**
```
🔍 Last Transaction

Item: 5 bananas
Amount: 10 USD
Date: 5/2/2026, 7:03:05 AM

Use /delete to remove this transaction.
```

### `/delete` - Delete Last Transaction
Remove your most recent transaction from the database.

**Example Response:**
```
🗑️ Transaction Deleted

Removed: 5 bananas - 10 USD
```

### `/help` - Show Help Message
Display all available commands and usage instructions.

---

## 🔧 Technical Features

### Scalability (30+ Concurrent Users)
- **Non-blocking message processing**: Messages are processed asynchronously
- **Duplicate prevention**: Tracks processing messages to avoid duplicates
- **Unique temp files**: Each audio file has a timestamp to prevent conflicts
- **Retry logic**: 3 attempts with exponential backoff for API calls
- **Timeout protection**: 10s for API calls, 30s for downloads
- **Automatic cleanup**: Temp files deleted after processing and hourly cleanup

### Data Storage
- **Primary**: Firebase Firestore (with retry logic)
- **Backup**: Local JSON file (`transactions_backup.json`)
- **Dual-save system**: Always saves to backup even if Firebase fails

### Health Monitoring
- Health check endpoint: `http://localhost:3000/health`
- Returns:
  - Server status
  - Uptime
  - Timestamp
  - Active processing count

---

## 📊 Transaction Data Structure

Each transaction includes:
```json
{
  "sender_id": "263715582943",
  "item": "bananas",
  "quantity": 5,
  "amount": 10,
  "currency": "USD",
  "language": "english",
  "id": "txn_1777698182541",
  "timestamp": "2026-05-02T05:03:02.541Z"
}
```

---

## 🌍 Supported Languages

### English
- Full support for English voice notes
- English confirmation messages
- Example: "I sold 5 bananas for 10 USD"

### Shona
- Full support for Shona voice notes
- Shona confirmation messages
- Example: "Ndakatengesa mabhananazi mashanu ne10 USD"

### Mixed
- Supports code-switching between English and Shona
- Responds in Shona if mixed language detected
- Example: "I sold mabhananazi 5 for 10 USD"

---

## 🚀 Getting Started

1. **Send a greeting**: Type "hi" or "hello"
2. **Read the welcome message**: Understand what the bot does
3. **Send a voice note**: Describe your sale clearly
4. **Get confirmation**: Receive instant confirmation in your language
5. **Track your sales**: Use commands to view summaries

---

## 💡 Tips for Best Results

1. **Speak clearly**: Mention the item, quantity, and price
2. **Include currency**: Say "USD" or "ZiG" explicitly
3. **Use natural language**: No need for specific formats
4. **Check your data**: Use `/last` to verify the logged transaction
5. **Fix mistakes**: Use `/delete` to remove incorrect entries

---

## 🔐 Privacy & Security

- Your WhatsApp ID is used to track your transactions
- Only you can see your sales data
- Data is stored securely in Firebase and local backup
- No personal information is shared

---

## 📞 Support

For issues or questions:
- Type `/help` for command list
- Send a voice note to test the system
- Check that you're speaking clearly and mentioning all details

---

## 🎉 Success Indicators

You'll know it's working when you see:
- ✅ Confirmation message after sending voice note
- Correct item, quantity, and amount in the response
- Response in the same language you spoke
- Transactions appearing in `/today` and `/week` summaries

---

**Version**: 1.0.0  
**Last Updated**: May 2, 2026  
**Status**: Production Ready ✅
