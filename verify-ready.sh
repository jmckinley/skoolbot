#!/bin/bash

# SkoolBot Screenshot Readiness Verification Script
# Run this before capturing screenshots to verify everything is ready

echo "🔍 SkoolBot Screenshot Readiness Check"
echo "======================================"
echo ""

# Track overall status
all_good=true

# Check 1: dist/ folder exists
echo -n "✓ Checking build folder (dist/)... "
if [ -d "dist" ]; then
    echo "✅ Found"
else
    echo "❌ Missing - Run 'npm run build'"
    all_good=false
fi

# Check 2: manifest.json in dist
echo -n "✓ Checking manifest.json... "
if [ -f "dist/manifest.json" ]; then
    echo "✅ Found"
else
    echo "❌ Missing"
    all_good=false
fi

# Check 3: Mock data files
echo -n "✓ Checking mock data files... "
if [ -f "src/mocks/courses.json" ] && \
   [ -f "src/mocks/courseWork.json" ] && \
   [ -f "src/mocks/submissions.json" ] && \
   [ -f "src/mocks/announcements.json" ]; then
    echo "✅ All 4 files found"
else
    echo "❌ Missing mock data files"
    all_good=false
fi

# Check 4: Icons
echo -n "✓ Checking extension icons... "
if [ -f "dist/icons/icon16.png" ] && \
   [ -f "dist/icons/icon48.png" ] && \
   [ -f "dist/icons/icon128.png" ]; then
    echo "✅ Found"
else
    echo "❌ Missing icons"
    all_good=false
fi

# Check 5: Screenshots folder
echo -n "✓ Checking screenshots folder... "
if [ -d "screenshots" ]; then
    echo "✅ Ready"
else
    echo "⚠️  Not found - Creating now..."
    mkdir -p screenshots
    echo "   ✅ Created: screenshots/"
fi

# Check 6: Key components
echo -n "✓ Checking core components... "
components_ok=true
for component in \
    "src/components/DailyDigest.tsx" \
    "src/components/ToDo.tsx" \
    "src/components/Assignments.tsx" \
    "src/components/Grades.tsx" \
    "src/components/Settings.tsx"
do
    if [ ! -f "$component" ]; then
        components_ok=false
        break
    fi
done

if $components_ok; then
    echo "✅ All found"
else
    echo "❌ Missing components"
    all_good=false
fi

# Check 7: Guide documents
echo -n "✓ Checking documentation... "
if [ -f "SCREENSHOT_CHECKLIST.md" ] && [ -f "START_HERE.md" ]; then
    echo "✅ Found"
else
    echo "⚠️  Missing guides"
fi

echo ""
echo "======================================"

# Final verdict
if $all_good; then
    echo "🎉 SUCCESS! Everything is ready!"
    echo ""
    echo "📋 Next Steps:"
    echo "   1. Open START_HERE.md"
    echo "   2. Load extension: chrome://extensions"
    echo "   3. Enable Mock Data Mode in Settings"
    echo "   4. Follow SCREENSHOT_CHECKLIST.md"
    echo ""
    echo "📁 Save screenshots to:"
    echo "   $(pwd)/screenshots/"
    echo ""
else
    echo "❌ Some checks failed. Fix the issues above and try again."
    echo ""
    exit 1
fi

# Show mock data stats
echo "📊 Mock Data Summary:"
echo "   • Courses: $(cat src/mocks/courses.json | grep '"id"' | wc -l | xargs)"
echo "   • Assignments: $(cat src/mocks/courseWork.json | grep '"id"' | wc -l | xargs)"
echo "   • Announcements: $(cat src/mocks/announcements.json | grep '"id"' | wc -l | xargs)"
echo ""

echo "⏱️  Estimated time: ~15 minutes"
echo "🚀 Ready to capture screenshots!"
