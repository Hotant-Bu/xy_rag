const TABS = [
    ["rendered", "预览"],
    ["source", "源码"],
    ["layout", "版面"],
];

export default function ResultPanel({ activeTab, pageCount, onSelectTab, onTabKeyDown, onViewportClick, onPaneClick, renderedRef, sourceRef, layoutRef }) {
    return (
        <section className="result-panel" aria-label="解析结果">
            <div className="panel-header result-header">
                <div className="tabs" role="tablist" aria-label="结果视图">
                    {TABS.map(([name, label]) => (
                        <button
                            key={name}
                            className={`tab${activeTab === name ? " active" : ""}`}
                            id={`tab-${name}`}
                            role="tab"
                            aria-selected={activeTab === name}
                            aria-controls={`${name}-viewport`}
                            data-tab={name}
                            tabIndex={activeTab === name ? 0 : -1}
                            onClick={() => onSelectTab(name)}
                            onKeyDown={onTabKeyDown}
                        >
                            {label}
                        </button>
                    ))}
                </div>
                <span className="page-count" id="page-count">{pageCount}</span>
            </div>
            <div className="panel-viewport rendered-viewport" id="rendered-viewport" role="tabpanel" aria-labelledby="tab-rendered" tabIndex={0} ref={renderedRef} hidden={activeTab !== "rendered"} onClick={(event) => onViewportClick("rendered", event)}></div>
            <div className="panel-viewport source-viewport" id="source-viewport" role="tabpanel" aria-labelledby="tab-source" tabIndex={0} ref={sourceRef} hidden={activeTab !== "source"} onClick={(event) => onViewportClick("source", event)}></div>
            <div className="panel-viewport layout-viewport" id="layout-viewport" role="tabpanel" aria-labelledby="tab-layout" tabIndex={0} ref={layoutRef} hidden={activeTab !== "layout"} onClick={onPaneClick}></div>
        </section>
    );
}
