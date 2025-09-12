declare module 'fluent-ffmpeg' {
  import * as fs from 'fs';

  interface FfmpegCommand {
    input(source: string): FfmpegCommand;
    on(event: 'error', callback: (err: Error, stdout: string, stderr: string) => void): FfmpegCommand;
    on(event: 'end', callback: () => void): FfmpegCommand;
    mergeToFile(output: string, tempDir?: string): FfmpegCommand;
  }

  interface FfmpegStatic {
    (): FfmpegCommand;
    setFfmpegPath(path: string): void;
    setFfprobePath(path: string): void;
    version(path?: string): string;
  }

  const ffmpeg: FfmpegStatic;
  export = ffmpeg;
}
