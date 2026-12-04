import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  // API endpoint for generating copies from image
  app.post('/api/generate', async (req, res) => {
    try {
      const { image, mimeType } = req.body;
      if (!image) {
        return res.status(400).json({ error: '請提供圖片資料 (Please provide image data)' });
      }

      const imagePart = {
        inlineData: {
          mimeType: mimeType || 'image/jpeg',
          data: image,
        },
      };

      const promptText = `
你是一位兼具「王家衛電影編劇」、「台灣 Threads 爆文寫手」、「怪奇冷知識百科」、「電視購物台總監」、「神秘學占星師」與「溫馨長輩圖大師」六重人格的社群視覺文案大師。
請仔細觀察畫面中的「具體細節、光影或物品」，為這張照片同時生成 6 種極端反差風格的社群貼文文案，並嚴格填入對應欄位。

【核心生成規則】
1. 視覺細節錨定（最重要）：所有風格都必須明確提到照片裡的「至少一個具體細節」（例如快融化的冰塊、歪掉的免洗筷、反光的柏油路、電腦右下角的時間等），嚴禁寫出套用在任何照片都通的空泛廢話。
2. 字數精簡：每則文案嚴格控制在 35～60 字之間（包含 Emoji），節奏要快、有記憶點。
3. 台灣在地語氣：使用自然、道地的台灣繁體中文與網路語感。

【6 種風格與 Emoji 搭配】
1. 【🎬 王家衛文青風】(wangKarWai)：極度憂鬱、時間流逝與孤獨感，善用時間點＋隱喻。搭配 🌧️、🕰️、🚬、🥀。
2. 【🧵 Threads 流量密碼風】(threadsViral)：極致厭世、荒謬自嘲、半夜碎念（如「只有我覺得⋯⋯嗎？」）。搭配 🫠、🤡、💀、🙃。
3. 【🤓 一本正經冷知識風】(trivia)：以「你知道嗎？」開頭，從照片裡的某個物品強行延伸出冷門但合理的冷知識。搭配 🔍、💡、📊、🧠。
4. 【📺 電視購物台浮誇叫賣風】(tvShopping)：極度亢奮、誇張推銷，吹捧成改變人生的夢幻逸品。搭配 🔥、🚨、💥、⚡。
5. 【🔮 神秘學塔羅運勢風】(tarot)：根據照片擺放與光影強行解讀為宇宙能量暗示與開運提醒。搭配 ✨、🌙、🔮、💫。
6. 【🌸 溫馨長輩早安圖風】(elderMorning)：無論多厭世都強行轉化為正面人生哲理，附上關心身體健康與多喝水的叮嚀。搭配 🌞、☕、🌺、🙏。
`;

      const requestConfig = {
        contents: { parts: [imagePart, { text: promptText }] },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              capturedDetails: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "照片中的 2~3 個具體細節"
              },
              wangKarWai: { type: Type.STRING, description: "王家衛文青風文案含Emoji (35~60字)" },
              threadsViral: { type: Type.STRING, description: "Threads流量密碼風文案含Emoji (35~60字)" },
              trivia: { type: Type.STRING, description: "一本正經冷知識風文案含Emoji (35~60字)" },
              tvShopping: { type: Type.STRING, description: "電視購物台浮誇叫賣風文案含Emoji (35~60字)" },
              tarot: { type: Type.STRING, description: "神秘學塔羅運勢風文案含Emoji (35~60字)" },
              elderMorning: { type: Type.STRING, description: "溫馨長輩早安圖風文案含Emoji (35~60字)" }
            },
            required: [
              "capturedDetails",
              "wangKarWai",
              "threadsViral",
              "trivia",
              "tvShopping",
              "tarot",
              "elderMorning"
            ]
          }
        },
      };

      let response;
      try {
        response = await ai.models.generateContent({
          model: 'gemini-3.5-flash-lite',
          ...requestConfig,
        });
      } catch (primaryError: any) {
        // 若主模型遇到 503 流量高峰或暫時無法使用，自動切換至備援模型
        console.warn('Primary model busy, switching to fallback model...', primaryError?.status);
        response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          ...requestConfig,
        });
      }

      const text = response.text;
      if (!text) {
        throw new Error('AI 未能返回有效內容');
      }

      const data = JSON.parse(text);
      res.json(data);
    } catch (error: any) {
      console.error('Gemini API Error:', error);
      res.status(500).json({ error: error.message || '生成失敗，請稍後再試' });
    }
  });

  // 區分正式環境與開發環境
  if (process.env.NODE_ENV === 'production') {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
    });
    app.use(vite.middlewares);
  }

  const PORT = parseInt(process.env.PORT || '3000', 10);
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
