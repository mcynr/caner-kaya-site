#requires -Version 5.1
<#
.SYNOPSIS
    GLB icindeki PNG dokulari yeniden boyutlandirip JPEG'e cevirerek dosyayi kucultur.

.DESCRIPTION
    Geometriye dokunmaz. Yalnizca images[] icindeki bufferView baytlarini degistirir.
    Draco / Meshopt / KTX2 kullanmaz; cikti normal bir GLB'dir.

.PARAMETER InputPath
    Kaynak GLB dosyasi.

.PARAMETER OutputPath
    Yazilacak GLB dosyasi.

.PARAMETER MaxSize
    Dokularin en uzun kenari icin ust sinir (varsayilan 1024).

.PARAMETER JpegQuality
    JPEG kalitesi (varsayilan 85). Normal haritalar icin en az 92 kullanilir.
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [string]$InputPath,

    [Parameter(Mandatory = $true)]
    [string]$OutputPath,

    [int]$MaxSize = 1024,

    [int]$JpegQuality = 85
)

$ErrorActionPreference = 'Stop'

Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName System.Web.Extensions

$GLB_MAGIC = 0x46546C67
$CHUNK_JSON = 0x4E4F534A
$CHUNK_BIN = 0x004E4942

function Test-IsNumber([object]$Value) {
    return (
        $Value -is [int] -or
        $Value -is [long] -or
        $Value -is [byte] -or
        $Value -is [System.UInt32] -or
        $Value -is [System.UInt64] -or
        $Value -is [int16] -or
        $Value -is [double] -or
        $Value -is [single] -or
        $Value -is [decimal]
    )
}

function Test-JsonEqual([object]$A, [object]$B, [string]$Path) {
    if ($null -eq $A -and $null -eq $B) { return $true }
    if ($null -eq $A -or $null -eq $B) {
        throw "JSON dogrulama hatasi: '$Path' degerlerinden biri null."
    }

    if ($A -is [System.Collections.IDictionary] -and $B -is [System.Collections.IDictionary]) {
        $keysA = @($A.Keys)
        $keysB = @($B.Keys)
        if ($keysA.Count -ne $keysB.Count) {
            throw "JSON dogrulama hatasi: '$Path' alan sayisi farkli ($($keysA.Count) / $($keysB.Count))."
        }
        foreach ($key in $keysA) {
            if (-not $B.ContainsKey($key)) {
                throw "JSON dogrulama hatasi: '$Path.$key' alani ciktida yok."
            }
            if (-not (Test-JsonEqual $A[$key] $B[$key] "$Path.$key")) {
                throw "JSON dogrulama hatasi: '$Path.$key' farkli."
            }
        }
        return $true
    }

    if ($A -is [System.Collections.IList] -and $B -is [System.Collections.IList]) {
        if ($A.Count -ne $B.Count) {
            throw "JSON dogrulama hatasi: '$Path' dizi uzunlugu farkli ($($A.Count) / $($B.Count))."
        }
        for ($i = 0; $i -lt $A.Count; $i++) {
            if (-not (Test-JsonEqual $A[$i] $B[$i] ("{0}[{1}]" -f $Path, $i))) {
                throw "JSON dogrulama hatasi: '$Path[$i]' farkli."
            }
        }
        return $true
    }

    if ((Test-IsNumber $A) -and (Test-IsNumber $B)) {
        if ([double]$A -ne [double]$B) {
            throw "JSON dogrulama hatasi: '$Path' sayisi farkli ($A / $B)."
        }
        return $true
    }

    if ($A -is [string] -and $B -is [string]) {
        if ($A -cne $B) {
            throw "JSON dogrulama hatasi: '$Path' metni farkli."
        }
        return $true
    }

    if ($A -is [bool] -and $B -is [bool]) {
        if ($A -ne $B) {
            throw "JSON dogrulama hatasi: '$Path' boolean degeri farkli."
        }
        return $true
    }

    if ($A -eq $B) { return $true }

    throw "JSON dogrulama hatasi: '$Path' degeri farkli ($A / $B)."
}

function Get-BufferViewBytes([System.Collections.IDictionary]$BufferView, [byte[]]$BinData) {
    $offset = 0
    if ($BufferView.ContainsKey('byteOffset')) { $offset = [int64]$BufferView['byteOffset'] }
    $length = [int64]$BufferView['byteLength']

    if ($offset -lt 0 -or $length -lt 0) {
        throw "Gecersiz bufferView araligi (offset=$offset, length=$length)."
    }
    if (($offset + $length) -gt $BinData.Length) {
        throw "bufferView BIN chunk sinirini asiyor (offset=$offset, length=$length, bin=$($BinData.Length))."
    }

    $result = New-Object byte[] ([int]$length)
    if ($length -gt 0) {
        [Array]::Copy($BinData, [int]$offset, $result, 0, [int]$length)
    }
    return , $result
}

