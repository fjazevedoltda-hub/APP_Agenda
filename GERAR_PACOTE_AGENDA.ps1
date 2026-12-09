#Requires -Version 5.1
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$AppRoot = if ($PSScriptRoot) { $PSScriptRoot } else { (Get-Location).Path }
$VersionPath = Join-Path -Path $AppRoot -ChildPath 'version.json'

if (-not (Test-Path -LiteralPath $VersionPath -PathType Leaf)) {
    Write-Error "Arquivo version.json não encontrado em: $AppRoot"
    exit 1
}

try {
    $VersionJson = Get-Content -LiteralPath $VersionPath -Raw -Encoding UTF8 | ConvertFrom-Json
} catch {
    Write-Error "Falha ao ler ou interpretar version.json: $($_.Exception.Message)"
    exit 1
}

$VersaoProp = $VersionJson.PSObject.Properties['versao']
$Versao = if ($null -ne $VersaoProp) { ([string]$VersaoProp.Value).Trim() } else { '' }
if ([string]::IsNullOrWhiteSpace($Versao) -or $Versao.Contains('..') -or ($Versao -notmatch '^[0-9]+(\.[0-9]+)+(-[A-Za-z0-9._-]+)?$')) {
    Write-Error "Versão inválida em version.json: '$Versao'"
    exit 1
}

$ArquivosObrigatorios = @(
    'index.html',
    'sw.js',
    'version.json',
    'manifest.webmanifest',
    'README.md',
    'onedrive.exemplo.json',
    'icon-192.png',
    'icon-512.png',
    'apple-touch-icon.png'
)

$Faltantes = @()
foreach ($Nome in $ArquivosObrigatorios) {
    $Caminho = Join-Path -Path $AppRoot -ChildPath $Nome
    if (-not (Test-Path -LiteralPath $Caminho -PathType Leaf)) {
        $Faltantes += $Nome
    }
}

if ($Faltantes.Count -gt 0) {
    Write-Error ("Arquivos obrigatórios ausentes ({0}): {1}" -f $Faltantes.Count, ($Faltantes -join ', '))
    exit 1
}

$NomeZip = "Painel_Agenda_Celular_V${Versao}_COMPLETO.zip"
$CaminhoZip = Join-Path -Path $AppRoot -ChildPath $NomeZip

if (Test-Path -LiteralPath $CaminhoZip) {
    $Existente = Get-Item -LiteralPath $CaminhoZip
    Write-Warning ("O pacote já existe e não será sobrescrito: {0} ({1:N0} bytes)" -f $Existente.Name, $Existente.Length)
    Write-Output ("Arquivo:   {0}" -f $Existente.Name)
    Write-Output ("Tamanho:   {0:N0} bytes ({1:N2} KB)" -f $Existente.Length, ($Existente.Length / 1KB))
    Write-Output "Resultado: ABORTADO (arquivo já existente preservado)"
    exit 1
}

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$ZipCriado = $null
try {
    $ZipCriado = [System.IO.Compression.ZipFile]::Open($CaminhoZip, [System.IO.Compression.ZipArchiveMode]::Create)
    foreach ($Nome in $ArquivosObrigatorios) {
        $Origem = Join-Path -Path $AppRoot -ChildPath $Nome
        [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
            $ZipCriado,
            $Origem,
            $Nome,
            [System.IO.Compression.CompressionLevel]::Optimal
        ) | Out-Null
    }
} catch {
    if ($null -ne $ZipCriado) {
        $ZipCriado.Dispose()
        $ZipCriado = $null
    }
    if (Test-Path -LiteralPath $CaminhoZip) {
        Remove-Item -LiteralPath $CaminhoZip -Force -ErrorAction SilentlyContinue
    }
    Write-Error "Erro ao gerar o pacote ZIP: $($_.Exception.Message)"
    exit 1
} finally {
    if ($null -ne $ZipCriado) {
        $ZipCriado.Dispose()
    }
}

$ZipLeitura = $null
try {
    $ZipLeitura = [System.IO.Compression.ZipFile]::OpenRead($CaminhoZip)
    $Entradas = @($ZipLeitura.Entries | ForEach-Object { $_.FullName })

    $FaltandoNoZip = @($ArquivosObrigatorios | Where-Object { $_ -notin $Entradas })
    $ExtrasNoZip = @($Entradas | Where-Object { $_ -notin $ArquivosObrigatorios })

    if ($Entradas.Count -ne $ArquivosObrigatorios.Count -or $FaltandoNoZip.Count -gt 0 -or $ExtrasNoZip.Count -gt 0) {
        throw ("Conteúdo inesperado no ZIP. Esperados: {0}; Encontrados: {1}; Faltando: [{2}]; Extras: [{3}]" -f `
            $ArquivosObrigatorios.Count, $Entradas.Count, ($FaltandoNoZip -join ', '), ($ExtrasNoZip -join ', '))
    }

    foreach ($Entrada in $ZipLeitura.Entries) {
        $OrigemInfo = Get-Item -LiteralPath (Join-Path -Path $AppRoot -ChildPath $Entrada.FullName)
        if ($Entrada.Length -ne $OrigemInfo.Length) {
            throw ("Tamanho divergente no ZIP para {0}: origem={1}, zip={2}" -f $Entrada.FullName, $OrigemInfo.Length, $Entrada.Length)
        }
    }
} catch {
    if ($null -ne $ZipLeitura) {
        $ZipLeitura.Dispose()
        $ZipLeitura = $null
    }
    if (Test-Path -LiteralPath $CaminhoZip) {
        Remove-Item -LiteralPath $CaminhoZip -Force -ErrorAction SilentlyContinue
    }
    Write-Error "Falha na validação do pacote ZIP: $($_.Exception.Message)"
    exit 1
} finally {
    if ($null -ne $ZipLeitura) {
        $ZipLeitura.Dispose()
    }
}

$InfoZip = Get-Item -LiteralPath $CaminhoZip
Write-Output ("Versão:    {0}" -f $Versao)
Write-Output ("Arquivo:   {0}" -f $InfoZip.Name)
Write-Output ("Caminho:   {0}" -f $InfoZip.FullName)
Write-Output ("Tamanho:   {0:N0} bytes ({1:N2} KB)" -f $InfoZip.Length, ($InfoZip.Length / 1KB))
Write-Output ("Arquivos:  {0} de {0} validados" -f $ArquivosObrigatorios.Count)
Write-Output "Resultado: SUCESSO"
