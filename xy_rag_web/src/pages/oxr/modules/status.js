// Port of the status section logic from the vanilla demo (lib/config.js).
// Instead of mutating DOM nodes it emits a plain state object on every change,
// which the React shell renders into the same markup.

export function createStatus(onChange) {
    const state = {
        state: "empty",
        label: "空闲",
        file: "—",
        pages: "—",
        elapsed: "—",
        processing: null,
        error: "",
        showRetry: false,
    };
    let startedAt = null;
    let timer = null;
    const emit = () => onChange({ ...state });

    function duration(milliseconds) {
        const seconds = Math.max(0, milliseconds) / 1000;
        if (seconds < 60) return `${seconds.toFixed(1)} 秒`;
        const wholeSeconds = Math.floor(seconds);
        return `${Math.floor(wholeSeconds / 60)} 分 ${String(wholeSeconds % 60).padStart(2, "0")} 秒`;
    }

    function updateElapsed() {
        if (startedAt === null) return;
        state.elapsed = duration(performance.now() - startedAt);
        emit();
    }

    function reset(file) {
        clearInterval(timer);
        timer = null;
        startedAt = null;
        state.state = "empty";
        state.label = "空闲";
        state.file = file.name;
        state.pages = "—";
        state.elapsed = "—";
        state.processing = null;
        state.error = "";
        state.showRetry = false;
        emit();
    }

    function start() {
        state.state = "parsing";
        state.label = "解析中";
        startedAt = performance.now();
        updateElapsed();
        timer = setInterval(updateElapsed, 100);
        emit();
    }

    function updatePages(count) {
        state.pages = Number.isInteger(count) && count > 0 ? String(count) : "—";
        emit();
    }

    function finish(error = null, metadata = {}, retry = true) {
        updateElapsed();
        clearInterval(timer);
        timer = null;
        if (error) {
            state.state = "error";
            state.label = "错误";
            state.error = error;
            state.showRetry = retry;
        } else {
            state.state = "completed";
            state.label = "已完成";
            if (Number.isInteger(metadata.page_num)) {
                state.pages = metadata.page_num > 0 ? String(metadata.page_num) : "—";
            }
            if (Number.isFinite(metadata.processing_time_ms) && metadata.processing_time_ms >= 0) {
                state.processing = duration(metadata.processing_time_ms);
            }
        }
        emit();
        return Boolean(error);
    }

    function dispose() {
        clearInterval(timer);
        timer = null;
    }

    return { reset, start, updatePages, finish, dispose };
}
