// Shapes of the GraphQL `RawMedia` object, as far as this script uses them.

export interface Rendition {
  bitrate?: number;
  codecs?: string;
  duration?: number;
  height?: number;
  width?: number;
  videoCodec?: string;
  quality?: string;
  sourceURL?: string;
}

export interface RawMediaAsset {
  id?: string;
  aspectRatio?: number;
  renditions?: Rendition[] | null;
}

export interface RawMedia {
  id?: string;
  status?: string;
  assets?: RawMediaAsset[] | null;
}

// Where a clip was made: offsetSeconds is the clip point, in VOD time when
// vodID is set and in broadcast time otherwise (see CreateRawMedia's input).
export interface ClipSource {
  vodID: string | null;
  broadcastID: string | null;
  offsetSeconds: number;
  login: string | null;
}

export interface ClipContext extends ClipSource {
  rawMediaID: string;
}
