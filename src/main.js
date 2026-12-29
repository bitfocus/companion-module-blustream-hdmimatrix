import { InstanceBase } from '@companion-module/base'
import { getActions } from './actions.js'
import { DEFAULT_CHANNELS, DEFAULT_POLL_INTERVAL, DEFAULT_PORT, getConfigFields } from './config.js'
import { getFeedbacks } from './feedbacks.js'
import { Matrix } from './matrix.js'
import { getPresets } from './presets.js'
import { UpgradeScripts } from './upgrades.js'
import { getVariables, getVariableValues } from './variables.js'

export { UpgradeScripts }

export default class BlustreamInstance extends InstanceBase {
	/** @type {Matrix | undefined} */
	device

	async init(config) {
		await this.configUpdated(config)
	}

	async configUpdated(config) {
		await this.destroy()
		const size = {
			inputCount: Number(config.inChannels) || DEFAULT_CHANNELS,
			outputCount: Number(config.outChannels) || DEFAULT_CHANNELS,
		}
		const update = () => {
			this.setVariableValues(getVariableValues(device.outputs, size.inputCount))
			this.checkAllFeedbacks()
		}
		const device = new Matrix(
			{
				host: config.host,
				port: config.port || DEFAULT_PORT,
				outputCount: size.outputCount,
				pollInterval: config.poll_interval || DEFAULT_POLL_INTERVAL,
				useStatus: !!config.polled_data,
			},
			{
				onStatus: (status, message) => this.updateStatus(status, message),
				onLog: (level, message) => this.log(level, message),
				onState: update,
			},
		)
		this.device = device

		this.setActionDefinitions(getActions(this, size))
		this.setFeedbackDefinitions(getFeedbacks(this, size))
		this.setVariableDefinitions(getVariables(size))
		const { structure, presets } = getPresets(this.label, size)
		this.setPresetDefinitions(structure, presets)
		update()
	}

	async destroy() {
		this.device?.destroy()
		this.device = undefined
	}

	getConfigFields() {
		return getConfigFields()
	}
}
