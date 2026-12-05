export default function FilePanel({ viewportRef, filePagesRef, dropzoneHidden, onUploadClick, onViewportClick }) {
    return (
        <section className="file-panel" aria-label="文件">
            <div className="panel-header">
                <span className="panel-title">文件</span>
            </div>
            <div className="panel-viewport file-viewport" id="file-viewport" tabIndex={0} aria-label="文件页面" ref={viewportRef} onClick={onViewportClick}>
                <button className="empty-state upload-dropzone" id="upload-dropzone" type="button" hidden={dropzoneHidden} onClick={onUploadClick}>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><path d="M14 2v6h6M12 17v-6m-3 3 3-3 3 3"></path></svg>
                    <span className="empty-title">将 PDF 或图片拖到此处</span>
                    <span>或点击选择文件</span>
                </button>
                <div id="file-pages" ref={filePagesRef}></div>
            </div>
        </section>
    );
}
