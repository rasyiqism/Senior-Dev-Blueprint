#!/usr/bin/env bash
set -e

SOURCE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TARGET_DIR="${1:-}"

if [ -z "$TARGET_DIR" ]; then
  echo "Usage: ./scripts/init-project.sh /path/to/new-project"
  exit 1
fi

mkdir -p "$TARGET_DIR"
RESOLVED_TARGET="$(cd "$TARGET_DIR" && pwd)"

echo "=========================================================="
echo "⚡ Scaffolding New Project with Rasyiqi Developer Blueprint"
echo "Target Directory: $RESOLVED_TARGET"
echo "=========================================================="

# 1. Create Clean Domain Folder Structure
echo "Creating directory structure..."
mkdir -p "$RESOLVED_TARGET/src/client/components/common"
mkdir -p "$RESOLVED_TARGET/src/client/components/common/icons"
mkdir -p "$RESOLVED_TARGET/src/client/composables"
mkdir -p "$RESOLVED_TARGET/src/client/styles"
mkdir -p "$RESOLVED_TARGET/src/client/utils"
mkdir -p "$RESOLVED_TARGET/src/client/views"
mkdir -p "$RESOLVED_TARGET/src/server/core/cache"
mkdir -p "$RESOLVED_TARGET/src/server/core/utils"
mkdir -p "$RESOLVED_TARGET/src/server/db"
mkdir -p "$RESOLVED_TARGET/src/server/routes"
mkdir -p "$RESOLVED_TARGET/src/client/locales/id"
mkdir -p "$RESOLVED_TARGET/src/client/locales/en"
mkdir -p "$RESOLVED_TARGET/scripts"
mkdir -p "$RESOLVED_TARGET/docs"
mkdir -p "$RESOLVED_TARGET/config"

# 2. Copy Starter Assets & Primitives
echo "Copying standard primitives & boilerplates from assets/..."
cp "$SOURCE_DIR/assets/AppIcon.vue" "$RESOLVED_TARGET/src/client/components/common/AppIcon.vue"
cp "$SOURCE_DIR/assets/icons/"*.vue "$RESOLVED_TARGET/src/client/components/common/icons/"
cp "$SOURCE_DIR/assets/icons/registry.ts" "$RESOLVED_TARGET/src/client/components/common/icons/registry.ts"
cp "$SOURCE_DIR/assets/BottomSheet.vue" "$RESOLVED_TARGET/src/client/components/common/BottomSheet.vue"
cp "$SOURCE_DIR/assets/AppToast.vue" "$RESOLVED_TARGET/src/client/components/common/AppToast.vue"
cp "$SOURCE_DIR/assets/useToast.ts" "$RESOLVED_TARGET/src/client/composables/useToast.ts"
cp "$SOURCE_DIR/assets/sanitize.ts" "$RESOLVED_TARGET/src/client/utils/sanitize.ts"
cp "$SOURCE_DIR/assets/apiClient.ts" "$RESOLVED_TARGET/src/client/utils/api.ts"
cp "$SOURCE_DIR/assets/design-system.css" "$RESOLVED_TARGET/src/client/styles/design-system.css"

cp "$SOURCE_DIR/assets/inMemoryCache.ts" "$RESOLVED_TARGET/src/server/core/cache/inMemoryCache.ts"
cp "$SOURCE_DIR/assets/scaffold/inMemoryCache.test.ts" "$RESOLVED_TARGET/src/server/core/cache/inMemoryCache.test.ts"
cp "$SOURCE_DIR/assets/safeOutboundUrl.ts" "$RESOLVED_TARGET/src/server/core/utils/safeOutboundUrl.ts"
cp "$SOURCE_DIR/assets/verifyWebhookHmac.ts" "$RESOLVED_TARGET/src/server/core/utils/verifyWebhookHmac.ts"
cp "$SOURCE_DIR/assets/db-schema-starter.ts" "$RESOLVED_TARGET/src/server/db/schema.ts"
cp "$SOURCE_DIR/assets/seed-starter.ts" "$RESOLVED_TARGET/src/server/db/seed.ts"
cp "$SOURCE_DIR/assets/env.manifest.json" "$RESOLVED_TARGET/config/env.manifest.json"
cp "$SOURCE_DIR/assets/env-check.ts" "$RESOLVED_TARGET/scripts/env-check.ts"
cp "$SOURCE_DIR/assets/db-schema-check.ts" "$RESOLVED_TARGET/scripts/db-schema-check.ts"
cp "$SOURCE_DIR/assets/structure-check.ts" "$RESOLVED_TARGET/scripts/structure-check.ts"
cp "$SOURCE_DIR/assets/structure.config.json" "$RESOLVED_TARGET/structure.config.json"

