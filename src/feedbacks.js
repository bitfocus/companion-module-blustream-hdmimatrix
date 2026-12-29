const BLACK = 0x000000
const RED = { color: BLACK, bgcolor: 0xff0000 }
const GREEN = { color: BLACK, bgcolor: 0x00ff00 }

export function getFeedbacks(instance, { inputCount, outputCount }) {
	const input = { type: 'number', id: 'input', label: 'Input', default: 1, min: 1, max: inputCount }
	const output = { type: 'number', id: 'output', label: 'Output', default: 1, min: 1, max: outputCount }
	const forOutput = (name, description, defaultStyle, isActive) => ({
		type: 'boolean',
		name,
		description,
		defaultStyle,
		options: [output],
		callback: ({ options }) => {
			const state = instance.device?.outputs.get(options.output)
			return !!state && isActive(state)
		},
	})
	return {
		selected: {
			type: 'boolean',
			name: 'Status for input',
			description: 'True when this input is selected',
			defaultStyle: RED,
			options: [input],
			callback: ({ options }) => instance.device?.selectedInput === options.input,
		},
		output: forOutput(
			'Status for output',
			'True when this output shows the selected input',
			GREEN,
			({ route }) => route === instance.device.selectedInput,
		),
		stateHDMI: forOutput('State for HDMI output', 'True when the output is disabled', RED, ({ hdmi }) => !hdmi),
		stateCAT: forOutput('State for CAT output', 'True when the output is disabled', RED, ({ cat }) => !cat),
		stateMUTE: forOutput('State for output MUTE', 'True when the output is muted', RED, ({ mute }) => mute),
	}
}
