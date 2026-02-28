import { GoogleGenAI, Type } from "@google/genai";
import { Deed, Behavior } from "../context/AppContext";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

const MODEL_TEXT = "gemini-3-flash-preview";

export const getBehaviorInsights = async (deeds: Deed[], childName: string) => {
  const deedsSummary = deeds.slice(0, 50).map(d => ({
    title: d.title,
    type: d.type,
    points: d.points,
    timestamp: new Date(d.timestamp).toLocaleDateString()
  }));

  const response = await ai.models.generateContent({
    model: MODEL_TEXT,
    contents: `Dựa trên danh sách các hành vi của bé ${childName} sau đây, hãy phân tích xu hướng hành vi và đưa ra 3 lời khuyên tâm lý ngắn gọn cho ba mẹ. 
    Hành vi: ${JSON.stringify(deedsSummary)}
    Trả về định dạng JSON: { "analysis": "...", "tips": ["...", "...", "..."] }`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          analysis: { type: Type.STRING },
          tips: { type: Type.ARRAY, items: { type: Type.STRING } }
        }
      }
    }
  });

  return JSON.parse(response.text || '{}');
};

export const generatePersonalizedStory = async (deeds: Deed[], childName: string) => {
  const recentGoodDeeds = deeds.filter(d => d.type === 'good').slice(0, 5).map(d => d.title);
  
  const response = await ai.models.generateContent({
    model: MODEL_TEXT,
    contents: `Viết một câu chuyện ngắn (khoảng 200 chữ) cho bé ${childName} nghe. Trong truyện, bé là một hiệp sĩ/siêu anh hùng đã thực hiện các việc tốt sau: ${recentGoodDeeds.join(', ')}. 
    Câu chuyện nên mang tính khích lệ, vui vẻ và kết thúc bằng một lời khen ngợi.`,
  });

  return response.text;
};

export const getParentingAdvice = async (question: string, childName: string) => {
  const response = await ai.models.generateContent({
    model: MODEL_TEXT,
    contents: `Bạn là một chuyên gia tâm lý giáo dục trẻ em. Ba mẹ của bé ${childName} hỏi: "${question}". 
    Hãy đưa ra lời khuyên chân thành, khoa học và dễ áp dụng theo phương pháp giáo dục tích cực.`,
  });

  return response.text;
};

export const processVoiceInput = async (transcript: string, behaviors: Behavior[]) => {
  const response = await ai.models.generateContent({
    model: MODEL_TEXT,
    contents: `Phân tích câu nói sau để trích xuất thông tin hành vi của bé: "${transcript}".
    Danh sách các loại hành vi có sẵn: ${JSON.stringify(behaviors.map(b => ({ id: b.id, title: b.title, type: b.type })))}
    Hãy tìm hành vi khớp nhất hoặc tạo mới nếu không có.
    Trả về JSON: { "title": "...", "type": "good" | "bad", "points": number, "category": "...", "level": "..." }`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          type: { type: Type.STRING },
          points: { type: Type.NUMBER },
          category: { type: Type.STRING },
          level: { type: Type.STRING }
        }
      }
    }
  });

  return JSON.parse(response.text || '{}');
};

export const suggestChallenge = async (deeds: Deed[], childName: string) => {
  const recentBadDeeds = deeds.filter(d => d.type === 'bad').slice(0, 3).map(d => d.title);
  
  const response = await ai.models.generateContent({
    model: MODEL_TEXT,
    contents: `Dựa trên những điểm bé ${childName} cần cải thiện: ${recentBadDeeds.join(', ')}, hãy tạo ra một "Thử thách thông minh" cho tuần tới.
    Thử thách nên cụ thể, có thể đo lường được và mang tính khích lệ.
    Trả về JSON: { "challengeTitle": "...", "description": "...", "rewardPoints": number }`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          challengeTitle: { type: Type.STRING },
          description: { type: Type.STRING },
          rewardPoints: { type: Type.NUMBER }
        }
      }
    }
  });

  return JSON.parse(response.text || '{}');
};

export const analyzeDeedImage = async (base64Image: string) => {
  const response = await ai.models.generateContent({
    model: MODEL_TEXT,
    contents: {
      parts: [
        { inlineData: { mimeType: "image/jpeg", data: base64Image } },
        { text: "Phân tích hình ảnh này và cho biết bé đang làm việc tốt gì. Trích xuất thông tin hành vi. Trả về JSON: { \"title\": \"...\", \"type\": \"good\", \"points\": number, \"category\": \"...\", \"level\": \"...\" }" }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          type: { type: Type.STRING },
          points: { type: Type.NUMBER },
          category: { type: Type.STRING },
          level: { type: Type.STRING }
        }
      }
    }
  });

  return JSON.parse(response.text || '{}');
};
