# Comandos do navigator. Toda função com `## descrição` logo acima vira comando do ./menu.
# Configuração (pastas, APP_PORT=8086): .env, veja o README.

## Build and start the navigator in background (http://localhost:${APP_PORT:-8086})
up() { docker compose up -d --build; info "http://localhost:$(grep -E '^APP_PORT=' .env 2>/dev/null | cut -d= -f2 || true)"; }

## Stop the navigator
down() { docker compose down; }

## Show the last logs (no follow)
logs() { docker compose logs --tail 100 "$@"; }

## Container status
status() { docker compose ps; }
