<#
  preparar-assets.ps1 — @dregermkt
  ---------------------------------------------------------------
  Pega os arquivos crus baixados do Google Drive (pasta _raw) e gera
  os assets finais tratados, otimizados e no formato certo dentro de
  assets/.

  PRE-REQUISITO: ffmpeg no PATH.
    winget install Gyan.FFmpeg
    (feche e reabra o terminal depois de instalar)

  USO:
    cd "C:\Users\danil\Documents\Desenvolvimento\Claude Code\dregermkt"
    powershell -ExecutionPolicy Bypass -File .\scripts\preparar-assets.ps1

  O que ele faz:
    - vídeo de site (.webm gigante) -> .mp4 (H.264) + .webm (VP9) leves,
      sem áudio, 1280px desktop / 720px mobile, + poster .webp
    - foto de perfil -> .webp 1200x1600, tratamento P&B com tint lilás
      (conforme DESIGN.md secao 8)
    - prints de prova social -> .webp otimizado
    - áudio de depoimento -> .m4a + .ogg
    - favicon e og:image
  Arquivos que não estiverem em _raw são apenas avisados e pulados.
#>

[CmdletBinding()]
param(
  [string]$Raw  = (Join-Path (Get-Location) "_raw"),
  [string]$Root = (Get-Location)
)

$ErrorActionPreference = "Stop"
$Raw  = (Resolve-Path $Raw).Path
$Root = (Resolve-Path $Root).Path

function Test-Ffmpeg {
  if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue)) {
    Write-Host "`n[ERRO] ffmpeg nao encontrado no PATH." -ForegroundColor Red
    Write-Host "       Instale com:  winget install Gyan.FFmpeg" -ForegroundColor Yellow
    Write-Host "       Depois FECHE e REABRA o terminal.`n" -ForegroundColor Yellow
    exit 1
  }
}

function New-Dir([string]$p) { if (-not (Test-Path $p)) { New-Item -ItemType Directory -Path $p -Force | Out-Null } }

function ConvertTo-Key([string]$s) {
  # normaliza nome para comparacao: remove acento, espaco, hifen, ponto e caixa
  if ([string]::IsNullOrEmpty($s)) { return "" }
  $d  = $s.Normalize([Text.NormalizationForm]::FormD)
  $sb = New-Object System.Text.StringBuilder
  foreach ($c in $d.ToCharArray()) {
    if ([Globalization.CharUnicodeInfo]::GetUnicodeCategory($c) -ne [Globalization.UnicodeCategory]::NonSpacingMark) {
      [void]$sb.Append($c)
    }
  }
  return ($sb.ToString() -replace '[\s\-_\.]', '').ToLowerInvariant()
}

function Get-Src([string]$name) {
  $p = Join-Path $Raw $name
  if (Test-Path $p) { return $p }
  # tolera acento, espaco, hifen, caixa e arquivo dentro de subpasta
  $key = ConvertTo-Key $name
  $alt = Get-ChildItem $Raw -File -Recurse -ErrorAction SilentlyContinue |
         Where-Object { (ConvertTo-Key $_.Name) -eq $key } |
         Select-Object -First 1
  if ($alt) { return $alt.FullName }
  return $null
}

function Invoke-Ff([string[]]$ffArgs) {
  & ffmpeg -hide_banner -loglevel error -y @ffArgs
  if ($LASTEXITCODE -ne 0) { Write-Host "   [falhou] ffmpeg retornou $LASTEXITCODE" -ForegroundColor Red }
}

# ---------------------------------------------------------------
Test-Ffmpeg

$VidOut   = Join-Path $Root "assets\video"
$PerfOut  = Join-Path $Root "assets\img\perfil"
$ProvaOut = Join-Path $Root "assets\img\prova"
$PortOut  = Join-Path $Root "assets\img\portfolio"
$ServOut  = Join-Path $Root "assets\img\servicos"
New-Dir $VidOut; New-Dir $PerfOut; New-Dir $ProvaOut; New-Dir $PortOut; New-Dir $ServOut

$skipped = New-Object System.Collections.Generic.List[string]