function Resize-Bitmap([System.Drawing.Image]$Source, [int]$MaxSide) {
    $width = $Source.Width
    $height = $Source.Height
    $longSide = [Math]::Max($width, $height)

    if ($longSide -gt $MaxSide) {
        $scale = $MaxSide / [double]$longSide
        $newWidth = [int][Math]::Max(1, [Math]::Round($width * $scale))
        $newHeight = [int][Math]::Max(1, [Math]::Round($height * $scale))
    }
    else {
        $newWidth = $width
        $newHeight = $height
    }

    $bitmap = New-Object System.Drawing.Bitmap($newWidth, $newHeight, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    $attributes = New-Object System.Drawing.Imaging.ImageAttributes

    try {
        $graphics.CompositingMode = [System.Drawing.Drawing2D.CompositingMode]::SourceCopy
        $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
        $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
        $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality

        $attributes.SetWrapMode([System.Drawing.Drawing2D.WrapMode]::TileFlipXY)

        $destRect = New-Object System.Drawing.Rectangle(0, 0, $newWidth, $newHeight)
        $graphics.DrawImage(
            $Source,
            $destRect,
            0,
            0,
            $width,
            $height,
            [System.Drawing.GraphicsUnit]::Pixel,
            $attributes
        )
    }
    finally {
        $attributes.Dispose()
        $graphics.Dispose()
    }

    return $bitmap
}

function Test-BitmapOpaque([System.Drawing.Bitmap]$Bitmap) {
    $rect = New-Object System.Drawing.Rectangle(0, 0, $Bitmap.Width, $Bitmap.Height)
    $data = $Bitmap.LockBits(
        $rect,
        [System.Drawing.Imaging.ImageLockMode]::ReadOnly,
        [System.Drawing.Imaging.PixelFormat]::Format32bppArgb
    )

    try {
        $stride = $data.Stride
        $row = New-Object byte[] $stride
        $bytesPerRow = $Bitmap.Width * 4

        for ($y = 0; $y -lt $Bitmap.Height; $y++) {
            $rowPtr = [IntPtr]($data.Scan0.ToInt64() + ([int64]$y * $stride))
            [System.Runtime.InteropServices.Marshal]::Copy($rowPtr, $row, 0, $stride)

            for ($x = 3; $x -lt $bytesPerRow; $x += 4) {
                if ($row[$x] -ne 255) {
                    return $false
                }
            }
        }

        return $true
    }
    finally {
        $Bitmap.UnlockBits($data)
    }
}

function Get-JpegBytes([System.Drawing.Bitmap]$Bitmap, [int]$Quality) {
    $encoder = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() |
        Where-Object { $_.MimeType -eq 'image/jpeg' } |
        Select-Object -First 1

    if ($null -eq $encoder) {
        throw "Sistemde JPEG kodlayici bulunamadi."
    }

    $parameters = New-Object System.Drawing.Imaging.EncoderParameters(1)
    $parameters.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter(
        [System.Drawing.Imaging.Encoder]::Quality,
        [int64]$Quality
    )

    $stream = New-Object System.IO.MemoryStream
    try {
        $Bitmap.Save($stream, $encoder, $parameters)
        return , $stream.ToArray()
    }
    finally {
        $stream.Dispose()
        $parameters.Dispose()
    }
}

function Get-PngBytes([System.Drawing.Bitmap]$Bitmap) {
    $stream = New-Object System.IO.MemoryStream
    try {
        $Bitmap.Save($stream, [System.Drawing.Imaging.ImageFormat]::Png)
        return , $stream.ToArray()
    }
    finally {
        $stream.Dispose()
    }
}

function Format-Size([double]$Bytes) {
    if ($Bytes -ge 1MB) {
        return ("{0:N2} MB" -f ($Bytes / 1MB))
    }
    return ("{0:N0} KB" -f ($Bytes / 1KB))
}

try {
    if ($MaxSize -lt 1) { throw "-MaxSize en az 1 olmali." }
    if ($JpegQuality -lt 1 -or $JpegQuality -gt 100) { throw "-JpegQuality 1 ile 100 arasinda olmali." }

    $inputFull = [System.IO.Path]::GetFullPath($InputPath)
    $outputFull = [System.IO.Path]::GetFullPath($OutputPath)

    if (-not [System.IO.File]::Exists($inputFull)) {
        throw "Girdi dosyasi bulunamadi: $InputPath"
    }

    $outputDir = [System.IO.Path]::GetDirectoryName($outputFull)
    if (-not [System.IO.Directory]::Exists($outputDir)) {
        [System.IO.Directory]::CreateDirectory($outputDir) | Out-Null
    }

    $fileBytes = [System.IO.File]::ReadAllBytes($inputFull)
    $oldFileSize = $fileBytes.Length

    # --- 1. GLB header ve chunk'lari oku ---------------------------------
    if ($fileBytes.Length -lt 12) {
        throw "Gecersiz GLB: dosya 12 byte'lik header icin cok kucuk."
    }

    $magic = [BitConverter]::ToUInt32($fileBytes, 0)
    $version = [BitConverter]::ToUInt32($fileBytes, 4)
    $declaredLength = [BitConverter]::ToUInt32($fileBytes, 8)

    if ($magic -ne $GLB_MAGIC) {
        throw ("Gecersiz GLB magic: 0x{0:X8} (beklenen 0x46546C67)." -f $magic)
    }
    if ($version -ne 2) {
        throw "Desteklenmeyen GLB surumu: $version (beklenen 2)."
    }
    if ($declaredLength -ne $fileBytes.Length) {
        throw "GLB header length ($declaredLength) dosya boyutuyla ($($fileBytes.Length)) uyusmuyor."
    }

    $position = 12
    $jsonBytes = $null
    $binBytes = $null

    while ($position -lt $fileBytes.Length) {
        if (($position + 8) -gt $fileBytes.Length) {
            throw "Eksik chunk header (offset $position)."
        }

        $chunkLength = [BitConverter]::ToUInt32($fileBytes, $position)
        $chunkType = [BitConverter]::ToUInt32($fileBytes, $position + 4)

        if (($chunkLength % 4) -ne 0) {
            throw "Chunk uzunlugu 4'un kati degil (offset $position, uzunluk $chunkLength)."
        }

        $chunkStart = $position + 8
        $chunkEnd = [int64]$chunkStart + [int64]$chunkLength

        if ($chunkEnd -gt $fileBytes.Length) {
            throw "Chunk dosya sinirini asiyor (offset $position, uzunluk $chunkLength)."
        }

        if ($chunkType -eq $CHUNK_JSON) {
            if ($null -ne $jsonBytes) { throw "Birden fazla JSON chunk bulundu." }
            $jsonBytes = New-Object byte[] ([int]$chunkLength)
            [Array]::Copy($fileBytes, [int]$chunkStart, $jsonBytes, 0, [int]$chunkLength)
        }
        elseif ($chunkType -eq $CHUNK_BIN) {
            if ($null -ne $binBytes) { throw "Birden fazla BIN chunk bulundu." }
            $binBytes = New-Object byte[] ([int]$chunkLength)
            [Array]::Copy($fileBytes, [int]$chunkStart, $binBytes, 0, [int]$chunkLength)
        }

        $position = [int]$chunkEnd
    }

    if ($null -eq $jsonBytes) { throw "GLB icinde JSON chunk (0x4E4F534A) bulunamadi." }
    if ($null -eq $binBytes) { throw "GLB icinde BIN chunk (0x004E4942) bulunamadi." }

    $utf8 = New-Object System.Text.UTF8Encoding($false)
    $jsonText = $utf8.GetString($jsonBytes)
    $jsonText = $jsonText.TrimEnd([char[]](0x20, 0x00))

    # --- 2. JSON'u guvenli sekilde oku ------------------------------------
    $serializer = New-Object System.Web.Script.Serialization.JavaScriptSerializer
    $serializer.MaxJsonLength = [int]::MaxValue
    $serializer.RecursionLimit = 200

    $originalRoot = $serializer.DeserializeObject($jsonText)
    $root = $serializer.DeserializeObject($jsonText)

    if (-not $root.ContainsKey('bufferViews')) { throw "JSON icinde 'bufferViews' bolumu yok." }
    if (-not $root.ContainsKey('buffers')) { throw "JSON icinde 'buffers' bolumu yok." }
    if (-not $root.ContainsKey('images')) {
        throw "JSON icinde 'images' bolumu yok; sikistirilacak doku bulunamadi."
    }
    if (-not $root.ContainsKey('accessors')) { throw "JSON icinde 'accessors' bolumu yok." }

    $bufferViews = $root['bufferViews']
    $buffers = $root['buffers']
    $images = $root['images']

    if ($buffers.Count -lt 1) { throw "JSON icinde buffer tanimi yok." }

    $newImageBytes = @{}
    $results = New-Object System.Collections.ArrayList

    # --- 3. Dokulari kucult / donustur -----------------------------------
    foreach ($imageDef in $images) {
        if ($null -eq $imageDef) { continue }
        if (-not $imageDef.ContainsKey('bufferView')) { continue }

        $bufferViewIndex = [int]$imageDef['bufferView']
        if ($bufferViewIndex -lt 0 -or $bufferViewIndex -ge $bufferViews.Count) {
            throw "Gorsel gecersiz bufferView indeksine isaret ediyor: $bufferViewIndex"
        }

        $defName = ''
        if ($imageDef.ContainsKey('name') -and $null -ne $imageDef['name']) {
            $defName = [string]$imageDef['name']
        }

        $bufferView = $bufferViews[$bufferViewIndex]
        $oldImageBytes = Get-BufferViewBytes $bufferView $binBytes

        $sourceStream = New-Object System.IO.MemoryStream(, $oldImageBytes)
        $sourceImage = $null
        $bitmap = $null

        try {
            $sourceImage = [System.Drawing.Image]::FromStream($sourceStream)
            $oldWidth = $sourceImage.Width
            $oldHeight = $sourceImage.Height

            $bitmap = Resize-Bitmap $sourceImage $MaxSize
            $newWidth = $bitmap.Width
            $newHeight = $bitmap.Height

            $sourceHasAlpha = (([int]$sourceImage.PixelFormat -band [int][System.Drawing.Imaging.PixelFormat]::Alpha) -ne 0)
            if ($sourceHasAlpha) {
                $opaque = Test-BitmapOpaque $bitmap
            }
            else {
                $opaque = $true
            }

            $isNormalMap = ($defName -match 'Normal')
            $quality = $JpegQuality
            if ($isNormalMap -and $quality -lt 92) { $quality = 92 }

            if ($opaque) {
                $newBytes = Get-JpegBytes $bitmap $quality
                $imageDef['mimeType'] = 'image/jpeg'
                $formatLabel = "JPEG q$quality"
            }
            else {
                $newBytes = Get-PngBytes $bitmap
                $imageDef['mimeType'] = 'image/png'
                $formatLabel = 'PNG'
            }

            $newImageBytes[$bufferViewIndex] = $newBytes

            $null = $results.Add([PSCustomObject]@{
                Name        = $defName
                OldSize     = [int64]$oldImageBytes.Length
                NewSize     = [int64]$newBytes.Length
                OldWidth    = $oldWidth
                OldHeight   = $oldHeight
                NewWidth    = $newWidth
                NewHeight   = $newHeight
                Format      = $formatLabel
            })
        }
        finally {
            if ($null -ne $bitmap) { $bitmap.Dispose() }
            if ($null -ne $sourceImage) { $sourceImage.Dispose() }
            $sourceStream.Dispose()
        }
    }

    if ($results.Count -eq 0) {
        throw "GLB icinde bufferView'li gorsel bulunamadi."
    }

    # --- 4. BIN chunk'ini yeniden kur ------------------------------------
    $binStream = New-Object System.IO.MemoryStream
    $binOffset = 0

    try {
        for ($i = 0; $i -lt $bufferViews.Count; $i++) {
            $bufferView = $bufferViews[$i]

            if ($newImageBytes.ContainsKey($i)) {
                $viewBytes = $newImageBytes[$i]
            }
            else {
                $viewBytes = Get-BufferViewBytes $bufferView $binBytes
            }

            $padding = (4 - ($binOffset % 4)) % 4
            if ($padding -gt 0) {
                $binStream.Write((New-Object byte[] $padding), 0, $padding)
                $binOffset += $padding
            }

            $bufferView['byteOffset'] = $binOffset
            $bufferView['byteLength'] = $viewBytes.Length

            if ($viewBytes.Length -gt 0) {
                $binStream.Write($viewBytes, 0, $viewBytes.Length)
            }
            $binOffset += $viewBytes.Length
        }

        $binBuffer = $binStream.ToArray()
    }
    finally {
        $binStream.Dispose()
    }

    $buffers[0]['byteLength'] = $binBuffer.Length

    # --- 5. JSON'u yaz ve anlamsal dogrula -------------------------------
    $newJsonText = $serializer.Serialize($root)
    $newJsonBytes = $utf8.GetBytes($newJsonText)

    $checkSerializer = New-Object System.Web.Script.Serialization.JavaScriptSerializer
    $checkSerializer.MaxJsonLength = [int]::MaxValue
    $checkSerializer.RecursionLimit = 200
    $newRoot = $checkSerializer.DeserializeObject($newJsonText)

    foreach ($section in @('accessors', 'meshes', 'nodes', 'materials', 'textures', 'samplers', 'scenes')) {
        $inOriginal = $originalRoot.ContainsKey($section)
        $inOutput = $newRoot.ContainsKey($section)

        if ($inOriginal -ne $inOutput) {
            throw "JSON dogrulama hatasi: '$section' bolumu girdi/cikti arasinda farkli."
        }
        if ($inOriginal) {
            if (-not (Test-JsonEqual $originalRoot[$section] $newRoot[$section] $section)) {
                throw "JSON dogrulama hatasi: '$section' bolumu anlamsal olarak farkli."
            }
        }
    }

    # --- 6. GLB'yi birlestir ---------------------------------------------
    $jsonPadding = (4 - ($newJsonBytes.Length % 4)) % 4
    $binPadding = (4 - ($binBuffer.Length % 4)) % 4
    $jsonChunkLength = $newJsonBytes.Length + $jsonPadding
    $binChunkLength = $binBuffer.Length + $binPadding

    $outputStream = New-Object System.IO.MemoryStream
    $writer = New-Object System.IO.BinaryWriter($outputStream)

    try {
        $writer.Write([uint32]$GLB_MAGIC)
        $writer.Write([uint32]2)
        $writer.Write([uint32]0) # length placeholder
        $writer.Write([uint32]$jsonChunkLength)
        $writer.Write([uint32]$CHUNK_JSON)
        $writer.Write($newJsonBytes)
        if ($jsonPadding -gt 0) { $writer.Write((New-Object byte[] $jsonPadding)) }
        $writer.Write([uint32]$binChunkLength)
        $writer.Write([uint32]$CHUNK_BIN)
        $writer.Write($binBuffer)
        if ($binPadding -gt 0) { $writer.Write((New-Object byte[] $binPadding)) }

        $writer.Flush()
        $totalLength = [uint32]$outputStream.Length

        $outputStream.Position = 8
        $writer.Write($totalLength)
        $writer.Flush()

        $outputBytes = $outputStream.ToArray()
    }
    finally {
        $writer.Dispose()
        $outputStream.Dispose()
    }

    [System.IO.File]::WriteAllBytes($outputFull, $outputBytes)

    # --- 7. Ozet ----------------------------------------------------------
    Write-Host ""
    Write-Host "=== GLB doku sikistirma ozeti ==="
    Write-Host ("Girdi : {0}  ({1})" -f $inputFull, (Format-Size $oldFileSize))
    Write-Host ("Cikti : {0}  ({1})" -f $outputFull, (Format-Size $outputBytes.Length))
    Write-Host ""
    Write-Host ("{0,-46} {1,10} {2,10}  {3,-11} {4,-11} {5}" -f 'Gorsel', 'Eski', 'Yeni', 'Eski Coz.', 'Yeni Coz.', 'Format')
    Write-Host ('-' * 110)

    foreach ($result in $results) {
        $displayName = $result.Name
        if ($displayName.Length -gt 46) {
            $displayName = $displayName.Substring(0, 43) + '...'
        }

        Write-Host ("{0,-46} {1,10} {2,10}  {3,-11} {4,-11} {5}" -f `
            $displayName,
            (Format-Size $result.OldSize),
            (Format-Size $result.NewSize),
            ("{0}x{1}" -f $result.OldWidth, $result.OldHeight),
            ("{0}x{1}" -f $result.NewWidth, $result.NewHeight),
            $result.Format)
    }

    Write-Host ('-' * 110)
    $oldTotal = ($results | Measure-Object -Property OldSize -Sum).Sum
    $newTotal = ($results | Measure-Object -Property NewSize -Sum).Sum
    Write-Host ("Doku toplami: {0} -> {1}" -f (Format-Size $oldTotal), (Format-Size $newTotal))
    Write-Host ("Dosya toplami: {0} -> {1}" -f (Format-Size $oldFileSize), (Format-Size $outputBytes.Length))
    Write-Host ""
    Write-Host "TAMAM"
}
catch {
    [Console]::Error.WriteLine("HATA: " + $_.Exception.Message)
    exit 1
}
