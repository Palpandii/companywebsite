import { useEffect, useState } from 'react';

/** Cycles through words with a slide-and-blur swap. The full list is exposed to screen readers. */
export default function RotatingWords({ words, interval = 2400 }) {
    const [index, setIndex] = useState(0);

    useEffect(() => {
        setIndex(0);
        if (words.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
        const id = setInterval(() => setIndex((i) => (i + 1) % words.length), interval);
        return () => clearInterval(id);
    }, [words, interval]);

    return (
        <span className="rotating-words">
            <span className="sr-only">{words.join(', ')}</span>
            <span className="rotating-track" aria-hidden="true">
                {words.map((w, i) => (
                    <span
                        key={w}
                        className={`rotating-word${i === index ? ' is-active' : ''}${i === (index - 1 + words.length) % words.length ? ' is-leaving' : ''}`}
                    >
                        {w}
                    </span>
                ))}
            </span>
        </span>
    );
}