cp "$SOURCE_DIR/assets/split-locales.ts" "$RESOLVED_TARGET/scripts/split-locales.ts"
cp "$SOURCE_DIR/assets/ui-manifest.json" "$RESOLVED_TARGET/docs/ui-manifest.json"
cp "$SOURCE_DIR/scripts/ui-manifest.ts" "$RESOLVED_TARGET/scripts/ui-manifest.ts"
cp "$SOURCE_DIR/scripts/check-memory.ts" "$RESOLVED_TARGET/scripts/check-memory.ts"
cp "$SOURCE_DIR/assets/i18n-add.ts" "$RESOLVED_TARGET/scripts/i18n-add.ts"
cp "$SOURCE_DIR/assets/scaffold/Dockerfile" "$RESOLVED_TARGET/Dockerfile"
cp "$SOURCE_DIR/assets/scaffold/.dockerignore" "$RESOLVED_TARGET/.dockerignore"
mkdir -p "$RESOLVED_TARGET/.github/workflows"
cp "$SOURCE_DIR/assets/scaffold/.github/workflows/ci.yml" "$RESOLVED_TARGET/.github/workflows/ci.yml"
cp "$SOURCE_DIR/assets/scaffold/.github/workflows/release-image.yml" "$RESOLVED_TARGET/.github/workflows/release-image.yml"
cp "$SOURCE_DIR/assets/scaffold/.github/workflows/commitlint.yml" "$RESOLVED_TARGET/.github/workflows/commitlint.yml"

# 2b. Copy the runnable shell (entry, Vite, TS, Drizzle config).
# Never overwrite files that already exist: the scaffolder is safe to re-run.
copy_if_absent() {
  local src="$1"
  local dst="$2"
  if [ ! -e "$dst" ]; then
    cp "$src" "$dst"
  fi
}

copy_if_absent "$SOURCE_DIR/assets/scaffold/index.html" "$RESOLVED_TARGET/index.html"
copy_if_absent "$SOURCE_DIR/assets/scaffold/vite.config.ts" "$RESOLVED_TARGET/vite.config.ts"
copy_if_absent "$SOURCE_DIR/assets/scaffold/tsconfig.json" "$RESOLVED_TARGET/tsconfig.json"
copy_if_absent "$SOURCE_DIR/assets/scaffold/drizzle.config.ts" "$RESOLVED_TARGET/drizzle.config.ts"
copy_if_absent "$SOURCE_DIR/assets/scaffold/main.ts" "$RESOLVED_TARGET/src/client/main.ts"
copy_if_absent "$SOURCE_DIR/assets/scaffold/App.vue" "$RESOLVED_TARGET/src/client/App.vue"
copy_if_absent "$SOURCE_DIR/assets/scaffold/env.d.ts" "$RESOLVED_TARGET/src/client/env.d.ts"
copy_if_absent "$SOURCE_DIR/assets/scaffold/docker-compose.yml" "$RESOLVED_TARGET/docker-compose.yml"
copy_if_absent "$SOURCE_DIR/assets/architecture-blueprint.md" "$RESOLVED_TARGET/docs/architecture.md"
copy_if_absent "$SOURCE_DIR/assets/scaffold/docs/progress.md" "$RESOLVED_TARGET/docs/progress.md"
copy_if_absent "$SOURCE_DIR/assets/scaffold/docs/release-runbook.md" "$RESOLVED_TARGET/docs/release-runbook.md"

# 3. Create starter locale dictionaries
if [ ! -f "$RESOLVED_TARGET/src/client/locales/id/core.json" ]; then
  cat <<'EOF' > "$RESOLVED_TARGET/src/client/locales/id/core.json"
{
  "app_name": "Rasyiqi App",
  "save": "Simpan",
  "cancel": "Batal",
  "delete": "Hapus",
  "edit": "Ubah",
  "search": "Cari",
  "loading": "Memuat...",
  "empty": "Belum ada data."
}
EOF
fi

