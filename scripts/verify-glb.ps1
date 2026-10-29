#requires -Version 5.1
<#
.SYNOPSIS
    Bir GLB dosyasinin yapisini dogrular.

.DESCRIPTION
    Kontrol eder:
      - header magic / version / length
      - chunk tipleri ve 4 byte hizalari
      - bufferView'larin buffer sinirlari icinde kalmasi
      - accessor'larin bufferView icine sigmasi
      - gorsel bufferView'larinin gecerli PNG/JPEG imzasiyla baslamasi

    Sorun yoksa OK yazar ve 0 ile cikar; aksi halde hata kodu 1.
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory = $true, Position = 0)]
    [string]$InputPath
)

$ErrorActionPreference = 'Stop'

$GLB_MAGIC = 0x46546C67
$CHUNK_JSON = 0x4E4F534A
$CHUNK_BIN = 0x004E4942

function Get-ComponentSize([int]$ComponentType) {
    switch ($ComponentType) {
        5120 { return 1 } # BYTE
        5121 { return 1 } # UNSIGNED_BYTE
        5122 { return 2 } # SHORT
        5123 { return 2 } # UNSIGNED_SHORT
        5125 { return 4 } # UNSIGNED_INT
        5126 { return 4 } # FLOAT
        default { throw "Bilinmeyen accessor componentType: $ComponentType" }
    }
}

function Get-TypeComponentCount([string]$Type) {
    switch ($Type) {
        'SCALAR' { return 1 }
        'VEC2' { return 2 }
        'VEC3' { return 3 }
        'VEC4' { return 4 }
        'MAT2' { return 4 }
        'MAT3' { return 9 }
        'MAT4' { return 16 }
        default { throw "Bilinmeyen accessor type: $Type" }
    }
}

