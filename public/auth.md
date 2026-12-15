# Warp Platform API authentication

The Warp Platform API (`https://app.warp.dev/api/v1`) lets clients start and manage cloud agent runs, schedules, environments, and factory tasks.

## Authentication

Authenticate with HTTP Bearer authentication, using a Warp API key or a supported Warp-issued user token. For scripts and agents, use an API key:

```http
Authorization: Bearer YOUR_WARP_API_KEY
```

- **Personal API key** - authenticates as you, with your visibility and access controls. Use a short expiration for ad hoc requests.
- **Agent API key** - authenticates as a selected cloud agent rather than as the person who created it. Use one for unattended systems, for example an integration that submits work to a factory's foreman agent.

Create, rotate, and revoke keys with the [API key guide](https://docs.warp.dev/agents/cli/oz-cli/api-keys/). Store keys in an environment variable or secret manager, not in source code.

## Operations that don't require a key

- `GET /agent/artifacts/{artifactUid}` and `GET /agent/artifacts/{artifactUid}/download`, when the artifact is public
- `GET /factory-files/schemas`, `GET /factory-files/schemas/{schema_version}`, and `GET /factory-files/schemas/{schema_version}/{document}`
- `GET /agent/conversations/{conversationId}/redirect` and `GET /agent/sessions/{sessionUuid}/redirect`

All other operations require a valid API key or token with access to the requested resource.

## Reference

- API reference: https://docs.warp.dev/api/
- OpenAPI JSON: https://docs.warp.dev/openapi.json
- OpenAPI YAML: https://docs.warp.dev/openapi.yaml
- Errors: https://docs.warp.dev/factories/api-and-sdk/troubleshooting/errors/authentication-required/
