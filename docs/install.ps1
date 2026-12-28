# Install Burxt on Windows, with everything it needs. For your user, no administrator rights; with
# -AllUsers, for everyone on the PC (like `npm install -g`), from an administrator PowerShell.
#
#     irm https://burxt-lang.org/install.ps1 | iex
#
# What it does, in order:
#   1. downloads Burxt (the compiler and its standard library, under 1 MB) into
#      %LOCALAPPDATA%\Programs\Burxt
#   2. if there is no MinGW `clang` on PATH, downloads llvm-mingw (clang, a linker and the Windows C
#      library; about 190 MB) into the same folder, because `burxt build` and `burxt run` link
#      with it. `burxt check` needs none of it.
#   3. if there is no `git`, downloads MinGit (about 40 MB), because `burxt add` and `burxt fetch`
#      get packages (star, BMX, anything else) with it
#   4. adds Burxt and the toolchain to YOUR PATH, for your user only (burxt finds its own
#      standard library beside itself, so nothing else is set)
#
# Run it again to update. Run it with -Uninstall to remove it.
#
# Options, for `& ([scriptblock]::Create((irm https://burxt-lang.org/install.ps1))) -AllUsers`
# or when running a downloaded copy:
#   -AllUsers              install for every user on this PC: C:\Program Files\Burxt and the
#                          system PATH. Needs PowerShell opened with "Run as administrator".
#                          Uninstall it with -Uninstall -AllUsers.
#   -InstallDir <folder>   somewhere other than %LOCALAPPDATA%\Programs\Burxt
#   -NoGit                 do not install git, even when it is missing (packages will not work)
#   -NoPath                change no environment variables (print what to set instead)
#   -Version <X.Y.Z>       exactly that release instead of the newest (Windows builds start at 1.11.0)
#   -Package <zip|url>     a Burxt package other than the latest release
#   -Toolchain <zip|url>   an llvm-mingw zip other than the latest release
#   -Uninstall             remove Burxt: the folder and its PATH entries

param(
    [string]$InstallDir = "$env:LOCALAPPDATA\Programs\Burxt",
    [switch]$NoGit,
    [switch]$NoPath,
    [string]$Package = "https://github.com/andrecorugda/burxt/releases/latest/download/burxt-windows-x86_64.zip",
    [string]$Toolchain = "",
    [switch]$Uninstall,
    [string]$Version = "",
    [switch]$AllUsers
)

$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"    # Windows PowerShell 5.1 downloads ~10x slower with a progress bar
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

function Step($text) { Write-Host "==> $text" -ForegroundColor Cyan }

# `burxt update` and `burxt uninstall` start this script and then exit; Windows will not delete a
# running burxt.exe, so a delete waits up to 20 seconds for that process to be gone.
function Remove-Patiently($path) {
    for ($try = 0; $try -lt 20; $try++) {
        try { Remove-Item -LiteralPath $path -Recurse -Force -ErrorAction Stop; return }
        catch { if ($try -eq 19) { throw "Cannot remove $path, which is still in use. Close every window running burxt and try again." }; Start-Sleep -Seconds 1 }
    }
}

