#!/bin/bash
# Wait for Ollama to be ready, then pull the model
set -e

OLLAMA_URL="${OLLAMA_BASE_URL:-http://ollama:11434}"
MODEL="${OLLAMA_MODEL:-llama3.2:3b}"

echo "Waiting for Ollama at $OLLAMA_URL..."
until curl -sf "$OLLAMA_URL/api/tags" > /dev/null 2>&1; do
  sleep 2
done

echo "Ollama is ready. Pulling model $MODEL..."
curl -sf "$OLLAMA_URL/api/pull" -d "{\"name\": \"$MODEL\"}" | while read -r line; do
  status=$(echo "$line" | python3 -c "import sys,json; print(json.load(sys.stdin).get('status',''))" 2>/dev/null || true)
  [ -n "$status" ] && echo "  $status"
done

echo "Model $MODEL is ready."
