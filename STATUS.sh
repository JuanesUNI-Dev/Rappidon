#!/bin/bash

# STATUS.sh - Mostrar estado actual del módulo de autenticación
# Ejecutar: bash STATUS.sh

clear

echo "╔════════════════════════════════════════════════════════════════╗"
echo "║                  RAPPIDON AUTHENTICATION MODULE                ║"
echo "║                      STATUS REPORT (v1.0.0)                    ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo ""

# Counter
TOTAL=0
COMPLETED=0

check_status() {
  TOTAL=$((TOTAL + 1))
  if [ -f "$1" ] || [ -d "$1" ]; then
    echo "✅ $2"
    COMPLETED=$((COMPLETED + 1))
  else
    echo "❌ $2"
  fi
}

check_status "src/lib/db.ts" "Database connection module"
check_status "src/lib/auth.ts" "Authentication utilities (JWT, bcrypt)"
check_status "src/lib/validators.ts" "Input validators"
check_status "src/types/auth.ts" "TypeScript type definitions"
check_status "src/middleware/auth.ts" "Auth middleware for protected routes"
check_status "src/middleware.ts" "Next.js middleware"
check_status "src/app/api/auth/register/route.ts" "POST /api/auth/register endpoint"
check_status "src/app/api/auth/login/route.ts" "POST /api/auth/login endpoint"
check_status "src/app/api/user/profile/route.ts" "GET /api/user/profile (example protected)"

echo ""
echo "════════════════════════════════════════════════════════════════"
echo ""

check_status ".env.local.example" "Environment variables template"
check_status "DATABASE_SCHEMA.sql" "Database schema (SQL)"
check_status "AUTHENTICATION.md" "Complete documentation"
check_status "QUICKSTART.md" "Quick start guide"
check_status "USAGE_EXAMPLES.ts" "Code examples"
check_status "API_TESTING.ts" "API testing examples"
check_status "IMPLEMENTATION_SUMMARY.md" "Implementation summary"
check_status "SETUP.sh" "Setup script (Linux/Mac)"
check_status "SETUP.bat" "Setup script (Windows)"
check_status "VERIFY.sh" "Verification script"

echo ""
echo "════════════════════════════════════════════════════════════════"
echo ""

# Calculate percentage
PERCENTAGE=$((COMPLETED * 100 / TOTAL))

if [ "$COMPLETED" -eq "$TOTAL" ]; then
  echo "🎉 STATUS: ALL COMPONENTS READY ($COMPLETED/$TOTAL - $PERCENTAGE%)"
  echo ""
  echo "📝 Next Steps:"
  echo "  1. Copy .env.local.example to .env.local"
  echo "  2. Update .env.local with your database credentials"
  echo "  3. Execute DATABASE_SCHEMA.sql in your MySQL database"
  echo "  4. Run: npm run dev"
  echo "  5. Test endpoints (see QUICKSTART.md)"
else
  echo "⚠️  STATUS: INCOMPLETE ($COMPLETED/$TOTAL - $PERCENTAGE%)"
  echo ""
  echo "Missing components detected. Run SETUP.sh to fix."
fi

echo ""
echo "════════════════════════════════════════════════════════════════"
echo ""
echo "📚 Documentation:"
echo "  • QUICKSTART.md - Start here (5 min)"
echo "  • AUTHENTICATION.md - Full documentation"
echo "  • USAGE_EXAMPLES.ts - Code samples"
echo "  • API_TESTING.ts - Testing examples"
echo ""
echo "🔧 Useful Commands:"
echo "  • npm run dev - Start development server"
echo "  • bash VERIFY.sh - Check configuration"
echo "  • bash STATUS.sh - Show this report"
echo ""
echo "════════════════════════════════════════════════════════════════"
