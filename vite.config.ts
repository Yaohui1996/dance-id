import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// 生产构建部署在 GitHub Pages 的项目子路径 /dance-id/ 下；本地开发保持根路径
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/dance-id/' : '/',
  plugins: [react()],
}));
