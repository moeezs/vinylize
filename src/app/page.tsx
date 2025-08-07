'use client';

import { useState } from 'react';
import SearchScreen from '@/components/SearchScreen';
import PlayerScreen from '@/components/PlayerScreen';
import InfoPanel from '@/components/InfoPanel';

export interface Song {
  trackId: number;
  trackName: string;
  artistName: string;
  artworkUrl100: string;
  previewUrl?: string;
}

export default function Home() {
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100">
      <InfoPanel />
      {!selectedSong ? (
        <SearchScreen onSongSelect={setSelectedSong} />
      ) : (
        <PlayerScreen song={selectedSong} onBack={() => setSelectedSong(null)} />
      )}
    </div>
  );
}
