const CATEGORY_LABELS = { suggestion: "기능 건의", question: "기타 문의" };
const FIELD_LIMITS = {
  title: 80,
  message: 3000,
};
const REQUEST_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const WINDOW_MS = 10 * 60 * 1000;

function createFeedbackHandler(client, getConfig = () => ({
  webhookUrl: process.env.DISCORD_FEEDBACK_WEBHOOK_URL,
})) {
  // 서버 프로세스별로 최근 요청 수만 보관하고, 문의 내용은 별도로 저장하지 않음
  const attempts = new Map();

  return async (req, res) => {
    const body = req.body;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return res.status(400).json({ error: "입력 내용을 확인해주세요." });
    }
    const category = typeof body.category === "string" && Object.hasOwn(CATEGORY_LABELS, body.category)
      ? CATEGORY_LABELS[body.category] : null;
    const requestId = req.get("Idempotency-Key");
    if (!category || !REQUEST_ID.test(requestId || "") || body.consent !== true) {
      return res.status(400).json({ error: "분류와 개인정보 안내 확인 여부를 확인해주세요." });
    }

    const fields = {};
    for (const [field, limit] of Object.entries(FIELD_LIMITS)) {
      const value = body[field] ?? "";
      if (typeof value !== "string" || value.length > limit || value.includes("\0")) {
        return res.status(400).json({ error: "입력 내용이 너무 길거나 형식이 올바르지 않습니다." });
      }
      fields[field] = value.trim();
    }
    if (!fields.title || fields.message.length < 10 || /[\r\n]/.test(fields.title)) {
      return res.status(400).json({ error: "제목과 10자 이상의 내용을 입력해주세요." });
    }
    const config = getConfig();
    let webhookUrl;
    try {
      webhookUrl = new URL(config.webhookUrl);
      if (webhookUrl.origin !== "https://discord.com" ||
          !/^\/api(?:\/v\d+)?\/webhooks\/\d+\/[A-Za-z0-9_-]+\/?$/.test(webhookUrl.pathname) ||
          webhookUrl.username || webhookUrl.password) throw new Error("Invalid webhook URL");
      webhookUrl.search = "";
      webhookUrl.hash = "";
      // 메시지 생성 결과를 확인한 뒤에만 접수 완료로 응답함
      webhookUrl.searchParams.set("wait", "true");
    } catch {
      return res.status(503).json({ error: "현재 접수할 수 없습니다. 잠시 후 다시 시도하거나 하단 이메일로 문의해주세요." });
    }

    const now = Date.now();
    for (const [ip, entry] of attempts) {
      if (entry.expires <= now) attempts.delete(ip);
    }
    const ip = req.ip;
    const entry = attempts.get(ip) || { count: 0, expires: now + WINDOW_MS };
    if (entry.count >= 3 || (!attempts.has(ip) && attempts.size >= 10000)) {
      res.set("Retry-After", String(Math.ceil((entry.expires - now) / 1000)));
      return res.status(429).json({ error: "짧은 시간에 문의가 여러 번 접수되었습니다. 잠시 후 다시 시도해주세요." });
    }
    entry.count += 1;
    attempts.set(ip, entry);

    try {
      const response = await client.post(webhookUrl.toString(), {
        allowed_mentions: { parse: [] },
        embeds: [{
          title: fields.title,
          description: fields.message,
          color: 0x31acc2,
          fields: [
            { name: "분류", value: category, inline: true },
            { name: "접수 번호", value: requestId },
          ],
          timestamp: new Date(now).toISOString(),
          footer: { text: "메짱 문의 접수" },
        }],
      }, {
        timeout: 10000,
        maxRedirects: 0,
      });
      if (!response.data?.id) throw new Error("Missing Discord message ID");
      return res.json({ requestId });
    } catch {
      // 웹훅 주소와 문의 내용을 로그·응답에 노출하지 않음
      return res.status(502).json({ error: "문의 전송을 확인하지 못했습니다. 작성한 내용은 유지되니 다시 시도해주세요." });
    }
  };
}

module.exports = { createFeedbackHandler };
