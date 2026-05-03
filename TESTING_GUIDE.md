# Testing Guide - Tengesa AI

## 🧪 Test Checklist

### ✅ System Status
- [x] Server running on port 3000
- [x] ngrok tunnel active: `https://glib-vivienne-unplagued.ngrok-free.dev`
- [x] Webhook verified with WhatsApp
- [x] Firebase initialized (backup system active)
- [x] Gemini API configured with `gemini-3-flash-preview`

---

## 📋 Test Scenarios

### 1. Welcome Message Test
**Action**: Send "hi" or "hello" to the bot

**Expected Result**:
```
Hello [Your Name]! 👋

Welcome to *Tengesa AI* - Your Smart Sales Logger! 🎯

I help you track your sales effortlessly...
[Full welcome message with commands]
```

**Status**: ⏳ NOT TESTED YET

---

### 2. English Voice Note Test
**Action**: Send voice note saying "I sold 5 bananas for 10 USD"

**Expected Result**:
```
✅ Logged! 5 bananas for 10 USD.
```

**Status**: ⏳ NOT TESTED YET

---

### 3. Shona Voice Note Test
**Action**: Send voice note in Shona (e.g., "Ndakatengesa mabhananazi mashanu ne10 USD")

**Expected Result**:
```
✅ Zvakanyorwa! 5 mabhananazi ne10 USD.
```

**Status**: ⏳ NOT TESTED YET

---

### 4. Mixed Language Test
**Action**: Send voice note mixing English and Shona

**Expected Result**:
- Should detect as "mixed" language
- Should respond in Shona
```
✅ Zvakanyorwa! [quantity] [item] ne[amount] [currency].
```

**Status**: ⏳ NOT TESTED YET

---

### 5. Command Tests

#### Test `/today`
**Action**: Type `/today`

**Expected Result**:
```
📊 Today's Sales Summary

Total Sales: [count]
Total Amount: [total] [currency]

Recent Transactions:
1. [transaction details]
...
```

**Status**: ⏳ NOT TESTED YET

---

#### Test `/week`
**Action**: Type `/week`

**Expected Result**:
```
📈 This Week's Sales Summary

Total Sales: [count]
Total Amount: [total] [currency]

Keep up the great work! 💪
```

**Status**: ⏳ NOT TESTED YET

---

#### Test `/last`
**Action**: Type `/last`

**Expected Result**:
```
🔍 Last Transaction

Item: [quantity] [item]
Amount: [amount] [currency]
Date: [timestamp]

Use /delete to remove this transaction.
```

**Status**: ⏳ NOT TESTED YET

---

#### Test `/delete`
**Action**: Type `/delete`

**Expected Result**:
```
🗑️ Transaction Deleted

Removed: [quantity] [item] - [amount] [currency]
```

**Status**: ⏳ NOT TESTED YET

---

#### Test `/help`
**Action**: Type `/help`

**Expected Result**:
```
❓ Tengesa AI - Help

*How to use:*
Send a voice note saying what you sold...
[Full help message]
```

**Status**: ⏳ NOT TESTED YET

---

### 6. Edge Cases

#### Test Unknown Command
**Action**: Type `/unknown`

**Expected Result**:
```
❓ Unknown command. Type /help to see available commands.
```

**Status**: ⏳ NOT TESTED YET

---

#### Test Regular Text Message
**Action**: Type "hello how are you" (not a greeting or command)

**Expected Result**:
```
Please send a voice note to log your sale, or type /help for available commands.
```

**Status**: ⏳ NOT TESTED YET

---

#### Test Unclear Audio
**Action**: Send unclear/noisy voice note

**Expected Result**:
```
Sorry, I didn't catch those details. Please say the item and price clearly.
```

**Status**: ⏳ NOT TESTED YET

---

## 🔍 Verification Steps

After each test:

1. **Check server logs** for processing messages
2. **Verify transaction saved** in `transactions_backup.json`
3. **Confirm language detection** is correct
4. **Test related commands** (e.g., after logging, test `/last`)

---

## 📊 Current Test Data

**Existing Transactions** (from `transactions_backup.json`):
```json
[
  {
    "sender_id": "263715582943",
    "item": "bananas and apples",
    "quantity": 7,
    "amount": 10,
    "currency": "USD",
    "id": "txn_1777698182541",
    "timestamp": "2026-05-02T05:03:02.541Z"
  }
]
```

---

## 🚀 Next Steps

1. **Test welcome message** - Send "hi" to verify personalized greeting
2. **Test English voice note** - Verify extraction and English response
3. **Test Shona voice note** - Verify language detection and Shona response
4. **Test all commands** - Verify `/today`, `/week`, `/last`, `/delete`, `/help`
5. **Test edge cases** - Unknown commands, unclear audio, etc.

---

## 📝 Test Results Template

After testing, update this section:

### Test Session: [Date/Time]

| Test | Status | Notes |
|------|--------|-------|
| Welcome Message | ⏳ | |
| English Voice Note | ⏳ | |
| Shona Voice Note | ⏳ | |
| Mixed Language | ⏳ | |
| /today | ⏳ | |
| /week | ⏳ | |
| /last | ⏳ | |
| /delete | ⏳ | |
| /help | ⏳ | |
| Unknown Command | ⏳ | |
| Regular Text | ⏳ | |
| Unclear Audio | ⏳ | |

**Legend**: ✅ Pass | ❌ Fail | ⏳ Not Tested

---

## 🐛 Known Issues

- Firebase authentication failing (using backup JSON file instead)
- This is expected and handled gracefully

---

## 📞 WhatsApp Test Number

**Phone**: +263 78 246 5695  
**Webhook**: `https://glib-vivienne-unplagued.ngrok-free.dev/webhook`  
**Status**: Active ✅

---

**Ready to test!** Send a message to the WhatsApp number to begin testing.
