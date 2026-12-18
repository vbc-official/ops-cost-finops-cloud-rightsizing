<#
.SYNOPSIS
PowerShell runner for standalone skill repository ops-cost-finops-cloud-rightsizing.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/ops-cost-finops-cloud-rightsizing'
)

$ErrorActionPreference = 'Stop'
$SkillId = '447'
$SkillSlug = 'ops-cost-finops-cloud-rightsizing'
$RepoUrl = 'https://github.com/vbc-official/ops-cost-finops-cloud-rightsizing.git'

$RequiredInputs = @(
    @{ Field = 'Hóa đơn Cloud chi tiết 1-3 tháng gần nhất'; Detail = 'Phân rã chi phí theo Compute, Storage, Bandwidth/Egress, Managed DB, Load Balancer.' },
    @{ Field = 'Dữ liệu sử dụng tài nguyên (14-30 ngày)'; Detail = 'Mức sử dụng CPU/RAM đỉnh (peak) và trung bình của từng VPS/VM.' },
    @{ Field = 'Danh sách môi trường & dịch vụ'; Detail = 'Phân loại rõ Production, Staging, Dev, Test và các dự án đã ngừng hoạt động.' },
    @{ Field = 'Ngân sách & Mức độ sẵn sàng (SLA)'; Detail = 'Mức chi phí mục tiêu và những hệ thống tuyệt đối không được ảnh hưởng hiệu năng.' }
)
$Checklist = @(
    'Bảng kiểm kê chi phí Cloud phân theo dịch vụ và môi trường.',
    'Danh sách tài nguyên mồ côi (Unattached Disks, Unused IPs, Old Snapshots) đã dọn dẹp.',
    'Kế hoạch Right-sizing và lịch Auto-stop cho môi trường Dev/Staging kèm số tiền tiết kiệm ước tính.',
    'Cấu hình Billing Alerts đang bật trên tài khoản Cloud.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Tối ưu chi phí hạ tầng Cloud/VPS (FinOps) cắt giảm tài nguyên dư thừa'
            Category = 'Hạ tầng Cloud, VPS, DevOps & SecOps'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
