/**
 * Gemini AI Service
 * Handles audio processing and data extraction using Google Gemini API
 */

const { GoogleGenerativeAI } = require('@google/generative-ai');
const { GoogleAIFileManager } = require('@google/generative-ai/server');
const fs = require('fs');

const API_KEY = process.env.GEMINI_API_KEY;
const MODEL_NAME = 'models/gemini-3-flash-preview';

const genAI = new GoogleGenerativeAI(API_KEY);
const fileManager = new GoogleAIFileManager(API_KEY);
const model = genAI.getGenerativeModel({ model: MODEL_NAME });

const SYSTEM_INSTRUCTION = `You are an expert Zimbabwean trade assistant. Listen to the audio. The speaker is a vendor in Harare. They will speak in a mix of English and Shona. 

Extract: 
1. Item Name
2. Quantity
3. Total Amount
4. Currency (identify if USD or ZiG)
5. Language used (detect if the speaker used primarily "english", "shona", or "mixed")

Output ONLY a clean JSON object: 
{
  "item": string, 
  "quantity": number, 
  "amount": number, 
  "currency": string,
  "language": string
}

If the audio is unclear, return {"error": "unclear", "language": "english"}.

IMPORTANT: Detect the primary language used by the speaker and include it in the "language" field.`;

/**
 * Process audio file and extract transaction data
 * @param {string} filePath - Path to audio file
 * @param {string} mimeType - MIME type of audio file
 * @returns {Promise<Object>} Extracted transaction data or error
 */
async function processAudio(filePath, mimeType = 'audio/ogg') {
    let uploadedFile = null;
    try {
        // Upload the file to Gemini
        const uploadResult = await fileManager.uploadFile(filePath, {
            mimeType: mimeType,
            displayName: 'WhatsApp Audio Note',
        });
        uploadedFile = uploadResult.file;

        // Generate content
        const result = await model.generateContent([
            { text: SYSTEM_INSTRUCTION },
            {
                fileData: {
                    mimeType: uploadedFile.mimeType,
                    fileUri: uploadedFile.uri,
                },
            },
        ]);

        const responseText = result.response.text();
        
        // Clean up markdown formatting if present
        const cleanedJson = responseText
            .replace(/```json/g, '')
            .replace(/```/g, '')
            .trim();
        
        // Parse JSON with error handling
        try {
            return JSON.parse(cleanedJson);
        } catch (parseError) {
            console.error('Failed to parse Gemini response:', cleanedJson);
            return { error: 'unclear' };
        }

    } catch (error) {
        console.error('Error processing audio with Gemini:', error);
        return { error: 'unclear' };
    } finally {
        // Clean up uploaded file from Gemini's servers
        if (uploadedFile) {
            try {
                await fileManager.deleteFile(uploadedFile.name);
            } catch (cleanupError) {
                console.error('Error cleaning up Gemini file:', cleanupError);
            }
        }
    }
}

module.exports = {
    processAudio,
};
