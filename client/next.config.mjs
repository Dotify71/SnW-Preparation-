/** @type {import('next').NextConfig} */
const nextConfig = {
    rewrites: async () => {
        return [
            {
                source: '/api/:path*',
                destination: 'http://localhost:3001/api/:path*',
            },
            {
                source: '/downloads/:path*',
                destination: 'http://localhost:3001/downloads/:path*',
            },
        ]
    },
    images: {
        domains: ['localhost'],
    }
};

export default nextConfig;
