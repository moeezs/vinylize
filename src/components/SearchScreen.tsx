'use client';

import { useState, useEffect, useCallback } from 'react';
import { Song } from '@/app/page';
import VinylCard from './VinylCard';

interface SearchScreenProps {
    onSongSelect: (song: Song) => void;
}

export default function SearchScreen({ onSongSelect }: SearchScreenProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [songs, setSongs] = useState<Song[]>([]);
    const [loading, setLoading] = useState(false);

    const searchSongs = useCallback(async (query: string) => {
        if (!query.trim()) {
            setSongs([]);
            return;
        }

        setLoading(true);
        try {
            const response = await fetch(
                `https://itunes.apple.com/search?term=${encodeURIComponent(
                    query
                )}&media=music&entity=song&limit=12`
            );
            const data = await response.json();
            setSongs(data.results || []);
        } catch (error) {
            console.error('Search failed:', error);
            setSongs([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            searchSongs(searchQuery);
        }, 300);

        return () => clearTimeout(timeoutId);
    }, [searchQuery, searchSongs]);

    return (
        <div className="container mx-auto px-4 py-16">
            <div className="max-w-2xl mx-auto text-center mb-16">
                <div className="mb-12">
                    <h1 className="text-6xl font-bold text-amber-900 mb-4 tracking-tight">
                        Vinylize
                    </h1>
                    <div className="flex items-center justify-center gap-4 mb-8">
                        <div className="w-8 h-0.5 bg-amber-600 rounded-full"></div>
                        <span className="text-2xl">🎵</span>
                        <div className="w-8 h-0.5 bg-amber-600 rounded-full"></div>
                    </div>
                </div>
                
                <p className="text-lg text-amber-700 mb-8">
                    Discover and play your favorite music on vinyl
                </p>
                
                <div className="relative max-w-md mx-auto">
                    <input
                        type="text"
                        placeholder="Search for songs, artists, or albums..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full px-6 py-4 text-lg rounded-xl border-2 border-amber-200 bg-white text-amber-900 placeholder-amber-500 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all duration-300 shadow-sm"
                    />
                    {loading && (
                        <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                            <div className="animate-spin rounded-full h-5 w-5 border-2 border-amber-300 border-t-amber-600"></div>
                        </div>
                    )}
                    {!loading && searchQuery && (
                        <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-amber-500">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>
                    )}
                </div>
            </div>

            {songs.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 max-w-6xl mx-auto">
                    {songs.map((song) => (
                        <VinylCard
                            key={song.trackId}
                            song={song}
                            onClick={() => onSongSelect(song)}
                        />
                    ))}
                </div>
            )}

            {searchQuery && !loading && songs.length === 0 && (
                <div className="text-center text-amber-600 mt-16">
                    <div className="text-4xl mb-4">🔍</div>
                    <p className="text-lg">No songs found. Try a different search term.</p>
                </div>
            )}
        </div>
    );
}
