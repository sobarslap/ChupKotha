export type MoodSlug = "tong" | "cox" | "borsha" | "raat";
export type ViewId = "home" | "about" | "songs" | "lyrics" | "contact";

export interface Track {
  id: string;
  title: string;
  artist: string;
  artistUrl?: string;
  audioUrl: string;
  source: string;
  license?: string;
  mood: MoodSlug;
  lyrics?: string;
}

export interface AmbientLayer {
  id: string;
  label: string;
  audioUrl: string;
  defaultVolume: number;
}

export interface Mood {
  slug: MoodSlug;
  nameBn: string;
  nameEn: string;
  tagline: string;
  timeLabel: string;
  imageUrl?: string;
  /** Spotify playlist for this mood. Audio streams from Spotify — nothing hosted here. */
  spotifyPlaylistUrl?: string;
  palette: {
    bg: string;
    bgFar: string;
    ink: string;
    inkSoft: string;
    panel: string;
    accent: string;
  };
  defaultStartHour: number;
  defaultEndHour: number;
  ambient: AmbientLayer[];
}
