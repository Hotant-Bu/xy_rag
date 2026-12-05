// Port of the vanilla demo controller (lib/index.js + lib/config.js).
// DOM lookups by id are replaced by elements passed in via `el`; UI state that
// used to be written to the DOM directly is emitted through `cb` callbacks so
// the React shell can render it. Everything else mirrors the original logic.

import { createRenderer, sanitizeMarkup, renderedNodesForRange, sourceNodesForRange, moveRenderedNodes, addPageDivider, renderSource } from "./rendering.js";
import { createPageImage, createLegend } from "./layout.js";
import { PageSync, initSplitter } from "./page-sync.js";
import { downloadLayoutImage } from "./layout-export.js";
import { createStatus } from "./status.js";

export function createEngine(el, cb, signal) {
    const renderer = createRenderer();
    let pages = [];
    let markdown = "";
    let fileName = "document";
    let lastFile = null;
    let activeTab = "rendered";
    let selectedKey = null;
    let requestController = null;
    let generation = 0;
    let imageSignature = "";
    let resultReady = false;
    let isLoading = false;
    let dragDepth = 0;
    const blockMap = new Map();
    const fileViewport = el.fileViewport;
    const viewports = {
        rendered: el.renderedViewport,
        source: el.sourceViewport,
        layout: el.layoutViewport,
    };
    const resultViewports = [el.renderedViewport, el.sourceViewport, el.layoutViewport];
    const status = createStatus(cb.onStatus);
    const sync = new PageSync(fileViewport, resultViewports, (page) => {
        cb.onPageCount(pages.length ? `${page + 1} / ${pages.length}` : "");
    }, signal);
    initSplitter(el.panels, el.splitter, signal);

    function setProgress(stage) {
        isLoading = Boolean(stage);
        if (isLoading) clearFileDrag();
        el.appContainer.inert = isLoading;
        el.appContainer.setAttribute("aria-busy", String(isLoading));
        cb.onProgress(stage);
    }

    async function request(url, options = {}) {
        const response = await fetch(url, { ...options, signal: requestController.signal });
        let body;
        try { body = await response.json(); } catch { throw new Error(`服务器返回了无效响应（${response.status}）。`); }
        if (!response.ok || body.code !== 0) {
            const detail = body.detail || body.message || body.error;
            throw new Error(typeof detail === "string" ? detail : `请求失败（${response.status}）。`);
        }
        return body.data;
    }

    function pause(ms, pauseSignal) {
        return new Promise((resolve, reject) => {
            const abort = () => { clearTimeout(timer); reject(new DOMException("Aborted", "AbortError")); };
            const timer = setTimeout(() => { pauseSignal.removeEventListener("abort", abort); resolve(); }, ms);
            if (pauseSignal.aborted) abort(); else pauseSignal.addEventListener("abort", abort, { once: true });
        });
    }

    function pageSection(page, className) {
        const section = document.createElement("section");
        section.className = className;
        section.dataset.pageIndex = String(page.page_num);
        section.setAttribute("aria-label", `第 ${page.page_num + 1} 页`);
        return section;
    }

    function appendImagePage(parent, page, mode) {
        const section = pageSection(page, `${mode}-page`);
        const label = document.createElement("div");
        label.className = "page-label";
        label.textContent = `第 ${page.page_num + 1} 页`;
        const image = createPageImage(page, mode, (key) => selectBlock(key, mode), () => selectedKey);
        section.append(label);
        if (mode === "layout") {
            const documentName = fileName;
            const download = document.createElement("button");
            download.type = "button";
            download.className = "page-download";
            download.setAttribute("aria-label", `下载第 ${page.page_num + 1} 页版面`);
            download.title = "下载本页版面 PNG 图片";
            download.innerHTML = el.downloadButton.innerHTML;
            const errorNotice = document.createElement("div");
            errorNotice.className = "page-download-error";
            errorNotice.setAttribute("role", "alert");
            errorNotice.hidden = true;
            download.addEventListener("click", async (event) => {
                event.stopPropagation();
                download.disabled = true;
                download.setAttribute("aria-busy", "true");
                errorNotice.hidden = true;
                try {
                    await downloadLayoutImage(image, documentName, page.page_num);
                } catch (error) {
                    errorNotice.textContent = `下载失败：${error.message || "请重试。"}`;
                    errorNotice.hidden = false;
                } finally {
                    download.disabled = false;
                    download.removeAttribute("aria-busy");
                }
            });
            label.append(download);
            section.append(errorNotice);
        }
        section.append(image);
        if (mode === "file") section.append(createLegend(page.blocks || []));
        parent.append(section);
    }

    function renderFiles() {
        const fragment = document.createDocumentFragment();
        pages.forEach((page) => appendImagePage(fragment, page, "file"));
        el.filePages.replaceChildren(fragment);
        cb.onDropzoneHidden(pages.length > 0);
        sync.setPage(Math.min(sync.page, Math.max(0, pages.length - 1)));
    }

    function updatePageImages(incoming) {
        const signature = JSON.stringify(incoming.map((page) => [page.page_num, page.image_url, page.page_size]));
        if (signature === imageSignature) return;
        imageSignature = signature;
        pages = incoming.slice().sort((a, b) => a.page_num - b.page_num);
        renderFiles();
    }

    function showResult(result) {
        markdown = String(result.outputs?.markdown || "");
        const images = new Map(pages.map((page) => [page.page_num, page]));
        pages = (result.demo_pages || []).map((page) => ({ ...images.get(page.page_num), ...page, keep_header_footer: result.metadata?.keep_header_footer === true })).sort((a, b) => a.page_num - b.page_num);
        if (!pages.length) throw new Error("服务器未返回任何文档页面。");
        blockMap.clear();
        renderFiles();
        const fragments = resultViewports.map(() => document.createDocumentFragment());
        pages.forEach((page, index) => {
            const rendered = pageSection(page, "rendered-page somarkdown-container theme-light");
            const source = pageSection(page, "source-page");
            const content = String(page.markdown || "");
            if (content.trim()) {
                try { rendered.append(sanitizeMarkup(renderer.render(content), `page-${page.page_num}-`)); }
                catch { const warning = document.createElement("p"); warning.className = "empty-page"; warning.textContent = "此页面无法渲染，可在“源码”标签中查看其 Markdown。"; rendered.append(warning); }
            } else {
                const empty = document.createElement("p"); empty.className = "empty-page"; empty.textContent = "此页面没有 Markdown 内容。"; rendered.append(empty);
            }
            renderSource(content, source);
            // HTML-table cells are parsed separately by SoMarkDown; their data-line
            // values are cell-local, not page-local. The table root owns this block.
            rendered.querySelectorAll("table[data-line] [data-line]").forEach((node) => node.removeAttribute("data-line"));
            for (const node of rendered.querySelectorAll("[data-line]")) node.classList.add("bi-direction-jump__target");
            const headers = [];
            const footers = [];
            (page.blocks || []).forEach((block, position) => {
                const key = `${page.page_num}:${position}`;
                const sourceNodes = sourceNodesForRange(source, block.start_line, block.end_line);
                let renderedNodes = renderedNodesForRange(rendered, block.start_line, block.end_line);
                const margin = page.keep_header_footer && ["Page-header", "Page-footer"].includes(block.type);
                if (margin) {
                    const wrapper = document.createElement("aside");
                    wrapper.className = "page-margin bi-direction-jump__target";
                    wrapper.dataset.marginKey = key;
                    const label = document.createElement("span");
                    label.className = "fallback-label";
                    label.textContent = block.type === "Page-header" ? "页眉" : "页脚";
                    const text = document.createElement("div");
                    text.className = "page-margin-content";
                    // Move the original rendered nodes, keeping their Markdown and
                    // page-local line mappings intact without duplicating content.
                    moveRenderedNodes(rendered, renderedNodes, text);
                    if (!renderedNodes.length && String(block.content || "").trim()) {
                        try {
                            text.append(sanitizeMarkup(renderer.render(String(block.content)), `page-${page.page_num}-margin-${position}-`));
                            text.querySelectorAll("[data-line]").forEach((node) => {
                                if (Number.isInteger(block.start_line)) node.dataset.line = String(Number(node.dataset.line) + block.start_line);
                                else node.removeAttribute("data-line");
                            });
                        } catch { text.textContent = String(block.content); }
                        if (!text.textContent.trim()) text.textContent = String(block.content);
                    }
                    wrapper.append(label, text);
                    (block.type === "Page-header" ? headers : footers).push(wrapper);
                    for (const node of sourceNodes) node.dataset.marginKey = key;
                    renderedNodes = [wrapper];
                }
                // Markdown definitions (for example unreferenced footnotes) may have no
                // rendered node. Keep their nonempty content visible and selectable.
                if (!renderedNodes.length && sourceNodes.length && String(block.content || "").trim()) {
                    const fallback = document.createElement("aside");
                    fallback.className = "block-fallback bi-direction-jump__target";
                    fallback.dataset.blockKey = key;
                    const label = document.createElement("span");
                    label.className = "fallback-label";
                    label.textContent = String(block.type);
                    const text = document.createElement("div");
                    text.className = "fallback-content";
                    text.textContent = String(block.content);
                    fallback.append(label, text);
                    rendered.append(fallback);
                    renderedNodes = [fallback];
                }
                blockMap.set(key, { page: page.page_num, block, position, rendered: renderedNodes, source: sourceNodes });
            });
            // Footnote fallbacks are appended during the loop; footers follow them.
            rendered.prepend(...headers);
            rendered.append(...footers);
            fragments[0].append(rendered);
            fragments[1].append(source);
            appendImagePage(fragments[2], page, "layout");
            if (index < pages.length - 1) {
                addPageDivider(fragments[0], page.page_num, pages[index + 1].page_num);
                addPageDivider(fragments[1], page.page_num, pages[index + 1].page_num);
            }
        });
        resultViewports.forEach((viewport, index) => viewport.replaceChildren(fragments[index]));
        resultReady = true;
        cb.onResultReady(true);
        sync.setPage(Math.min(sync.page, pages.length - 1));
    }

    function clearSelection() {
        selectedKey = null;
        document.querySelectorAll(".bi-direction-jump__target--active, .layout-box.selected").forEach((node) => {
            node.classList.remove("bi-direction-jump__target--active", "selected");
        });
    }

    function selectBlock(key, origin = "tab") {
        const entry = blockMap.get(key);
        if (!entry) return;
        clearSelection();
        selectedKey = key;
        for (const node of [...entry.rendered, ...entry.source]) node.classList.add("bi-direction-jump__target--active");
        for (const node of document.querySelectorAll(".layout-box")) node.classList.toggle("selected", node.dataset.blockKey === key);
        const viewport = viewports[activeTab];
        const fromResult = ["layout", "rendered", "source"].includes(origin);
        sync.setPage(entry.page, fromResult ? viewport : fileViewport);
        if (fromResult) {
            const fileBox = Array.from(fileViewport.querySelectorAll(".layout-box")).find((node) => node.dataset.blockKey === key);
            sync.reveal(fileViewport, fileBox);
        }
        const target = activeTab === "layout" ? Array.from(viewport.querySelectorAll(".layout-box")).find((node) => node.dataset.blockKey === key) : entry[activeTab][0];
        sync.reveal(viewport, target);
    }

    function setTab(name) {
        activeTab = name;
        sync.setResult(viewports[name]);
        if (selectedKey && blockMap.get(selectedKey)?.page === sync.page) selectBlock(selectedKey);
    }

    function finishStatus(error = null, metadata = {}, retry = true) {
        const failed = status.finish(error, metadata, retry);
        if (failed) el.statusSection.scrollIntoView({ block: "nearest" });
    }

    async function upload(file) {
        if (!file || isLoading) return;
        status.reset(file);
        lastFile = null;
        if (!/\.(pdf|png|jpe?g|webp|bmp|tiff?)$/i.test(file.name)) {
            finishStatus("请选择 PDF、PNG、JPEG、WebP、BMP 或 TIFF 文件。", {}, false);
            return;
        }
        if (!file.size) { finishStatus("所选文件为空。", {}, false); return; }
        lastFile = file;
        let modelOptions, parsingOptions;
        try { ({ modelOptions, parsingOptions } = cb.getParams()); }
        catch (error) { finishStatus(error.message); return; }
        requestController?.abort();
        requestController = new AbortController();
        const requestSignal = requestController.signal;
        const currentGeneration = ++generation;
        fileName = file.name;
        lastFile = file;
        pages = [];
        markdown = "";
        selectedKey = null;
        imageSignature = "";
        resultReady = false;
        blockMap.clear();
        cb.onResultReady(false);
        el.filePages.replaceChildren();
        cb.onDropzoneHidden(false);
        cb.onPageCount("");
        resultViewports.forEach((viewport) => {
            const message = document.createElement("div");
            message.className = "empty-state result-empty";
            message.textContent = "解析结果将显示在这里";
            viewport.replaceChildren(message);
        });
        sync.page = 0;
        status.start();
        setProgress("upload");
        try {
            const form = new FormData();
            form.append("file", file);
            for (const [key, value] of Object.entries(modelOptions)) form.append(key, String(value));
            for (const [key, value] of Object.entries(parsingOptions)) form.append(key, String(value));
            const job = await request("/v1/demo/jobs", { method: "POST", body: form });
            if (currentGeneration !== generation) return;
            setProgress("parse");
            let delay = 650;
            while (currentGeneration === generation) {
                const jobStatus = await request(`/v1/demo/jobs/${encodeURIComponent(job.id)}`);
                if (currentGeneration !== generation) return;
                updatePageImages(jobStatus.pages || []);
                status.updatePages(jobStatus.pages?.length);
                if (jobStatus.status === "failed") throw new Error(typeof jobStatus.error === "string" ? jobStatus.error : jobStatus.error?.message || "文档解析失败。");
                if (jobStatus.status === "success") {
                    const result = await request(jobStatus.result_url || `/v1/demo/jobs/${encodeURIComponent(job.id)}/result`);
                    if (currentGeneration === generation) {
                        showResult(result);
                        setProgress(null);
                        status.updatePages(pages.length);
                        finishStatus(null, result.metadata);
                    }
                    return;
                }
                await pause(delay, requestSignal);
                delay = Math.min(1800, delay * 1.15);
            }
        } catch (error) {
            if (error.name === "AbortError" || currentGeneration !== generation) return;
            setProgress(null);
            finishStatus(error.message || "无法连接到服务器。");
            resultViewports.forEach((viewport) => {
                if (!resultReady) {
                    const message = document.createElement("div");
                    message.className = "empty-state";
                    message.textContent = "解析未能完成，请上传文件重试。";
                    viewport.replaceChildren(message);
                }
            });
        }
    }

    function clearFileDrag() {
        dragDepth = 0;
        cb.onDropVisible(false);
    }
    const hasDraggedFile = (event) => Array.from(event.dataTransfer?.types || []).includes("Files");
    window.addEventListener("dragenter", (event) => {
        if (!hasDraggedFile(event)) return;
        event.preventDefault();
        if (isLoading) return;
        dragDepth += 1;
        cb.onDropVisible(true);
    }, { signal });
    window.addEventListener("dragover", (event) => {
        if (!hasDraggedFile(event)) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = isLoading ? "none" : "copy";
        if (!isLoading) cb.onDropVisible(true);
    }, { signal });
    window.addEventListener("dragleave", () => {
        dragDepth = Math.max(0, dragDepth - 1);
        if (!dragDepth) clearFileDrag();
    }, { signal });
    window.addEventListener("drop", (event) => {
        const file = event.dataTransfer?.files[0];
        if (hasDraggedFile(event) || file) event.preventDefault();
        clearFileDrag();
        if (!isLoading) upload(file);
    }, { signal });
    window.addEventListener("dragend", clearFileDrag, { signal });
    window.addEventListener("blur", clearFileDrag, { signal });
    window.addEventListener("keydown", (event) => { if (event.key === "Escape") clearFileDrag(); }, { signal });

    function onResultViewportClick(name, event) {
        if (event.target.closest("a, button, input, select, textarea") || !window.getSelection()?.isCollapsed) return;
        const target = event.target.closest("[data-margin-key]");
        if (target) selectBlock(target.dataset.marginKey, name);
    }

    function onPaneViewportClick(event) {
        if (!event.target.closest('.layout-box[role="button"]')) clearSelection();
    }

    function download() {
        if (!resultReady) return;
        const url = URL.createObjectURL(new Blob([markdown], { type: "text/markdown;charset=utf-8" }));
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = `${fileName.replace(/\.[^.]+$/, "") || "document"}.md`;
        document.body.append(anchor);
        anchor.click();
        anchor.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    function destroy() {
        requestController?.abort();
        status.dispose();
        sync.disconnect();
    }

    // Initial placeholder, matching the original static markup.
    const message = document.createElement("div");
    message.className = "empty-state result-empty";
    message.textContent = "解析结果将显示在这里";
    el.renderedViewport.replaceChildren(message);

    return {
        upload,
        retry: () => upload(lastFile),
        setTab,
        onResultViewportClick,
        onPaneViewportClick,
        download,
        destroy,
    };
}
