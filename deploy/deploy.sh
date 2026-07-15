#!/usr/bin/env bash
# 部署脚本:本地构建生产产物,并同步到阿里云服务器。
#
# 用法:
#   ./deploy/deploy.sh
#
# 前置条件:
#   - 本机已配好 SSH 免密登录到服务器(SSH key)
#   - 服务器已装 Nginx,root 目录与 deploy/nginx.conf 的 root 一致
#
# 把下面三个变量改成你的真实值后即可使用。

set -euo pipefail

SERVER_USER="root"             # SSH 用户
SERVER_HOST="your-aliyun-ip"   # 阿里云公网 IP 或域名
REMOTE_DIR="/var/www/memetoken"     # 与 nginx.conf 的 root 一致

# 切到项目根目录(脚本在 deploy/ 下)
cd "$(dirname "$0")/.."

echo "==> [1/3] 安装依赖"
npm ci

echo "==> [2/3] 构建生产产物"
npm run build

echo "==> [3/3] 同步到 ${SERVER_USER}@${SERVER_HOST}:${REMOTE_DIR}"
# --delete 保证服务器目录与本地 dist 完全一致(会删除服务器上多余文件)
rsync -avz --delete \
  .vitepress/dist/ \
  "${SERVER_USER}@${SERVER_HOST}:${REMOTE_DIR}/"

echo "==> 完成 ✅  访问 https://你的域名 验证。"
echo "    若 Nginx 配置有变更,在服务器执行: nginx -t && nginx -s reload"
