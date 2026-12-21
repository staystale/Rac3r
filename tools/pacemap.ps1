# pacemap.ps1 - draws a stage's pace notes on its map (no browser): reads the json of
# `node tools/pacenotes.mjs <level> --json=<file>`, writes a PNG. Windows only (System.Drawing).
# powershell -File tools/pacemap.ps1 -Json notes.json -Out map.png
param([string]$Json, [string]$Out)
Add-Type -AssemblyName System.Drawing
$d = Get-Content $Json -Raw | ConvertFrom-Json
$xs = $d.poly | % { $_[0] }; $ys = $d.poly | % { $_[1] }
$minX = ($xs | Measure-Object -Minimum).Minimum - 90; $maxX = ($xs | Measure-Object -Maximum).Maximum + 90
$minY = ($ys | Measure-Object -Minimum).Minimum - 60; $maxY = ($ys | Measure-Object -Maximum).Maximum + 60
$k = 4.2; $W = [int](($maxX - $minX) * $k); $H = [int](($maxY - $minY) * $k)
$bmp = New-Object System.Drawing.Bitmap $W, $H
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = 'AntiAlias'; $g.TextRenderingHint = 'AntiAlias'
$g.Clear([System.Drawing.Color]::FromArgb(236, 238, 232))
function P($x, $y) { New-Object System.Drawing.PointF ([float](($x - $minX) * $k)), ([float](($y - $minY) * $k)) }
$pts = [System.Drawing.PointF[]]($d.poly | % { P $_[0] $_[1] })
$pen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(150, 150, 150)), ([float]($d.hw * 2 * $k))
$pen.LineJoin = 'Round'; $pen.StartCap = 'Round'; $pen.EndCap = 'Round'
$g.DrawLines($pen, $pts)
$mid = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(235, 235, 235)), 1.5
$g.DrawLines($mid, $pts)
$font = New-Object System.Drawing.Font 'Arial', 15, ([System.Drawing.FontStyle]::Bold)
$small = New-Object System.Drawing.Font 'Arial', 11
$cols = @{ 1 = '#b00020'; 2 = '#d9480f'; 3 = '#e8a200'; 4 = '#5f9e00'; 5 = '#1a8a4a'; 6 = '#0a6c8a' }
# distance ticks every 100 m
for ($s = 0; $s -le $d.end; $s += 100) {
  $i = [int]($s / 2); if ($i -ge $d.poly.Count) { break }
  $p = P $d.poly[$i][0] $d.poly[$i][1]
  $g.DrawString([string]$s, $small, [System.Drawing.Brushes]::Navy, $p.X + 6, $p.Y + 6)
  $g.FillEllipse([System.Drawing.Brushes]::Navy, $p.X - 3, $p.Y - 3, 6, 6)
}
$cx = ($minX + $maxX) / 2; $cy = ($minY + $maxY) / 2
$boxes = New-Object System.Collections.Generic.List[System.Drawing.RectangleF]
foreach ($c in $d.calls) {
  foreach ($p in $c.parts) {
    $pt = P $p.x $p.y
    # the label stands away from the map centre, alternating the distance a little
    $vx = $pt.X - ($cx - $minX) * $k; $vy = $pt.Y - ($cy - $minY) * $k
    $len = [Math]::Sqrt($vx * $vx + $vy * $vy); if ($len -lt 1) { $len = 1 }
    $sz = $g.MeasureString($p.text, $font)
    # first free spot: out from the centre line, then swung round it, further and further
    $placed = $false
    foreach ($off in 60, 100, 140, 190, 250) { foreach ($turn in 0, 0.5, -0.5, 1.0, -1.0, 1.6, -1.6, 2.4, -2.4, 3.1) {
      if ($placed) { break }
      $ca = [Math]::Cos($turn); $sa = [Math]::Sin($turn)
      $ux = ($vx * $ca - $vy * $sa) / $len; $uy = ($vx * $sa + $vy * $ca) / $len
      $lx = $pt.X + $ux * $off; $ly = $pt.Y + $uy * $off
      $r = New-Object System.Drawing.RectangleF ([float]($lx - $sz.Width / 2 - 6)), ([float]($ly - $sz.Height / 2 - 4)), ([float]($sz.Width + 12)), ([float]($sz.Height + 8))
      $hit = $false; foreach ($o in $boxes) { if ($o.IntersectsWith($r)) { $hit = $true; break } }
      if (-not $hit -and $r.Left -gt 0 -and $r.Right -lt $W -and $r.Top -gt 30 -and $r.Bottom -lt $H) { $placed = $true; $boxes.Add($r) }
    } }
    if (-not $placed) { $lx = $pt.X + $vx / $len * 60; $ly = $pt.Y + $vy / $len * 60 }
    $bx = $lx - $sz.Width / 2; $by = $ly - $sz.Height / 2
    $g.DrawLine([System.Drawing.Pens]::Black, $pt.X, $pt.Y, $lx, $ly)
    $g.FillEllipse([System.Drawing.Brushes]::Black, $pt.X - 5, $pt.Y - 5, 10, 10)
    $g.FillRectangle([System.Drawing.Brushes]::White, $bx - 3, $by - 1, $sz.Width + 6, $sz.Height + 2)
    $g.DrawRectangle([System.Drawing.Pens]::Black, $bx - 3, $by - 1, $sz.Width + 6, $sz.Height + 2)
    $g.DrawString($p.text, $font, [System.Drawing.Brushes]::Black, $bx, $by)
  }
}
$g.DrawString("$($d.name): pace notes (distance ticks in m from the start)", $font, [System.Drawing.Brushes]::Black, 12, 10)
$bmp.Save($Out, [System.Drawing.Imaging.ImageFormat]::Png); $g.Dispose(); $bmp.Dispose()
