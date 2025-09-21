import type { Category, PluginSettings, Tag } from '@/types/tag.types'
import type { ExportData } from '@/utils/configExportImport'
import { Download, Upload } from 'lucide-react'
import React, { useRef, useState } from 'react'
import { toast } from 'sonner'
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import {
	downloadJSON,
	generateFileName,
	readFileAsText,
	validateImportData,

} from '@/utils/configExportImport'

interface SettingsTabProps {
	settings: PluginSettings
	onUpdateSettings: (updates: Partial<PluginSettings>) => void
	exportConfiguration: () => { tags: Tag[], categories: Category[] }
	importConfiguration: (data: { tags: Tag[], categories: Category[] }) => Promise<void>
}

const SettingsTab: React.FC<SettingsTabProps> = ({
	settings,
	onUpdateSettings,
	exportConfiguration,
	importConfiguration,
}) => {
	const [showImportDialog, setShowImportDialog] = useState(false)
	const [importData, setImportData] = useState<ExportData | null>(null)
	const fileInputRef = useRef<HTMLInputElement>(null)

	const handleExport = () => {
		try {
			const configData = exportConfiguration()
			const exportData: ExportData = {
				version: '1.0.0',
				timestamp: new Date().toISOString(),
				data: configData,
			}
			const filename = generateFileName()
			downloadJSON(exportData, filename)
			toast.success(`配置已导出`)
		}
		catch (error) {
			toast.error(`导出失败：${error instanceof Error ? error.message : '未知错误'}`)
		}
	}

	const handleImportFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0]
		if (!file) return

		try {
			const content = await readFileAsText(file)
			const data = JSON.parse(content)

			if (!validateImportData(data)) {
				throw new Error('无效的配置文件格式')
			}

			setImportData(data)
			setShowImportDialog(true)
		}
		catch (error) {
			toast.error(`文件读取失败：${error instanceof Error ? error.message : '未知错误'}`)
		}

		// Reset file input
		event.target.value = ''
	}

	const confirmImport = async () => {
		if (!importData) return

		try {
			await importConfiguration(importData.data)
			setShowImportDialog(false)
			setImportData(null)
			toast.success('配置导入成功')
		}
		catch (error) {
			toast.error(`导入失败：${error instanceof Error ? error.message : '未知错误'}`)
		}
	}

	return (
		<div className="space-y-4">
			<div className="bg-card flex items-center justify-between space-x-2 rounded-lg border p-3">
				<div className="space-y-1">
					<h3 className="text-sm">自动显示标签选择器</h3>
					<p className="text-muted-foreground text-xs">
						点击或聚焦表单输入框时自动显示标签选择器
					</p>
				</div>
				<Switch
					id="auto-show-toggle"
					checked={settings.autoShowTagSelector}
					onCheckedChange={checked =>
						onUpdateSettings({ autoShowTagSelector: checked })}
				/>
			</div>

			<div className="bg-card space-y-1 rounded-lg border p-3">
				<h3 className="text-sm">配置管理</h3>
				<p className="text-muted-foreground text-xs">
					导出当前配置以备份，或导入配置文件以恢复数据
				</p>

				<div className="mt-2 flex gap-2">
					<Button
						variant="outline"
						size="sm"
						onClick={handleExport}
						className="flex-1 cursor-pointer"
					>
						<Download className="mr-2 size-4" />
						导出配置
					</Button>

					<Button
						variant="outline"
						size="sm"
						onClick={() => fileInputRef.current?.click()}
						className="flex-1 cursor-pointer"
					>
						<Upload className="mr-2 size-4" />
						导入配置
					</Button>
				</div>

				<input
					type="file"
					ref={fileInputRef}
					onChange={handleImportFile}
					accept=".json"
					className="hidden"
				/>
			</div>

			<AlertDialog open={showImportDialog} onOpenChange={setShowImportDialog}>
				<AlertDialogContent className="w-[80%]">
					<AlertDialogHeader>
						<AlertDialogTitle>确认导入配置</AlertDialogTitle>
						<AlertDialogDescription>
							<p>导入配置将完全替换当前数据！</p>
							<p>此操作无法撤销，请确认是否继续？</p>
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>取消</AlertDialogCancel>
						<AlertDialogAction onClick={confirmImport}>确认导入</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	)
}

export default SettingsTab
