export const stopTracks = (stream: MediaStream) => stream.getTracks().forEach((track) => track.stop());
