# Salinity Shield AI — Windows Task Scheduler Registration Script (Docs/Setup Only)
# Run in an elevated PowerShell session to register a daily 02:30 AM backup task.
param(
  [string]$RepoRoot = "d:\project\salinity-shield"
)

$action = New-ScheduledTaskAction -Execute "node.exe" -Argument "scripts\backup-db.mjs" -WorkingDirectory "$RepoRoot\server"
$trigger = New-ScheduledTaskTrigger -Daily -At 2:30AM
Register-ScheduledTask -TaskName "SalinityShieldDailyBackup" -Action $action -Trigger $trigger -Description "Daily pg_dump backup for Salinity Shield AI" -Force
Write-Host "Registered scheduled task SalinityShieldDailyBackup."
