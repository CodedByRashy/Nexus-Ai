import './globals.css';
import Sidebar from '@/components/Sidebar';

export const metadata = {
  title: 'Nexus AI — Asisten Pelajar Cerdas',
  description: 'Platform AI all-in-one untuk pelajar: kelola keuangan, waktu, materi belajar, roadmap karier, dan jurnal mental dengan bantuan Google Gemini AI.',
  keywords: 'asisten pelajar, AI, keuangan siswa, manajemen waktu, jurnal mental, roadmap karier',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-mesh min-h-screen">
        <Sidebar />
        {/* Main content area — offset by sidebar width on desktop */}
        <main className="lg:ml-64 min-h-screen">
          <div className="p-4 pt-16 lg:pt-6 lg:p-8 max-w-6xl mx-auto">
            {children}
          </div>
        </main>
      </body>
    </html>
  );
}
