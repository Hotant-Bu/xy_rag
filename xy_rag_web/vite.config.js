import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * Vite 配置文件
 *
 * 开发服务器代理：前端请求以 /api 开头的接口会被转发到后端。
 * 默认转发到 http://127.0.0.1:8000，可通过环境变量 VITE_API_TARGET 覆盖，
 * 方便在本地多端口调试或后端未占用 8000 时临时切换。
 */
const target = process.env.VITE_API_TARGET || 'http://127.0.0.1:8000'

// D-FINE 版面分析推理服务地址（dfine_la，默认 uvicorn PORT=8081），
// 与主后端分离，可用 VITE_LA_API_TARGET 覆盖
const laTarget = process.env.VITE_LA_API_TARGET || 'http://127.0.0.1:8081'

// OXR 解析服务地址（oxr_server，提供 /v1/demo/jobs 演示接口）。
// 默认 8000 与 xy_rag 主后端冲突时可启动 OXR 于其他端口并用
// VITE_OXR_API_TARGET 覆盖；页面所有 /v1/* 请求（含任务内返回的
// result_url / image_url）都会经此代理转发。
const oxrTarget = process.env.VITE_OXR_API_TARGET || 'http://127.0.0.1:8082'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target,
        changeOrigin: true,
      },
      // 推理后端无 CORS：浏览器请求 /la-api/* 由 Vite 代理去掉前缀转发到后端 /*
      '/la-api': {
        target: laTarget,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/la-api/, ''),
      },
      // OXR 演示接口（oxr_server）原样转发，路径不加前缀
      '/v1': {
        target: oxrTarget,
        changeOrigin: true,
      },
    },
  },
})
