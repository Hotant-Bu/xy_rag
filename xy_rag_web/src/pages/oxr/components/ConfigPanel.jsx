export default function ConfigPanel({
    parameters,
    values,
    sliderValues,
    invalid,
    onNumberInput,
    onSliderInput,
    keepHeaderFooterRef,
    status,
    onUploadClick,
    onRetry,
    fileInputRef,
    onFileChange,
    paramInputRefs,
    statusSectionRef,
}) {
    return (
        <aside className="config-panel" aria-label="配置">
            <div className="panel-header"><span className="panel-title">配置</span></div>
            <div className="config-content" tabIndex={0} aria-label="配置和模型信息">
                <button className="upload-button" id="upload-button" type="button" onClick={onUploadClick}>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 16V4m-4 4 4-4 4 4M4 16v4h16v-4" /></svg>
                    上传文件
                </button>
                <input id="file-input" type="file" accept="application/pdf,image/png,image/jpeg,image/webp,image/bmp,image/tiff,.pdf,.png,.jpg,.jpeg,.webp,.bmp,.tif,.tiff" hidden ref={fileInputRef} onChange={onFileChange} />
                <section className="config-section" aria-labelledby="parameters-title">
                    <h2 className="config-heading" id="parameters-title">解析参数</h2>
                    <div className="parameter-control">
                        <label className="parameter-toggle" htmlFor="keep-header-footer">
                            <span>页眉和页脚</span>
                            <input id="keep-header-footer" type="checkbox" role="switch" defaultChecked ref={keepHeaderFooterRef} aria-describedby="keep-header-footer-help" />
                        </label>
                        <p className="parameter-help" id="keep-header-footer-help">识别页眉和页脚，对下一次解析生效。</p>
                    </div>
                    {parameters.map(([key, label, min, max]) => (
                        <div className="parameter-control" key={key}>
                            <div className="parameter-label-row">
                                <label htmlFor={`${key}-value`}>{label}</label>
                                <input
                                    id={`${key}-value`}
                                    type="number"
                                    min={min}
                                    max={max}
                                    step="0.01"
                                    value={values[key]}
                                    inputMode="decimal"
                                    aria-invalid={invalid[key] || undefined}
                                    ref={(node) => { paramInputRefs.current[key] = node; }}
                                    onChange={(event) => onNumberInput(key, event.target.value, event.target.validity.valid)}
                                />
                            </div>
                            <input
                                id={`${key}-slider`}
                                type="range"
                                min={min}
                                max={max}
                                step="0.01"
                                value={sliderValues[key]}
                                aria-label={`${label}滑块`}
                                onChange={(event) => onSliderInput(key, event.target.value)}
                            />
                        </div>
                    ))}
                </section>
                <section className="config-section" id="status-section" ref={statusSectionRef} aria-labelledby="status-title">
                    <div className="status-heading-row">
                        <h2 className="config-heading" id="status-title">状态</h2>
                        <span className="status-indicator" id="status-state" data-state={status.state} role="status">{status.label}</span>
                    </div>
                    <dl className="status-details">
                        <div className="status-file-row"><dt>文件</dt><dd id="status-file">{status.file}</dd></div>
                        <div><dt>页数</dt><dd id="status-pages">{status.pages}</dd></div>
                        <div><dt>总耗时</dt><dd id="status-elapsed">{status.elapsed}</dd></div>
                        <div id="status-processing-row" hidden={status.processing === null}><dt>处理耗时</dt><dd id="status-processing">{status.processing ?? "—"}</dd></div>
                    </dl>
                    <p className="status-error" id="status-error" role="alert" hidden={!status.error}>{status.error}</p>
                    <button className="text-btn retry-button" id="retry-button" type="button" hidden={!status.showRetry} onClick={onRetry}>重试</button>
                </section>
                <section className="config-section config-about" aria-labelledby="about-title">
                    <h2 className="config-heading" id="about-title">关于 OXR</h2>
                    <p>OXR（Optical Everything Recognition，光学全要素识别），可将 PDF 和文档图像转换为适合智能体使用的 Markdown 或 JSON 数据，并附带版面坐标。</p>
                </section>
            </div>
        </aside>
    );
}
