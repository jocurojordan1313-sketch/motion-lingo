#!/usr/bin/env -S node --experimental-strip-types
// Local connector: Claude Desktop, Claude Code and other MCP clients start this over stdio.
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createServer } from './server.ts';

await createServer().connect(new StdioServerTransport());
