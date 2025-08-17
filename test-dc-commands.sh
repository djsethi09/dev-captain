#!/bin/bash
# Test script for 'dc' command functionality

echo "🧪 Testing 'dc' commands locally"
echo "=================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test results
PASSED=0
FAILED=0

test_result() {
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ PASS${NC}: $1"
        ((PASSED++))
    else
        echo -e "${RED}❌ FAIL${NC}: $1"
        ((FAILED++))
    fi
}

echo -e "${YELLOW}Step 1: Building and linking package${NC}"
npm run build
npm link
test_result "Package build and link"

echo -e "${YELLOW}Step 2: Testing 'dc' command availability${NC}"
which dc > /dev/null
test_result "'dc' command available"

echo -e "${YELLOW}Step 3: Testing help commands${NC}"
dc --help > /dev/null
test_result "'dc --help' works"

dc help > /dev/null
test_result "'dc help' works"

echo -e "${YELLOW}Step 4: Testing version command${NC}"
dc --version | grep -q "1.0.0"
test_result "'dc --version' shows correct version"

echo -e "${YELLOW}Step 5: Testing backwards compatibility${NC}"
dev-captain --help > /dev/null
test_result "'dev-captain' alias still works"

echo -e "${YELLOW}Step 6: Creating test workspace${NC}"
TEST_DIR="/tmp/dc-test-$(date +%s)"
mkdir -p $TEST_DIR
cd $TEST_DIR
echo "console.log('test');" > index.js
test_result "Test workspace creation"

echo -e "${YELLOW}Step 7: Testing 'dc' commands in workspace${NC}"
dc initialize > /dev/null 2>&1
test_result "'dc initialize' works"

dc analyze > /dev/null 2>&1
test_result "'dc analyze' works"

dc status > /dev/null 2>&1
test_result "'dc status' works"

echo -e "${YELLOW}Cleanup${NC}"
rm -rf $TEST_DIR
cd /Users/dj/Documents/Programming/Learning/AI/cline-captain

echo ""
echo "=================================="
echo -e "${GREEN}Tests Passed: $PASSED${NC}"
echo -e "${RED}Tests Failed: $FAILED${NC}"

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}🎉 All 'dc' commands working correctly!${NC}"
    echo -e "${YELLOW}Ready for NPM publishing with 'dc' as primary command.${NC}"
    exit 0
else
    echo -e "${RED}⚠️  Some tests failed. Please review before publishing.${NC}"
    exit 1
fi
