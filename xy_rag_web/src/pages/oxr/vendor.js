/**
 * OXR 演示页外部资源懒加载
 *
 * SoMarkDown（markdown 渲染器，UMD 挂到 window.SoMarkDown）体积约 1.5MB，
 * 连同 KaTeX / highlight.js 的样式一起只在进入 OXR 页面时才注入文档，
 * 避免拖慢主应用首屏。资源文件由 public/vendor 静态目录提供。
 */

const ASSETS = {
    styles: [
        "/vendor/deps/katex.min.css",
        "/vendor/deps/highlight.js.default.min.css",
        "/vendor/somarkdown/somarkdown.css",
    ],
    script: "/vendor/somarkdown/somarkdown.umd.min.js",
};

let loadingPromise = null;

function ensureStylesheet(href) {
    if (document.querySelector(`link[href="${href}"]`)) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    document.head.append(link);
}

/**
 * 加载 SoMarkDown UMD 脚本（幂等）。
 * @returns {Promise<void>} 脚本就绪（window.SoMarkDown 可用）后 resolve
 */
export function loadOxrVendor() {
    if (window.SoMarkDown) return Promise.resolve();
    if (!loadingPromise) {
        ASSETS.styles.forEach(ensureStylesheet);
        loadingPromise = new Promise((resolve, reject) => {
            const script = document.createElement("script");
            script.src = ASSETS.script;
            script.onload = () => resolve();
            script.onerror = () => reject(new Error("SoMarkDown 渲染器加载失败，请检查 /vendor 资源。"));
            document.body.append(script);
        });
    }
    return loadingPromise;
}
