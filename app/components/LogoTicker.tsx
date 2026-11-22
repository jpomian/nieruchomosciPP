"use client";

import Image, { type StaticImageData } from 'next/image';
import { useEffect, useState } from 'react';
import millenniumLogo from '../assets/tickers/millennium-dark.png';
import santanderLogo from '../assets/tickers/santander.png';
import sgbLogo from '../assets/tickers/sgb.png';
import drhouseLogo from '../assets/tickers/dr-house.png';

const logos: { src: StaticImageData; alt: string }[] = [
    { src: millenniumLogo, alt: 'Millennium Bank' },
    { src: santanderLogo, alt: 'Santander Bank' },
    { src: sgbLogo, alt: 'SGB Bank' },
    { src: drhouseLogo, alt: 'Dr House' },
];

// Must match the `vertical-slide` animation duration in tailwind.config.ts
const SLIDE_DURATION_MS = 3000;

export const LogoTicker = () => {
    const [index, setIndex] = useState(0);

    useEffect(() => {
        const id = setInterval(() => {
            setIndex((i) => (i + 1) % logos.length);
        }, SLIDE_DURATION_MS);
        return () => clearInterval(id);
    }, []);

    const logo = logos[index];

    return (
        <div className='px-8 py-8 relative w-full border-b-2 border-dashed border-gray-300'>
            <div className='container mx-auto'>
                <div className='flex flex-col justify-center items-center'>
                    <h1 className='text-3xl font-bold text-center text-green-900 pb-2'>Organizacje</h1>
                    <h3 className="text-sm text-gray-400 mb-6">Dla których sporządzałam wyceny.</h3>
                </div>

                <div className='relative h-[100px] overflow-hidden'>
                    <div
                        key={index}
                        className='absolute inset-0 flex items-center justify-center animate-vertical-slide motion-reduce:animate-none'
                    >
                        <Image src={logo.src} alt={logo.alt} className='object-contain h-[500px] w-[150px]' />
                    </div>
                </div>
            </div>
        </div>
    );
};
