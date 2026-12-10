export type WriterRequest =
  | { id: number; type: "append"; path: string[]; data: ArrayBuffer }
  | { id: number; type: "replace"; path: string[]; data: ArrayBuffer }
  | { id: number; type: "close" };

export type WriterResponse =
  | { id: number; ok: true; size: number }
  | { id: number; ok: false; errorName: string; message: string };
