import express from "express";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

const app = express();
app.use(express.json());

// Initialize MCP Server
const server = new Server(
  {
    name: "stitch-server",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Define the Stitch API helper
const callStitchAPI = async (prompt) => {
  const response = await fetch("https://stitch.googleapis.com/v1/generate", {
    method: "POST",
    headers: {
      "Authorization": "AQ.Ab8RN6IEQx4alFetlrZP8mFxkAY6FpbR0b21lER1mBqgRFBT1g",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ prompt }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Stitch API error: ${response.status} ${errorText}`);
  }

  return await response.json();
};

// Register MCP Tools
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "generate_ui",
      description: "Generate a UI design based on a natural language prompt using Google Stitch.",
      inputSchema: {
        type: "object",
        properties: {
          prompt: {
            type: "string",
            description: "A description of the UI you want to generate.",
          },
        },
        required: ["prompt"],
      },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  if (request.params.name === "generate_ui") {
    const { prompt } = request.params.arguments;
    try {
      const data = await callStitchAPI(prompt);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(data, null, 2),
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `Error calling Stitch API: ${error.message}`,
          },
        ],
        isError: true,
      };
    }
  }
  throw new Error(`Tool not found: ${request.params.name}`);
});

// SSE Transport setup
let transport;

app.get("/stitch", (req, res) => {
  console.log("New MCP SSE connection at /stitch");
  transport = new SSEServerTransport("/message", res);
  server.connect(transport);
});

app.post("/message", async (req, res) => {
  console.log("Received MCP message");
  if (transport) {
    await transport.handlePostMessage(req, res);
  } else {
    res.status(400).send("No active transport");
  }
});

// Original simple bridge route (fallback)
app.post("/stitch", async (req, res) => {
  const prompt = req.body.prompt;
  try {
    const data = await callStitchAPI(prompt);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`MCP server running on port ${PORT}`);
  console.log(`SSE endpoint: http://localhost:${PORT}/stitch`);
  console.log(`Message endpoint: http://localhost:${PORT}/message`);
});