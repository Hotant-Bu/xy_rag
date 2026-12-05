import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ScanText } from 'lucide-react'
import ConfigPanel from './components/ConfigPanel.jsx'
import FilePanel from './components/FilePanel.jsx'
import ResultPanel from './components/ResultPanel.jsx'
import DropOverlay from './components/DropOverlay.jsx'
import ParseProgress from './components/ParseProgress.jsx'
import { createEngine } from './modules/engine.js'
import { loadOxrVendor } from './vendor.js'
import './oxr.css'

/**
 * OXR 文档解析页 —— 从 oxr_server_web 完整移植。
 *
 * 页面结构沿用原 demo：左侧配置面板（解析参数 + 状态）、中间可拖宽度的
 * 文件/结果双栏（预览 / 源码 / 版面三视图联动高亮）、全局拖放上传遮罩与
 * 解析进度遮罩。不同点：
 *  - 原顶部深色 app-header 由 xy_rag_web 页头替代，下载按钮挪到标题行；
 *    engine 只需要 downloadButton 元素的 innerHTML 作为页内版面下载图标。
 *  - 接口 /v1/demo/jobs 由 Vite 代理转发到 OXR 后端（VITE_OXR_API_TARGET）。
 *  - SoMarkDown 渲染器（UMD，~1.5MB）进页面时才懒加载。
 */

const PARAMETERS = [
    ["temperature", "温度", 0, 2, "0"],
    ["top_p", "Top P", 0, 1, "1"],
    ["repetition_penalty", "重复惩罚", 0.1, 2, "1"],
];

const INITIAL_STATUS = {
    state: "empty",
    label: "空闲",
    file: "—",
    pages: "—",
    elapsed: "—",
    processing: null,
    error: "",
    showRetry: false,
};

