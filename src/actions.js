const STATES = [
	{ id: 'enable', label: 'Enable / On / Yes' },
	{ id: 'disable', label: 'Disable / Off / No' },
	{ id: 'toggle', label: 'Toggle' },
]

export function getActions(instance, { inputCount, outputCount }) {
	const input = { type: 'number', id: 'input', label: 'Input Port', default: 1, min: 1, max: inputCount }
	const output = { type: 'number', id: 'output', label: 'Output Port', default: 1, min: 1, max: outputCount }
	const state = {
		type: 'dropdown',
		id: 'stateToggle',
		label: 'State',
		default: 'enable',
		choices: STATES,
		disableAutoExpression: true,
	}
	return {
		select_input: {
			name: 'Select Input',
			description: 'Chooses the input that Switch Output uses. Nothing is sent to the matrix.',
			options: [input],
			callback: ({ options }) => instance.device?.selectInput(options.input),
		},
		switch_output: {
			name: 'Switch Output',
			description: 'Connects the selected input to this output',
			options: [output],
			callback: ({ options }) => instance.device?.route(options.output, instance.device.selectedInput),
		},
		input_output: {
			name: 'Input to Output',
			options: [output, input],
			callback: ({ options }) => instance.device?.route(options.output, options.input),
		},
		cat_switch: {
			name: 'Enable/Disable CAT output',
			options: [output, state],
			callback: ({ options }) => instance.device?.setCat(options.output, options.stateToggle),
		},
		hdmi_switch: {
			name: 'Enable/Disable HDMI output',
			options: [output, state],
			callback: ({ options }) => instance.device?.setHdmi(options.output, options.stateToggle),
		},
		mute_output: {
			name: 'Mute output',
			options: [output, state],
			callback: ({ options }) => instance.device?.setMute(options.output, options.stateToggle),
		},
		power: {
			name: 'Power control',
			options: [
				{
					type: 'dropdown',
					id: 'power',
					label: 'Power',
					default: 'PON',
					choices: [
						{ id: 'PON', label: 'On' },
						{ id: 'POFF', label: 'Off' },
					],
				},
			],
			callback: ({ options }) => instance.device?.setPower(options.power),
		},
	}
}
