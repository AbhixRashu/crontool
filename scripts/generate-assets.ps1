Add-Type -AssemblyName System.Drawing

$publicDir = Join-Path $PSScriptRoot '..\public'
if (-not (Test-Path $publicDir)) { New-Item -ItemType Directory -Path $publicDir | Out-Null }

function New-GradientBitmap {
    param([int]$Width, [int]$Height, [int]$Radius)
    $bmp = New-Object System.Drawing.Bitmap $Width, $Height
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = 'AntiAlias'
    $g.TextRenderingHint = 'AntiAliasGridFit'
    $rect = New-Object System.Drawing.Rectangle 0, 0, $Width, $Height
    $brush = New-Object System.Drawing.Drawing2D.LinearGradientBrush($rect, `
        ([System.Drawing.Color]::FromArgb(26,118,255)), ([System.Drawing.Color]::FromArgb(87,160,255)), 45)
    if ($Radius -gt 0) {
        $path = New-Object System.Drawing.Drawing2D.GraphicsPath
        $d = $Radius * 2
        $path.AddArc(0, 0, $d, $d, 180, 90)
        $path.AddArc($Width - $d, 0, $d, $d, 270, 90)
        $path.AddArc($Width - $d, $Height - $d, $d, $d, 0, 90)
        $path.AddArc(0, $Height - $d, $d, $d, 90, 90)
        $path.CloseFigure()
        $g.FillPath($brush, $path)
    } else {
        $g.FillRectangle($brush, $rect)
    }
    return @{ Bitmap = $bmp; Graphics = $g }
}

# OG image 1200x630 (dark)
$og = New-GradientBitmap -Width 1200 -Height 630 -Radius 0
$g = $og.Graphics
$g.FillRectangle((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255,7,11,18))), 0, 0, 1200, 630)
$titleFont = New-Object System.Drawing.Font('Segoe UI', 74, [System.Drawing.FontStyle]::Bold)
$titleBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::White)
$g.DrawString('CronTools', $titleFont, $titleBrush, 90, 200)
$tagFont = New-Object System.Drawing.Font('Segoe UI', 30)
$tagBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(220,180,206,255))
$g.DrawString('Cron expression generator & explainer', $tagFont, $tagBrush, 90, 320)
$exprFont = New-Object System.Drawing.Font('Consolas', 30, [System.Drawing.FontStyle]::Bold)
$exprBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(230,120,180,255))
$g.DrawString('*/5 * * * *   ->   Every 5 minutes', $exprFont, $exprBrush, 90, 400)
$subFont = New-Object System.Drawing.Font('Segoe UI', 20)
$subBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(200,154,167,189))
$g.DrawString('100% client-side . free . no data collected', $subFont, $subBrush, 90, 470)
$og.Bitmap.Save((Join-Path $publicDir 'og.png'), [System.Drawing.Imaging.ImageFormat]::Png)
$og.Graphics.Dispose(); $og.Bitmap.Dispose()

# Icon 512 with clock
function New-Icon {
    param([int]$Size)
    $bmp = New-Object System.Drawing.Bitmap $Size, $Size
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = 'AntiAlias'
    $g.TextRenderingHint = 'AntiAlias'
    $rect = New-Object System.Drawing.Rectangle 0, 0, $Size, $Size
    $brush = New-Object System.Drawing.Drawing2D.LinearGradientBrush($rect, `
        ([System.Drawing.Color]::FromArgb(26,118,255)), ([System.Drawing.Color]::FromArgb(87,160,255)), 45)
    $d = [int]($Size * 0.25)
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $path.AddArc(0, 0, $d, $d, 180, 90)
    $path.AddArc($Size - $d, 0, $d, $d, 270, 90)
    $path.AddArc($Size - $d, $Size - $d, $d, $d, 0, 90)
    $path.AddArc(0, $Size - $d, $d, $d, 90, 90)
    $path.CloseFigure()
    $g.FillPath($brush, $path)

    $s = $Size / 32.0
    $pen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(255,255,255)), (2.2 * $s)
    $pen.StartCap = 'Round'; $pen.EndCap = 'Round'
    $g.DrawEllipse($pen, (8.5*$s), (8.5*$s), (15*$s), (15*$s))
    $g.DrawLine($pen, (16*$s), (11.5*$s), (16*$s), (16*$s))
    $g.DrawLine($pen, (16*$s), (16*$s), (19.2*$s), (18*$s))
    return $bmp
}

$icon512 = New-Icon 512
$icon512.Save((Join-Path $publicDir 'icon-512.png'), [System.Drawing.Imaging.ImageFormat]::Png)
$icon180 = New-Icon 180
$icon180.Save((Join-Path $publicDir 'apple-touch-icon.png'), [System.Drawing.Imaging.ImageFormat]::Png)
$icon96 = New-Icon 96
$icon96.Save((Join-Path $publicDir 'icon-96.png'), [System.Drawing.Imaging.ImageFormat]::Png)
$icon32 = New-Icon 32
$icon32.Save((Join-Path $publicDir 'icon-32.png'), [System.Drawing.Imaging.ImageFormat]::Png)

# Multi-resolution favicon.ico (16, 32, 48) using PNG-compressed entries
function New-IcoFile {
    param([string]$Path)
    $sizes = @(16, 32, 48)
    $icons = @()
    foreach ($size in $sizes) {
        $bmp = New-Icon $size
        $ms = New-Object System.IO.MemoryStream
        $bmp.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
        $icons += @{ Size = $size; Data = $ms.ToArray() }
        $bmp.Dispose()
        $ms.Dispose()
    }
    $fs = [System.IO.File]::Create($Path)
    $bw = New-Object System.IO.BinaryWriter($fs)
    $bw.Write([uint16]0)
    $bw.Write([uint16]1)
    $bw.Write([uint16]$icons.Count)
    $offset = 6 + 16 * $icons.Count
    foreach ($ic in $icons) {
        $bw.Write([byte]$ic.Size)
        $bw.Write([byte]$ic.Size)
        $bw.Write([byte]0)
        $bw.Write([byte]0)
        $bw.Write([uint16]1)
        $bw.Write([uint16]32)
        $bw.Write([uint32]$ic.Data.Length)
        $bw.Write([uint32]$offset)
        $offset += $ic.Data.Length
    }
    foreach ($ic in $icons) {
        $bw.Write($ic.Data)
    }
    $bw.Close()
    $fs.Close()
}

New-IcoFile (Join-Path $publicDir 'favicon.ico')

Write-Output 'Assets generated: og.png, icon-512.png, icon-96.png, apple-touch-icon.png, icon-32.png, favicon.ico, favicon.svg'