export default function OxrPage() {
    const [values, setValues] = useState(() => Object.fromEntries(PARAMETERS.map(([key, , , , value]) => [key, value])));
    const [sliderValues, setSliderValues] = useState(() => Object.fromEntries(PARAMETERS.map(([key, , , , value]) => [key, value])));
    const [invalid, setInvalid] = useState({});
    const [status, setStatus] = useState(INITIAL_STATUS);
    const [stage, setStage] = useState(null);
    const [activeTab, setActiveTab] = useState("rendered");
    const [pageCount, setPageCount] = useState("");
    const [dropzoneHidden, setDropzoneHidden] = useState(false);
    const [resultReady, setResultReady] = useState(false);
    const [dropVisible, setDropVisible] = useState(false);
    const [vendorError, setVendorError] = useState("");

    const appRef = useRef(null);
    const fileViewportRef = useRef(null);
    const renderedViewportRef = useRef(null);
    const sourceViewportRef = useRef(null);
    const layoutViewportRef = useRef(null);
    const filePagesRef = useRef(null);
    const downloadButtonRef = useRef(null);
    const panelsRef = useRef(null);
    const splitterRef = useRef(null);
    const statusSectionRef = useRef(null);
    const fileInputRef = useRef(null);
    const keepHeaderFooterRef = useRef(null);
    const paramInputRefs = useRef({});
    const engineRef = useRef(null);
    const latestTabRef = useRef(activeTab);

    // Mirrors readModelOptions()/readParsingOptions() from the original demo:
    // validates the number inputs and throws the same error message on failure.
    const getParams = useCallback(() => {
        const modelOptions = {};
        for (const [key, label] of PARAMETERS) {
            const input = paramInputRefs.current[key];
            const value = input.valueAsNumber;
            if (!Number.isFinite(value) || !input.validity.valid) {
                setInvalid((previous) => ({ ...previous, [key]: true }));
                throw new Error(`${label} 必须位于 ${input.min} – ${input.max} 之间，步长为 0.01。`);
            }
            modelOptions[key] = value;
        }
        return { modelOptions, parsingOptions: { keep_header_footer: keepHeaderFooterRef.current.checked } };
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        let cancelled = false;
        loadOxrVendor()
            .then(() => {
                if (cancelled || controller.signal.aborted) return;
                engineRef.current = createEngine(
                    {
                        appContainer: appRef.current,
                        fileViewport: fileViewportRef.current,
                        renderedViewport: renderedViewportRef.current,
                        sourceViewport: sourceViewportRef.current,
                        layoutViewport: layoutViewportRef.current,
                        filePages: filePagesRef.current,
                        downloadButton: downloadButtonRef.current,
                        panels: panelsRef.current,
                        splitter: splitterRef.current,
                        statusSection: statusSectionRef.current,
                    },
                    {
                        getParams,
                        onStatus: setStatus,
                        onProgress: setStage,
                        onPageCount: setPageCount,
                        onDropzoneHidden: setDropzoneHidden,
                        onResultReady: setResultReady,
                        onDropVisible: setDropVisible,
                    },
                    controller.signal
                );
                engineRef.current.setTab(latestTabRef.current);
            })
            .catch((error) => {
                if (!cancelled) setVendorError(error.message || "渲染资源加载失败。");
            });
        return () => {
            cancelled = true;
            engineRef.current?.destroy();
            engineRef.current = null;
            controller.abort();
        };
        // activeTab 由随后的 useLayoutEffect 同步，不作为依赖
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [getParams]);

    // Apply the tab after the viewports' `hidden` attributes have been updated.
    useLayoutEffect(() => {
        latestTabRef.current = activeTab;
        engineRef.current?.setTab(activeTab);
    }, [activeTab]);

    const handleNumberInput = useCallback((key, value, valid) => {
        setValues((previous) => ({ ...previous, [key]: value }));
        setInvalid((previous) => ({ ...previous, [key]: !valid }));
        if (valid) setSliderValues((previous) => ({ ...previous, [key]: value }));
    }, []);

    const handleSliderInput = useCallback((key, value) => {
        setValues((previous) => ({ ...previous, [key]: value }));
        setSliderValues((previous) => ({ ...previous, [key]: value }));
        setInvalid((previous) => ({ ...previous, [key]: false }));
    }, []);

    const handleUploadClick = useCallback(() => fileInputRef.current?.click(), []);

    const handleFileChange = useCallback((event) => {
        engineRef.current?.upload(event.target.files[0]);
        event.target.value = "";
    }, []);

    const handleRetry = useCallback(() => engineRef.current?.retry(), []);
    const handleDownload = useCallback(() => engineRef.current?.download(), []);
    const handleResultViewportClick = useCallback((name, event) => engineRef.current?.onResultViewportClick(name, event), []);
    const handlePaneViewportClick = useCallback((event) => engineRef.current?.onPaneViewportClick(event), []);

    const handleTabKeyDown = useCallback((event) => {
        const tabs = Array.from(document.querySelectorAll("[data-tab]"));
        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
        event.preventDefault();
        const tab = event.currentTarget;
        const index = event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : (tabs.indexOf(tab) + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
        setActiveTab(tabs[index].dataset.tab);
        tabs[index].focus();
    }, []);

    return (
        <div className="flex h-[calc(100dvh-6rem)] flex-col md:h-[calc(100dvh-8rem)]">
            {/* 页面标题行（替代原 demo 的深色 app-header，下载按钮功能保留） */}
            <div className="flex items-start justify-between gap-4 pb-4">
                <div>
                    <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
                        <ScanText className="text-primary" />
                        OER 文档解析
                    </h2>
                    <p className="text-muted-foreground">
                        上传 PDF 或图片，由 OER 服务解析为 Markdown；预览 / 源码 / 版面三视图联动高亮。
                    </p>
                </div>
                <button
                    type="button"
                    id="download-button"
                    ref={downloadButtonRef}
                    disabled={!resultReady}
                    onClick={handleDownload}
                    aria-label="下载 Markdown"
                    title="下载 Markdown"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-input bg-background text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:h-4 [&_svg]:w-4"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12"></path><path d="m7 10 5 5 5-5"></path><path d="M5 21h14"></path></svg>
                </button>
            </div>
            {vendorError && (
                <p className="pb-3 text-sm text-destructive" role="alert">{vendorError}</p>
            )}

            <div className="oxr-app min-h-0 flex-1 overflow-hidden rounded-lg border bg-card shadow-sm">
                <main className="app-container" id="app-container" ref={appRef}>
                    <div className="markdown-content" id="markdown-content">
                        <ConfigPanel
                            parameters={PARAMETERS}
                            values={values}
                            sliderValues={sliderValues}
                            invalid={invalid}
                            onNumberInput={handleNumberInput}
                            onSliderInput={handleSliderInput}
                            keepHeaderFooterRef={keepHeaderFooterRef}
                            status={status}
                            onUploadClick={handleUploadClick}
                            onRetry={handleRetry}
                            fileInputRef={fileInputRef}
                            onFileChange={handleFileChange}
                            paramInputRefs={paramInputRefs}
                            statusSectionRef={statusSectionRef}
                        />
                        <div className="document-panels" id="document-panels" ref={panelsRef}>
                            <FilePanel
                                viewportRef={fileViewportRef}
                                filePagesRef={filePagesRef}
                                dropzoneHidden={dropzoneHidden}
                                onUploadClick={handleUploadClick}
                                onViewportClick={handlePaneViewportClick}
                            />
                            <div className="markdown-splitter" id="markdown-splitter" ref={splitterRef} role="separator" aria-label="调整文件与结果面板大小" aria-orientation="vertical" aria-valuemin={20} aria-valuemax={80} aria-valuenow={50} tabIndex={0}></div>
                            <ResultPanel
                                activeTab={activeTab}
                                pageCount={pageCount}
                                onSelectTab={setActiveTab}
                                onTabKeyDown={handleTabKeyDown}
                                onViewportClick={handleResultViewportClick}
                                onPaneClick={handlePaneViewportClick}
                                renderedRef={renderedViewportRef}
                                sourceRef={sourceViewportRef}
                                layoutRef={layoutViewportRef}
                            />
                        </div>
                    </div>
                    <div className="bottom-spacer" aria-hidden="true"></div>
                </main>
                <DropOverlay visible={dropVisible} />
                <ParseProgress stage={stage} />
            </div>
        </div>
    );
}