# ===============================================================
# 1. VIDEOS DE PORTFOLIO
# ===============================================================
# origem no Drive  ->  slug de saida  ->  largura
$videos = @(
  @{ src="Site - Instituto Barbato.webm";           out="portfolio-01-instituto-barbato";      w=1280 }
  @{ src="Site mobile - Instituto Barbato.webm";    out="portfolio-01-instituto-barbato-mob";  w=720  }
  @{ src="Site - Metodo Impacto.webm";              out="portfolio-02-metodo-impacto";         w=1280 }
  @{ src="Site mobile - Metodo Impacto.webm";       out="portfolio-02-metodo-impacto-mob";     w=720  }
  @{ src="Site - Grupo Xadrez.webm";                out="portfolio-03-grupo-xadrez";           w=1280 }
  @{ src="Site mobile - Grupo Xadrez.webm";         out="portfolio-03-grupo-xadrez-mob";       w=720  }
  @{ src="Site - Deivide Bartholomeu.webm";         out="portfolio-04-deivide-bartholomeu";    w=1280 }
  @{ src="Site mobile - Deivide Bartholomeu.webm";  out="portfolio-04-deivide-bartholomeu-mob";w=720  }
  @{ src="Site mobile - Barbato Bio.webm";          out="portfolio-05-barbato-bio-mob";        w=720  }
  @{ src="Site - Estetica Zezinho.webm";            out="portfolio-06-estetica-zezinho";       w=1280 }
  @{ src="Site mobile - Estetica Zezinho.webm";     out="portfolio-06-estetica-zezinho-mob";   w=720  }
  @{ src="Site - Tadeu Diamante.webm";              out="portfolio-07-tadeu-diamante";         w=1280 }
  @{ src="Site mobile - Tadeu Diamante.webm";       out="portfolio-07-tadeu-diamante-mob";     w=720  }
  @{ src="Site - Diamante Nails.webm";              out="portfolio-08-diamante-nails";         w=1280 }
  @{ src="Site mobile - Diamante Nails.webm";       out="portfolio-08-diamante-nails-mob";     w=720  }
  @{ src="Site - Luciano Moreira.webm";             out="portfolio-09-luciano-moreira";        w=1280 }
  @{ src="Site mobile - Luciano Moreira.webm";      out="portfolio-09-luciano-moreira-mob";    w=720  }
  @{ src="Site - Global Terraplanagem.webm";        out="portfolio-10-global-terraplanagem";   w=1280 }
  @{ src="Site mobile - Global Terraplanagem.webm"; out="portfolio-10-global-terraplanagem-mob"; w=720 }
  # JumpScale: descomente se decidir usar
  # @{ src="Site - JumpScale.webm";                 out="portfolio-11-jumpscale";              w=1280 }
)

Write-Host "`n=== 1/4  Videos de portfolio ===" -ForegroundColor Cyan
foreach ($v in $videos) {
  $src = Get-Src $v.src
  if (-not $src) { $skipped.Add("video: $($v.src)"); continue }
  Write-Host " -> $($v.out)"

  $scale = "scale=$($v.w):-2:flags=lanczos"

  # mp4 (H.264) - compatibilidade universal, sem audio, 8s
  Invoke-Ff @("-i",$src,"-t","8","-an","-vf",$scale,
              "-c:v","libx264","-preset","slow","-crf","30",
              "-pix_fmt","yuv420p","-movflags","+faststart",
              (Join-Path $VidOut "$($v.out).mp4"))

  # webm (VP9) - menor, navegadores modernos
  Invoke-Ff @("-i",$src,"-t","8","-an","-vf",$scale,
              "-c:v","libvpx-vp9","-crf","36","-b:v","0","-row-mt","1",
              (Join-Path $VidOut "$($v.out).webm"))

  # poster: frame do segundo 1.5
  Invoke-Ff @("-ss","1.5","-i",$src,"-frames:v","1","-vf","scale=1600:-2:flags=lanczos",
              "-q:v","78",(Join-Path $PortOut "$($v.out).webp"))
}

# ===============================================================
# 2. FOTOS DE PERFIL  (P&B + tint lilas, conforme DESIGN.md s.8)
# ===============================================================
# gray -> multiplica canais para puxar o cinza na direcao do #7F77DD
$treat = "format=gray,colorchannelmixer=rr=1.00:gg=0.965:bb=1.115,eq=contrast=1.06:brightness=-0.015"

