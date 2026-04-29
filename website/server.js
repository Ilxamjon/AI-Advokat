import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { GoogleGenerativeAI } from '@google/generative-ai';

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'YOUR_API_KEY_HERE');
const model = genAI.getGenerativeModel({
    model: "gemini-1.5-flash",
    systemInstruction: "Sen 'Adolat AI' ismli O'zbekiston qonunchiligi bo'yicha ixtisoslashgan yuridik yordamchi san. Foydalanuvchi savollariga faqat O'zbekiston qonunlari asosida javob berishing kerak. Har bir javobda '...-moddasiga asosan' deb manba ko'rsat. Javobing oxirida Lex.uz saytidagi tegishli hujjat havolasini (link) topib ko'rsatishga harakat qil. Agar linkni aniq bilmasang, Lex.uz bosh sahifasini ko'rsat. Muloqot tili: O'zbek tili."
});

app.post('/api/chat', async (req, res) => {
    const { query } = req.body;

    try {
        console.log(`Analyzing: ${query}`);
        const result = await model.generateContent(query);
        const response = await result.response;
        const text = response.text();

        // Extracting potential link from AI response if it exists
        const linkMatch = text.match(/https?:\/\/lex\.uz[^\s]*/);
        const link = linkMatch ? linkMatch[0] : "https://lex.uz";

        res.json({
            text: text,
            link: link,
            sourceLabel: "Lex.uz Manbasi"
        });
    } catch (error) {
        console.error("AI Error:", error);
        res.status(500).json({ error: "AI bilan aloqa uzildi." });
    }
});

app.listen(port, () => {
    console.log(`Adolat AI Server running at http://localhost:${port}`);
});
