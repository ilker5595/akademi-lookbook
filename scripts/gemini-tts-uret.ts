import * as fs from "node:fs";
import * as path from "node:path";
import { execFileSync } from "node:child_process";

/**
 * Google AI Studio (Gemini 2.5 Flash Preview TTS) ile doğal Türkçe kadın sesi
 * ("Elif" tonunda sıcak kurumsal sunucu — Aoede/Kore sesi) üretir.
 *
 * Kullanım:
 *   GEMINI_API_KEY="..." npx tsx scripts/gemini-tts-uret.ts AYD-IC-01 AYD-IC-61 INO-01 INO-02 INO-06
 *
 * Not: API anahtarı kesinlikle koda veya Git'e yazılmaz, yalnızca ortam değişkeninden okunur.
 */

const PROJE_KOK = path.resolve(process.cwd());
const SENARYO_JSON = path.join(PROJE_KOK, "public", "data", "video-senaryolari.json");
const SES_KLASORU = path.join(PROJE_KOK, "public", "sesler");

interface VideoSenaryo {
  kod: string;
  ad: string;
  metin: string;
}

// 24kHz 16-bit Mono PCM -> WAV başlığı sarıcı
function pcmToWav(pcm: Buffer, sampleRate = 24000, channels = 1, bitsPerSample = 16): Buffer {
  const byteRate = (sampleRate * channels * bitsPerSample) / 8;
  const blockAlign = (channels * bitsPerSample) / 8;
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

function telaffuzHazirla(metin: string): string {
  return metin
    .replace(/U\.S\.\s*Polo\s*Assn\.?/gi, "Yu Es Polo Eysesen")
    .replace(/\bSD\s*[-–/]\s*USD\b/g, "Satış Danışmanı ve Uzman Satış Danışmanı")
    .replace(/\bRSD\s*[-–/]\s*II\.?\s*Müdür\b/gi, "Rehber Satış Danışmanı ve İkinci Müdür")
    .replace(/\bII\.?\s*Müdür\b/gi, "İkinci Müdür")
    .replace(/\bUSD\b/g, "Uzman Satış Danışmanı")
    .replace(/\bRSD\b/g, "Rehber Satış Danışmanı")
    .replace(/\bUDS\b/g, "Uzman Depo Sorumlusu")
    .replace(/\bUKS\b/g, "Uzman Kasa Sorumlusu")
    .replace(/\bMM\b/g, "Mağaza Müdürü")
    .replace(/\bKS\b/g, "Kasa Sorumlusu")
    .replace(/\bDS\b/g, "Depo Sorumlusu")
    .replace(/\bSD\b/g, "Satış Danışmanı")
    .replace(/\bYZ\b/g, "yapay zekâ")
    .replace(/\bUPT\b/g, "fiş başı ürün adedi")
    .replace(/\bNPS\b/g, "müşteri tavsiye skoru")
    .replace(/\bP&L\b/g, "kâr zarar")
    .replace(/\bBoF\b/g, "Business of Fashion")
    .replace(/\bHBR\b/g, "Harvard Business Review")
    .replace(/\b21ENC114\b|\b24ENC4479\b|\b26ENC5515\b|\b26ENC5396\b|\b26ENC5436\b|\b24ENC4398\b|\b26ENC5534\b|\b25ENC4942\b|\b25ENC4976\b|\b18ENC104\b|\b25ENC4790\b|\b25ENC4914\b|\b26ENC5021\b|\b25ENC4667\b|\b21ENC115\b|\b26ENC5550\b/g, "")
    .replace(/:\s*,/g, ":")
    .replace(/\s{2,}/g, " ")
    .trim();
}

async function ttsUret(apiKey: string, metin: string, sesAdi = "Aoede"): Promise<Buffer> {
  const okunacakMetin = telaffuzHazirla(metin);
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${encodeURIComponent(apiKey)}`;
  const body = {
    contents: [
      {
        parts: [
          {
            text: `Aşağıdaki kurumsal eğitim tanıtım metnini doğal, sıcak, enerjik ve akıcı bir Türkçe kadın sunucu tonuyla seslendir:\n\n${okunacakMetin}`,
          },
        ],
      },
    ],
    generationConfig: {
      responseModalities: ["AUDIO"],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: {
            voiceName: sesAdi,
          },
        },
      },
    },
  };

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini TTS hatası (${res.status}): ${errText.slice(0, 300)}`);
  }

  const json = (await res.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ inlineData?: { data?: string; mimeType?: string } }> };
    }>;
  };
  const inline = json.candidates?.[0]?.content?.parts?.[0]?.inlineData;
  if (!inline?.data) {
    throw new Error("Gemini TTS yanıtında ses verisi bulunamadı.");
  }
  const raw = Buffer.from(inline.data, "base64");
  if (inline.mimeType && inline.mimeType.includes("wav")) {
    return raw;
  }
  return pcmToWav(raw, 24000, 1, 16);
}

