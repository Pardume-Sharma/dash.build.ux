#!/bin/bash

echo "Testing Template API..."
echo ""

# Test 1: Preview template
echo "1. Preview Template:"
curl -s http://localhost:3001/api/v1/templates/preview | jq '.data.componentCount, .data.componentTypes | length'
echo ""

# Test 2: Create dashboard from template
echo "2. Create Dashboard from Template:"
curl -s -X POST http://localhost:3001/api/v1/templates/create-from-template \
  -H "Content-Type: application/json" \
  -d '{
    "customName": "Test Analytics Dashboard",
    "customSlug": "test-analytics-'$(date +%s)'"
  }' | jq '.success, .data.componentsCreated, .data.dashboard.slug'
echo ""

echo "Done!"
