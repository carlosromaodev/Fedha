declare module "@echogarden/espeak-ng-emscripten" {
  interface SpeechWorker {
    set_voice(name: string): void;
    set_rate(rate: number): void;
    synthesize(text: string, receive: (samples: Int16Array | null) => void): void;
  }
  export default function initialize(): Promise<{ eSpeakNGWorker: new () => SpeechWorker }>;
}
