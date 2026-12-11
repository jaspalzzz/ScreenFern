import { registerAacEncoder } from "@mediabunny/aac-encoder";

registerAacEncoder();

export { compressMp4, exportMp4 } from "./mp4";
