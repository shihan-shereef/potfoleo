const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Script to inspect GLB file structure and scale
const modelPath = '/Users/apple/Downloads/app/public/models/bull.glb';

try {
    // We can't easily parse GLB in pure Node without libraries, 
    // but we can check if it contains 'Mesh' or 'Points' by searching strings (crude but might work)
    const content = fs.readFileSync(modelPath).toString('binary');
    const hasMesh = content.includes('Mesh');
    const hasPoints = content.includes('Points');
    const hasMaterial = content.includes('Material');
    
    console.log(`File: ${modelPath}`);
    console.log(`Size: ${fs.statSync(modelPath).size} bytes`);
    console.log(`Contains 'Mesh': ${hasMesh}`);
    console.log(`Contains 'Points': ${hasPoints}`);
    console.log(`Contains 'Material': ${hasMaterial}`);
    
    // Check for common Meshy AI strings
    console.log(`Contains 'Meshy': ${content.includes('Meshy')}`);
} catch (e) {
    console.error(e);
}
