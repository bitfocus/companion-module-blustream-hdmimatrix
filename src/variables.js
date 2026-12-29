const range = (count) => Array.from({ length: count }, (_, i) => i + 1)

export const getVariables = ({ inputCount, outputCount }) => ({
	...Object.fromEntries(range(inputCount).map((i) => [`input_route${i}`, { name: `Outputs that show input ${i}` }])),
	...Object.fromEntries(range(outputCount).map((i) => [`output_route${i}`, { name: `Input shown on output ${i}` }])),
})

export function getVariableValues(outputs, inputCount) {
	const values = {}
	for (const input of range(inputCount)) {
		const shownOn = [...outputs].filter(([, { route }]) => route === input)
		values[`input_route${input}`] = shownOn.map(([output]) => `${output}.`).join('')
	}
	for (const [output, { route }] of outputs) values[`output_route${output}`] = route
	return values
}
