export default function DropOverlay({ visible }) {
    return (
        <div className="file-drop-overlay" id="file-drop-overlay" role="status" aria-live="polite" hidden={!visible}>
            <div className="file-drop-message">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 16V4m-4 4 4-4 4 4M4 16v4h16v-4" /></svg>
                <strong>松开鼠标开始解析</strong>
                <span>释放 PDF 或图片文件即可开始解析</span>
            </div>
        </div>
    );
}
