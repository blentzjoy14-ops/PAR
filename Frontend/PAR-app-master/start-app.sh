#!/bin/bash
# Script to run the PAR demo app on port 8082

# Kill anything on port 8085 (as requested) and port 8082
lsof -ti:8085 | xargs kill -9 2>/dev/null
lsof -ti:8082 | xargs kill -9 2>/dev/null

echo "Starting PAR app on port 8082..."
npx expo start --clear --go --port 8082
