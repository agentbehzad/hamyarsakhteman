/**
 * لایه انتزاعی هوش مصنوعی — OMEGA 9 · P4 · مورد تأییدشده ۱۳
 *
 * هدف: هیچ route / کامپوننتی نباید مستقیماً به provider مدل وابسته باشد.
 * سندباکس → z-ai-web-dev-sdk (فقط backend — هرگز در client import نشود)
 * تولید   → @ai-sdk/zai روی AI SDK 7 (generateText / generateObject با zod)
 *           پس از تهیه کلید API، تنها این فایل تغییر می‌کند و مصرف‌کننده‌ها
 *           از طریق getAi() دست‌نخورده می‌مانند.
 *
 * قواعد مصرف:
 *  1. فقط داخل route handler / server code فراخوانی شود.
 *  2. خروجی ساخت‌یافته با zod schema اعتبارسنجی شود (مشترک با فرم‌ها).
 *  3. متن خام مدل مستقیم به UI داده‌زنی نشود؛ از مسیر همان لایه‌بندی API رد شود.
 *  4. مسیرهای AI در تولید باید با rate-limit (src/lib/rate-limit.ts) محافظت شوند.
 */

export type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export interface AiProvider {
  /** تک‌مرحله‌ای: پیام‌ها → متن خروجی مدل */
  chat(messages: ChatMessage[]): Promise<string>;
}

/** Provider سندباکس: z-ai-web-dev-sdk (GLM) */
class ZaiSandboxProvider implements AiProvider {
  async chat(messages: ChatMessage[]): Promise<string> {
    const { default: ZAI } = await import("z-ai-web-dev-sdk");
    const zai = await ZAI.create();
    // خروجی SDK از نوع Promise<any> است؛ شکل استاندارد OpenAI-compatible:
    const res: unknown = await zai.chat.completions.create({ messages });
    const choices = (res as { choices?: Array<{ message?: { content?: string } }> })
      .choices;
    return choices?.[0]?.message?.content ?? "";
  }
}

/** Provider تولید (placeholder عمدی): AI SDK 7 + @ai-sdk/zai */
class ProductionAiProvider implements AiProvider {
  async chat(): Promise<string> {
    // عمداً بدون import — پکیج‌های «ai» و «@ai-sdk/zai» هنوز نصب نشده‌اند تا
    // وابستگی تولیدی بدون کلید به bundle اضافه نشود. پس از تأمین کلید:
    //   1) bun add ai @ai-sdk/zai
    //   2) پیاده‌سازی: const { generateText } = await import("ai");
    //      const { createZAI } = await import("@ai-sdk/zai");
    //      const { text } = await generateText({ model: createZAI(apiKey), messages });
    throw new Error(
      "AI provider تولید پیکربندی نشده است — ai + @ai-sdk/zai را نصب و این متد را پیاده کنید (OMEGA 9 مورد ۱۳)."
    );
  }
}

export function getAi(): AiProvider {
  return process.env.NODE_ENV === "production"
    ? new ProductionAiProvider()
    : new ZaiSandboxProvider();
}
