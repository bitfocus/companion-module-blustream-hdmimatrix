import { InstanceStatus, TCPHelper } from '@companion-module/base'

const pad = (channel) => String(channel).padStart(2, '0')
const onOff = (on) => (on ? 'ON' : 'OFF')

/**
 * Reads the tables in the answer to STATUS, line by line:
 *
 *     Output  FromIn       HDMI/HDBTcon   OutputEn    POH
 *     02      01           ON /OFF        Yes         ON
 *
 *     Audio   Volume  Mute
 *     02      25      OFF
 */
export class StatusParser {
	#table

	/** @returns {{ output: number, route?: number, hdmi?: boolean, cat?: boolean, mute?: boolean } | undefined} */
	parse(line) {
		const columns = line.trim().replace(/\s+\//g, '/').split(/\s+/)
		if (!columns[0]) return undefined
		const output = /^\d+$/.test(columns[0]) ? Number(columns[0]) : undefined
		if (output === undefined) {
			this.#table = columns[0]
			return undefined
		}
		if (this.#table === 'Output' && columns.length >= 5) {
			return { output, route: Number(columns[1]), hdmi: columns[3] !== 'No', cat: columns[4] !== 'OFF' }
		}
		// The device sometimes sends odd values here
		if (this.#table === 'Audio' && ['ON', 'OFF'].includes(columns[2])) return { output, mute: columns[2] === 'ON' }
		return undefined
	}
}

export class Matrix {
	/** The input that Switch Output uses */
	selectedInput = 1
	/** @type {Map<number, { route: number, hdmi: boolean, cat: boolean, mute: boolean }>} */
	outputs = new Map()

	#tcp
	#events
	#poll
	#useStatus
	#parser = new StatusParser()
	#buffer = ''

	/**
	 * @param {{ host: string, port: number, outputCount: number, pollInterval: number, useStatus: boolean }} options
	 * @param {{ onStatus: Function, onLog: Function, onState: Function }} events
	 */
	constructor({ host, port, outputCount, pollInterval, useStatus }, events) {
		this.#events = events
		this.#useStatus = useStatus
		for (let i = 1; i <= outputCount; i++) this.outputs.set(i, { route: i, hdmi: true, cat: true, mute: true })
		if (!host) {
			events.onStatus(InstanceStatus.BadConfig, 'Enter the address of the matrix')
			return
		}
		events.onStatus(InstanceStatus.Connecting)
		this.#tcp = new TCPHelper(host, port)
		this.#tcp.on('status_change', (status, message) => events.onStatus(status, message))
		this.#tcp.on('error', (err) => events.onStatus(InstanceStatus.ConnectionFailure, err.message))
		this.#tcp.on('connect', () => (this.#buffer = ''))
		this.#tcp.on('data', (data) => this.#receive(data.toString()))
		this.#poll = setInterval(() => this.#tcp.isConnected && this.#write('STATUS'), pollInterval)
	}

	destroy() {
		clearInterval(this.#poll)
		this.#tcp?.destroy()
	}

	selectInput(input) {
		this.selectedInput = input
		this.#events.onState()
	}

	route(output, input) {
		this.#command(`OUT${pad(output)}FR${pad(input)}`, output, { route: input })
	}

	/** @param {'enable' | 'disable' | 'toggle'} state */
	setHdmi(output, state) {
		const on = this.#resolve(output, 'hdmi', state)
		this.#command(`OUT${pad(output)}${onOff(on)}`, output, { hdmi: on })
	}

	setCat(output, state) {
		const on = this.#resolve(output, 'cat', state)
		this.#command(`POH${pad(output)}${onOff(on)}`, output, { cat: on })
	}

	setMute(output, state) {
		const on = this.#resolve(output, 'mute', state)
		this.#command(`MUTE${onOff(on)}TX${pad(output)}`, output, { mute: on })
	}

	/** @param {'PON' | 'POFF'} power */
	setPower(power) {
		this.#command(power)
	}

	#resolve(output, property, state) {
		return state === 'toggle' ? !this.outputs.get(output)?.[property] : state !== 'disable'
	}

	#command(command, output, change) {
		if (!this.#tcp?.isConnected) {
			this.#events.onLog('warn', 'Not connected, so the command was not sent')
			return
		}
		this.#write(command)
		// Shows the change right away. The next status confirms or corrects it.
		if (change && this.#update(output, change)) this.#events.onState()
	}

	#write(command) {
		this.#tcp.sendAsync(`${command}\r\n`).catch((err) => this.#events.onLog('warn', `Command failed: ${err.message}`))
	}

	#receive(text) {
		this.#buffer += text
		const lines = this.#buffer.split(/[\r\n]+/)
		this.#buffer = lines.pop()
		let changed = false
		for (const line of lines) {
			if (/^\s*\[(?!SUCCESS)\w+\]/i.test(line)) this.#events.onLog('warn', `The matrix answered: ${line.trim()}`)
			if (!this.#useStatus) continue
			const { output, ...change } = this.#parser.parse(line) ?? {}
			if (output && this.#update(output, change)) changed = true
		}
		if (changed) this.#events.onState()
	}

	#update(output, change) {
		const state = this.outputs.get(output)
		if (!state || Object.entries(change).every(([key, value]) => state[key] === value)) return false
		Object.assign(state, change)
		return true
	}
}
