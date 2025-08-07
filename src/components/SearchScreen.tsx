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
            <div className="max-w-3xl mx-auto text-center mb-16">
                <div className="mb-8">
                    <h1 className="text-7xl font-black bg-gradient-to-r text-amber-900 bg-clip-text mb-4 mt-10 tracking-tight">
                        Vinylize
                    </h1>
                    <div className="flex items-center justify-center gap-3 mb-6">
                        <div className="w-12 h-0.5 bg-gradient-to-r from-amber-600 to-amber-700 rounded-full"></div>
                        <span className="text-2xl">🎵</span>
                        <div className="w-12 h-0.5 bg-gradient-to-r from-amber-600 to-amber-700 rounded-full"></div>
                    </div>
                </div>

                <p className="text-xl text-slate-600 mb-12 font-medium">
                    Discover and play your favorite music on vinyl
                </p>

                <div className="relative max-w-lg mx-auto">
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-2xl blur-xl opacity-20"></div>
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Search for songs, artists, or albums..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full px-6 py-4 text-lg rounded-2xl border-2 border-slate-200 bg-white/80 backdrop-blur-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100 transition-all duration-300 shadow-lg"
                        />
                        {loading && (
                            <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                                <div className="animate-spin rounded-full h-6 w-6 border-2 border-indigo-300 border-t-indigo-600"></div>
                            </div>
                        )}
                        {!loading && searchQuery && (
                            <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-slate-400">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {songs.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 max-w-7xl mx-auto">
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
                <div className="text-center text-slate-500 mt-16">
                    <div className="text-6xl mb-4">🔍</div>
                    <p className="text-xl">No songs found. Try a different search term.</p>
                </div>
            )}
        </div>
    );
}