# PATH is read and written as the registry holds it: unexpanded (`%USERPROFILE%\...` stays that
# way) and in its own value type, and written only when an entry was actually added or removed.
# [Environment]::SetEnvironmentVariable would expand every reference and store a plain string.
function Get-RawPath($scope) {
    $key = if ($scope -eq "Machine") { [Microsoft.Win32.Registry]::LocalMachine.OpenSubKey("SYSTEM\CurrentControlSet\Control\Session Manager\Environment") }
           else { [Microsoft.Win32.Registry]::CurrentUser.OpenSubKey("Environment") }
    if (-not $key) { return "" }
    try { return [string]$key.GetValue("Path", "", [Microsoft.Win32.RegistryValueOptions]::DoNotExpandEnvironmentNames) } finally { $key.Close() }
}
function Set-RawPath($scope, $value) {
    $key = if ($scope -eq "Machine") { [Microsoft.Win32.Registry]::LocalMachine.OpenSubKey("SYSTEM\CurrentControlSet\Control\Session Manager\Environment", $true) }
           else { [Microsoft.Win32.Registry]::CurrentUser.CreateSubKey("Environment") }
    try {
        $kind = [Microsoft.Win32.RegistryValueKind]::ExpandString
        if ($key.GetValueNames() -contains "Path") { $kind = $key.GetValueKind("Path") }
        $key.SetValue("Path", $value, $kind)
    } finally { $key.Close() }
    # Setting and clearing a variable through .NET is what announces the change to Windows, so a
    # window opened from the Start menu afterwards sees the new PATH.
    [Environment]::SetEnvironmentVariable("BURXT_PATH_CHANGED", "1", $scope)
    [Environment]::SetEnvironmentVariable("BURXT_PATH_CHANGED", $null, $scope)
}

if ($Version -ne "") {
    if ($Version -notmatch '^[0-9]+\.[0-9]+\.[0-9]+$') { throw "-Version takes a release number such as 1.11.0, not '$Version'." }
    if (-not $PSBoundParameters.ContainsKey("Package")) {
        $Package = "https://github.com/andrecorugda/burxt/releases/download/v$Version/burxt-windows-x86_64.zip"
    }
}

# Where the environment variables go: your account, or the whole machine.
$scope = "User"
$who = "your user only"
if ($AllUsers) {
    $admin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole(
        [Security.Principal.WindowsBuiltInRole]::Administrator)
    if (-not $admin) {
        throw "-AllUsers installs for everyone on this PC, so it needs an administrator PowerShell. Close this window, right-click PowerShell in the Start menu, choose 'Run as administrator', and run the same command again. (Without -AllUsers it installs for you only, with no administrator rights.)"
    }
    $scope = "Machine"
    $who = "every user on this PC"
    if (-not $PSBoundParameters.ContainsKey("InstallDir")) { $InstallDir = "$env:ProgramFiles\Burxt" }
}

# A local path is used as it is; anything else is downloaded to a temporary file.
function Get-Zip($source, $name) {
    if (Test-Path -LiteralPath $source) { return (Resolve-Path -LiteralPath $source).Path }
    $file = Join-Path $env:TEMP $name
    Write-Host "    downloading $source"
    try { Invoke-WebRequest -Uri $source -OutFile $file -UseBasicParsing }
    catch {
        $hint = ""
        if ($Version -ne "") { $hint = " There may be no Windows build of ${Version}: Windows builds start at 1.11.0." }
        throw "Could not download $source ($($_.Exception.Message)).$hint Nothing was changed."
    }
    return $file
}

