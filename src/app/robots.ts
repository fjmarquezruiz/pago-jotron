import type { MetadataRoute } from 'next';

/**
 * Genera `/robots.txt`. La web es una demo, así que se prohíbe el rastreo completo.
 */
export default function robots(): MetadataRoute.Robots {
    return {
        rules: { userAgent: '*', disallow: '/' },
    };
}
