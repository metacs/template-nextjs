/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Gera um bundle self-contained em .next/standalone que copiamos para a
  // imagem Docker final. Reduz drasticamente o tamanho do runner (~150MB
  // vs ~1GB do node_modules completo).
  output: 'standalone',
  modularizeImports: {
    '@mui/icons-material': {
      transform: '@mui/icons-material/{{member}}',
    },
  },
};

export default nextConfig;
