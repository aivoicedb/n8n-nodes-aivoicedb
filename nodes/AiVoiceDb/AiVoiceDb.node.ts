import { NodeConnectionTypes, type INodeType, type INodeTypeDescription } from 'n8n-workflow';

export class AiVoiceDb implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'AIVoiceDB',
		name: 'aiVoiceDb',
		icon: { light: 'file:../../icons/aivoicedb.svg', dark: 'file:../../icons/aivoicedb.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Pick ElevenLabs voice IDs and replace retired ones',
		defaults: {
			name: 'AIVoiceDB',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		requestDefaults: {
			baseURL: 'https://aivoicedb.com',
			headers: {
				Accept: 'application/json',
			},
		},
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Replacement', value: 'replacement' },
					{ name: 'Voice', value: 'voice' },
				],
				default: 'voice',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['voice'] } },
				options: [
					{
						name: 'Get Many',
						value: 'getAll',
						action: 'Get many voices',
						description: 'List every voice in the AIVoiceDB studio catalog',
						routing: {
							request: { method: 'GET', url: '/voices.json' },
							output: {
								postReceive: [{ type: 'rootProperty', properties: { property: 'voices' } }],
							},
						},
					},
					{
						name: 'Pick by Use Case',
						value: 'route',
						action: 'Pick a voice by use case',
						description: 'Get a voice ID, alternatives and a config snippet for a use case',
						routing: {
							request: { method: 'GET', url: '/api/route' },
						},
					},
				],
				default: 'route',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['replacement'] } },
				options: [
					{
						name: 'Get',
						value: 'get',
						action: 'Get a replacement for a retired voice ID',
						description: 'Find the listed replacement for a retired Default voice ID',
						routing: {
							request: { method: 'GET', url: '/dec-31.json' },
							output: {
								postReceive: [
									{ type: 'rootProperty', properties: { property: 'retiring_default_voices' } },
									{
										type: 'filter',
										properties: {
											pass: '={{ $responseItem.old_voice_id === String($parameter["voiceId"]).trim() }}',
										},
									},
								],
							},
						},
					},
					{
						name: 'Get Many',
						value: 'getAll',
						action: 'Get many replacements',
						description: 'List every retired Default voice and its replacement',
						routing: {
							request: { method: 'GET', url: '/dec-31.json' },
							output: {
								postReceive: [
									{ type: 'rootProperty', properties: { property: 'retiring_default_voices' } },
								],
							},
						},
					},
				],
				default: 'get',
			},
			{
				displayName: 'Old Voice ID',
				name: 'voiceId',
				type: 'string',
				required: true,
				default: '',
				placeholder: 'e.g. nPczCjzI2devNBz1zQrb',
				description:
					'The public ElevenLabs Default voice ID to look up. The ID is matched inside n8n and is not sent. Returns no items if it is not one of the listed Default voices.',
				displayOptions: { show: { resource: ['replacement'], operation: ['get'] } },
			},
			{
				displayName: 'Use Case',
				name: 'useCase',
				type: 'options',
				required: true,
				options: [
					{ name: 'Action Movie', value: 'action_movie' },
					{ name: 'ASMR', value: 'asmr' },
					{ name: 'Audiobook', value: 'audiobook' },
					{ name: 'Cartoon', value: 'cartoon' },
					{ name: 'Customer Support', value: 'support' },
					{ name: 'Documentary', value: 'documentary' },
					{ name: 'Game NPC', value: 'npc' },
					{ name: 'Gaming', value: 'gaming' },
					{ name: 'History', value: 'history' },
					{ name: 'Horror', value: 'horror' },
					{ name: 'Meditation', value: 'meditation' },
					{ name: 'Phone Menu', value: 'ivr' },
					{ name: 'Podcast', value: 'podcast' },
					{ name: 'Receptionist', value: 'receptionist' },
					{ name: 'Sales', value: 'sales' },
					{ name: 'Sci-Fi', value: 'scifi' },
					{ name: 'Short Videos', value: 'shorts' },
					{ name: 'Sleep', value: 'sleep' },
					{ name: 'Storytelling', value: 'storytelling' },
					{ name: 'True Crime', value: 'true_crime' },
				],
				default: 'support',
				description: 'What the voice will be used for',
				displayOptions: { show: { resource: ['voice'], operation: ['route'] } },
				routing: { send: { type: 'query', property: 'use_case' } },
			},
			{
				displayName: 'Options',
				name: 'options',
				type: 'collection',
				placeholder: 'Add option',
				default: {},
				displayOptions: { show: { resource: ['voice'], operation: ['route'] } },
				options: [
					{
						displayName: 'Credit Rate',
						name: 'tier',
						type: 'options',
						options: [
							{ name: 'Any', value: 'any' },
							{ name: 'Extra Credits (2x)', value: '2x' },
							{ name: 'Standard Credits (1x)', value: '1x' },
						],
						default: 'any',
						description: 'Which ElevenLabs credit rate the voice may use',
						routing: { send: { type: 'query', property: 'tier' } },
					},
					{
						displayName: 'Language Code',
						name: 'language',
						type: 'string',
						default: '',
						placeholder: 'e.g. es',
						description: 'Two or three letter code of a language the voice must be verified for',
						routing: { send: { type: 'query', property: 'language', value: '={{ $value || undefined }}' } },
					},
					{
						displayName: 'Maximum Words per Minute',
						name: 'maxWpm',
						type: 'number',
						typeOptions: { minValue: 60, maxValue: 350 },
						default: 200,
						description: 'Skip voices that speak faster than this',
						routing: { send: { type: 'query', property: 'max_wpm' } },
					},
					{
						displayName: 'Platform',
						name: 'platform',
						type: 'options',
						options: [
							{ name: 'ElevenLabs SDK', value: 'elevenlabs_sdk' },
							{ name: 'LiveKit', value: 'livekit' },
							{ name: 'N8n', value: 'n8n' },
							{ name: 'Pipecat', value: 'pipecat' },
							{ name: 'Retell', value: 'retell' },
							{ name: 'Twilio', value: 'twilio' },
							{ name: 'Vapi', value: 'vapi' },
						],
						default: 'n8n',
						description: 'Where the voice will run. This sets the model and the snippet format.',
						routing: { send: { type: 'query', property: 'platform' } },
					},
				],
			},
		],
	};
}
