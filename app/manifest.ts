import { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Bape Checker',
    short_name: 'Checker',
    description: 'Authentifiziere deine Bape Scans',
    start_url: '/auth',
    display: 'standalone', // <--- Das sorgt dafür, dass die Browser-Leiste verschwindet!
    background_color: '#ffffff',
    theme_color: '#000000',
    icons: [
      {
        src: '/icon-192x192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  }
}