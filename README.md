# Tengesa AI - WhatsApp Sales Logger

> Your personal sales companion that never forgets a thing! 💼

A WhatsApp-based sales logging bot for Zimbabwean vendors. Track your sales effortlessly through voice notes in English or Shona.

[![Status](https://img.shields.io/badge/status-production%20ready-brightgreen)]()
[![Node](https://img.shields.io/badge/node-%3E%3D14.0.0-brightgreen)]()
[![License](https://img.shields.io/badge/license-MIT-blue)]()

---

## 🎯 What is Tengesa AI?

Tengesa AI is a WhatsApp bot that helps small business vendors track their sales by simply sending voice notes. No typing, no complicated forms—just speak naturally in English or Shona, and the bot logs your sale instantly.

**Perfect for**:
- Street vendors
- Market traders
- Small shop owners
- Mobile vendors
- Anyone who sells products

---

## ✨ Features

### 🎤 Voice Note Processing
- Send a voice note describing your sale
- Automatic extraction of item, quantity, amount, and currency
- Supports English, Shona, and mixed language
- Responds in the same language you spoke

### 📊 Sales Tracking
- `/today` - View today's sales summary
- `/week` - See this week's performance
- `/last` - Check your last transaction
- `/delete` - Remove your last entry

### 🌍 Bilingual Support
- Full English support
- Full Shona support
- Automatic language detection
- Language-aware responses

### 💬 Smart Messaging
- Personalized welcome with your name
- Professional message templates
- Timed message delivery (no spam feeling)
- Read receipts (blue ticks)

---

## 🚀 Quick Start

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- WhatsApp Business API account
- Google Gemini API key
- Firebase project (optional)

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd tengesai
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**

Create a `.env` file in the root directory:

```env
# WhatsApp Business API
VERIFY_TOKEN=your_webhook_verify_token
WHATSAPP_TOKEN=your_whatsapp_api_token
PHONE_NUMBER_ID=your_phone_number_id

# Google Gemini AI
GEMINI_API_KEY=your_gemini_api_key

# Firebase (optional)
FIREBASE_CREDENTIALS_PATH=./serviceAccountKey.json

# Server
PORT=3000
```

4. **Add Firebase credentials** (optional)

Place your `serviceAccountKey.json` in the root directory.

5. **Start the server**
```bash
npm start
```

The server will start on `http://localhost:3000`

---

## 📱 Usage

### For Users

1. **Start a conversation**
   - Send "hi" or "hello" to the bot
   - Receive a personalized welcome message

2. **Log a sale**
   - Send a voice note: "I sold 5 bananas for 10 USD"
   - Or in Shona: "Ndakatengesa mabhananazi 5 ne10 USD"
   - Get instant confirmation

3. **View your sales**
   - Type `/today` for today's summary
   - Type `/week` for this week's sales
   - Type `/last` to see your last transaction

4. **Manage transactions**
   - Type `/delete` to remove your last entry
   - Type `/help` for command list

### Example Voice Notes

**English**:
- "I sold 3 apples for 5 USD"
- "Sold 10 oranges, 20 dollars"
- "5 bananas for 10 ZiG"

**Shona**:
- "Ndakatengesa maapuro 3 ne5 USD"
- "Ndatengesa maorange 10, 20 dollars"

**Mixed**:
- "I sold mabhananazi 5 for 10 USD"

---

## 🛠️ Development

### Project Structure

```
tengesai/
├── constants/
│   └── messages.js          # Message templates
├── handlers/
│   └── messageHandler.js    # Business logic
├── services/
│   ├── firebase.js          # Firebase operations
│   ├── gemini.js            # AI audio processing
│   └── whatsapp.js          # WhatsApp API
├── utils/
│   └── transactionHelper.js # Data utilities
├── tmp/                     # Temporary files
├── .env                     # Environment variables
├── index.js                 # Main server
└── package.json             # Dependencies
```

### Available Scripts

```bash
# Start the server
npm start

# Start with auto-reload (development)
npm run dev

# Run tests (if configured)
npm test
```

### API Endpoints

- `GET /webhook` - Webhook verification
- `POST /webhook` - Incoming messages
- `GET /health` - Health check

---

## 🔧 Configuration

### Message Timing

Edit `constants/messages.js` to adjust message delays:

```javascript
const TIMING = {
    WELCOME_DELAY_1: 3000,  // 3 seconds
    WELCOME_DELAY_2: 4000,  // 4 seconds
    HELP_DELAY_1: 2000,     // 2 seconds
    HELP_DELAY_2: 3000      // 3 seconds
};
```

### Retry Logic

Services use exponential backoff with 3 retry attempts by default. Adjust in service files if needed.

---

## 📊 Data Storage

### Dual-Save System

Transactions are saved to:
1. **Firebase Firestore** (primary, with retry logic)
2. **Local JSON file** (backup, always saved)

This ensures zero data loss even if Firebase is unavailable.

### Transaction Structure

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

## 🔒 Security

- Environment variables for sensitive data
- `.gitignore` protects credentials
- Input validation on all transactions
- Webhook verification token
- Read-only access for users (own data only)

---

## 🌐 Deployment

### Local Development

Use ngrok for local webhook testing:

```bash
ngrok http 3000
```

Update your WhatsApp webhook URL with the ngrok URL.

### Production Deployment

Recommended platforms:
- **Heroku** - Easy deployment
- **Railway** - Modern platform
- **Render** - Free tier available
- **AWS/GCP/Azure** - Enterprise scale

### Environment Variables

Ensure all environment variables are set in your deployment platform.

---

## 📚 Documentation

- **[PROJECT_HISTORY.md](PROJECT_HISTORY.md)** - Complete project evolution and future plans
- **[CODE_STRUCTURE.md](CODE_STRUCTURE.md)** - Architecture and code organization
- **[SCALABILITY.md](SCALABILITY.md)** - Scalability features and optimizations

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 🐛 Troubleshooting

### Common Issues

**Issue**: Webhook verification fails  
**Solution**: Check `VERIFY_TOKEN` matches in .env and WhatsApp settings

**Issue**: Voice notes not processing  
**Solution**: Verify `GEMINI_API_KEY` is valid and has quota

**Issue**: Firebase errors  
**Solution**: Check `serviceAccountKey.json` exists and has correct permissions. System will use backup file if Firebase fails.

**Issue**: Messages not sending  
**Solution**: Verify `WHATSAPP_TOKEN` and `PHONE_NUMBER_ID` are correct

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 🙏 Acknowledgments

- **WhatsApp Business API** - Messaging platform
- **Google Gemini AI** - Audio processing
- **Firebase** - Database solution
- **Express.js** - Web framework

---

## 📞 Support

For issues, questions, or feature requests:
- Open an issue on GitHub
- Contact: [your-email@example.com]

---

## 🎯 Roadmap

See [PROJECT_HISTORY.md](PROJECT_HISTORY.md) for detailed future features including:
- Image header for welcome message
- Transaction editing
- Monthly reports
- Export functionality
- Analytics dashboard
- And much more!

---

## ⭐ Show Your Support

If you find this project helpful, please give it a star! ⭐

---

**Made with ❤️ for Zimbabwean vendors**

*Empowering small businesses, one voice note at a time.* 🚀
