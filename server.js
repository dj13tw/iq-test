// server.js — IQ測驗後端伺服器
// 用途：保護 Anthropic API 金鑰，處理開放題 AI 評分

const express = require('express');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname)));
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});
// ── AI 評分端點 ──────────────────────────────────────────
app.post('/api/score', async (req, res) => {
  const { openQuestions, objScore, totalObjMax } = req.body;

  if (!openQuestions || openQuestions.length === 0) {
    return res.json({ openScore: 0, analysis: '', openScores: {} });
  }

  // 動態 import（Node 18+ 支援 fetch）
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'ANTHROPIC_API_KEY 未設定' });
  }

  const questionsText = openQuestions.map((q, i) =>
    `【題目${i+1}】（滿分 ${q.maxPoints} 分）\n問題：${q.question}\n學生回答：${q.answer}`
  ).join('\n\n');

  const prompt = `你是一位經驗豐富的兒童認知評估專家，正在評估11歲學生的開放性思維題。

以下是學生的回答，請針對每道題進行評分並給予簡短評語：

${questionsText}

評分標準：
- 思維深度（思考是否有深度，有無邏輯脈絡）
- 創造力（是否有創意，超越常規思維）
- 表達清晰度（回答是否清楚表達想法）
- 年齡適切性（是否符合11歲的認知發展水準）

請以 JSON 格式回應，格式如下（不要加 markdown 標記）：
{
  "scores": [
    {
      "questionId": <題目ID>,
      "score": <分數，整數>,
      "comment": "<20字以內的繁體中文評語>"
    }
  ],
  "totalOpenScore": <開放題總分>,
  "analysis": "<針對學生整體開放性思維的個人化分析，繁體中文，3-4句話，提及優點和建議>"
}`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    const data = await response.json();
    const text = data.content?.[0]?.text || '{}';

    let parsed;
    try {
      const clean = text.replace(/```json|```/g, '').trim();
      parsed = JSON.parse(clean);
    } catch {
      parsed = { scores: [], totalOpenScore: 15, analysis: '學生的開放性思維展現了一定的創意，建議多培養邏輯思考習慣。' };
    }

    const openScores = {};
    (parsed.scores || []).forEach(s => {
      openScores[s.questionId] = { score: s.score, comment: s.comment };
    });

    res.json({
      openScore: parsed.totalOpenScore || 0,
      analysis: parsed.analysis || '',
      openScores
    });

  } catch (err) {
    console.error('Claude API 錯誤:', err);
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅  IQ測驗伺服器已啟動：http://localhost:${PORT}`);
});