if [ ! -f "$RESOLVED_TARGET/src/client/locales/en/core.json" ]; then
  cat <<'EOF' > "$RESOLVED_TARGET/src/client/locales/en/core.json"
{
  "app_name": "Rasyiqi App",
  "save": "Save",
  "cancel": "Cancel",
  "delete": "Delete",
  "edit": "Edit",
  "search": "Search",
  "loading": "Loading...",
  "empty": "No data available."
}
EOF
fi

# 4. Generate package.json if not present
if [ ! -f "$RESOLVED_TARGET/package.json" ]; then
  echo "Generating starter package.json..."
  PROJECT_NAME="$(basename "$RESOLVED_TARGET")"
  cat <<EOF > "$RESOLVED_TARGET/package.json"
{
  "name": "$PROJECT_NAME",
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "bun run locales:build && vite build",
    "preview": "vite preview",
    "typecheck": "bun run locales:build && vue-tsc --noEmit",
    "test": "bun test",
    "test:coverage": "bun test --coverage",
    "db:generate": "drizzle-kit generate",
    "db:migrate": "drizzle-kit migrate",
    "db:seed": "bun run src/server/db/seed.ts",
    "db:seed:reference": "bun run src/server/db/seed.ts --reference",
    "locales:build": "bun scripts/split-locales.ts",
    "i18n:add": "bun scripts/i18n-add.ts",
    "ui:check": "bun scripts/ui-manifest.ts",
    "ui:manifest": "bun scripts/ui-manifest.ts --json",
    "env:check": "bun scripts/env-check.ts",
    "env:check:strict": "bun scripts/env-check.ts --strict",
    "env:init": "bun scripts/env-check.ts --init",
    "env:fix": "bun scripts/env-check.ts --fix",
    "env:prune": "bun scripts/env-check.ts --prune",
    "structure:check": "bun scripts/structure-check.ts",
    "structure:check:strict": "bun scripts/structure-check.ts --strict",
    "memory:check": "bun scripts/check-memory.ts .",
    "db:check": "bun scripts/db-schema-check.ts",
    "db:check:strict": "bun scripts/db-schema-check.ts --strict"
  },
  "dependencies": {
    "vue": "^3.5.0",
    "vue-router": "^4.4.0",
    "drizzle-orm": "^0.38.0",
    "pg": "^8.13.0"
  },
  "devDependencies": {
    "@tailwindcss/vite": "^4.0.0",
    "@types/bun": "^1.1.0",
    "@types/node": "^22.10.0",
    "@types/pg": "^8.11.0",
    "@vitejs/plugin-vue": "^5.2.0",
    "drizzle-kit": "^0.30.0",
    "tailwindcss": "^4.0.0",
    "typescript": "^5.7.0",
    "vite": "^6.0.0",
    "vue-tsc": "^2.2.0"
  }
}
EOF
fi

# 4b. Initialize env files & .gitignore from the manifest
if command -v bun >/dev/null 2>&1; then
  echo "Initializing env files from config/env.manifest.json..."
  (cd "$RESOLVED_TARGET" && bun scripts/env-check.ts --init >/dev/null 2>&1) || \
    echo "  ! env:init failed; run manually: bun run env:init"
else
  echo "  ! Bun not found; run manually: bun run env:init"
fi

# 5. Link Senior Dev Blueprint into the Project
echo "Linking Senior Dev Blueprint into project agent workspace..."
"$SOURCE_DIR/scripts/install-to-workspace.sh" "$RESOLVED_TARGET"

echo "=========================================================="
echo "🎉 Project scaffolded successfully at $RESOLVED_TARGET!"
echo "To get started:"
echo "  cd $RESOLVED_TARGET"
echo "  bun install"
echo "  bun run db:seed   # demo data only via seed, never hardcoded in UI"
echo "  bun run ui:check  # validate docs/ui-manifest.json (project UI memory)"
echo "  bun run env:check # ensure all .env files are in sync with the manifest"
echo "  bun run structure:check # line budgets, cycles & barrel files"
echo "  bun run db:check         # no foreign keys in the database"
echo "  bun run memory:check     # only after creating docs/memory/index.json"
echo "  bun run dev"
  echo "  # release/deploy: prebuilt image in CI, pull image by digest on VPS (docs/release-runbook.md)"
echo "=========================================================="