Write-Host "`n=== 2/4  Fotos de perfil ===" -ForegroundColor Cyan
$perfil = @(
  @{ src="Danilo Dreger - Fundo cinza.JPEG";  out="dreger-retrato.webp";     vf="crop='min(iw,ih*3/4)':'min(ih,iw*4/3)',scale=1200:1600:flags=lanczos,$treat" }
  @{ src="Danilo Dreger- Fundo branco.jpeg";  out="dreger-alternativa.webp"; vf="crop='min(iw,ih*3/4)':'min(ih,iw*4/3)',scale=1200:1600:flags=lanczos,$treat" }
)
foreach ($p in $perfil) {
  $src = Get-Src $p.src
  if (-not $src) { $skipped.Add("foto: $($p.src)"); continue }
  Write-Host " -> $($p.out)"
  Invoke-Ff @("-i",$src,"-vf",$p.vf,"-q:v","82",(Join-Path $PerfOut $p.out))
}

# lifestyle 1..7 -> versao tratada, largura 1600, sem crop forcado
for ($i=1; $i -le 7; $i++) {
  $src = Get-Src "Lifestyle $i.jpeg"
  if (-not $src) { $skipped.Add("foto: Lifestyle $i.jpeg"); continue }
  $out = "lifestyle-{0:d2}.webp" -f $i
  Write-Host " -> $out"
  Invoke-Ff @("-i",$src,"-vf","scale=1600:-2:flags=lanczos,$treat","-q:v","80",(Join-Path $PerfOut $out))
}

# ===============================================================
# 3. PROVA SOCIAL  (sem tratamento de cor - print tem que ser fiel)
# ===============================================================
Write-Host "`n=== 3/4  Prova social ===" -ForegroundColor Cyan
$prova = @(
  @{ src="Prova Social - Instituto Barbato.jpeg";   out="prova-01-instituto-barbato.webp" }
  @{ src="Prova social - Instituto Barbato 2.jpeg"; out="prova-02-instituto-barbato.webp" }
  @{ src="Prova Social - Barbato Bio.jpeg";         out="prova-03-barbato-bio.webp" }
  @{ src="Prova Social - Grupo Xadrez.png";         out="prova-04-grupo-xadrez.webp" }
)
foreach ($p in $prova) {
  $src = Get-Src $p.src
  if (-not $src) { $skipped.Add("prova: $($p.src)"); continue }
  Write-Host " -> $($p.out)"
  Invoke-Ff @("-i",$src,"-vf","scale='min(1200,iw)':-2:flags=lanczos","-q:v","85",(Join-Path $ProvaOut $p.out))
}

# audio de depoimento
$audios = @(
  @{ src="MELHOR-PROVA-SOCIAL.mp3";   out="depoimento-01" }
  @{ src="Prova-Social-Deivide.mp3";  out="depoimento-02" }
)
foreach ($a in $audios) {
  $src = Get-Src $a.src
  if (-not $src) { $skipped.Add("audio: $($a.src)"); continue }
  Write-Host " -> $($a.out)"
  Invoke-Ff @("-i",$src,"-c:a","aac","-b:a","96k",(Join-Path $VidOut "$($a.out).m4a"))
  Invoke-Ff @("-i",$src,"-c:a","libopus","-b:a","64k",(Join-Path $VidOut "$($a.out).ogg"))
}

# ===============================================================
# 4. FAVICON / OG IMAGE
# ===============================================================
Write-Host "`n=== 4/4  Favicon e OG ===" -ForegroundColor Cyan
$srcOg = Get-Src "Danilo Dreger- Fundo branco.jpeg"
if ($srcOg) {
  Invoke-Ff @("-i",$srcOg,"-vf","crop='min(iw,ih*1.91)':'min(ih,iw/1.91)',scale=1200:630:flags=lanczos,$treat",
              "-q:v","84",(Join-Path $Root "assets\img\og-image.webp"))
  Write-Host " -> og-image.webp"
} else { $skipped.Add("og: Danilo Dreger- Fundo branco.jpeg") }
Write-Host " (favicon: use assets/svg/logo-mark.svg direto - SVG e favicon valido em todo navegador moderno)"

# ===============================================================
Write-Host "`n=========== RESUMO ===========" -ForegroundColor Green
if ($skipped.Count -gt 0) {
  Write-Host "Nao encontrados em _raw (baixe do Drive e rode de novo):" -ForegroundColor Yellow
  $skipped | ForEach-Object { Write-Host "   - $_" -ForegroundColor Yellow }
} else {
  Write-Host "Tudo processado." -ForegroundColor Green
}
Write-Host "`nSaida em: $Root\assets\" -ForegroundColor Green
Write-Host "Confira os prints de prova social antes de publicar (dados de cliente).`n" -ForegroundColor Magenta