try {
    $inputFull = [System.IO.Path]::GetFullPath($InputPath)

    if (-not [System.IO.File]::Exists($inputFull)) {
        throw "Dosya bulunamadi: $InputPath"
    }

    $fileBytes = [System.IO.File]::ReadAllBytes($inputFull)

    if ($fileBytes.Length -lt 12) {
        throw "Gecersiz GLB: dosya header icin cok kucuk."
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
        throw "Header length ($declaredLength) dosya boyutuyla ($($fileBytes.Length)) uyusmuyor."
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
        if (($position % 4) -ne 0) {
            throw "Chunk baslangici 4 byte hizali degil (offset $position)."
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

    if ($position -ne $fileBytes.Length) {
        throw "Chunk'lar dosya sonuna tam oturmuyor (position=$position, length=$($fileBytes.Length))."
    }
    if ($null -eq $jsonBytes) { throw "JSON chunk (0x4E4F534A) bulunamadi." }
    if ($null -eq $binBytes) { throw "BIN chunk (0x004E4942) bulunamadi." }

    $utf8 = New-Object System.Text.UTF8Encoding($false)
    $jsonText = $utf8.GetString($jsonBytes)
    $jsonText = $jsonText.TrimEnd([char[]](0x20, 0x00))

    Add-Type -AssemblyName System.Web.Extensions
    $serializer = New-Object System.Web.Script.Serialization.JavaScriptSerializer
    $serializer.MaxJsonLength = [int]::MaxValue
    $serializer.RecursionLimit = 200

    $root = $serializer.DeserializeObject($jsonText)

    if (-not $root.ContainsKey('buffers')) { throw "JSON icinde 'buffers' yok." }
    if (-not $root.ContainsKey('bufferViews')) { throw "JSON icinde 'bufferViews' yok." }
    if (-not $root.ContainsKey('accessors')) { throw "JSON icinde 'accessors' yok." }

    $buffers = $root['buffers']
    $bufferViews = $root['bufferViews']
    $accessors = $root['accessors']

    # --- Buffer tanimlari ------------------------------------------------
    $bufferLengths = New-Object System.Collections.ArrayList
    for ($i = 0; $i -lt $buffers.Count; $i++) {
        $buffer = $buffers[$i]
        if (-not $buffer.ContainsKey('byteLength')) {
            throw "buffers[$i] icinde byteLength yok."
        }
        $length = [int64]$buffer['byteLength']
        if ($length -lt 0) {
            throw "buffers[$i].byteLength negatif."
        }
        $null = $bufferLengths.Add($length)

        $hasUri = $buffer.ContainsKey('uri')
        if (-not $hasUri -and $i -eq 0 -and $length -gt $binBytes.Length) {
            throw "buffers[0].byteLength ($length) BIN chunk boyutunu ($($binBytes.Length)) asiyor."
        }
    }

    # --- BufferView sinirlari --------------------------------------------
    $viewLengths = New-Object System.Collections.ArrayList
    for ($i = 0; $i -lt $bufferViews.Count; $i++) {
        $view = $bufferViews[$i]

        if (-not $view.ContainsKey('buffer')) {
            throw "bufferViews[$i] icinde buffer yok."
        }
        if (-not $view.ContainsKey('byteLength')) {
            throw "bufferViews[$i] icinde byteLength yok."
        }

        $bufferIndex = [int]$view['buffer']
        if ($bufferIndex -lt 0 -or $bufferIndex -ge $buffers.Count) {
            throw "bufferViews[$i] gecersiz buffer indeksine isaret ediyor: $bufferIndex"
        }

        $offset = 0
        if ($view.ContainsKey('byteOffset')) { $offset = [int64]$view['byteOffset'] }
        $length = [int64]$view['byteLength']

        if ($offset -lt 0 -or $length -lt 0) {
            throw "bufferViews[$i] negatif offset/length iceriyor."
        }
        if (($offset + $length) -gt $bufferLengths[$bufferIndex]) {
            throw "bufferViews[$i] buffer sinirini asiyor (offset=$offset, length=$length, buffer=$($bufferLengths[$bufferIndex]))."
        }
        if ($bufferIndex -eq 0 -and ($offset + $length) -gt $binBytes.Length) {
            throw "bufferViews[$i] BIN chunk sinirini asiyor."
        }

        $null = $viewLengths.Add($length)
    }

    # --- Accessor sinirlari ---------------------------------------------
    for ($i = 0; $i -lt $accessors.Count; $i++) {
        $accessor = $accessors[$i]

        if (-not $accessor.ContainsKey('componentType')) {
            throw "accessors[$i] icinde componentType yok."
        }
        if (-not $accessor.ContainsKey('count')) {
            throw "accessors[$i] icinde count yok."
        }
        if (-not $accessor.ContainsKey('type')) {
            throw "accessors[$i] icinde type yok."
        }

        $count = [int64]$accessor['count']
        if ($count -lt 0) {
            throw "accessors[$i].count negatif."
        }

        if (-not $accessor.ContainsKey('bufferView')) {
            # Sparse veya tamamen varsayilan degerli accessor olabilir.
            continue
        }

        $viewIndex = [int]$accessor['bufferView']
        if ($viewIndex -lt 0 -or $viewIndex -ge $bufferViews.Count) {
            throw "accessors[$i] gecersiz bufferView indeksine isaret ediyor: $viewIndex"
        }

        $view = $bufferViews[$viewIndex]
        $componentSize = Get-ComponentSize ([int]$accessor['componentType'])
        $componentCount = Get-TypeComponentCount ([string]$accessor['type'])
        $elementSize = $componentSize * $componentCount

        $accessorOffset = 0
        if ($accessor.ContainsKey('byteOffset')) { $accessorOffset = [int64]$accessor['byteOffset'] }
        if ($accessorOffset -lt 0) {
            throw "accessors[$i].byteOffset negatif."
        }

        $stride = $elementSize
        if ($view.ContainsKey('byteStride')) {
            $stride = [int64]$view['byteStride']
            if ($stride -lt $elementSize) {
                throw "bufferViews[$viewIndex].byteStride element boyutundan kucuk."
            }
        }

        if ($count -gt 0) {
            $required = $accessorOffset + (($count - 1) * $stride) + $elementSize
        }
        else {
            $required = $accessorOffset
        }

        $available = [int64]$view['byteLength']
        if ($required -gt $available) {
            throw "accessors[$i] bufferView sinirini asiyor (gerekli=$required, mevcut=$available)."
        }
    }

    # --- Gorsel imzalari -------------------------------------------------
    if ($root.ContainsKey('images')) {
        $images = $root['images']
        for ($i = 0; $i -lt $images.Count; $i++) {
            $imageDef = $images[$i]
            if ($null -eq $imageDef) { continue }
            if (-not $imageDef.ContainsKey('bufferView')) { continue }

            $viewIndex = [int]$imageDef['bufferView']
            if ($viewIndex -lt 0 -or $viewIndex -ge $bufferViews.Count) {
                throw "images[$i] gecersiz bufferView indeksine isaret ediyor: $viewIndex"
            }

            $view = $bufferViews[$viewIndex]
            $offset = 0
            if ($view.ContainsKey('byteOffset')) { $offset = [int64]$view['byteOffset'] }
            $length = [int64]$view['byteLength']

            if ($length -lt 3) {
                throw "images[$i] bufferView'i imza icin cok kucuk ($length byte)."
            }
            if (($offset + $length) -gt $binBytes.Length) {
                throw "images[$i] BIN chunk sinirini asiyor."
            }

            $b0 = $binBytes[[int]$offset]
            $b1 = $binBytes[[int]($offset + 1)]
            $b2 = $binBytes[[int]($offset + 2)]

            $isPng = ($b0 -eq 0x89 -and $b1 -eq 0x50 -and $b2 -eq 0x4E)
            $isJpeg = ($b0 -eq 0xFF -and $b1 -eq 0xD8 -and $b2 -eq 0xFF)

            if (-not $isPng -and -not $isJpeg) {
                throw ("images[$i] gecerli PNG/JPEG imzasiyla baslamiyor (ilk baytlar: {0:X2} {1:X2} {2:X2})." -f $b0, $b1, $b2)
            }
        }
    }

    Write-Host "OK"
    exit 0
}
catch {
    [Console]::Error.WriteLine("HATA: " + $_.Exception.Message)
    exit 1
}
