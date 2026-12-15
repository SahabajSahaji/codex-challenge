$ErrorActionPreference = 'Stop'
$folder = Join-Path $PSScriptRoot 'vendor'
New-Item -ItemType Directory -Force -Path $folder | Out-Null
$files = @{
  'vision_bundle.mjs' = '40F4123DFCD75CFA58ADD046919CC6F52FDE66F009FF582997C09BA54C6BA27C'
  'wasm/vision_wasm_internal.js' = '4A97E2520BA506C680ECD6BA6ACFB146888AFA0E2746D57F205352BC6EBB82EB'
  'wasm/vision_wasm_internal.wasm' = 'F00EC4731FAA23B3E714D00E88D4D10E2DF5C0A427D3A2B4AE6E3526FDD14EF7'
  'face.task' = '64184E229B263107BC2B804C6625DB1341FF2BB731874B0BCC2FE6544E0BC9FF'
}
foreach ($file in $files.Keys) {
  $dest = Join-Path $folder (Split-Path $file -Leaf)
  $url = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/$file"
  if ($file -eq 'face.task') {
    $url = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'
  }
  if (!(Test-Path $dest)) { Invoke-WebRequest $url -OutFile $dest }
  if ((Get-FileHash $dest).Hash -ne $files[$file]) { throw "Unexpected hash for $file" }
}
