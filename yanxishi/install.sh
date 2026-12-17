#!/bin/sh
# Yanxishi bootstrap. Run only after the complete function has arrived.
install_yanxishi() (
    set -eu
    umask 077
    fail() { printf '%s\n' "$1" >&2; exit 1; }
    if ! test -t 3; then fail '请在交互式终端中运行安装命令。'; fi
    command -v docker >/dev/null || fail '请先安装并启动 Docker。'
    docker info >/dev/null 2>&1 || fail '无法连接 Docker，请确认已启动且当前用户有使用权限。'
    docker compose version >/dev/null 2>&1 || fail '请安装 Docker Compose v2.20 或更高版本。'
    if [ -f "$HOME/.yanxishi-docker/current" ]; then
        fail '已安装研习室。请在管理页更新，或运行 sh "$HOME/.yanxishi-docker/study" update。'
    fi
    # Change the version and reviewed SHA-256 together when the launcher changes.
    version=v1.0.0
    sha=783410af11e00972b115b7a5ba74c11d8872b2c30f4b7e06e6835ebb42634909
    dir=$(mktemp -d) || fail '无法创建临时目录。'
    trap 'rm -f "$dir/study"; rmdir "$dir"' EXIT
    trap 'exit 1' HUP INT TERM
    printf '正在下载研习室启动脚本 %s…\n' "$version"
    curl -qfsSL --proto '=https' --proto-redir '=https' --retry 2 --connect-timeout 15 --max-time 90 \
        "https://github.com/CHNragdoll/yanxishi/releases/download/$version/study" -o "$dir/study" ||
        fail '启动脚本下载失败，请检查网络或改用手动安装。'
    if command -v sha256sum >/dev/null; then
        result=$(sha256sum < "$dir/study")
    elif command -v shasum >/dev/null; then
        result=$(shasum -a 256 < "$dir/study")
    else
        fail '需要 sha256sum 或 shasum，已停止安装。'
    fi
    [ "${result%% *}" = "$sha" ] || fail 'SHA-256 校验失败，已停止安装。'
    printf '校验通过。请阅读许可，同意后输入 ACCEPT 并按回车。\n'
    unset YX_HOME YX_RELEASE YX_WORKER YX_PROJECT YX_LISTEN YX_DOMAIN
    sh "$dir/study" install <&3 3<&-
)
install_yanxishi 3</dev/tty
