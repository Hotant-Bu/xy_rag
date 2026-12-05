export default function ParseProgress({ stage }) {
    return (
        <div className="parse-progress" id="parse-progress" role="status" aria-live="polite" aria-atomic="true" hidden={!stage}>
            <ol className="progress-tree" aria-label="文档处理进度">
                <li className={`progress-step ${stage === "upload" ? "active" : "complete"}`} id="upload-step"><span className="progress-node" aria-hidden="true"></span><span id="upload-progress-label">{stage === "upload" ? "上传中……" : "已上传"}</span></li>
                <li className={`progress-step${stage === "parse" ? " active" : ""}`} id="parse-step"><span className="progress-node" aria-hidden="true"></span><span>解析中……</span></li>
            </ol>
        </div>
    );
}
