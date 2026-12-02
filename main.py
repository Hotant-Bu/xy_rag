"""
项目启动入口

开发环境下直接运行本文件即可启动 FastAPI 服务：
    conda run -n xiyue python main.py

生产环境建议使用 uvicorn：
    conda run -n xiyue uvicorn src.main:app --host 0.0.0.0 --port 8000
"""

import sys
import uvicorn

# 在 PyCharm 调试器下，uvicorn 的 reload 会重新生成一个 Python 子进程，
# 命令行中携带 pydevd.py 的 Windows 路径（含反斜杠），会被 Python 解析为
# 字符串转义/行连续字符，从而抛出 SyntaxError。
# 因此检测到调试器时自动关闭 reload，让 uvicorn 在调试器内部单进程运行。
# pydevd 运行目标脚本时 sys.argv 里不一定包含 pydevd，所以同时检测调试 trace 和已加载模块。
running_under_debugger = (
    sys.gettrace() is not None
    or any("pydevd" in arg for arg in sys.argv)
    or any("pydevd" in mod for mod in sys.modules)
)

if __name__ == "__main__":
    uvicorn.run(
        "src.main:app",
        host="0.0.0.0",
        port=8000,
        reload=not running_under_debugger,
    )
