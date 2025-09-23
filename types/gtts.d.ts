declare module 'gtts' {
  interface GTTSOptions {
    lang?: string;
    slow?: boolean;
  }

  class GTTS {
    constructor(text: string, lang?: string);
    save(filePath: string, callback: (err: Error | null) => void): void;
  }

  export default GTTS;
}
