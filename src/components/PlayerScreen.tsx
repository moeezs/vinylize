'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { Song } from '@/app/page';

interface PlayerScreenProps {
    song: Song;
    onBack: () => void;
}

export default function PlayerScreen({ song, onBack }: PlayerScreenProps) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [rotationAngle, setRotationAngle] = useState(0);
    const [volume, setVolume] = useState(0.7);
    const [playbackSpeed, setPlaybackSpeed] = useState(1);
    const audioRef = useRef<HTMLAudioElement>(null);
    const rotationRef = useRef<number>(0);
    const animationRef = useRef<number | undefined>(undefined);

    const artworkUrl = song.artworkUrl100.replace('100x100bb', '500x500bb');

    // Smooth rotation animation
    useEffect(() => {
        if (isPlaying) {
            const animate = () => {
                rotationRef.current = (rotationRef.current + (0.5 * playbackSpeed)) % 360;
                setRotationAngle(rotationRef.current);
                animationRef.current = requestAnimationFrame(animate);
            };
            animationRef.current = requestAnimationFrame(animate);
        } else {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
        }

        return () => {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
        };
    }, [isPlaying, playbackSpeed]);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        const updateTime = () => setCurrentTime(audio.currentTime);
        const updateDuration = () => setDuration(audio.duration);

        audio.addEventListener('timeupdate', updateTime);
        audio.addEventListener('loadedmetadata', updateDuration);
        audio.addEventListener('ended', () => setIsPlaying(false));

        // Set initial volume and playback rate
        audio.volume = volume;
        audio.playbackRate = playbackSpeed;

        return () => {
            audio.removeEventListener('timeupdate', updateTime);
            audio.removeEventListener('loadedmetadata', updateDuration);
            audio.removeEventListener('ended', () => setIsPlaying(false));
        };
    }, []);

    // Update audio properties when controls change
    useEffect(() => {
        const audio = audioRef.current;
        if (audio) {
            audio.volume = volume;
            audio.playbackRate = playbackSpeed;
        }
    }, [volume, playbackSpeed]);

    const togglePlayPause = () => {
        const audio = audioRef.current;
        if (!audio) return;

        if (isPlaying) {
            audio.pause();
        } else {
            audio.play();
        }
        setIsPlaying(!isPlaying);
    };

    const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
        const audio = audioRef.current;
        if (!audio || !duration) return;

        const rect = e.currentTarget.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const percentage = clickX / rect.width;
        const newTime = percentage * duration;
        
        audio.currentTime = newTime;
        setCurrentTime(newTime);
    };

    const formatTime = (time: number) => {
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100 flex flex-col">
            <div className="flex-1 flex items-center justify-center p-4">
                <div className="max-w-4xl mx-auto w-full">
                    {/* Back button - positioned to the right */}
                    <div className="flex justify-end mb-6">
                        <button
                            onClick={onBack}
                            className="group flex items-center gap-2 px-4 py-2 bg-amber-800/80 text-amber-100 rounded-lg hover:bg-amber-800 transition-all duration-300 font-medium"
                        >
                            <svg className="w-4 h-4 group-hover:-translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                            Back to Search
                        </button>
                    </div>

                    {/* Main content container */}
                    <div className="flex flex-col lg:flex-row items-center gap-8">
                        {/* Record Player */}
                        <div className="flex-shrink-0">
                            <div className="relative w-80 h-80 mx-auto" style={{ transform: 'perspective(800px) rotateX(15deg)' }}>
                                {/* Wood surface */}
                                <div className="absolute inset-0 bg-gradient-to-br from-amber-700 via-amber-800 to-amber-900 rounded-lg shadow-2xl">
                                    {/* Wood grain */}
                                    <div className="absolute inset-0 opacity-30 rounded-lg" style={{
                                        backgroundImage: `repeating-linear-gradient(
                                          90deg,
                                          transparent,
                                          transparent 2px,
                                          rgba(0,0,0,0.1) 2px,
                                          rgba(0,0,0,0.1) 4px
                                        )`
                                    }}></div>
                                </div>

                                {/* Turntable platter */}
                                <div className="absolute top-8 left-8 right-8 bottom-8 bg-gradient-to-br from-gray-400 to-gray-600 rounded-full shadow-inner">
                                    <div className="absolute inset-1 border border-gray-500 rounded-full"></div>
                                    
                                    {/* Spinning vinyl with maintained rotation */}
                                    <div 
                                        className="absolute inset-4 bg-gradient-to-br from-gray-900 to-black rounded-full shadow-xl transition-none"
                                        style={{ transform: `rotate(${rotationAngle}deg)` }}
                                    >
                                        {/* Vinyl grooves */}
                                        <div className="absolute inset-2 border border-gray-700 rounded-full opacity-60"></div>
                                        <div className="absolute inset-4 border border-gray-700 rounded-full opacity-40"></div>
                                        <div className="absolute inset-6 border border-gray-700 rounded-full opacity-30"></div>
                                        <div className="absolute inset-8 border border-gray-700 rounded-full opacity-20"></div>
                                        
                                        {/* Album cover sticker in center */}
                                        <div className="absolute top-1/2 left-1/2 w-20 h-20 transform -translate-x-1/2 -translate-y-1/2">
                                            <div className="relative w-full h-full rounded-full overflow-hidden border-2 border-white/30 shadow-xl">
                                                <Image
                                                    src={artworkUrl}
                                                    alt={`${song.trackName} by ${song.artistName}`}
                                                    fill
                                                    className="object-cover"
                                                    sizes="80px"
                                                />
                                            </div>
                                        </div>

                                        {/* Center spindle hole */}
                                        <div className="absolute top-1/2 left-1/2 w-2 h-2 bg-gray-900 rounded-full transform -translate-x-1/2 -translate-y-1/2 border border-gray-600"></div>
                                    </div>
                                </div>

                                {/* Tonearm */}
                                <div className="absolute top-10 right-10 w-28 h-1">
                                    <div className="absolute right-0 top-1/2 w-5 h-5 bg-gradient-to-br from-gray-400 to-gray-600 rounded-full transform -translate-y-1/2 shadow-lg"></div>
                                    <div className="absolute top-1/2 right-5 w-20 h-1 bg-gradient-to-l from-gray-500 to-gray-400 transform -translate-y-1/2 rounded-full shadow-md"
                                        style={{ 
                                            transformOrigin: 'right center',
                                            transform: 'translateY(-50%) rotate(-25deg)'
                                        }}>
                                        <div className="absolute left-0 top-1/2 w-1.5 h-1.5 bg-gradient-to-br from-silver to-gray-400 rounded-full transform -translate-y-1/2 -translate-x-1 shadow-sm"></div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Song info and controls */}
                        <div className="flex-1 text-center lg:text-left space-y-6">
                            {/* Song information */}
                            <div className="space-y-3">
                                <h2 className="text-3xl lg:text-4xl font-bold text-amber-900 leading-tight">{song.trackName}</h2>
                                <p className="text-xl lg:text-2xl text-amber-700">{song.artistName}</p>
                            </div>

                            {/* Record player themed controls */}
                            <div className="max-w-lg mx-auto lg:mx-0">
                                {/* Control panel background */}
                                <div className="bg-gradient-to-br from-amber-800 to-amber-900 rounded-lg p-6 shadow-xl border border-amber-700">
                                    
                                    {/* Play/Pause button with knobs on sides */}
                                    <div className="flex items-center justify-center gap-8 mb-6">
                                        {/* Volume Knob */}
                                        <div className="flex flex-col items-center knob-container">
                                            <div className="relative w-16 h-16 mb-2">
                                                {/* Knob Base */}
                                                <div className="knob-base absolute inset-0 bg-gradient-to-br from-amber-500 via-amber-600 to-amber-800 rounded-full shadow-xl border-2 border-amber-400 transition-all duration-200"></div>
                                                {/* Knob Outer Ring */}
                                                <div className="absolute inset-0.5 bg-gradient-to-br from-amber-600 to-amber-800 rounded-full shadow-inner border border-amber-700"></div>
                                                {/* Knob Inner Ring */}
                                                <div className="absolute inset-1 bg-gradient-to-br from-amber-700 to-amber-900 rounded-full shadow-inner"></div>
                                                {/* Knob Center */}
                                                <div className="absolute inset-3 bg-gradient-to-br from-amber-800 to-amber-900 rounded-full shadow-inner"></div>
                                                
                                                {/* Knob Markings */}
                                                <div className="absolute inset-0">
                                                    <div className="absolute top-0.5 left-1/2 w-0.5 h-1.5 bg-amber-300 rounded-full transform -translate-x-1/2 opacity-60"></div>
                                                    <div className="absolute bottom-0.5 left-1/2 w-0.5 h-1.5 bg-amber-300 rounded-full transform -translate-x-1/2 opacity-60"></div>
                                                    <div className="absolute left-0.5 top-1/2 w-1.5 h-0.5 bg-amber-300 rounded-full transform -translate-y-1/2 opacity-60"></div>
                                                    <div className="absolute right-0.5 top-1/2 w-1.5 h-0.5 bg-amber-300 rounded-full transform -translate-y-1/2 opacity-60"></div>
                                                </div>
                                                
                                                {/* Knob Indicator - properly centered */}
                                                <div 
                                                    className="absolute w-0.5 h-4 bg-gradient-to-b from-amber-200 to-amber-400 rounded-full shadow-md border border-amber-100"
                                                    style={{ 
                                                        top: '4px',
                                                        left: '50%',
                                                        transform: `translateX(-50%) rotate(${(volume * 270) - 135}deg)`,
                                                        transformOrigin: '50% calc(100% + 28px)'
                                                    }}
                                                ></div>
                                                {/* Hidden input */}
                                                <input
                                                    type="range"
                                                    min="0"
                                                    max="1"
                                                    step="0.05"
                                                    value={volume}
                                                    onChange={(e) => setVolume(parseFloat(e.target.value))}
                                                    className="absolute inset-0 opacity-0 cursor-pointer rounded-full"
                                                />
                                            </div>
                                            <span className="text-amber-200 text-xs font-semibold">VOL</span>
                                            <span className="text-amber-400 text-xs font-mono">{Math.round(volume * 100)}</span>
                                        </div>

                                        {/* Play/Pause Button */}
                                        <button
                                            onClick={togglePlayPause}
                                            disabled={!song.previewUrl}
                                            className="w-20 h-20 bg-gradient-to-br from-amber-600 to-amber-700 text-amber-100 rounded-full hover:from-amber-500 hover:to-amber-600 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-lg border-2 border-amber-500"
                                        >
                                            {isPlaying ? (
                                                <div className="flex gap-1.5">
                                                    <div className="w-2 h-5 bg-current rounded-full"></div>
                                                    <div className="w-2 h-5 bg-current rounded-full"></div>
                                                </div>
                                            ) : (
                                                <div className="w-0 h-0 border-l-[10px] border-l-current border-t-[7px] border-t-transparent border-b-[7px] border-b-transparent ml-1"></div>
                                            )}
                                        </button>

                                        {/* Speed Knob */}
                                        <div className="flex flex-col items-center knob-container">
                                            <div className="relative w-16 h-16 mb-2">
                                                {/* Knob Base */}
                                                <div className="knob-base absolute inset-0 bg-gradient-to-br from-amber-500 via-amber-600 to-amber-800 rounded-full shadow-xl border-2 border-amber-400 transition-all duration-200"></div>
                                                {/* Knob Outer Ring */}
                                                <div className="absolute inset-0.5 bg-gradient-to-br from-amber-600 to-amber-800 rounded-full shadow-inner border border-amber-700"></div>
                                                {/* Knob Inner Ring */}
                                                <div className="absolute inset-1 bg-gradient-to-br from-amber-700 to-amber-900 rounded-full shadow-inner"></div>
                                                {/* Knob Center */}
                                                <div className="absolute inset-3 bg-gradient-to-br from-amber-800 to-amber-900 rounded-full shadow-inner"></div>
                                                
                                                {/* Knob Markings */}
                                                <div className="absolute inset-0">
                                                    <div className="absolute top-0.5 left-1/2 w-0.5 h-1.5 bg-amber-300 rounded-full transform -translate-x-1/2 opacity-60"></div>
                                                    <div className="absolute bottom-0.5 left-1/2 w-0.5 h-1.5 bg-amber-300 rounded-full transform -translate-x-1/2 opacity-60"></div>
                                                    <div className="absolute left-0.5 top-1/2 w-1.5 h-0.5 bg-amber-300 rounded-full transform -translate-y-1/2 opacity-60"></div>
                                                    <div className="absolute right-0.5 top-1/2 w-1.5 h-0.5 bg-amber-300 rounded-full transform -translate-y-1/2 opacity-60"></div>
                                                </div>
                                                
                                                {/* Knob Indicator - properly centered */}
                                                <div 
                                                    className="absolute w-0.5 h-4 bg-gradient-to-b from-amber-200 to-amber-400 rounded-full shadow-md border border-amber-100"
                                                    style={{ 
                                                        top: '4px',
                                                        left: '50%',
                                                        transform: `translateX(-50%) rotate(${((playbackSpeed - 0.5) / 1.5 * 270) - 135}deg)`,
                                                        transformOrigin: '50% calc(100% + 28px)'
                                                    }}
                                                ></div>
                                                {/* Hidden input */}
                                                <input
                                                    type="range"
                                                    min="0.5"
                                                    max="2"
                                                    step="0.1"
                                                    value={playbackSpeed}
                                                    onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
                                                    className="absolute inset-0 opacity-0 cursor-pointer rounded-full"
                                                />
                                            </div>
                                            <span className="text-amber-200 text-xs font-semibold">SPD</span>
                                            <span className="text-amber-400 text-xs font-mono">{playbackSpeed}x</span>
                                        </div>
                                    </div>

                                    {/* No preview message */}
                                    {!song.previewUrl && (
                                        <div className="text-center mt-4">
                                            <p className="text-amber-300">Preview not available for this track</p>
                                            <p className="text-amber-400 text-sm mt-1">
                                                Try searching for a different version
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                                                        </div>

                                    {/* Progress bar - vinyl themed */}
                                    {song.previewUrl && (
                                        <div className="space-y-3 mb-6">
                                            <div 
                                                className="h-2 bg-amber-900 rounded-full overflow-hidden shadow-inner cursor-pointer border border-amber-700"
                                                onClick={handleSeek}
                                            >
                                                <div 
                                                    className="h-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-150 rounded-full shadow-sm"
                                                    style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
                                                ></div>
                                            </div>
                                            <div className="flex justify-between text-sm text-amber-300 font-mono">
                                                <span>{formatTime(currentTime)}</span>
                                                <span>{formatTime(duration)}</span>
                                            </div>
                                        </div>
                                    )}

                                    {/* Audio element */}
                    {song.previewUrl && (
                        <audio
                            ref={audioRef}
                            src={song.previewUrl}
                            onLoadedMetadata={() => setDuration(audioRef.current?.duration || 0)}
                        />
                    )}
                </div>
            </div>
        </div>
    );
}