async function main() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    console.error("HATA: GEMINI_API_KEY ortam değişkeni tanımlı değil.");
    process.exit(1);
  }

  const arglar = process.argv.slice(2);
  const tumEksikler = arglar.includes("--all-missing");
  const hedefKodlar = arglar.filter((a) => !a.startsWith("--"));
  const sesAdi = process.env.GEMINI_VOICE || "Aoede";
  const tumSenaryolar = JSON.parse(fs.readFileSync(SENARYO_JSON, "utf-8")) as VideoSenaryo[];

  fs.mkdirSync(SES_KLASORU, { recursive: true });

  let secilenler: VideoSenaryo[];
  if (tumEksikler) {
    secilenler = tumSenaryolar.filter(
      (s) => !fs.existsSync(path.join(SES_KLASORU, `${s.kod}.m4a`))
    );
  } else if (hedefKodlar.length > 0) {
    secilenler = tumSenaryolar.filter((s) => hedefKodlar.includes(s.kod));
  } else {
    secilenler = tumSenaryolar.slice(0, 5);
  }

  console.log(`${secilenler.length} eğitim için Gemini TTS (${sesAdi}) seslendirmesi üretiliyor...`);
  let basarili = 0;
  let hatali = 0;

  for (let i = 0; i < secilenler.length; i++) {
    const s = secilenler[i];
    let deneme = 0;
    let oldu = false;
    while (deneme < 3 && !oldu) {
      deneme++;
      try {
        const wavBuf = await ttsUret(apiKey, s.metin, sesAdi);
        const wavYol = path.join(SES_KLASORU, `${s.kod}.wav`);
        const m4aYol = path.join(SES_KLASORU, `${s.kod}.m4a`);
        fs.writeFileSync(wavYol, wavBuf);
        execFileSync("afconvert", ["-f", "m4af", "-d", "aac", "-b", "64000", wavYol, m4aYol]);
        fs.unlinkSync(wavYol);
        const kb = Math.round(fs.statSync(m4aYol).size / 1024);
        basarili++;
        oldu = true;
        console.log(`  ✓ [${i + 1}/${secilenler.length}] ${s.kod} — ${s.ad} (${kb} KB .m4a)`);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (deneme < 3) {
          console.warn(`  ↻ ${s.kod} tekrar deneniyor (${deneme}/3): ${msg.slice(0, 120)}`);
          await new Promise((r) => setTimeout(r, 4000 * deneme));
        } else {
          hatali++;
          console.error(`  ✗ ${s.kod} başarısız: ${msg.slice(0, 160)}`);
        }
      }
    }
    // Hız sınırına (rate limit) takılmamak için nazik aralık
    if (i < secilenler.length - 1) {
      await new Promise((r) => setTimeout(r, 1200));
    }
  }
  console.log(`TAMAMLANDI: ${basarili} başarılı, ${hatali} hatalı.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
