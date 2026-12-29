export const DEFAULT_PORT = 23
export const DEFAULT_POLL_INTERVAL = 1000
export const DEFAULT_CHANNELS = 4

const channels = (counts) => counts.map((count) => ({ id: String(count), label: String(count) }))

export function getConfigFields() {
	return [
		{
			type: 'textinput',
			id: 'host',
			label: 'Address of the matrix',
			width: 8,
			default: '192.168.0.3',
			minLength: 1,
		},
		{
			type: 'number',
			id: 'port',
			label: 'Telnet port',
			width: 4,
			default: DEFAULT_PORT,
			min: 1,
			max: 65535,
		},
		{
			type: 'dropdown',
			id: 'inChannels',
			label: 'Number of inputs',
			width: 4,
			default: String(DEFAULT_CHANNELS),
			choices: channels([4, 6, 8, 16]),
		},
		{
			type: 'dropdown',
			id: 'outChannels',
			label: 'Number of outputs',
			width: 4,
			default: String(DEFAULT_CHANNELS),
			choices: channels([2, 4, 6, 8, 16]),
		},
		{
			type: 'number',
			id: 'poll_interval',
			label: 'Time between status requests (ms)',
			width: 4,
			default: DEFAULT_POLL_INTERVAL,
			min: 300,
			max: 30000,
		},
		{
			type: 'checkbox',
			id: 'polled_data',
			label: 'Use the status of the matrix',
			description: 'Turn this off if feedbacks and variables show the wrong state. They then only follow your buttons.',
			width: 12,
			default: true,
		},
	]
}
