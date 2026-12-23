#!/bin/bash
# copies the shared character + camera files into the demo page
cd "$(dirname "$0")"; for f in new-character new-character-poses new-character-movement new-camera new-character-in-scene scene-engine; do cp ../$f.js web/$f.js; done
