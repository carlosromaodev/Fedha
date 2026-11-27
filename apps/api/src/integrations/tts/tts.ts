export interface TtsVoice {
  provider: string;
  providerVoiceId: string;
}

export interface TtsResult {
  data: Buffer;
  mime: string;
  ext: string;
  durationMs: number;
}

export interface TtsEngine {
  name: string;
  synthesize(text: string, voice: TtsVoice): Promise<TtsResult>;
}

export class ElevenLabsTts implements TtsEngine {
  name = "elevenlabs";
  constructor(private key: string, private voices: Record<string, string>) {}

  async synthesize(text: string, voice: TtsVoice): Promise<TtsResult> {
    const id = this.voices[voice.providerVoiceId || "pt-PT-RaquelNeural"];
    if (!id) throw new Error("Voz ElevenLabs por configurar.");
    const response = await fetch("https://api.elevenlabs.io/v1/text-to-speech/" + encodeURIComponent(id) + "?output_format=mp3_44100_128", {
      method: "POST",
      headers: { "xi-api-key": this.key, "Content-Type": "application/json", Accept: "audio/mpeg" },
      body: JSON.stringify({ text, model_id: "eleven_multilingual_v2" }),
      signal: AbortSignal.timeout(30000),
    });
    if (!response.ok) throw new Error("ElevenLabs TTS: HTTP " + response.status);
    const data = Buffer.from(await response.arrayBuffer());
    if (!data.length) throw new Error("O ElevenLabs devolveu áudio vazio.");
    return { data, mime: "audio/mpeg", ext: "mp3", durationMs: Math.round(data.length / 16) };
  }
}

/**
 * TTS de desenvolvimento: gera um WAV com tons suaves (um por palavra) e duração proporcional ao texto.
 * Serve para testar o overlay e o Player sem fornecedor. Não lê o texto.
 */
export class MockTts implements TtsEngine {
  name = "mock";
  async synthesize(text: string): Promise<TtsResult> {
    const rate = 16000;
    const words = text.trim().split(/\s+/).filter(Boolean);
    const durationMs = Math.min(20000, Math.max(1500, text.length * 65));
    const samples = Math.floor((rate * durationMs) / 1000);
    const pcm = Buffer.alloc(samples * 2);
    const perWord = Math.max(1, Math.floor(samples / Math.max(1, words.length)));
    for (let i = 0; i < samples; i++) {
      const w = Math.floor(i / perWord);
      const pos = (i % perWord) / perWord;
      const freq = 220 + ((w * 37) % 180);
      const env = pos < 0.7 ? Math.sin((Math.PI * pos) / 0.7) : 0;
      const v = Math.sin((2 * Math.PI * freq * i) / rate) * env * 0.25;
      pcm.writeInt16LE(Math.round(v * 32767), i * 2);
    }
    return { data: wav(pcm, rate), mime: "audio/wav", ext: "wav", durationMs };
  }
}

async function loadSpeechWorker() {
  const { default: initialize } = await import("@echogarden/espeak-ng-emscripten");
  const module = await initialize();
  return new module.eSpeakNGWorker();
}

export class PortugueseTts implements TtsEngine {
  name = "espeak";
  private worker?: ReturnType<typeof loadSpeechWorker>;

  async synthesize(text: string, voice: TtsVoice): Promise<TtsResult> {
    this.worker ??= loadSpeechWorker().catch(error => {
      this.worker = undefined;
      throw error;
    });
    const worker = await this.worker;
    const language = voice.providerVoiceId.startsWith("pt-BR") ? "pt-br" : "pt-pt";
    worker.set_voice(language + (voice.providerVoiceId.includes("Duarte") || language === "pt-br" ? "" : "+f3"));
    worker.set_rate(160);
    const chunks: Buffer[] = [];
    worker.synthesize(escapeXml(text), samples => {
      if (samples?.length) chunks.push(Buffer.from(new Uint8Array(samples.buffer, samples.byteOffset, samples.byteLength)));
    });
    const pcm = Buffer.concat(chunks);
    if (!pcm.length) throw new Error("Não foi possível sintetizar a mensagem.");
    return { data: wav(pcm, 22050), mime: "audio/wav", ext: "wav", durationMs: Math.round(pcm.length / 44.1) };
  }
}

export function wav(pcm: Buffer, rate: number): Buffer {
  const h = Buffer.alloc(44);
  h.write("RIFF", 0); h.writeUInt32LE(36 + pcm.length, 4); h.write("WAVE", 8);
  h.write("fmt ", 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write("data", 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}

/** Azure AI Speech (tem vozes pt-PT e pt-BR). Precisa de AZURE_TTS_KEY e AZURE_TTS_REGION. */
export class AzureTts implements TtsEngine {
  name = "azure";
  constructor(private key: string, private region: string) {}
  async synthesize(text: string, voice: TtsVoice): Promise<TtsResult> {
    const voiceName = voice.providerVoiceId || "pt-PT-RaquelNeural";
    const lang = voiceName.slice(0, 5);
    const ssml = `<speak version="1.0" xml:lang="${lang}"><voice name="${voiceName}">${escapeXml(text)}</voice></speak>`;
    const res = await fetch(`https://${this.region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
      method: "POST",
      headers: {
        "Ocp-Apim-Subscription-Key": this.key,
        "Content-Type": "application/ssml+xml",
        "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3",
        "User-Agent": "fedha-api",
      },
      body: ssml,
    });
    if (!res.ok) throw new Error(`Azure TTS ${res.status}: ${await res.text()}`);
    const data = Buffer.from(await res.arrayBuffer());
    return { data, mime: "audio/mpeg", ext: "mp3", durationMs: Math.round((data.length * 8) / 48) };
  }
}

const escapeXml = (s: string) =>
  s.replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]!);
