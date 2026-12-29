import assert from 'node:assert/strict'
import { test } from 'node:test'
import { StatusParser } from '../src/matrix.js'
import { UpgradeScripts } from '../src/upgrades.js'

const STATUS = `
Power   IR      Key     DBG     Beep    LCD
ON      ON      ON      OFF     OFF     ON

Input   Edid         HDMIcon
01      DEFAULT_00   ON

Output  FromIn       HDMI/HDBTcon   OutputEn    POH
01      03           OFF/OFF        No          ON
02      01           ON /OFF        Yes         OFF

Audio   Volume  Mute
01      25      OFF
02      25      ON
03      25      O

DHCP            IP              Gateway         SubnetMask
OFF             192.168.001.020 192.168.001.254 255.255.255.000

Telnet          MAC
0023            4A:70:4B:BA:C9:9B
`

test('reads the output and audio tables', () => {
	const parser = new StatusParser()
	const changes = STATUS.split('\n')
		.map((line) => parser.parse(line))
		.filter(Boolean)
	assert.deepEqual(changes, [
		{ output: 1, route: 3, hdmi: false, cat: true },
		{ output: 2, route: 1, hdmi: true, cat: false },
		{ output: 1, mute: false },
		{ output: 2, mute: true },
	])
})

test('text numbers and the old default state are converted', () => {
	const value = (v) => ({ isExpression: false, value: v })
	const config = { host: '10.0.0.1', port: '23' }
	const actions = [
		{ options: { output: value('2'), stateToggle: value('on') } },
		{ options: { output: value(2), stateToggle: value('toggle') } },
	]
	const feedbacks = [{ options: { input: value('4') } }]
	const result = UpgradeScripts[0]({ currentConfig: {} }, { config, actions, feedbacks })
	assert.equal(result.updatedConfig.port, 23)
	assert.deepEqual(result.updatedActions, [{ options: { output: value(2), stateToggle: value('enable') } }])
	assert.deepEqual(result.updatedFeedbacks, [{ options: { input: value(4) } }])
})
