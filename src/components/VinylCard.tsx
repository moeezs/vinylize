'use client';

import Image from 'next/image';
import { Song } from '@/app/page';

interface VinylCardProps {
    song: Song;
    onClick: () => void;
}

export default function VinylCard({ song, onClick }: VinylCardProps) {
    const artworkUrl = song.artworkUrl100.replace('100x100bb', '300x300bb');

    return (
        <div
            onClick={onClick}
            className="group cursor-pointer transform transition-all duration-300 hover:scale-102"
        >
            <div className="relative mb-6 p-6">
                {/* Simple card background */}
                <div className="absolute inset-0 bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl shadow-md group-hover:shadow-lg transition-all duration-300 border border-amber-200"></div>
                
                {/* Vinyl Record - now behind album cover */}
                <div className="absolute top-2 left-1/2 transform -translate-x-1/2 w-44 h-44">
                    {/* Vinyl disc */}
                    <div className="relative w-full h-full bg-gradient-to-br from-gray-800 to-black rounded-full shadow-xl">
                        {/* Vinyl grooves */}
                        <div className="absolute inset-4 border border-gray-600/60 rounded-full"></div>
                        <div className="absolute inset-8 border border-gray-600/40 rounded-full"></div>
                        <div className="absolute inset-12 border border-gray-600/30 rounded-full"></div>
                        
                        {/* Center hole */}
                        <div className="absolute top-1/2 left-1/2 w-4 h-4 bg-gray-900 rounded-full transform -translate-x-1/2 -translate-y-1/2 border border-gray-700"></div>
                    </div>
                </div>

                {/* Album cover - now on top of vinyl */}
                <div className="relative w-40 h-40 mx-auto mb-4 z-10">
                    <div className="absolute inset-0 rounded-lg overflow-hidden shadow-lg border border-amber-200">
                        <Image
                            src={artworkUrl}
                            alt={`${song.trackName} by ${song.artistName}`}
                            fill
                            className="object-cover"
                            sizes="160px"
                        />
                    </div>
                </div>
            </div>

            {/* Song info */}
            <div className="text-center px-4 pb-4 relative z-10">
                <h3 className="font-semibold text-amber-900 text-base mb-1 truncate">
                    {song.trackName}
                </h3>
                <p className="text-amber-700 text-sm truncate">
                    {song.artistName}
                </p>
            </div>
        </div>
    );
}