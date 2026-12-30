#!/bin/sh
# Installs the packed node in a clean n8n container and runs every operation. Usage: test/run.sh <n8n version>
set -eu
c="aivoicedb-node-test"
trap 'docker rm -f $c >/dev/null 2>&1 || :' EXIT
npm pack --silent --ignore-scripts >/dev/null
docker run -d --name "$c" -e N8N_DIAGNOSTICS_ENABLED=false --entrypoint sh "docker.n8n.io/n8nio/n8n:$1" -c 'sleep 600' >/dev/null
docker cp n8n-nodes-aivoicedb-*.tgz "$c:/tmp/pkg.tgz"
docker cp test/workflow.json "$c:/tmp/workflow.json"
docker exec "$c" sh -c 'd=~/.n8n/nodes/node_modules/n8n-nodes-aivoicedb; mkdir -p $d && tar xzf /tmp/pkg.tgz -C $d --strip-components=1'
docker exec "$c" n8n --version
docker exec "$c" n8n import:workflow --input=/tmp/workflow.json
docker exec "$c" n8n execute --id=aivoicedbnode001 --rawOutput > out.txt || { tail -30 out.txt; exit 1; }
python3 test/check.py out.txt
