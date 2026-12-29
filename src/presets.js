const BLACK = 0x000000
const WHITE = 0xffffff
const RED = { color: BLACK, bgcolor: 0xff0000 }
const GREEN = { color: BLACK, bgcolor: 0x00ff00 }
const DARK = { color: WHITE, bgcolor: BLACK }

const button = (name, text, style, actionId, options, feedbacks = []) => ({
	type: 'simple',
	name,
	style: { text, size: 'auto', ...style },
	steps: [{ down: [{ actionId, options }], up: [] }],
	feedbacks,
})

export function getPresets(label, { inputCount, outputCount }) {
	const presets = {}
	const structure = []
	const section = (id, name, entries) => {
		Object.assign(presets, entries)
		structure.push({ id, name, definitions: Object.keys(entries) })
	}
	const each = (count, prefix, create) =>
		Object.fromEntries(Array.from({ length: count }, (_, i) => [`${prefix}_${i + 1}`, create(i + 1)]))
	const toggles = (prefix, text, actionId, feedbackId) =>
		each(outputCount, prefix, (output) =>
			button(`${text} ${output}`, `${text} ${output}`, GREEN, actionId, { output, stateToggle: 'toggle' }, [
				{ feedbackId, options: { output }, style: RED },
			]),
		)

	section(
		'select',
		'Select Input',
		each(inputCount, 'select', (input) =>
			button(
				`Select input ${input}`,
				`In ${input}\\n> $(${label}:input_route${input})`,
				DARK,
				'select_input',
				{ input },
				[{ feedbackId: 'selected', options: { input }, style: RED }],
			),
		),
	)
	section(
		'switch',
		'Switch Output',
		each(outputCount, 'switch', (output) =>
			button(
				`Switch output ${output}`,
				`Out ${output}\\n< $(${label}:output_route${output})`,
				DARK,
				'switch_output',
				{ output },
				[{ feedbackId: 'output', options: { output }, style: GREEN }],
			),
		),
	)
	section('cat', 'CAT Outputs', toggles('cat', 'CAT Out', 'cat_switch', 'stateCAT'))
	section('hdmi', 'HDMI Outputs', toggles('hdmi', 'HDMI Out', 'hdmi_switch', 'stateHDMI'))
	section('mute', 'Mute Outputs', toggles('mute', 'Mute output', 'mute_output', 'stateMUTE'))
	section('route', 'Input to Output', {
		in_to_out: button('Input to output', 'In to Out', DARK, 'input_output', { input: 1, output: 1 }),
	})
	section('power', 'Power', {
		power_off: button('Power off', 'Power Off', DARK, 'power', { power: 'POFF' }),
		power_on: button('Power on', 'Power On', DARK, 'power', { power: 'PON' }),
	})
	return { structure, presets }
}
