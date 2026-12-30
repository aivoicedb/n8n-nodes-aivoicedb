# n8n-nodes-aivoicedb

An [n8n](https://n8n.io) community node that picks an ElevenLabs voice ID for a use case and finds replacements for retired voice IDs. It needs no API key.

AIVoiceDB is an independent resource, not affiliated with ElevenLabs or n8n. We create and promote some catalog voices and may earn rewards when you use them. Tim Hook, Marcus, Nathan and Colby use 2x credits on ElevenLabs, though this can vary by plan, and we earn more when you use them.

## Install

In n8n, open **Settings > Community nodes > Install** and enter `n8n-nodes-aivoicedb`. See the [n8n install guide](https://docs.n8n.io/integrations/community-nodes/installation/).

## Operations

| Resource | Operation | What it returns |
| --- | --- | --- |
| Voice | Pick by Use Case | One voice, up to three alternatives, an official ElevenLabs fallback and a config snippet |
| Voice | Get Many | Every voice in the AIVoiceDB studio catalog, with speed, languages and casting notes |
| Replacement | Get | The listed replacement for one retired ElevenLabs Default voice ID |
| Replacement | Get Many | All 19 Default voices that expire December 31, 2026, with replacements |

**Replacement > Get** returns no items when the ID is not one of those 19. For older IDs such as Rachel, see the [legacy list](https://aivoicedb.com/legacy-voices).

## Authentication

None. The node reads public JSON from `aivoicedb.com`. It sends only the use case and options you choose. The old voice ID in **Replacement > Get** is matched inside n8n and is not sent.

## Example: speak a support reply

1. Add **AIVoiceDB**, resource **Voice**, operation **Pick by Use Case**, use case **Customer Support**.
2. Add an **HTTP Request** node after it. Method `POST`, URL `https://api.elevenlabs.io/v1/text-to-speech/{{ $json.primary.voice_id }}`.
3. Use your own ElevenLabs credential, and send JSON with `text` and `model_id` set to `{{ $json.primary.recommended_model }}`.

ElevenLabs charges your account for speech, and Voice Library voices need a paid ElevenLabs plan for API use.

## Example: replace a retired voice

1. Add **AIVoiceDB**, resource **Replacement**, operation **Get**, and enter the old ID, such as `nPczCjzI2devNBz1zQrb`.
2. Read the new ID from `{{ $json.official_infinity_replacement.voice_id }}`.
3. Listen to the new voice before you switch.

To fix a whole project instead, see [the migration steps](https://aivoicedb.com/migrate).

## Compatibility

CI installs the package in clean n8n 3.0.0 and 3.5.6 containers and runs every operation.

## License

[MIT](LICENSE)