# A Burxt release publishes SHA256SUMS beside its files; a download that does not match it is
# refused before anything is unpacked.
function Confirm-Checksum($file, $source) {
    if (Test-Path -LiteralPath $source) { return }
    $sumsUrl = $source.Substring(0, $source.LastIndexOf("/")) + "/SHA256SUMS"
    $leaf = $source.Substring($source.LastIndexOf("/") + 1)
    $sums = (Invoke-WebRequest -Uri $sumsUrl -UseBasicParsing).Content
    if ($sums -is [byte[]]) { $sums = [Text.Encoding]::ASCII.GetString($sums) }
    $line = ($sums -split "`n") | Where-Object { $_ -match ("\s" + [regex]::Escape($leaf) + "\s*$") } | Select-Object -First 1
    if (-not $line) { throw "$sumsUrl does not list $leaf; nothing was installed." }
    $want = ($line -split "\s+")[0].ToLower()
    $got = (Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash.ToLower()
    if ($want -ne $got) { throw "The download of $leaf does not match the release's SHA256SUMS; nothing was installed." }
    Write-Host "    checksum matches SHA256SUMS"
}

# Extract a zip and move its single top folder's contents to $target.
function Expand-Into($zip, $target) {
    $scratch = Join-Path $env:TEMP ("burxt-unpack-" + [guid]::NewGuid())
    Expand-Archive -LiteralPath $zip -DestinationPath $scratch -Force
    $top = Get-ChildItem -LiteralPath $scratch | Select-Object -First 1
    if (Test-Path -LiteralPath $target) { Remove-Patiently $target }
    Move-Item -LiteralPath $top.FullName -Destination $target
    Remove-Item -LiteralPath $scratch -Recurse -Force
}

if ($Uninstall) {
    # Only what this script added: PATH entries inside $InstallDir, and BURXT_LIB if it points
    # there (installers before 1.11.0 set it). Everything else in your PATH is left as it is.
    $root = [IO.Path]::GetFullPath($InstallDir).TrimEnd("\")
    Step "Removing Burxt from the PATH ($who)"
    $userPath = Get-RawPath $scope
    if ($userPath) {
        $all = @($userPath -split ";")
        $kept = @($all | Where-Object { -not ([Environment]::ExpandEnvironmentVariables($_)).StartsWith($root + "\", [StringComparison]::OrdinalIgnoreCase) })
        if ($kept.Count -ne $all.Count) { Set-RawPath $scope ($kept -join ";") }
    }
    $libVar = [Environment]::GetEnvironmentVariable("BURXT_LIB", $scope)
    if ($libVar -and $libVar.StartsWith($root + "\", [StringComparison]::OrdinalIgnoreCase)) {
        [Environment]::SetEnvironmentVariable("BURXT_LIB", $null, $scope)
    }
    if (Test-Path -LiteralPath $root) {
        Step "Deleting $root"
        Remove-Patiently $root
    }
    Write-Host "Burxt is uninstalled. Open a new terminal for the PATH change to take effect." -ForegroundColor Green
    return
}

if (-not [Environment]::Is64BitOperatingSystem) {
    throw "Burxt needs 64-bit Windows."
}
New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null

Step "Installing Burxt into $InstallDir"
$zip = Get-Zip $Package "burxt-windows-x86_64.zip"
Confirm-Checksum $zip $Package
Expand-Into $zip (Join-Path $InstallDir "burxt")
$bin = Join-Path $InstallDir "burxt\bin"

$paths = @($bin)
# A clang already on PATH is used only if it targets MinGW, as Burxt's programs do. The LLVM that
# Visual Studio or the LLVM installer brings targets MSVC and cannot link them (the release run
# found this on a machine with LLVM installed), so then llvm-mingw is installed beside Burxt, and
# burxt.exe uses that one first.
$haveClang = Get-Command clang -ErrorAction SilentlyContinue
if ($haveClang) {
    $target = ""
    try { $target = (& $haveClang.Source -dumpmachine 2>$null | Out-String).Trim() } catch { }
    if ($target -notmatch "mingw|windows-gnu") {
        Step "The clang on PATH ($($haveClang.Source)) targets $target, not MinGW; installing Burxt's own"
        $haveClang = $null
    }
}
$toolchainDir = Join-Path $InstallDir "llvm-mingw"
if ((Test-Path (Join-Path $toolchainDir "bin\clang.exe")) -and $Toolchain -eq "") {
    # An update: keep the toolchain this script installed before rather than download it again.
    Step "Keeping the C toolchain already installed in $toolchainDir"
    $paths += (Join-Path $toolchainDir "bin")
} elseif ($haveClang) {
    Step "Using the clang already on PATH: $($haveClang.Source)"
} else {
    Step "Installing the C toolchain (llvm-mingw, about 190 MB)"
    if ($Toolchain -eq "") {
        $release = Invoke-RestMethod -Uri "https://api.github.com/repos/mstorsjo/llvm-mingw/releases/latest" -UseBasicParsing
        $Toolchain = ($release.assets | Where-Object { $_.name -like "*-ucrt-x86_64.zip" } | Select-Object -First 1).browser_download_url
    }
    Expand-Into (Get-Zip $Toolchain "llvm-mingw.zip") $toolchainDir
    $paths += (Join-Path $toolchainDir "bin")
}

if (-not $NoGit) {
    if (Get-Command git -ErrorAction SilentlyContinue) {
        Step "Using the git already on PATH, for packages"
    } elseif (Test-Path (Join-Path $InstallDir "git\cmd\git.exe")) {
        Step "Keeping the git already installed in $(Join-Path $InstallDir 'git')"
        $paths += (Join-Path $InstallDir "git\cmd")
    } else {
        Step "Installing git (MinGit, about 40 MB), for burxt add and burxt fetch"
        $release = Invoke-RestMethod -Uri "https://api.github.com/repos/git-for-windows/git/releases/latest" -UseBasicParsing
        $url = ($release.assets | Where-Object { $_.name -match "^MinGit-[0-9.]+-64-bit\.zip$" } | Select-Object -First 1).browser_download_url
        $gitDir = Join-Path $InstallDir "git"
        $zip = Get-Zip $url "mingit.zip"
        if (Test-Path $gitDir) { Remove-Item $gitDir -Recurse -Force }
        Expand-Archive -LiteralPath $zip -DestinationPath $gitDir -Force
        $paths += (Join-Path $gitDir "cmd")
    }
}

if ($NoPath) {
    Step "Not changing environment variables (-NoPath). Set these yourself:"
    Write-Host "    PATH  add: $($paths -join ';')"
} else {
    Step "Adding Burxt to the PATH ($who)"
    $userPath = Get-RawPath $scope
    $parts = @()
    if ($userPath) { $parts = @($userPath -split ";") }
    $expanded = @($parts | ForEach-Object { [Environment]::ExpandEnvironmentVariables($_) })
    $added = $false
    foreach ($p in $paths) { if ($expanded -notcontains $p) { $parts = @($p) + $parts; $added = $true } }
    if ($added) { Set-RawPath $scope (($parts | Where-Object { $_ -ne "" }) -join ";") }
}
# This window too, so the check below works without opening a new one.
$env:Path = ($paths -join ";") + ";" + $env:Path

Step "Checking"
# burxt writes its version line to stderr. Windows PowerShell turns a native program's stderr into
# error records when the caller redirects output (`2>&1`, as CI logs and agents do), and with
# "Stop" in force one such record ends the script; so the checks run with "Continue", reading
# each line as plain text.
$ErrorActionPreference = "Continue"
$version = (& (Join-Path $bin "burxt.exe") --version 2>&1 | ForEach-Object { "$_" }) -join " "
$started = $LASTEXITCODE
$test = Join-Path $env:TEMP "burxt-install-check.bx"
Set-Content -LiteralPath $test -Value 'print("hello from Burxt");' -Encoding Ascii
$said = (& (Join-Path $bin "burxt.exe") run $test 2>&1 | ForEach-Object { "$_" }) -join " "
$code = $LASTEXITCODE
$ErrorActionPreference = "Stop"
Remove-Item -LiteralPath $test -Force
if ($started -ne 0) { throw "burxt.exe did not start (exit $started): $version" }
Write-Host "    $version"
if ($code -ne 0 -or "$said" -ne "hello from Burxt") {
    throw "The check failed: 'burxt run' printed '$said' and exited $code. Nothing else was wrong with the install; please report this at https://github.com/andrecorugda/burxt/issues"
}
Write-Host "    $said"

# A starter folder with a program already in it, so the first command shown below works as typed.
$start = Join-Path $HOME "burxt-start"
New-Item -ItemType Directory -Force -Path $start | Out-Null
$hello = Join-Path $start "hello.bx"
if (-not (Test-Path -LiteralPath $hello)) {
    Set-Content -LiteralPath $hello -Value 'print("hello from Burxt");' -Encoding Ascii
}

Write-Host ""
Write-Host "Burxt is installed." -ForegroundColor Green
Write-Host "  1. Open a NEW PowerShell window (burxt works from any folder)."
Write-Host "  2. Type:  burxt run `$HOME\burxt-start\hello.bx"
Write-Host "  You should see:  hello from Burxt"
