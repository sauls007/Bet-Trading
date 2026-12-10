#!/bin/bash
cd "$(dirname "$0")"
python3 -m http.server 8888 --directory app &
python3 -m http.server 8889 --directory site &
echo "App:  http://localhost:8888/"
echo "Site: http://localhost:8889/"
