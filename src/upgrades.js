import { DEFAULT_PORT } from './config.js'

const isPlain = (option) => typeof option?.value === 'string' && !option.isExpression

// Companion counts how many of these have run, so only ever append to this list
export const UpgradeScripts = [
	// 2.0.0: the port, inputs and outputs could be text, and "on" was the default state without being a choice
	(_context, { config, actions, feedbacks }) => {
		const result = { updatedConfig: null, updatedActions: [], updatedFeedbacks: [] }
		if (typeof config?.port === 'string') {
			config.port = Number(config.port) || DEFAULT_PORT
			result.updatedConfig = config
		}
		const upgrade = ({ options }) => {
			let changed = false
			for (const id of ['input', 'output']) {
				if (!isPlain(options[id]) || !/^\d+$/.test(options[id].value)) continue
				options[id].value = Number(options[id].value)
				changed = true
			}
			if (isPlain(options.stateToggle) && options.stateToggle.value === 'on') {
				options.stateToggle.value = 'enable'
				changed = true
			}
			return changed
		}
		result.updatedActions = actions.filter(upgrade)
		result.updatedFeedbacks = feedbacks.filter(upgrade)
		return result
	},
]
