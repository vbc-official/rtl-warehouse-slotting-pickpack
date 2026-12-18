<#
.SYNOPSIS
PowerShell runner for standalone skill repository rtl-warehouse-slotting-pickpack.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/rtl-warehouse-slotting-pickpack'
)

$ErrorActionPreference = 'Stop'
$SkillId = '206'
$SkillSlug = 'rtl-warehouse-slotting-pickpack'
$RepoUrl = 'https://github.com/vbc-official/rtl-warehouse-slotting-pickpack.git'

$RequiredInputs = @(
    @{ Field = 'Bản vẽ mặt bằng kho'; Detail = 'Kích thước kho, chiều cao trần, vị trí cửa nhập/xuất, hệ thống kệ hiện có và tải trọng sàn/kệ.' },
    @{ Field = 'Dữ liệu đơn hàng chi tiết'; Detail = 'Số dòng hàng trung bình trên mỗi đơn (Lines per Order), tần suất xuất của từng SKU trong 3 tháng.' },
    @{ Field = 'Đặc tính vật lý SKU'; Detail = 'Kích thước (DxRxC), trọng lượng, tính chất dễ vỡ, mùi hương, yêu cầu bảo quản đặc biệt.' },
    @{ Field = 'Công cụ vận hành'; Detail = 'Xe đẩy hàng, máy quét mã vạch, máy in vận đơn, phần mềm quản lý kho WMS/POS.' }
)
$Checklist = @(
    'Sơ đồ mặt bằng kho và bộ quy tắc đánh mã tọa độ vị trí (Zone-Aisle-Rack-Level-Bin).',
    'Bảng phân bổ Slotting danh sách SKU theo tốc độ bán (Velocity) và trọng lượng.',
    'Quy trình SOP Lấy hàng - Kiểm tra - Đóng gói - Bàn giao (Pick-Pack-Ship).',
    'Checklist thiết kế trạm đóng gói chuẩn công thái học kèm bố trí camera đối soát.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Sắp xếp vị trí kho (Slotting) và quy trình lấy hàng đóng gói (Pick-Pack)'
            Category = 'Bán lẻ, POS, Kho vận & Chuỗi cung ứng'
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
