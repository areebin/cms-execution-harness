param(
  [string]$Suite = "all"
)
$Root = Resolve-Path "$PSScriptRoot\..\.."
python "$Root\harness\runner.py" run $Suite
exit $LASTEXITCODE
